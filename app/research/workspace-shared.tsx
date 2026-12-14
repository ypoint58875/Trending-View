import { lazy } from "react";
import type { ChartStrategyConfiguration, StrategyLineLabels } from "../components/PriceChart";
import { CommittedNumberInput } from "../components/CommittedNumberInput";
import { zhCN as copy } from "../i18n/zh-CN";
import {
  runAllocationBacktest, runBacktest, type AllocationBacktestResult, type BacktestResult,
  type BacktestSettings, type BacktestTrade,
} from "@/lib/analysis/backtest";
import {
  isIntegerStrategyParameterKey, normalizeStrategyParameterInput, type ScreeningObjective,
} from "@/lib/analysis/screening";
import {
  strategyRequiresVolume, type StrategyId, type StrategyParameters,
} from "@/lib/analysis/strategies";
import {
  DEFAULT_TACTICAL_ALLOCATION_MODE, STRATEGY_SLOTS, STRATEGY_LAYER_ALLOCATION_CANDIDATES,
  TWO_STRATEGY_ALLOCATION_CANDIDATES, buildStrategyPlanTimeline, resolveTacticalAllocationMode,
  type CombinationScreeningProgress, type StrategyAllocationPlan, type StrategySlot,
  type TacticalAllocationMode,
} from "@/lib/analysis/strategy-combinations";
import {
  DEFAULT_ROLLING_WINDOW_YEARS, DEFAULT_SAMPLE_VALIDATION_PERIODS, resolveTradingSessionRange,
  type ScreeningCombinationResult, type ScreeningDateWindow, type ScreeningRangeValidationConfig,
  type ScreeningSamplePeriodConfig, type ScreeningSingleResult, type ScreeningValidationMode,
  type ScreeningValidationReport,
} from "@/lib/analysis/screening-validation";
import { type RecentEffectivenessReview } from "@/lib/analysis/strategy-shortlist";
import { type StrategyShortcutMatch, type SavedBacktestFolder } from "@/lib/analysis/saved-backtests";
import { type StabilityEvidence, type StabilityEvidenceReason } from "@/lib/analysis/stability";
import type {
  MarketBar, MarketInstrument, MarketInterval, MarketReferenceSeries, MarketSeries,
} from "@/lib/market/types";
import {
  DEFAULT_MOVING_AVERAGE_SLOPE_FILTER, MAX_MOVING_AVERAGE_SLOPE_PERIOD,
  MOVING_AVERAGE_SLOPE_TYPES, cloneMovingAverageSlopeFilter, type MovingAverageSlopeFilter,
  type MovingAverageSlopeType,
} from "@/lib/analysis/entry-filter";

export const PriceChart = lazy(async () => {
  const chartModule = await import("../components/PriceChart");
  return { default: chartModule.PriceChart };
});
export const BacktestChart = lazy(async () => {
  const chartModule = await import("../components/BacktestChart");
  return { default: chartModule.BacktestChart };
});

export const defaultInstrument: MarketInstrument = {
  secid: "^N225",
  code: "N225",
  name: copy.defaultInstrument.name,
  exchange: "JPX",
  assetType: "index",
  provider: "yahoo",
};

export const priceChartLabels = {
  price: copy.chart.price,
  close: copy.chart.close,
  volume: copy.chart.volume,
  openPosition: copy.chart.open,
  carryPosition: copy.chart.carryPosition,
  closePosition: copy.chart.closePosition,
  earlyStop: copy.positionOverlay.earlyStop,
  atrShock: copy.positionOverlay.atrShock,
  shortBuy: copy.chart.shortBuy,
  shortSell: copy.chart.shortSell,
  increasePosition: copy.chart.increasePosition,
  reducePosition: copy.chart.reducePosition,
  rangeExit: copy.chart.rangeExit,
  series: { ...copy.chart.series },
};

export function chartStrategyLineLabels(
  strategyId: StrategyId,
  horizon: "long" | "short",
): StrategyLineLabels {
  return {
    prefix: `${
      horizon === "long" ? copy.lab.relativeLong : copy.lab.relativeShort
    } · ${copy.strategies[strategyId].name}`,
    roles: { ...copy.chart.strategyLines.roles },
    actionRoles:
      horizon === "long"
        ? {
            entry: copy.chart.open,
            exit: copy.chart.lightPosition,
          }
        : {
            entry: copy.chart.shortBuy,
            exit: copy.chart.shortSell,
          },
  };
}

