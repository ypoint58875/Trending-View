import type { BacktestSettings } from "./backtest";
import { resolveCanonicalMarketProfile } from "../market/canonical";
import type { MarketBar, MarketSeries } from "../market/types";
import { normalizeSmaPositionOverlay, SmaPositionOverlay, type CycleDecisionRuleLockReason } from "./sma-position-overlay";
import type { ValidatedCyclePreview } from "./validated-cycle-preview";
import {
  buildStrategyCycleRollingReport,
  buildStrategyCycleRollingSchedule,
  completedNikkeiCycleSeries,
  createRuleLockedCycleSnapshot,
  DEFAULT_CYCLE_RULE_LOCK_LABELS,
  isNikkeiCycleInstrument,
  NIKKEI_CYCLE_MODEL,
  NIKKEI_CYCLE_CONFLICT_POLICY,
  shouldScreenStrategyCycleAtIndex,
  type StrategyCycleRollingReport,
  type StrategyCycleSelectionSnapshot,
} from "./strategy-cycle-validation";

export type ValidatedCycleSettings = Pick<BacktestSettings,
  "initialCash" | "commissionRate" | "slippageRate" | "positionOverlay" | "executionPolicy"
> & { interval: "1d" };

export interface ValidatedCycleStrategy {
  key: string;
  version: 1;
  model: typeof NIKKEI_CYCLE_MODEL;
  conflictPolicy: typeof NIKKEI_CYCLE_CONFLICT_POLICY;
  revision: number;
  screeningWindow: number;
  startTime: string;
  series: MarketSeries;
  settings: ValidatedCycleSettings;
  snapshots: StrategyCycleSelectionSnapshot[];
  report: StrategyCycleRollingReport;
  pending: { series: MarketSeries; snapshot: StrategyCycleSelectionSnapshot; provenance: string } | null;
  provenance: string;
  updatedAt: string;
  preview?: ValidatedCyclePreview;
  ruleBackup?: {
    settings: ValidatedCycleSettings; report: StrategyCycleRollingReport; revision: number; updatedAt: string;
  };
}

export class ValidatedCycleError extends Error {
  constructor(public readonly code: "gap" | "history" | "capacity" | "conflict" | "storage",
    public readonly dates: string[] = [], public readonly detail = "") {
    super(`Validated cycle ${code}${dates.length ? `: ${dates.join(", ")}` : ""}`);
  }
}

export function validatedCycleKey(series: MarketSeries, window: number): string {
  return `${resolveCanonicalMarketProfile(series.instrument).key}:${series.interval}:${window}`;
}

export function validatedCycleFocusRange(profile: ValidatedCycleStrategy, bars: readonly MarketBar[]) {
  const end = bars.at(-1);
  if (!end) return null;
  const start = bars.findIndex((bar) => bar.time >= profile.startTime);
  return { startTime: bars[Math.max(0, start, bars.length - 128)]!.time, endTime: end.time };
}

export function assertValidatedCycleHistory(profile: ValidatedCycleStrategy, series: MarketSeries): MarketSeries {
  return prepareValidatedCycleHistory(profile, series, false).series;
}

export function prepareValidatedCycleHistory(
  profile: ValidatedCycleStrategy, series: MarketSeries, allowRecentCorrections = true,
  verifiedDates?: ReadonlySet<string>,
): { series: MarketSeries; firstChangedTime: string | null } {
  if (profile.version !== 1 || profile.model !== NIKKEI_CYCLE_MODEL ||
    profile.conflictPolicy !== NIKKEI_CYCLE_CONFLICT_POLICY ||
    validatedCycleKey(series, profile.screeningWindow) !== profile.key) throw new ValidatedCycleError("history");
  const aligned = alignCycleHistory(profile, series, allowRecentCorrections, verifiedDates);
  const offset = series.bars.length - aligned.series.bars.length;
  return {
    series: { ...series, bars: [...series.bars.slice(0, offset), ...aligned.series.bars] },
    firstChangedTime: aligned.firstChangedTime,
  };
}

