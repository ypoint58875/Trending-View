import { validatedCycleFocusRange } from "@/lib/analysis/validated-cycle-strategy";
import { useMemo } from "react";
import type { ChartStrategyConfiguration } from "../components/PriceChart";
import { zhCN as copy } from "../i18n/zh-CN";
import {
  runAllocationBacktest, runBacktest, type AllocationBacktestResult, type BacktestResult,
} from "@/lib/analysis/backtest";
import {
  STRATEGY_SLOTS, buildLiveAllocationGuidance, buildStrategyPlanTimeline,
  type StrategyAllocationPlan,
} from "@/lib/analysis/strategy-combinations";
import {
  resolveTradingSessionRange, resolveTrailingTradingSessionRange, type ScreeningDateWindow,
} from "@/lib/analysis/screening-validation";
import { SAVED_BACKTEST_ROLLING_SESSIONS } from "@/lib/analysis/saved-backtests";
import { buildLiveStrategyGuidance } from "@/lib/analysis/live-guidance";
import {
  buildAllocationTradeMarkers, buildTradeMarkers, type TradeMarkers,
} from "@/lib/analysis/trade-markers";
import { encompassingScreeningWindow } from "@/lib/analysis/screening-chart";
import { analyzeStrategyStability } from "@/lib/analysis/stability";
import { summarizeMarketSourceHealth } from "@/lib/market/source-health";
import {
  activeMovingAverageSlopeFilter, strategyPlanRequiresVolume, strategyPlanEntryFilter,
  updateTimeFormatter, cacheTimeFormatter, HISTORICAL_EXECUTION_POLICY,
  runStrategyPlanRangeBacktest, chartStrategyLineLabels,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";

export function useStrategyAnalysis(
  researchState: ReturnType<typeof useResearchState>,
) {
  const {
    series, temporaryQuote, strategyAId, strategyBId, strategyCId, strategyAAllocationPercent,
    strategyBAllocationPercent, strategyCAllocationPercent, strategyAParameters,
    strategyBParameters, strategyCParameters, tacticalAllocationMode, strategyAEntryFilterDraft,
    strategyBEntryFilterDraft, strategyCEntryFilterDraft, smaOverlay, reliableVolume, startDate,
    endDate, appliedStrategyPlan, appliedChartRange, activeValidated, cachedPreviewAt,
    sourceHealth, initialCash, commissionPercent, slippagePercent, researchInterval,
  } = researchState;
  const latest = series?.bars.at(-1);
  const previous = series?.bars.at(-2);
  const comparisonPrice =
    previous?.close ?? series?.previousClose ?? latest?.open ?? 0;
  const displayedPrice = temporaryQuote?.price ?? latest?.close;
  const priceChange =
    displayedPrice === undefined ? 0 : displayedPrice - comparisonPrice;
  const priceChangePercent =
    comparisonPrice === 0 ? 0 : (priceChange / comparisonPrice) * 100;
  const strategyPlan = useMemo<StrategyAllocationPlan | null>(() => {
    if (!strategyAId && !strategyBId && !strategyCId) return null;
    const selectedCount = [strategyAId, strategyBId, strategyCId].filter(
      Boolean,
    ).length;
    const rawAllocations = [
      strategyAId ? strategyAAllocationPercent : 0,
      strategyBId ? strategyBAllocationPercent : 0,
      strategyCId ? strategyCAllocationPercent : 0,
    ].map((allocation) => Math.min(Math.max(allocation / 100, 0), 1));
    const allocationTotal = rawAllocations.reduce(
      (sum, allocation) => sum + allocation,
      0,
    );
    const allocationFor = (index: number) =>
      selectedCount === 1
        ? rawAllocations[index] > 0
          ? 1
          : 0
        : allocationTotal > 0
          ? rawAllocations[index] / allocationTotal
          : 0;
    return {
      strategyA: strategyAId
        ? {
            strategyId: strategyAId,
            parameters: strategyAParameters,
          }
        : null,
      strategyB: strategyBId
        ? {
            strategyId: strategyBId,
            parameters: strategyBParameters,
          }
        : null,
      strategyC: strategyCId
        ? {
            strategyId: strategyCId,
            parameters: strategyCParameters,
          }
        : null,
      strategyAAllocation: allocationFor(0),
      strategyBAllocation: allocationFor(1),
      strategyCAllocation: allocationFor(2),
      tacticalMode: tacticalAllocationMode,
      strategyAEntryFilter: activeMovingAverageSlopeFilter(
        strategyAEntryFilterDraft,
      ),
      strategyBEntryFilter: activeMovingAverageSlopeFilter(
        strategyBEntryFilterDraft,
      ),
      strategyCEntryFilter: activeMovingAverageSlopeFilter(
        strategyCEntryFilterDraft,
      ),
      positionOverlay: smaOverlay.settings,
    };
  }, [
    strategyAParameters,
    strategyAAllocationPercent,
    strategyAId,
    strategyBParameters,
    strategyBAllocationPercent,
    strategyBId,
    strategyCParameters,
    strategyCAllocationPercent,
    strategyCId,
    strategyAEntryFilterDraft,
    strategyBEntryFilterDraft,
    strategyCEntryFilterDraft,
    tacticalAllocationMode,
    smaOverlay.settings,
  ]);
  const singleSelection =
    strategyPlan &&
    [
      strategyPlan.strategyA,
      strategyPlan.strategyB,
      strategyPlan.strategyC ?? null,
    ].filter(Boolean).length === 1
      ? (strategyPlan.strategyA ??
        strategyPlan.strategyB ??
        strategyPlan.strategyC ??
        null)
      : null;
  const strategyPlanVolumeUnavailable = Boolean(
    strategyPlan && !reliableVolume && strategyPlanRequiresVolume(strategyPlan),
  );
  const usesSingleFullAllocation =
    Boolean(singleSelection) &&
    (strategyPlan?.strategyA
      ? strategyPlan.strategyAAllocation === 1
      : strategyPlan?.strategyB
        ? strategyPlan.strategyBAllocation === 1
        : strategyPlan?.strategyCAllocation === 1);
  const activeStrategyTimeline = useMemo(() => {
    if (
      !series?.bars.length ||
      !strategyPlan ||
      strategyPlanVolumeUnavailable
    ) {
      return null;
    }
    try {
      return buildStrategyPlanTimeline(series.bars, strategyPlan, {
        startTime: startDate || series.bars[0].time,
        endTime: endDate || series.bars.at(-1)!.time,
      });
    } catch {
      return null;
    }
  }, [
    endDate,
    series,
    startDate,
    strategyPlan,
    strategyPlanVolumeUnavailable,
  ]);
  const relativeLongStrategy = activeStrategyTimeline?.relativeLongStrategy;
  const appliedSelections = appliedStrategyPlan
    ? STRATEGY_SLOTS.flatMap((slot) => {
        const selection = appliedStrategyPlan[slot] ?? null;
        return selection ? [{ slot, selection }] : [];
      })
    : [];
  const appliedSingleLeg =
    appliedSelections.length === 1 ? appliedSelections[0] : null;
  const appliedSingleSelection = appliedSingleLeg?.selection ?? null;
  const appliedSingleSlot = appliedSingleLeg?.slot ?? null;
  const appliedUsesSingleFullAllocation =
    Boolean(appliedSingleSelection) &&
    Boolean(
      appliedStrategyPlan &&
        appliedSingleLeg &&
        appliedStrategyPlan[`${appliedSingleLeg.slot}Allocation`] === 1,
    );
  const appliedChartWindows = useMemo<ScreeningDateWindow[]>(() => {
    if (!series?.bars.length) return [];
    if (appliedChartRange.kind === "saved-recent") {
      const range = resolveTrailingTradingSessionRange(
        series.bars,
        SAVED_BACKTEST_ROLLING_SESSIONS,
      );
      return range
        ? [{ startTime: range.startTime, endTime: range.endTime }]
        : [];
    }
    const requestedWindows =
      appliedChartRange.kind === "screening"
        ? appliedChartRange.windows
        : [
            {
              startTime: startDate || series.bars[0].time,
              endTime: endDate || series.bars.at(-1)!.time,
            },
          ];
    return requestedWindows.flatMap((window) => {
      const range = resolveTradingSessionRange(
        series.bars,
        window.startTime,
        window.endTime,
      );
      return range
        ? [{ startTime: range.startTime, endTime: range.endTime }]
        : [];
    });
  }, [appliedChartRange, endDate, series, startDate]);
  const appliedChartFocusRange =
    activeValidated && series ? validatedCycleFocusRange(activeValidated, series.bars) : appliedChartRange.kind === "screening" || appliedChartRange.kind === "saved-recent"
      ? encompassingScreeningWindow(appliedChartWindows)
      : null;
  const primaryAppliedChartWindow = appliedChartWindows.at(-1) ?? null;
  const appliedStrategyPlanVolumeUnavailable = Boolean(
    appliedStrategyPlan &&
      !reliableVolume &&
      strategyPlanRequiresVolume(appliedStrategyPlan),
  );
  const appliedStrategyTimeline = useMemo(() => {
    if (
      !series?.bars.length ||
      !appliedStrategyPlan ||
      appliedStrategyPlanVolumeUnavailable
    ) {
      return null;
    }
    try {
      return buildStrategyPlanTimeline(series.bars, appliedStrategyPlan, {
        startTime:
          primaryAppliedChartWindow?.startTime ?? series.bars[0].time,
        endTime:
          primaryAppliedChartWindow?.endTime ?? series.bars.at(-1)!.time,
      });
    } catch {
      return null;
    }
  }, [
    appliedStrategyPlan,
    appliedStrategyPlanVolumeUnavailable,
    primaryAppliedChartWindow,
    series,
  ]);
  const appliedRelativeLongStrategy =
    appliedStrategyTimeline?.relativeLongStrategy;
  const liveGuidance = useMemo(() => {
    if (
      !series?.bars.length ||
      !appliedStrategyPlan ||
      appliedStrategyPlanVolumeUnavailable
    ) {
      return null;
    }
    try {
      const allocation = buildLiveAllocationGuidance(
        series.bars,
        appliedStrategyPlan,
        {
          startTime: startDate || series.bars[0].time,
          endTime: endDate || series.bars.at(-1)!.time,
        },
        series.latestBarStatus,
      );
      const exact =
        appliedUsesSingleFullAllocation && appliedSingleSelection
          ? buildLiveStrategyGuidance(
              series.bars,
              appliedSingleSelection.strategyId,
              appliedSingleSelection.parameters,
              series.latestBarStatus,
              strategyPlanEntryFilter(
                appliedStrategyPlan,
                appliedSingleSlot!,
              ),
            )
          : null;
      const orderPrices = STRATEGY_SLOTS.map((slot) => ({
        slot,
        selection: appliedStrategyPlan[slot] ?? null,
      })).flatMap((item) => {
        if (!item.selection) return [];
        const guidance = buildLiveStrategyGuidance(
          series.bars,
          item.selection.strategyId,
          item.selection.parameters,
          series.latestBarStatus,
          strategyPlanEntryFilter(
            appliedStrategyPlan,
            item.slot,
          ),
        );
        if (
          !guidance ||
          (guidance.executionMode !== "intrabar-order" &&
            guidance.pendingNextOpenAction === null) ||
          (guidance.todayEntryPrice === null &&
            guidance.todayExitPrice === null &&
            guidance.pendingNextOpenAction === null)
        ) {
          return [];
        }
        return [
          {
            slot: item.slot.slice(-1).toUpperCase(),
            entryPrice: guidance.todayEntryPrice,
            exitPrice: guidance.todayExitPrice,
            pendingNextOpenAction: guidance.pendingNextOpenAction,
            entryBlockedByFilter: guidance.entryBlockedByFilter,
          },
        ];
      });
      const exactAction = exact
        ? (exact.pendingNextOpenAction ?? exact.action)
        : ("wait" as const);
      const exactAllocation = exact
        ? {
            action:
              exactAction === "buy"
                ? ("increase" as const)
                : exactAction === "sell"
                  ? ("reduce" as const)
                  : exactAction,
            previousAllocation:
              exactAction === "buy" || exactAction === "wait" ? 0 : 1,
            targetAllocation:
              exactAction === "buy" || exactAction === "hold" ? 1 : 0,
          }
        : null;
      return allocation
        ? {
            ...(exactAllocation ?? allocation),
            barTime: exact?.barTime ?? series.bars.at(-1)?.time ?? "",
            executionMode:
              (exact?.pendingNextOpenAction
                ? ("next-open" as const)
                : exact?.executionMode) ??
              (orderPrices.length > 0
                ? ("hybrid-plan" as const)
                : "next-open"),
            triggerPrice: exact?.triggerPrice ?? null,
            orderPrices,
            entryBlockedByFilter: Boolean(
              exact?.entryBlockedByFilter ||
                orderPrices.some((order) => order.entryBlockedByFilter),
            ),
          }
        : null;
    } catch {
      return null;
    }
  }, [
    appliedSingleSelection,
    appliedSingleSlot,
    appliedStrategyPlan,
    appliedStrategyPlanVolumeUnavailable,
    appliedUsesSingleFullAllocation,
    endDate,
    series,
    startDate,
  ]);
  const lastUpdated = series?.fetchedAt
    ? updateTimeFormatter.format(new Date(series.fetchedAt))
    : copy.common.unavailable;
  const cachedPreviewTime =
    cachedPreviewAt === null
      ? null
      : cacheTimeFormatter.format(new Date(cachedPreviewAt));
  const sourceHealthSummary = sourceHealth
    .map((record) => {
      const quality = record.quality;
      const rolling = summarizeMarketSourceHealth(record);
      const rollingAvailability = (
        window: typeof rolling.sevenDays,
      ) =>
        window.availabilityPercent === null
          ? copy.common.unavailable
          : `${window.availabilityPercent.toFixed(1)}%`;
      const details = [
        `${copy.chart.availability7Days} ${rollingAvailability(
          rolling.sevenDays,
        )}`,
        `${copy.chart.availability30Days} ${rollingAvailability(
          rolling.thirtyDays,
        )}`,
        `${copy.chart.latency} ${Math.round(record.averageLatencyMs)} ms`,
      ];
      if (rolling.demotedAt) {
        details.push(copy.chart.temporarilyDemoted);
      }
      if (quality?.missingDatePercent !== null && quality) {
        details.push(
          `${copy.chart.dateGaps} ${quality.missingDatePercent.toFixed(2)}%`,
        );
      }
      if (quality?.meanCloseErrorPercent !== null && quality) {
        details.push(
          `${copy.chart.closeError} ${quality.meanCloseErrorPercent.toFixed(2)}%`,
        );
      }
      if (
        quality?.volumeCoveragePercent !== undefined &&
        quality.volumeCoveragePercent !== null
      ) {
        details.push(
          `${copy.marketStats.volume} ${quality.volumeCoveragePercent.toFixed(1)}%`,
        );
      }
      if (record.lastErrorCode) {
        const translatedError =
          copy.errors[
            record.lastErrorCode as keyof typeof copy.errors
          ] ?? record.lastErrorCode;
        details.push(
          `${copy.chart.lastSourceError} ${translatedError}`,
        );
      }
      return `${copy.sources[record.provider]}: ${details.join(" · ")}`;
    })
    .join("\n");
  const credentialIssueCount = sourceHealth.filter(
    (record) =>
      record.lastErrorCode === "PROVIDER_CREDENTIAL_INVALID",
  ).length;

  const backtest = useMemo<
    BacktestResult | AllocationBacktestResult | null
  >(() => {
    if (
      !series?.bars.length ||
      !startDate ||
      !endDate ||
      !strategyPlan ||
      strategyPlanVolumeUnavailable
    ) {
      return null;
    }
    try {
      const settings = {
        positionOverlay: strategyPlan.positionOverlay,
        initialCash,
        commissionRate: commissionPercent / 100,
        slippageRate: slippagePercent / 100,
        startTime: startDate,
        endTime: endDate,
        interval: researchInterval,
        executionPolicy: HISTORICAL_EXECUTION_POLICY,
        entryFilter: strategyPlan.strategyA
          ? strategyPlanEntryFilter(strategyPlan, "strategyA")
          : strategyPlanEntryFilter(strategyPlan, "strategyB"),
      } as const;
      if (usesSingleFullAllocation && singleSelection) {
        return runBacktest(
          series.bars,
          singleSelection.strategyId,
          singleSelection.parameters,
          settings,
        );
      }
      const timeline =
        activeStrategyTimeline ??
        buildStrategyPlanTimeline(series.bars, strategyPlan, {
          startTime: startDate,
          endTime: endDate,
        });
      return runAllocationBacktest(
        series.bars,
        timeline.target,
        settings,
        timeline.signalEvents,
        timeline.intrabarExecutions,
      );
    } catch {
      return null;
    }
  }, [
    commissionPercent,
    endDate,
    initialCash,
    series,
    singleSelection,
    slippagePercent,
    startDate,
    activeStrategyTimeline,
    researchInterval,
    strategyPlan,
    strategyPlanVolumeUnavailable,
    usesSingleFullAllocation,
  ]);
  const appliedBacktests = useMemo<
    Array<BacktestResult | AllocationBacktestResult>
  >(() => {
    if (
      !series?.bars.length ||
      !appliedStrategyPlan ||
      appliedStrategyPlanVolumeUnavailable ||
      appliedChartWindows.length === 0
    ) {
      return [];
    }
    return appliedChartWindows.flatMap((window) => {
      try {
        return [
          runStrategyPlanRangeBacktest(
            series.bars,
            appliedStrategyPlan,
            {
              initialCash,
              commissionRate: commissionPercent / 100,
              slippageRate: slippagePercent / 100,
              startTime: window.startTime,
              endTime: window.endTime,
              interval: researchInterval,
              executionPolicy: HISTORICAL_EXECUTION_POLICY,
              entryFilter: appliedStrategyPlan.strategyA
                ? strategyPlanEntryFilter(
                    appliedStrategyPlan,
                    "strategyA",
                  )
                : strategyPlanEntryFilter(
                    appliedStrategyPlan,
                    "strategyB",
                  ),
            },
          ),
        ];
      } catch {
        return [];
      }
    });
  }, [
    appliedChartWindows,
    appliedStrategyPlan,
    appliedStrategyPlanVolumeUnavailable,
    commissionPercent,
    initialCash,
    researchInterval,
    series,
    slippagePercent,
  ]);
  const appliedBacktest = appliedBacktests.at(-1) ?? null;
  const savedShortcutRange = useMemo(() => {
    if (!series?.bars.length) return null;
    return resolveTrailingTradingSessionRange(
      series.bars,
      SAVED_BACKTEST_ROLLING_SESSIONS,
    );
  }, [series]);
  const savedShortcutBacktest = useMemo<
    BacktestResult | AllocationBacktestResult | null
  >(() => {
    if (
      !series?.bars.length ||
      !savedShortcutRange ||
      !appliedStrategyPlan ||
      appliedStrategyPlanVolumeUnavailable
    ) {
      return null;
    }
    try {
      return runStrategyPlanRangeBacktest(
        series.bars,
        appliedStrategyPlan,
        {
          initialCash,
          commissionRate: commissionPercent / 100,
          slippageRate: slippagePercent / 100,
          startTime: savedShortcutRange.startTime,
          endTime: savedShortcutRange.endTime,
          interval: researchInterval,
          executionPolicy: HISTORICAL_EXECUTION_POLICY,
          entryFilter: appliedStrategyPlan.strategyA
            ? strategyPlanEntryFilter(appliedStrategyPlan, "strategyA")
            : strategyPlanEntryFilter(appliedStrategyPlan, "strategyB"),
        },
      );
    } catch {
      return null;
    }
  }, [
    appliedStrategyPlan,
    appliedStrategyPlanVolumeUnavailable,
    commissionPercent,
    initialCash,
    researchInterval,
    savedShortcutRange,
    series,
    slippagePercent,
  ]);

  const stability = useMemo(() => {
    if (
      !series?.bars.length ||
      !startDate ||
      !endDate ||
      !strategyPlan ||
      strategyPlanVolumeUnavailable ||
      !singleSelection ||
      !usesSingleFullAllocation
    ) {
      return null;
    }
    try {
      const analysis = analyzeStrategyStability(
        series.bars,
        singleSelection.strategyId,
        singleSelection.parameters,
        {
          positionOverlay: strategyPlan.positionOverlay,
          initialCash,
          commissionRate: commissionPercent / 100,
          slippageRate: slippagePercent / 100,
          startTime: startDate,
          endTime: endDate,
          interval: researchInterval,
          executionPolicy: HISTORICAL_EXECUTION_POLICY,
          entryFilter: strategyPlan.strategyA
            ? strategyPlanEntryFilter(strategyPlan, "strategyA")
            : strategyPlanEntryFilter(strategyPlan, "strategyB"),
        },
      );
      return analysis;
    } catch {
      return null;
    }
  }, [
    commissionPercent,
    endDate,
    initialCash,
    researchInterval,
    series,
    singleSelection,
    slippagePercent,
    startDate,
    strategyPlan,
    strategyPlanVolumeUnavailable,
    usesSingleFullAllocation,
  ]);
  const stabilityNearby = stability?.nearby ?? null;
  const stabilityState = !stability
    ? "unavailable"
    : !stability.evidence.sufficient
      ? "insufficient"
      : stabilityNearby?.stable
        ? "stable"
        : "sensitive";
  const strategyConfigurations = useMemo<
    readonly ChartStrategyConfiguration[]
  >(
    () =>
      appliedStrategyPlan && !appliedStrategyPlanVolumeUnavailable
        ? STRATEGY_SLOTS.flatMap((slot) => {
            if (slot === appliedRelativeLongStrategy) return [];
            const selection = appliedStrategyPlan[slot] ?? null;
            return (
            selection
              ? [
                  {
                    id: selection.strategyId,
                    parameters: selection.parameters,
                    lineLabels: chartStrategyLineLabels(
                      selection.strategyId,
                      "short",
                    ),
                  },
                ]
              : []
            );
          })
        : [],
    [
      appliedRelativeLongStrategy,
      appliedStrategyPlan,
      appliedStrategyPlanVolumeUnavailable,
    ],
  );
  const activeValidatedTradeMarkers = useMemo(
    () =>
      activeValidated
        ? buildAllocationTradeMarkers(activeValidated.report.rebalances)
        : undefined,
    [activeValidated],
  );
  const appliedTradeMarkers = useMemo<TradeMarkers | undefined>(() => {
    if (appliedBacktests.length === 0) return undefined;
    return appliedBacktests.reduce<TradeMarkers>(
      (combined, result) => {
        const markers =
          "rebalances" in result
            ? buildAllocationTradeMarkers(
                result.rebalances,
                result.openingPosition,
              )
            : buildTradeMarkers(result.trades, result.openPosition);
        combined.buys.push(...markers.buys);
        combined.sells.push(...markers.sells);
        combined.rangeExits.push(...markers.rangeExits);
        return combined;
      },
      { buys: [], sells: [], rangeExits: [] },
    );
  }, [appliedBacktests]);

  return {
    strategyPlan, savedShortcutBacktest, savedShortcutRange, relativeLongStrategy,
    appliedRelativeLongStrategy, displayedPrice, priceChange, priceChangePercent, latest,
    sourceHealthSummary, credentialIssueCount, lastUpdated, appliedBacktest,
    activeValidatedTradeMarkers, appliedTradeMarkers, appliedChartFocusRange,
    strategyConfigurations, cachedPreviewTime, strategyPlanVolumeUnavailable, backtest,
    liveGuidance, stabilityState, stability, stabilityNearby, usesSingleFullAllocation,
  };
}