export const backtestChartLabels = {
  equity: copy.chart.equity,
  drawdown: copy.chart.drawdown,
};

export type WorkspaceInterval = Extract<MarketInterval, "1d" | "1m">;

export const DAILY_INTERVAL: WorkspaceInterval = "1d";
export const INTRADAY_INTERVAL: WorkspaceInterval = "1m";
export const INTRADAY_HISTORY_LIMIT = 2_500;
export const HISTORICAL_EXECUTION_POLICY = "hybrid" as const;
export const DEFAULT_COMMISSION_PERCENT = 0.05;
export const STRATEGY_ALLOCATION_OPTIONS = STRATEGY_LAYER_ALLOCATION_CANDIDATES.map(
  (allocation) => allocation * 100,
);
export const TRIPLE_ALLOCATION_OPTIONS = Array.from(
  { length: 8 },
  (_, index) => (index + 1) * 10,
);
export const DUAL_ALLOCATION_OPTIONS = TWO_STRATEGY_ALLOCATION_CANDIDATES.map(
  ({ strategyAAllocation, strategyBAllocation }) => ({
    strategyA: strategyAAllocation * 100,
    strategyB: strategyBAllocation * 100,
  }),
).filter(
  (option, index, options) =>
    options.findIndex(
      (candidate) =>
        candidate.strategyA === option.strategyA &&
        candidate.strategyB === option.strategyB,
    ) === index,
);
export const DEFAULT_SCREENING_CUSTOM_RANGE: ScreeningRangeValidationConfig["range"] = {
  startTime: "",
  endTime: "",
};
export const DEFAULT_SCREENING_MULTI_RANGES: ScreeningDateWindow[] = [
  { startTime: "", endTime: "" },
  { startTime: "", endTime: "" },
];
export const SCREENING_PREFERENCES_STORAGE_KEY =
  "quantscope.screening-preferences.v1";

export function defaultMultiRangeWindows(
  bars: readonly MarketBar[],
  startTime: string,
  endTime: string,
): ScreeningDateWindow[] {
  const selected = resolveTradingSessionRange(bars, startTime, endTime);
  if (!selected || selected.sessions < 6) {
    return DEFAULT_SCREENING_MULTI_RANGES.map((range) => ({ ...range }));
  }
  const selectedBars = bars.filter(
    (bar) => bar.time >= selected.startTime && bar.time <= selected.endTime,
  );
  const midpoint = Math.max(3, Math.floor(selectedBars.length / 2));
  return [
    {
      startTime: selectedBars[0].time,
      endTime: selectedBars[midpoint - 1].time,
    },
    {
      startTime: selectedBars[midpoint].time,
      endTime: selectedBars.at(-1)!.time,
    },
  ];
}

export function cloneStrategyPlan(
  plan: StrategyAllocationPlan | null,
): StrategyAllocationPlan | null {
  if (!plan) return null;
  const planRecord = plan as StrategyAllocationPlan & Record<string, unknown>;
  return {
    ...Object.fromEntries(
      STRATEGY_SLOTS.flatMap((slot) => {
        const selection = planRecord[slot] as
          | StrategyAllocationPlan["strategyA"]
          | null
          | undefined;
        return [
          [
            slot,
            selection
              ? {
                  strategyId: selection.strategyId,
                  parameters: { ...selection.parameters },
                }
              : null,
          ],
          [
            `${slot}Allocation`,
            (planRecord[`${slot}Allocation`] as number | undefined) ?? 0,
          ],
          [
            `${slot}EntryFilter`,
            cloneMovingAverageSlopeFilter(
              (planRecord[`${slot}EntryFilter`] as
                | MovingAverageSlopeFilter
                | null
                | undefined) ?? plan.entryFilter,
            ),
          ],
        ];
      }),
    ),
    tacticalMode: resolveTacticalAllocationMode(plan.tacticalMode),
    ...(plan.positionOverlay ? { positionOverlay: { ...plan.positionOverlay } } : {}),
  } as StrategyAllocationPlan;
}