function sameBar(left: MarketBar, right: MarketBar): boolean {
  return left.time === right.time && left.open === right.open && left.high === right.high &&
    left.low === right.low && left.close === right.close &&
    (left.volume === right.volume || (left.volume === 0 && right.volume > 0)) && left.amount === right.amount;
}

const PRICE_FIELDS = ["open", "high", "low", "close"] as const;

function sameQuotedPrice(left: number, right: number): boolean {
  return left === right || (Number.isFinite(left) && Number.isFinite(right) &&
    left > 0 && right > 0 && left.toFixed(2) === right.toFixed(2));
}

function sameNikkeiBarAtQuotePrecision(
  saved: MarketBar, savedFeed: MarketSeries["source"],
  incoming: MarketBar, incomingFeed: MarketSeries["source"],
): boolean {
  if (saved.time !== incoming.time || saved.amount !== incoming.amount) return false;
  if (!PRICE_FIELDS.every(field => sameQuotedPrice(saved[field], incoming[field]))) return false;
  if (saved.volume === incoming.volume || (saved.volume === 0 && incoming.volume > 0)) return true;
  if (incoming.volume !== 0 || saved.volume <= 0) return false;

  const incomingSource = incoming.ohlcSource?.provider ?? incomingFeed;
  if (incomingSource === "nikkei") return true;
  // Older official gap fills lacked provenance. Recognize their decimal
  // prices against the published Yahoo encoding before retaining saved volume.
  return !incoming.ohlcSource && incomingSource === "yahoo" &&
    (saved.ohlcSource?.provider ?? savedFeed) === "yahoo" &&
    PRICE_FIELDS.some(field => incoming[field] !== saved[field]) &&
    PRICE_FIELDS.every(field => Number(incoming[field].toFixed(2)) === incoming[field] &&
      Math.fround(incoming[field]) === saved[field]);
}

function alignSeries(profile: ValidatedCycleStrategy, series: MarketSeries): MarketSeries {
  return alignCycleHistory(profile, series, false).series;
}

function alignCycleHistory(
  profile: ValidatedCycleStrategy, series: MarketSeries, allowRecentCorrections: boolean,
  verifiedDates?: ReadonlySet<string>,
): { series: MarketSeries; firstChangedTime: string | null } {
  const offset = series.bars.findIndex((bar) => bar.time === profile.series.bars[0]?.time);
  const bars = series.bars.slice(offset);
  if (offset < 0 || profile.series.priceAdjustment !== series.priceAdjustment) {
    throw new ValidatedCycleError("history", [profile.series.bars[0]!.time],
      offset < 0 ? "prefix" : "adjustment");
  }
  const preserved = [...profile.series.bars];
  const isNikkei = isNikkeiCycleInstrument(series.instrument);
  let firstChangedTime: string | null = null;
  for (const [index, bar] of profile.series.bars.entries()) {
    const incoming = bars[index];
    const matches = !!incoming && sameBar(bar, incoming);
    if (matches && bar.volume === incoming?.volume) continue;
    if (incoming && isNikkei && !matches &&
      sameNikkeiBarAtQuotePrecision(bar, profile.series.source, incoming, series.source)) continue;
    const verifiedPriceCorrection = isNikkei && verifiedDates?.has(bar.time) && incoming?.time === bar.time &&
      PRICE_FIELDS.some((field) => !sameQuotedPrice(bar[field], incoming[field]));
    if (allowRecentCorrections && (index >= profile.series.bars.length - 2 || verifiedPriceCorrection) && incoming?.time === bar.time &&
      (!matches || bar.volume !== incoming.volume)) {
      preserved[index] = incoming;
      firstChangedTime ??= bar.time;
      continue;
    }
    if (!matches) {
      const field = !incoming ? "missing" : bar.time !== incoming.time ? "time" :
        PRICE_FIELDS.find(field => isNikkei
          ? !sameQuotedPrice(bar[field], incoming[field])
          : bar[field] !== incoming[field]) ??
        (bar.amount !== incoming.amount ? "amount" : "volume");
      throw new ValidatedCycleError("history", [bar.time], field);
    }
  }
  if (bars.length > 10_000) throw new ValidatedCycleError("capacity");
  // Canonical history may fill a previously missing volume. Replay must still
  // use the account's frozen inputs, including volume-sensitive indicators.
  return { series: { ...series, bars: [...preserved, ...bars.slice(preserved.length)] }, firstChangedTime };
}