export function strategyPlanEntryFilter(
  plan: StrategyAllocationPlan,
  slot: StrategySlot,
): MovingAverageSlopeFilter | null {
  return cloneMovingAverageSlopeFilter(
    plan[`${slot}EntryFilter`] ?? plan.entryFilter,
  );
}

export function nearestDualAllocation(
  strategyAAllocation: number,
  strategyBAllocation: number,
) {
  return DUAL_ALLOCATION_OPTIONS.reduce((nearest, option) => {
    const nearestDistance =
      Math.abs(nearest.strategyA - strategyAAllocation) +
      Math.abs(nearest.strategyB - strategyBAllocation);
    const optionDistance =
      Math.abs(option.strategyA - strategyAAllocation) +
      Math.abs(option.strategyB - strategyBAllocation);
    return optionDistance < nearestDistance ? option : nearest;
  });
}

export const compactFormatter = new Intl.NumberFormat("zh-CN", {
  notation: "compact",
  maximumFractionDigits: 2,
});

export const EMPTY_PRICE_CHART_TRADES: BacktestTrade[] = [];
export const EMPTY_STRATEGY_CONFIGURATIONS: ChartStrategyConfiguration[] = [];

export const updateTimeFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export const cacheTimeFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatDatetimeLocalValue(timestamp: number): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return "";
  const date = new Date(timestamp);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

export const AUTO_REFRESH_POLICY_CHECK_INTERVAL_MS = 30_000;
export const BACKUP_SOURCE_AUDIT_INTERVAL_MS = 30 * 60 * 1_000;
export const SHORTCUT_REFRESH_COOLDOWN_MS = 60_000;

export interface ShortcutRefreshProgress {
  completed: number;
  total: number;
  updated: number;
  retained: number;
}

export type SavedBacktestDragState =
  | {
      kind: "folder";
      folderId: number;
      scope: SavedBacktestFolder["scope"];
      contextKey: string;
    }
  | { kind: "group"; groupKey: string }
  | { kind: "record"; groupKey: string; recordId: number };

export function formatPercent(value: number, signed = false) {
  const prefix = signed && value > 0 ? "+" : "";
  return `${prefix}${value.toFixed(2)}%`;
}

export function formatNumber(value: number, digits = 2) {
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function datePart(time: string) {
  return time.slice(0, 10);
}

export function workspaceTimeInputValue(
  time: string,
  interval: WorkspaceInterval,
) {
  return interval === INTRADAY_INTERVAL ? time.replace(" ", "T") : datePart(time);
}

export function marketTimeFromInput(value: string) {
  return value.replace("T", " ");
}

export function runStrategyPlanRangeBacktest(
  bars: MarketBar[],
  plan: StrategyAllocationPlan,
  settings: BacktestSettings,
): BacktestResult | AllocationBacktestResult {
  settings = { ...settings, positionOverlay: plan.positionOverlay };
  const singleSelection =
    STRATEGY_SLOTS.map((slot) => plan[slot] ?? null).filter(Boolean)
      .length === 1
      ? STRATEGY_SLOTS.map((slot) => plan[slot] ?? null).find(Boolean) ?? null
      : null;
  const usesSingleFullAllocation =
    Boolean(singleSelection) &&
    STRATEGY_SLOTS.some(
      (slot) =>
        plan[slot] === singleSelection &&
        ((plan as StrategyAllocationPlan & Record<string, unknown>)[
          `${slot}Allocation`
        ] as number | undefined) === 1,
    );
  if (usesSingleFullAllocation && singleSelection) {
    const selectedSlot = STRATEGY_SLOTS.find(
      (slot) => plan[slot] === singleSelection,
    )!;
    const entryFilter = strategyPlanEntryFilter(plan, selectedSlot);
    return runBacktest(
      bars,
      singleSelection.strategyId,
      singleSelection.parameters,
      {
        ...settings,
        entryFilter,
        entryFilterAllowed: undefined,
      },
    );
  }
  const timeline = buildStrategyPlanTimeline(bars, plan, settings);
  return runAllocationBacktest(
    bars,
    timeline.target,
    {
      ...settings,
      entryFilter: null,
      entryFilterAllowed: undefined,
    },
    timeline.signalEvents,
    timeline.intrabarExecutions,
  );
}

export function isMarketSeries(value: unknown): value is MarketSeries {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<MarketSeries>;
  return (
    Array.isArray(candidate.bars) &&
    candidate.instrument !== undefined &&
    typeof candidate.interval === "string" &&
    typeof candidate.fetchedAt === "string"
  );
}

export function strategyPlanRequiresVolume(plan: StrategyAllocationPlan): boolean {
  return STRATEGY_SLOTS.map((slot) => plan[slot] ?? null).some(
    (selection) =>
      selection !== null && strategyRequiresVolume(selection.strategyId),
  );
}

export function isMarketReferenceSeries(
  value: unknown,
): value is MarketReferenceSeries {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<MarketReferenceSeries>;
  return (
    Array.isArray(candidate.observations) &&
    candidate.source === "fred" &&
    candidate.interval === "1d" &&
    typeof candidate.fetchedAt === "string"
  );
}

export function canonicalizeSearchQuery(query: string) {
  const normalized = query.trim();
  const alias = Object.entries(copy.searchAliases).find(
    ([localized]) => localized === normalized,
  );
  return alias?.[1] ?? normalized;
}

function isDecimalParameter(key: string) {
  return [
    "width",
    "multiplier",
    "entryPercent",
    "exitPercent",
    "start",
    "increment",
    "maximum",
    "minimumBodyPercent",
    "tick",
    "bbWidth",
    "kcWidth",
  ].includes(key);
}

function parameterStep(key: string) {
  if (key === "tick") return 0.01;
  if (isIntegerStrategyParameterKey(key)) return 1;
  return isDecimalParameter(key) ? 0.1 : 1;
}

export function emptyCombinationProgress(): CombinationScreeningProgress {
  return {
    completed: 0,
    total: 0,
    stageCompleted: 0,
    stageTotal: 0,
    failed: 0,
    stage: "strategies",
    strategyAId: null,
    strategyBId: null,
  };
}

export function formatStabilityEvidenceReason(
  reason: StabilityEvidenceReason,
  evidence: StabilityEvidence,
  interval: WorkspaceInterval,
) {
  if (reason === "invalid-parameters") {
    return copy.stability.evidenceReasons.invalidParameters;
  }
  if (reason === "insufficient-observations") {
    const label =
      interval === INTRADAY_INTERVAL
        ? copy.stability.evidenceReasons.insufficientBars
        : copy.stability.evidenceReasons.insufficientObservations;
    return `${label} ${evidence.observationCount} / ${evidence.minimumObservationCount}`;
  }
  if (reason === "insufficient-trades") {
    return `${copy.stability.evidenceReasons.insufficientTrades} ${evidence.tradeCount} / ${evidence.minimumTradeCount}`;
  }
  return copy.stability.evidenceReasons.noNearbyVariants;
}

export interface ShortcutBatchProgress {
  completed: number;
  total: number;
  saved: number;
  failed: number;
  currentInstrument: string;
  status: "idle" | "running" | "cancelled" | "completed" | "error";
}

export function formatScreeningDuration(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds)) return "--";
  const rounded = Math.max(Math.round(seconds), 0);
  const hours = Math.floor(rounded / 3_600);
  const minutes = Math.floor((rounded % 3_600) / 60);
  const remainingSeconds = rounded % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
    : `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function combinationResultSlotData(
  result: ScreeningCombinationResult,
) {
  const record = result as ScreeningCombinationResult & Record<string, unknown>;
  return STRATEGY_SLOTS.flatMap((slot) => {
    const strategyId = record[`${slot}Id`] as StrategyId | null | undefined;
    const parameters = record[`${slot}Parameters`] as
      | StrategyParameters
      | null
      | undefined;
    if (!strategyId || !parameters) return [];
    return [{
      slot,
      strategyId,
      parameters,
      entryFilter: record[`${slot}EntryFilter`] as
        | MovingAverageSlopeFilter
        | null
        | undefined,
      allocation: (record[`${slot}Allocation`] as number | undefined) ?? 0,
    }];
  });
}

export function combinationResultKey(result: ScreeningCombinationResult) {
  return `${combinationResultSlotData(result)
    .map(({ strategyId, allocation }) => `${strategyId}:${allocation}`)
    .join("|")}:${resolveTacticalAllocationMode(result.tacticalMode)}`;
}

export function recentValidationTitle(review: RecentEffectivenessReview): string {
  if (review.status === "insufficient") {
    return `${copy.screening.validationDetails.insufficient} ${review.executionCount} / 2`;
  }
  const recentExcess =
    review.recentExcessReturn === null
      ? copy.common.unavailable
      : formatPercent(review.recentExcessReturn, true);
  const recentDrawdown =
    review.recentMaxDrawdown === null
      ? copy.common.unavailable
      : formatPercent(review.recentMaxDrawdown);
  const confirmation =
    review.confirmationExcessReturn === null
      ? copy.common.unavailable
      : formatPercent(review.confirmationExcessReturn, true);
  return `${copy.screening.validationDetails.recentExcess} ${recentExcess} ${copy.common.separator} ${copy.screening.drawdown} ${recentDrawdown} ${copy.common.separator} ${copy.screening.validationDetails.confirmationExcess} ${confirmation}`;
}

export function recentValidationLabel(review: RecentEffectivenessReview): string {
  return copy.screening.validationStatuses[review.status];
}

interface StrategyPlanPresentation {
  strategyCount: number;
  shortName: string;
  fullName: string;
  primaryName: string;
  otherNames: string[];
}

export function strategyPlanPresentation(
  plan: Pick<StrategyAllocationPlan, StrategySlot>,
  relativeLongStrategy: StrategySlot | null | undefined,
): StrategyPlanPresentation {
  const legs = STRATEGY_SLOTS
    .map((slot) => ({ slot, selection: plan[slot] ?? null }))
    .filter((leg) => Boolean(leg.selection));
  const naturalNames = legs.map(
    (leg) => copy.strategies[leg.selection!.strategyId].name,
  );
  const orderedNames = [...legs]
    .sort((left, right) =>
      left.slot === relativeLongStrategy
        ? -1
        : right.slot === relativeLongStrategy
          ? 1
          : left.slot.localeCompare(right.slot),
    )
    .map((leg) => copy.strategies[leg.selection!.strategyId].name);
  const primaryName = naturalNames[0] ?? copy.lab.noStrategy;
  return {
    strategyCount: legs.length,
    shortName:
      legs.length >= 3
        ? copy.combinationScreening.consensusShortName
            .replace("{name}", primaryName)
            .replace("{count}", String(legs.length))
        : orderedNames.join(" + "),
    fullName: naturalNames.join(" + "),
    primaryName,
    otherNames: naturalNames.slice(1),
  };
}

export function strategyPlanDisplayName(
  plan: Pick<StrategyAllocationPlan, StrategySlot>,
  relativeLongStrategy: StrategySlot | null | undefined,
): string {
  return strategyPlanPresentation(plan, relativeLongStrategy).shortName;
}

export function shortcutMatchTitle(match: StrategyShortcutMatch): string {
  if (match.kind === "exact") {
    return copy.screening.shortcutMatch.exactDetail;
  }
  const differences = match.parameterDifferences.slice(0, 4).map(
    (difference) =>
      `${copy.parameters[difference.key as keyof typeof copy.parameters] ?? difference.key} ${difference.savedValue ?? copy.common.unavailable} → ${difference.candidateValue ?? copy.common.unavailable}`,
  );
  if (match.allocationDifferent) {
    differences.push(copy.screening.shortcutMatch.allocationDifferent);
  }
  if (match.entryFilterDifferent) {
    differences.push(copy.screening.shortcutMatch.filterDifferent);
  }
  if (match.tacticalModeDifferent) {
    differences.push(copy.screening.shortcutMatch.tacticalDifferent);
  }
  return `${copy.screening.shortcutMatch.sameType}${
    differences.length > 0
      ? `${copy.common.colon}${differences.join(` ${copy.common.separator} `)}`
      : ""
  }`;
}

export function StrategyParameterFields({
  heading,
  namePrefix,
  parameters,
  onChange,
}: {
  heading: string;
  namePrefix: string;
  parameters: StrategyParameters;
  onChange: (parameters: StrategyParameters) => void;
}) {
  return (
    <div className="parameter-block">
      <div className="subheading">
        <span>{heading}</span>
      </div>
      <div className="parameter-grid">
        {Object.entries(parameters).map(([key, value]) => (
          <label className="field-label" key={key}>
            <span>
              {copy.parameters[key as keyof typeof copy.parameters] ?? key}
            </span>
            <CommittedNumberInput
              name={`${namePrefix}-${key}`}
              value={value}
              min={
                isIntegerStrategyParameterKey(key)
                  ? 1
                  : key === "tick"
                    ? 0
                    : undefined
              }
              step={parameterStep(key)}
              integer={isIntegerStrategyParameterKey(key)}
              onCommit={(nextValue) =>
                onChange({
                  ...parameters,
                  [key]: normalizeStrategyParameterInput(
                    key,
                    nextValue,
                  ),
                })
              }
            />
          </label>
        ))}
      </div>
    </div>
  );
}

interface MovingAverageSlopeFilterDraft extends MovingAverageSlopeFilter {
  enabled: boolean;
}

export function shortcutMatchLabel(match: StrategyShortcutMatch): string {
  return match.kind === "exact"
    ? copy.screening.shortcutMatch.exact
    : copy.screening.shortcutMatch.sameType;
}

export interface IntervalResearchSnapshot {
  strategyAId: StrategyId | "";
  strategyAParameters: StrategyParameters;
  strategyBId: StrategyId | "";
  strategyBParameters: StrategyParameters;
  strategyCId: StrategyId | "";
  strategyCParameters: StrategyParameters;
  strategyAEntryFilterDraft: MovingAverageSlopeFilterDraft;
  strategyBEntryFilterDraft: MovingAverageSlopeFilterDraft;
  strategyCEntryFilterDraft: MovingAverageSlopeFilterDraft;
  appliedStrategyPlan: StrategyAllocationPlan | null;
  appliedChartRange: AppliedChartRange;
  strategyAAllocationPercent: number;
  strategyBAllocationPercent: number;
  strategyCAllocationPercent: number;
  tacticalAllocationMode: TacticalAllocationMode;
  screeningObjective: ScreeningObjective;
  screenResultsObjective: ScreeningObjective;
  screeningValidationMode: ScreeningValidationMode;
  sampleValidationPeriods: ScreeningSamplePeriodConfig[];
  screeningCustomRange: ScreeningRangeValidationConfig["range"];
  screeningMultiRanges: ScreeningDateWindow[];
  rollingWindowYears: number;
  screenResults: ScreeningSingleResult[];
  combinationResults: ScreeningCombinationResult[];
  validationReport: ScreeningValidationReport | null;
  screenProgress: CombinationScreeningProgress;
}

export type AppliedChartRange =
  | { kind: "workspace" }
  | { kind: "screening"; windows: ScreeningDateWindow[] }
  | { kind: "saved-recent" };

export function createMovingAverageSlopeFilterDraft(
  filter?: MovingAverageSlopeFilter | null,
): MovingAverageSlopeFilterDraft {
  return {
    ...(filter ?? DEFAULT_MOVING_AVERAGE_SLOPE_FILTER),
    enabled: Boolean(filter),
  };
}

export function createIntervalResearchSnapshot(
  interval: WorkspaceInterval,
): IntervalResearchSnapshot {
  return {
    strategyAId: "",
    strategyAParameters: {},
    strategyBId: "",
    strategyBParameters: {},
    strategyCId: "",
    strategyCParameters: {},
    strategyAEntryFilterDraft: createMovingAverageSlopeFilterDraft(),
    strategyBEntryFilterDraft: createMovingAverageSlopeFilterDraft(),
    strategyCEntryFilterDraft: createMovingAverageSlopeFilterDraft(),
    appliedStrategyPlan: null,
    appliedChartRange: { kind: "workspace" },
    strategyAAllocationPercent: 100,
    strategyBAllocationPercent: 0,
    strategyCAllocationPercent: 0,
    tacticalAllocationMode: DEFAULT_TACTICAL_ALLOCATION_MODE,
    screeningObjective: "totalReturn",
    screenResultsObjective: "totalReturn",
    screeningValidationMode:
      interval === INTRADAY_INTERVAL ? "range" : "sample",
    sampleValidationPeriods: DEFAULT_SAMPLE_VALIDATION_PERIODS.map(
      (period) => ({ ...period }),
    ),
    screeningCustomRange: { ...DEFAULT_SCREENING_CUSTOM_RANGE },
    screeningMultiRanges: DEFAULT_SCREENING_MULTI_RANGES.map((range) => ({
      ...range,
    })),
    rollingWindowYears: DEFAULT_ROLLING_WINDOW_YEARS,
    screenResults: [],
    combinationResults: [],
    validationReport: null,
    screenProgress: emptyCombinationProgress(),
  };
}

export function activeMovingAverageSlopeFilter(
  draft: MovingAverageSlopeFilterDraft,
): MovingAverageSlopeFilter | null {
  return draft.enabled
    ? {
        movingAverageType: draft.movingAverageType,
        period: draft.period,
        minimumSlopePercent: draft.minimumSlopePercent,
      }
    : null;
}

export function formatMovingAverageSlopeFilter(
  filter: MovingAverageSlopeFilter | null | undefined,
) {
  if (!filter) return copy.entryFilter.disabled;
  return `${filter.movingAverageType.toUpperCase()}(${filter.period}) ${copy.entryFilter.slopeAtLeast} ${formatNumber(filter.minimumSlopePercent)}%`;
}

export function MovingAverageSlopeFilterFields({
  draft,
  namePrefix,
  onChange,
  disabled = false,
  intraday = false,
}: {
  draft: MovingAverageSlopeFilterDraft;
  namePrefix: string;
  onChange: (draft: MovingAverageSlopeFilterDraft) => void;
  disabled?: boolean;
  intraday?: boolean;
}) {
  const controlsDisabled = disabled || !draft.enabled;
  return (
    <fieldset className="entry-filter-fields lab">
      <legend>{copy.entryFilter.title}</legend>
      <label className="entry-filter-toggle">
        <input
          name={`${namePrefix}-enabled`}
          type="checkbox"
          checked={draft.enabled}
          disabled={disabled}
          onChange={(event) =>
            onChange({
              ...draft,
              enabled: event.target.checked,
            })
          }
        />
        <span>{copy.entryFilter.enabled}</span>
      </label>
        <div className="entry-filter-inputs">
          <label>
            <span>{copy.entryFilter.movingAverageType}</span>
            <select
              name={`${namePrefix}-moving-average-type`}
              value={draft.movingAverageType}
              disabled={controlsDisabled}
              onChange={(event) =>
                onChange({
                  ...draft,
                  movingAverageType:
                    event.target.value as MovingAverageSlopeType,
                })
              }
            >
              {MOVING_AVERAGE_SLOPE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>
              {intraday
                ? copy.entryFilter.periodBars
                : copy.entryFilter.period}
            </span>
            <CommittedNumberInput
              name={`${namePrefix}-period`}
              min={2}
              max={MAX_MOVING_AVERAGE_SLOPE_PERIOD}
              step={1}
              value={draft.period}
              disabled={controlsDisabled}
              integer
              onCommit={(value) => {
                onChange({
                  ...draft,
                  period: value,
                });
              }}
            />
          </label>
          <label>
            <span>
              {intraday
                ? copy.entryFilter.minimumSlopeBars
                : copy.entryFilter.minimumSlope}
            </span>
            <CommittedNumberInput
              name={`${namePrefix}-minimum-slope`}
              step={0.01}
              value={draft.minimumSlopePercent}
              disabled={controlsDisabled}
              onCommit={(value) => {
                onChange({
                  ...draft,
                  minimumSlopePercent: value,
                });
              }}
            />
          </label>
        </div>
    </fieldset>
  );
}