function compatibleCycleReport(
  previous: ValidatedCycleStrategy | undefined,
  series: MarketSeries,
  snapshots: StrategyCycleSelectionSnapshot[],
  startTime: string,
  settings: ValidatedCycleSettings,
): StrategyCycleRollingReport | undefined {
  if (previous?.report.checkpoint?.version !== 1 || previous.startTime !== startTime ||
    previous.series.priceAdjustment !== series.priceAdjustment ||
    JSON.stringify(previous.settings) !== JSON.stringify(settings)) return undefined;

  const changedBar = previous.series.bars.findIndex((bar, index) =>
    JSON.stringify(bar) !== JSON.stringify(series.bars[index]));
  const changedSnapshot = previous.snapshots.findIndex((snapshot, index) =>
    JSON.stringify(snapshot) !== JSON.stringify(snapshots[index]));
  const stableBars = changedBar < 0 ? previous.series.bars.length : changedBar;
  const stableSnapshots = changedSnapshot < 0 ? previous.snapshots.length : changedSnapshot;
  const stableThrough = series.bars[stableBars - 1]?.time;
  if (!stableThrough) return undefined;
  const report = previous.report;
  const matches = (time: string, decisionCount: number) =>
    time <= stableThrough && decisionCount <= stableSnapshots &&
    (!snapshots[decisionCount] || snapshots[decisionCount]!.decisionTime > time);
  if (matches(report.evaluationEndTime, report.decisionCount)) return report;
  const earlier = report.priorCloses?.findLast((close) =>
    close.checkpoint.version === 1 && matches(close.time, close.decisionCount));
  if (!earlier) return undefined;
  return {
    ...report,
    evaluationEndTime: earlier.time,
    decisionCount: earlier.decisionCount,
    conflictCount: earlier.conflictCount,
    rebalances: report.rebalances.slice(0, earlier.rebalanceCount),
    checkpoint: earlier.checkpoint,
    priorCloses: report.priorCloses?.filter((close) => close.time < earlier.time),
    ...(report.dayDiagnostics ? { dayDiagnostics: report.dayDiagnostics.filter(day => day.time <= earlier.time) } : {}),
  };
}

function replay(series: MarketSeries, snapshots: StrategyCycleSelectionSnapshot[], startTime: string,
  screeningWindow: number, settings: ValidatedCycleSettings, previous?: ValidatedCycleStrategy): StrategyCycleRollingReport {
  const start = series.bars.findIndex((bar) => bar.time === startTime);
  if (start < 0 || series.bars.length > 10_000 || snapshots.length > 10_000) {
    throw new ValidatedCycleError("capacity");
  }
  return buildStrategyCycleRollingReport(series.bars, snapshots, series.bars.length - start,
    screeningWindow, settings, snapshots.map((snapshot) => snapshot.decisionIndex),
    compatibleCycleReport(previous, series, snapshots, startTime, settings));
}

export function createValidatedCycleStrategy(series: MarketSeries, snapshots: StrategyCycleSelectionSnapshot[],
  sessions: number, window: number, settings: ValidatedCycleSettings, now = new Date(),
  previous?: ValidatedCycleStrategy): ValidatedCycleStrategy {
  const completed = completedNikkeiCycleSeries(series, now);
  if (completed.bars.length !== series.bars.length || series.bars.length > 10_000) {
    throw new ValidatedCycleError("history");
  }
  const selected = snapshots.filter((snapshot) => snapshot.screeningWindow === window)
    .sort((left, right) => left.decisionIndex - right.decisionIndex);
  const startTime = series.bars[series.bars.length - sessions]?.time ?? "";
  const schedule = buildStrategyCycleRollingSchedule(series.bars, sessions, window);
  const calendar = selected.map((snapshot) => snapshot.decisionIndex);
  const selectedDates = new Set(calendar);
  if (!schedule || schedule.decisionIndexes.some((index) => !selectedDates.has(index))) {
    throw new Error("Rolling cycle screening results are incomplete");
  }
  const report = buildStrategyCycleRollingReport(series.bars, selected, sessions, window, settings, calendar,
    compatibleCycleReport(previous, series, selected, startTime, settings));
  return structuredClone({ key: validatedCycleKey(series, window), version: 1,
    model: NIKKEI_CYCLE_MODEL, conflictPolicy: NIKKEI_CYCLE_CONFLICT_POLICY, revision: 0,
    screeningWindow: window, startTime: report.evaluationStartTime, series, settings,
    snapshots: selected, report, pending: null, provenance: "cycle-validation", updatedAt: now.toISOString() });
}

export function continueValidatedCycleStrategy(profile: ValidatedCycleStrategy, input: MarketSeries,
  selection: StrategyCycleSelectionSnapshot, provenance: string, now = new Date()): ValidatedCycleStrategy {
  if (profile.version !== 1 || profile.model !== NIKKEI_CYCLE_MODEL ||
    profile.conflictPolicy !== NIKKEI_CYCLE_CONFLICT_POLICY ||
    validatedCycleKey(input, selection.screeningWindow) !== profile.key) {
    throw new ValidatedCycleError("history");
  }
  const series = alignSeries(profile, input);
  const lastTime = profile.series.bars.at(-1)!.time;
  const additions = series.bars.filter((bar) => bar.time > lastTime);
  if (additions.length > 1) throw new ValidatedCycleError("gap", additions.slice(0, -1).map((bar) => bar.time));
  if (!additions.length) return profile;
  const decisionIndex = series.bars.length - 1;
  if (selection.decisionTime !== series.bars[decisionIndex]!.time) throw new ValidatedCycleError("history");
  const snapshot = structuredClone({ ...selection, decisionIndex });
  delete snapshot.plan.positionOverlay;
  const complete = completedNikkeiCycleSeries(series, now).bars.at(-1)?.time === snapshot.decisionTime;
  if (!complete) {
    const pending = { series, snapshot, provenance };
    if (JSON.stringify(pending) === JSON.stringify(profile.pending)) return profile;
    return { ...profile, pending, updatedAt: now.toISOString() };
  }
  const snapshots = [...profile.snapshots, snapshot];
  return { ...profile, series, snapshots, pending: null, provenance,
    report: replay(series, snapshots, profile.startTime, profile.screeningWindow, profile.settings, profile),
    updatedAt: now.toISOString() };
}

/**
 * Fast-forwards a validated cycle strategy across new completed Nikkei sessions
 * that are either non-decision strong-trend days or rule-locked decision days
 * (`wma-gate`, `stop-wait`, `early-stop`, `atr-shock`), without invoking the
 * 1.4M-candidate screening optimizer. Stops before the first unlocked decision day.
 */
export function advanceRuleLockedValidatedCycle(
  profile: ValidatedCycleStrategy,
  input: MarketSeries,
  formatLockLabel: (reason: CycleDecisionRuleLockReason) => string = (reason) =>
    DEFAULT_CYCLE_RULE_LOCK_LABELS[reason],
  now = new Date(),
): ValidatedCycleStrategy {
  if (
    profile.version !== 1 ||
    profile.model !== NIKKEI_CYCLE_MODEL ||
    profile.conflictPolicy !== NIKKEI_CYCLE_CONFLICT_POLICY ||
    validatedCycleKey(input, profile.screeningWindow) !== profile.key
  ) {
    throw new ValidatedCycleError("history");
  }
  const aligned = alignSeries(profile, input);
  const completed = completedNikkeiCycleSeries(aligned, now);
  if (completed.bars.length <= profile.series.bars.length) return profile;
  const overlayOptions = normalizeSmaPositionOverlay(profile.settings.positionOverlay);
  const startIndex = completed.bars.findIndex((bar) => bar.time === profile.startTime);
  if (startIndex < 0) throw new ValidatedCycleError("history");
  const snapshots = [...profile.snapshots];
  let priorReport: StrategyCycleRollingReport | undefined = compatibleCycleReport(
    profile,
    completed,
    snapshots,
    profile.startTime,
    profile.settings,
  );
  let advancedEndIndex = profile.series.bars.length - 1;
  for (let index = profile.series.bars.length; index < completed.bars.length; index += 1) {
    if (!shouldScreenStrategyCycleAtIndex(completed.bars, index)) {
      advancedEndIndex = index;
      continue;
    }
    if (!overlayOptions) break;
    priorReport = buildStrategyCycleRollingReport(
      completed.bars,
      snapshots,
      completed.bars.length - startIndex,
      profile.screeningWindow,
      profile.settings,
      snapshots.map((item) => item.decisionIndex),
      priorReport,
      index - 1,
    );
    const probe = new SmaPositionOverlay(completed.bars, overlayOptions, 0, 1);
    if (priorReport.checkpoint?.currentOverlay) {
      probe.restore(priorReport.checkpoint.currentOverlay);
    }
    const reason = probe.cycleDecisionRuleLockAt(index);
    if (!reason) break;
    snapshots.push(
      createRuleLockedCycleSnapshot(
        index,
        completed.bars[index]!.time,
        profile.screeningWindow,
        reason,
        formatLockLabel(reason),
      ),
    );
    advancedEndIndex = index;
  }
  if (advancedEndIndex < profile.series.bars.length) return profile;
  const advancedSeries: MarketSeries = {
    ...completed,
    bars: completed.bars.slice(0, advancedEndIndex + 1),
  };
  return {
    ...profile,
    series: advancedSeries,
    snapshots,
    pending: null,
    provenance: "cycle-rule-locked",
    report: replay(
      advancedSeries,
      snapshots,
      profile.startTime,
      profile.screeningWindow,
      profile.settings,
      profile,
    ),
    updatedAt: now.toISOString(),
  };
}

export function mergeValidatedCycleRepair(
  previous: ValidatedCycleStrategy, repaired: ValidatedCycleStrategy, allowRecentCorrections = false,
  verifiedDates?: ReadonlySet<string>,
): ValidatedCycleStrategy {
  if (previous.key !== repaired.key) throw new ValidatedCycleError("history");
  const lastTime = previous.series.bars.at(-1)!.time;
  const repairedLastTime = repaired.series.bars.at(-1)!.time;
  if (repairedLastTime < lastTime || (!allowRecentCorrections && repairedLastTime === lastTime)) return previous;
  const { series, firstChangedTime } = alignCycleHistory(previous, repaired.series, allowRecentCorrections, verifiedDates);
  if (!firstChangedTime && repairedLastTime === lastTime) return previous;
  const affected = (time: string) => firstChangedTime ? time >= firstChangedTime : time > lastTime;
  const positions = new Map(series.bars.map((bar, index) => [bar.time, index]));
  const replacementDates = new Set(repaired.snapshots.map((snapshot) => snapshot.decisionTime));
  const missing = series.bars.filter((bar) => bar.time >= previous.startTime && affected(bar.time) &&
    (bar.time < repaired.startTime ||
      ((bar.time === previous.startTime || shouldScreenStrategyCycleAtIndex(series.bars, positions.get(bar.time)!)) &&
        !replacementDates.has(bar.time))));
  if (missing.length) throw new ValidatedCycleError("gap", missing.map((bar) => bar.time));
  const additions = repaired.snapshots.filter((snapshot) =>
    snapshot.decisionTime >= previous.startTime && affected(snapshot.decisionTime))
    .map((snapshot) => ({ ...snapshot, decisionIndex: positions.get(snapshot.decisionTime)! }));
  const snapshots = [...previous.snapshots.filter((snapshot) => !affected(snapshot.decisionTime)), ...additions];
  const readyReport = compatibleCycleReport(repaired, series, snapshots, previous.startTime, previous.settings);
  const report = readyReport?.evaluationEndTime === repairedLastTime ? readyReport
    : replay(series, snapshots, previous.startTime, previous.screeningWindow, previous.settings, previous);
  return { ...previous, series, snapshots, pending: null, provenance: "cycle-validation-repair",
    report, updatedAt: repaired.updatedAt };
}
