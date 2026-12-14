import { type ValidatedCycleStrategy } from "@/lib/analysis/validated-cycle-strategy";
import { useEffect, useMemo } from "react";
import { zhCN as copy } from "../i18n/zh-CN";
import { type AllocationBacktestResult, type BacktestResult } from "@/lib/analysis/backtest";
import { screeningObjectiveValue } from "@/lib/analysis/screening";
import { type StrategyId } from "@/lib/analysis/strategies";
import {
  STRATEGY_SLOTS, buildLiveAllocationGuidance, buildStrategyPlanTimeline, type StrategySlot,
} from "@/lib/analysis/strategy-combinations";
import {
  DEFAULT_SAMPLE_VALIDATION_SESSIONS, resolveScreeningProgressBarState,
  resolveTradingSessionRange, resolveTrailingTradingSessionRange,
  type ScreeningCandidateReference, type ScreeningCombinationResult, type ScreeningSingleResult,
} from "@/lib/analysis/screening-validation";
import {
  combinationScreeningResultPlan as combinationResultPlan,
  singleScreeningResultPlan as singleResultPlan,
} from "@/lib/analysis/screening-plan";
import { fingerprintMarketSeries } from "@/lib/analysis/screening-runs";
import {
  DEFAULT_STRATEGY_SHORTLIST_DEPUTY_COUNT, selectStrategyShortlist,
} from "@/lib/analysis/strategy-shortlist";
import {
  buildStrategyConsensusAdvice, type StrategyConsensusEvidence,
} from "@/lib/analysis/strategy-consensus";
import {
  SAVED_BACKTEST_ROLLING_SESSIONS, findStrategyShortcutMatch, savedBacktestInstrumentKey,
} from "@/lib/analysis/saved-backtests";
import { buildLiveStrategyGuidance } from "@/lib/analysis/live-guidance";
import { resolveScreeningResultChartWindows } from "@/lib/analysis/screening-chart";
import type { MarketSeries } from "@/lib/market/types";
import { canonicalMarketInstrumentKey } from "@/lib/market/canonical";
import { assessMarketVolumeCoverage } from "@/lib/market/quality";
import {
  strategyPlanRequiresVolume, runStrategyPlanRangeBacktest, HISTORICAL_EXECUTION_POLICY,
  strategyPlanEntryFilter, strategyPlanDisplayName, strategyPlanPresentation,
  combinationResultSlotData,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useStrategyAnalysis } from "./useStrategyAnalysis";
import type { useStrategyActions } from "./useStrategyActions";
import type { useScreeningActions } from "./useScreeningActions";

export function useResearchResults(
  researchState: ReturnType<typeof useResearchState>,
  strategyAnalysis: ReturnType<typeof useStrategyAnalysis>,
  strategyActions: ReturnType<typeof useStrategyActions>,
  screeningActions: ReturnType<typeof useScreeningActions>,
) {
  const {
    series, screeningCustomRange, startDate, endDate, instrument, setActiveValidatedKey,
    setValidatedChartOpenRevision, sampleValidationPeriods, sharedRangeRef,
    sharedRangeSessionsRef, setStartDate, setEndDate, setSampleValidationPeriods,
    savedBacktestGroups, refreshedShortcutMarkets, savedBacktests, savedBacktestRollingSyncRef,
    setSavedBacktests, setSavedBacktestsError, screening, researchInterval, screenResults,
    combinationResults, screenResultsObjective, screenProgress, validationProgress,
    shortcutBatchProgress, appliedStrategyPlan, shortcutRefreshProgress,
    shortcutRefreshCoolingDown, chartResultGroupKey, chartResultIndex, setChartResultGroupKey,
    setChartResultIndex, validationReport,
  } = researchState;
  const {
    strategyPlan, relativeLongStrategy, appliedRelativeLongStrategy,
  } = strategyAnalysis;
  const {
    applySingleStrategy, applyCombinationResult,
  } = strategyActions;
  const {
    chooseInstrument,
  } = screeningActions;
  const minDate = series?.bars.length ? series.bars[0].time : "";
  const maxDate = series?.bars.length
    ? series.bars[series.bars.length - 1].time
    : "";
  const screeningRangeSessions = series?.bars.length
    ? (resolveTradingSessionRange(
        series.bars,
        screeningCustomRange.startTime || startDate,
        screeningCustomRange.endTime || endDate || maxDate,
      )?.sessions ?? 0)
    : 0;
  const activeInstrument = series?.instrument ?? instrument;
  const activeInstrumentKey = savedBacktestInstrumentKey(activeInstrument);
  const openValidatedCycle = (record: ValidatedCycleStrategy) => {
    if (canonicalMarketInstrumentKey(activeInstrument) !== canonicalMarketInstrumentKey(record.series.instrument)) {
      chooseInstrument(record.series.instrument);
    }
    setActiveValidatedKey(record.key);
    setValidatedChartOpenRevision((current) => current + 1);
  };
  const sharedRangeSessions =
    sampleValidationPeriods[0]?.sessions ??
    DEFAULT_SAMPLE_VALIDATION_SESSIONS;
  const maximumSharedRangeSessions = Math.max(
    3,
    series?.bars.length ?? DEFAULT_SAMPLE_VALIDATION_SESSIONS,
  );
  const applySharedTradingSessionRange = (
    range: ReturnType<typeof resolveTradingSessionRange>,
  ) => {
    if (!range) return;
    const normalizedRange =
      range.sessions >= 3 || !series?.bars.length
        ? range
        : resolveTrailingTradingSessionRange(
            series.bars,
            3,
            range.endTime,
          );
    if (!normalizedRange) return;
    sharedRangeRef.current = {
      startDate: normalizedRange.startTime,
      endDate: normalizedRange.endTime,
    };
    sharedRangeSessionsRef.current = normalizedRange.sessions;
    setStartDate(normalizedRange.startTime);
    setEndDate(normalizedRange.endTime);
    setSampleValidationPeriods([
      { sessions: normalizedRange.sessions, weight: 100 },
    ]);
  };
  const updateSharedRangeFromDates = (
    nextStartDate: string,
    nextEndDate: string,
  ) => {
    if (!series?.bars.length) return;
    applySharedTradingSessionRange(
      resolveTradingSessionRange(
        series.bars,
        nextStartDate,
        nextEndDate,
      ),
    );
  };
  const updateSharedRangeFromSessions = (requestedSessions: number) => {
    const sessions = Math.min(
      Math.max(
        Number.isFinite(requestedSessions)
          ? Math.floor(requestedSessions)
          : DEFAULT_SAMPLE_VALIDATION_SESSIONS,
        3,
      ),
      maximumSharedRangeSessions,
    );
    sharedRangeSessionsRef.current = sessions;
    if (!series?.bars.length) {
      setSampleValidationPeriods([{ sessions, weight: 100 }]);
      return;
    }
    applySharedTradingSessionRange(
      resolveTrailingTradingSessionRange(
        series.bars,
        sessions,
        endDate || maxDate,
      ),
    );
  };
  const savedBacktestRollingGroups = useMemo(() => {
    const groups: Array<{
      instrumentKey: string;
      marketSeries: MarketSeries;
      rollingRange: {
        startTime: string;
        endTime: string;
      };
      evaluations: Array<{
        id: number;
        performance: BacktestResult | AllocationBacktestResult;
        relativeLongStrategy: StrategySlot | null;
      }>;
    }> = [];
    for (const group of savedBacktestGroups) {
      const marketSeries =
        group.key === activeInstrumentKey
          ? series
          : refreshedShortcutMarkets.get(group.key)
              ?.displayedSeries ?? null;
      if (!marketSeries?.bars.length) continue;
      const rollingRange = resolveTrailingTradingSessionRange(
        marketSeries.bars,
        SAVED_BACKTEST_ROLLING_SESSIONS,
      );
      if (!rollingRange || rollingRange.sessions < 3) continue;
      const evaluations: Array<{
        id: number;
        performance: BacktestResult | AllocationBacktestResult;
        relativeLongStrategy: StrategySlot | null;
      }> = [];
      const marketHasReliableVolume = assessMarketVolumeCoverage(
        marketSeries.bars,
      ).reliable;
      for (const saved of group.records) {
        if (
          saved.interval !== marketSeries.interval ||
          !marketHasReliableVolume &&
          strategyPlanRequiresVolume(saved.plan)
        ) {
          continue;
        }
        try {
          evaluations.push({
            id: saved.id,
            relativeLongStrategy: buildStrategyPlanTimeline(
              marketSeries.bars,
              saved.plan,
              {
                startTime: rollingRange.startTime,
                endTime: rollingRange.endTime,
              },
            ).relativeLongStrategy,
            performance: runStrategyPlanRangeBacktest(
              marketSeries.bars,
              saved.plan,
              {
                initialCash: saved.initialCash,
                commissionRate: saved.commissionPercent / 100,
                slippageRate: saved.slippagePercent / 100,
                startTime: rollingRange.startTime,
                endTime: rollingRange.endTime,
                interval: marketSeries.interval,
                executionPolicy: HISTORICAL_EXECUTION_POLICY,
                entryFilter: null,
              },
            ),
          });
        } catch {
          // One invalid legacy plan must not block the remaining shortcuts.
        }
      }
      if (evaluations.length > 0) {
        groups.push({
          instrumentKey: group.key,
          marketSeries,
          rollingRange: {
            startTime: rollingRange.startTime,
            endTime: rollingRange.endTime,
          },
          evaluations,
        });
      }
    }
    return groups;
  }, [
    activeInstrumentKey,
    refreshedShortcutMarkets,
    savedBacktestGroups,
    series,
  ]);
  const savedBacktestRollingMetrics = useMemo(
    () =>
      new Map(
        savedBacktestRollingGroups.flatMap((group) =>
          group.evaluations.map((evaluation) => [
            evaluation.id,
            evaluation.performance,
          ] as const),
        ),
      ),
    [savedBacktestRollingGroups],
  );
  const savedBacktestRelativeLongStrategies = useMemo(
    () =>
      new Map(
        savedBacktestRollingGroups.flatMap((group) =>
          group.evaluations.map((evaluation) => [
            evaluation.id,
            evaluation.relativeLongStrategy,
          ] as const),
        ),
      ),
    [savedBacktestRollingGroups],
  );
  const savedBacktestLiveGuidance = useMemo(() => {
    const guidance = new Map<
      number,
      {
        action: "increase" | "reduce" | "hold" | "wait";
        currentAllocation: number;
        targetAllocation: number;
        strategyCount: number;
        activeStrategyCount: number;
        activeWeight: number;
        exitSupportCount: number;
        coreActive: boolean;
        tacticalStrategyCount: number;
        activeTacticalStrategyCount: number;
        tacticalSupport: number;
        volatilityRiskCap: number;
        orderPrices: Array<{
          slot: string;
          entryPrice: number | null;
          exitPrice: number | null;
          pendingNextOpenAction: "buy" | "sell" | null;
        }>;
      }
    >();
    const savedById = new Map(savedBacktests.map((saved) => [saved.id, saved]));
    for (const group of savedBacktestRollingGroups) {
      for (const evaluation of group.evaluations) {
        const saved = savedById.get(evaluation.id);
        if (!saved) continue;
        try {
          const allocation = buildLiveAllocationGuidance(
            group.marketSeries.bars,
            saved.plan,
            group.rollingRange,
            group.marketSeries.latestBarStatus,
          );
          if (!allocation) continue;
          const orderedLegs = STRATEGY_SLOTS.flatMap((planSlot) => {
            const selection = saved.plan[planSlot] ?? null;
            return selection ? [{ planSlot, selection }] : [];
          }).sort((left, right) =>
            left.planSlot === evaluation.relativeLongStrategy
              ? -1
              : right.planSlot === evaluation.relativeLongStrategy
                ? 1
                : left.planSlot.localeCompare(right.planSlot),
          );
          const orderPrices = allocation.strategyCount >= 3
            ? []
            : orderedLegs.flatMap((item, index) => {
            if (!item) return [];
            const displaySlot = String.fromCharCode(65 + index);
            const itemGuidance = buildLiveStrategyGuidance(
              group.marketSeries.bars,
              item.selection.strategyId,
              item.selection.parameters,
              group.marketSeries.latestBarStatus,
              strategyPlanEntryFilter(
                saved.plan,
                item.planSlot,
              ),
            );
            return itemGuidance
              ? [{
                  slot: displaySlot,
                  entryPrice: itemGuidance.todayEntryPrice,
                  exitPrice: itemGuidance.todayExitPrice,
                  pendingNextOpenAction: itemGuidance.pendingNextOpenAction,
                }]
              : [];
          });
          guidance.set(saved.id, {
            action: allocation.action,
            currentAllocation: evaluation.performance.executedAllocation ?? 0,
            targetAllocation: allocation.targetAllocation,
            strategyCount: allocation.strategyCount,
            activeStrategyCount: allocation.activeStrategyCount,
            activeWeight: allocation.activeWeight,
            exitSupportCount: allocation.exitSupportCount,
            coreActive: allocation.coreActive,
            tacticalStrategyCount: allocation.tacticalStrategyCount,
            activeTacticalStrategyCount:
              allocation.activeTacticalStrategyCount,
            tacticalSupport: allocation.tacticalSupport,
            volatilityRiskCap: allocation.volatilityRiskCap,
            orderPrices,
          });
        } catch {
          // One invalid legacy shortcut must not block the remaining advice.
        }
      }
    }
    return guidance;
  }, [savedBacktestRollingGroups, savedBacktests]);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      for (const group of savedBacktestRollingGroups) {
        if (controller.signal.aborted) return;
        const marketFingerprint = await fingerprintMarketSeries(
          group.marketSeries,
        );
        const evaluationIds = group.evaluations
          .map((evaluation) => evaluation.id)
          .sort((left, right) => left - right);
        const syncKey = `${marketFingerprint}:${evaluationIds.join(",")}`;
        if (
          savedBacktestRollingSyncRef.current.get(group.instrumentKey) ===
          syncKey
        ) {
          continue;
        }
        savedBacktestRollingSyncRef.current.set(
          group.instrumentKey,
          syncKey,
        );
        try {
          const response = await fetch("/api/saved-backtests", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              instrumentKey: group.instrumentKey,
              marketFingerprint,
              evaluations: group.evaluations.map((evaluation) => ({
                id: evaluation.id,
                totalReturn: evaluation.performance.totalReturn,
              })),
            }),
          });
          const payload = (await response.json()) as {
            rollingUpdates?: Array<{
              id: number;
              rollingTotalReturn: number | null;
            }>;
          };
          if (!response.ok || !payload.rollingUpdates) {
            throw new Error("PERSISTENCE_UNAVAILABLE");
          }
          const updates = new Map(
            payload.rollingUpdates.map((update) => [update.id, update]),
          );
          setSavedBacktests((current) =>
            current.map((record) => {
              const update = updates.get(record.id);
              return update
                ? {
                    ...record,
                    rollingTotalReturn: update.rollingTotalReturn,
                  }
                : record;
            }),
          );
          setSavedBacktestsError(false);
        } catch (error) {
          if ((error as Error).name === "AbortError") return;
          if (
            savedBacktestRollingSyncRef.current.get(group.instrumentKey) ===
            syncKey
          ) {
            savedBacktestRollingSyncRef.current.delete(group.instrumentKey);
          }
          setSavedBacktestsError(true);
        }
      }
    })();
    return () => controller.abort();
  }, [
    savedBacktestRollingGroups,
    savedBacktestRollingSyncRef,
    setSavedBacktests,
    setSavedBacktestsError,
  ]);
  const screeningBusy = screening;
  const shortcutBatchSessions = Math.max(
    3,
    Math.round(
      sampleValidationPeriods[0]?.sessions ??
        DEFAULT_SAMPLE_VALIDATION_SESSIONS,
    ),
  );
  const screeningResultShortcutMatch = (
    result: ScreeningSingleResult | ScreeningCombinationResult,
  ) =>
    findStrategyShortcutMatch(
      "strategyId" in result
        ? singleResultPlan(result)
        : combinationResultPlan(result),
      savedBacktests,
      {
        instrument: series?.instrument ?? instrument,
        interval: researchInterval,
      },
    );
  const strategyShortlist = useMemo(
    () =>
      selectStrategyShortlist(
        screenResults,
        combinationResults,
        series?.bars ?? [],
        {
          objective: screenResultsObjective,
          size: 5,
          selectionScore: (result) => {
            const screeningResult = result as
              | ScreeningSingleResult
              | ScreeningCombinationResult;
            if (
              screeningResult.screeningValidation?.selectionScore !==
              undefined
            ) {
              return (
                screeningResult.screeningValidation.selectionScore ??
                null
              );
            }
            return screeningObjectiveValue(
              screeningResult.screeningValidation
                ?.rankingPerformance ?? screeningResult,
              screenResultsObjective,
            );
          },
        },
      ),
    [
      combinationResults,
      screenResults,
      screenResultsObjective,
      series?.bars,
    ],
  );
  const strategyConsensus = useMemo(() => {
    if (!series?.bars.length || strategyShortlist.length === 0) return null;
    const evidence = strategyShortlist.flatMap<StrategyConsensusEvidence>(
      (entry, index) => {
        const guidance = buildLiveAllocationGuidance(
          series.bars,
          entry.plan,
          {
            startTime: startDate || series.bars[0].time,
            endTime: endDate || series.bars.at(-1)!.time,
          },
          series.latestBarStatus,
        );
        return guidance
          ? [
              {
                key: entry.key,
                strategyIds: entry.strategyIds,
                previousAllocation: guidance.previousAllocation,
                targetAllocation: guidance.targetAllocation,
                weight: strategyShortlist.length - index,
              },
            ]
          : [];
      },
    );
    return buildStrategyConsensusAdvice(evidence);
  }, [endDate, series, startDate, strategyShortlist]);
  const strategyShortlistDeputyCount = strategyShortlist.filter(
    (entry) => entry.role === "secondary",
  ).length;
  const strategyShortlistNeedsIndependentDeputies =
    strategyShortlist.length > 0 &&
    strategyShortlistDeputyCount <
      DEFAULT_STRATEGY_SHORTLIST_DEPUTY_COUNT;
  const screeningProgressBar = resolveScreeningProgressBarState(
    screenProgress,
    validationProgress,
  );
  const shortcutBatchCurrentFraction =
    shortcutBatchProgress.status === "running" &&
    screeningProgressBar.maximum > 0
      ? Math.min(
          Math.max(
            screeningProgressBar.value / screeningProgressBar.maximum,
            0,
          ),
          1,
        )
      : 0;
  const shortcutBatchContinuousProgress = Math.min(
    shortcutBatchProgress.completed + shortcutBatchCurrentFraction,
    shortcutBatchProgress.total,
  );
  const screeningStageLabel = {
    strategies: copy.combinationScreening.runningStrategies,
    entryFilters: copy.combinationScreening.runningEntryFilters,
    pairs: copy.combinationScreening.runningPairs,
    allocations: copy.combinationScreening.runningAllocations,
    triples: copy.combinationScreening.runningTriples,
    tripleAllocations: copy.combinationScreening.runningTripleAllocations,
    quadruples: copy.combinationScreening.runningQuadruples,
    quadrupleAllocations:
      copy.combinationScreening.runningQuadrupleAllocations,
    quintuples: copy.combinationScreening.runningQuintuples,
    quintupleAllocations:
      copy.combinationScreening.runningQuintupleAllocations,
    sextuples: copy.combinationScreening.runningSextuples,
    sextupleAllocations:
      copy.combinationScreening.runningSextupleAllocations,
  }[screenProgress.stage];
  const selectedValidationCandidateName = (
    reference: ScreeningCandidateReference,
  ) => {
    const record = reference as ScreeningCandidateReference &
      Record<string, unknown>;
    return STRATEGY_SLOTS.flatMap((slot) => {
      const strategyId = record[`${slot}Id`] as StrategyId | null | undefined;
      return strategyId ? [copy.strategies[strategyId].name] : [];
    }).join(" + ");
  };
  const selectedStrategySummary = strategyPlan
    ? strategyPlanDisplayName(strategyPlan, relativeLongStrategy)
    : "";
  const appliedStrategyPresentation = appliedStrategyPlan
    ? strategyPlanPresentation(
        appliedStrategyPlan,
        appliedRelativeLongStrategy,
      )
    : null;
  const appliedStrategySummary = appliedStrategyPresentation?.shortName ?? "";
  const shortcutRefreshStatusText = shortcutRefreshProgress
    ? shortcutRefreshProgress.total > 0
      ? [
          `${copy.refreshStatus.progress} ${shortcutRefreshProgress.completed}/${shortcutRefreshProgress.total}`,
          `${copy.refreshStatus.updated} ${shortcutRefreshProgress.updated}`,
          `${copy.refreshStatus.retained} ${shortcutRefreshProgress.retained}`,
          shortcutRefreshCoolingDown
            ? copy.refreshStatus.cooldown
            : null,
        ]
          .filter(Boolean)
          .join(` ${copy.common.separator} `)
      : [
          copy.refreshStatus.currentOnly,
          shortcutRefreshCoolingDown
            ? copy.refreshStatus.cooldown
            : null,
        ]
          .filter(Boolean)
          .join(` ${copy.common.separator} `)
    : null;
  const refreshActionLabel =
    shortcutRefreshStatusText || copy.refresh;
  const combinationResultsByCount = new Map(
    Array.from({ length: 5 }, (_, index) => {
      const strategyCount = index + 2;
      return [
        strategyCount,
        combinationResults.filter(
          (result) => combinationResultSlotData(result).length === strategyCount,
        ),
      ] as const;
    }),
  );
  const chartResultGroups = [
    {
      key: "single",
      title: copy.screening.singleResultsTitle,
      kind: "single" as const,
      results: screenResults,
    },
    ...Array.from({ length: 5 }, (_, index) => {
      const strategyCount = index + 2;
      const titles = [
        copy.screening.dualResultsTitle,
        copy.screening.tripleResultsTitle,
        copy.screening.quadrupleResultsTitle,
        copy.screening.quintupleResultsTitle,
        copy.screening.sextupleResultsTitle,
      ];
      return {
        key: String(strategyCount),
        title: titles[index]!,
        kind: "combination" as const,
        results: combinationResultsByCount.get(strategyCount) ?? [],
      };
    }),
  ];
  const availableChartResultGroups = chartResultGroups.filter(
    (group) => group.results.length > 0,
  );
  const selectedChartResultGroup =
    availableChartResultGroups.find(
      (group) => group.key === chartResultGroupKey,
    ) ?? availableChartResultGroups[0] ?? null;
  const selectedChartResultIndex = selectedChartResultGroup
    ? Math.min(chartResultIndex, selectedChartResultGroup.results.length - 1)
    : 0;
  const selectedChartResult = selectedChartResultGroup
    ? selectedChartResultGroup.results[selectedChartResultIndex]
    : null;
  const selectedChartResultName = !selectedChartResult
    ? ""
    : "strategyId" in selectedChartResult
      ? copy.strategies[selectedChartResult.strategyId].name
      : copy.strategies[selectedChartResult.strategyAId].name;
  const selectedChartResultTitle = !selectedChartResult
    ? ""
    : "strategyId" in selectedChartResult
      ? selectedChartResultName
      : strategyPlanPresentation(
          combinationResultPlan(selectedChartResult),
          selectedChartResult.relativeLongStrategy,
        ).fullName;
  const applyChartResult = (
    group: (typeof chartResultGroups)[number],
    index: number,
  ) => {
    const result = group.results[index];
    if (!result) return;
    setChartResultGroupKey(group.key);
    setChartResultIndex(index);
    if (group.kind === "single") {
      const single = result as ScreeningSingleResult;
      applySingleStrategy(
        single.strategyId,
        single.parameters,
        single.entryFilter,
        resolveScreeningResultChartWindows(single, validationReport),
        false,
        single.positionOverlay ?? {},
      );
      return;
    }
    const combination = result as ScreeningCombinationResult;
    applyCombinationResult(
      combination,
      resolveScreeningResultChartWindows(combination, validationReport),
      false,
    );
  };

  return {
    activeInstrument, refreshActionLabel, appliedStrategyPresentation, appliedStrategySummary,
    selectedChartResultGroup, selectedChartResult, availableChartResultGroups, applyChartResult,
    selectedChartResultIndex, selectedChartResultTitle, selectedChartResultName,
    openValidatedCycle, savedBacktestRelativeLongStrategies, savedBacktestRollingMetrics,
    savedBacktestLiveGuidance, selectedStrategySummary, minDate, maxDate,
    updateSharedRangeFromDates, screeningBusy, maximumSharedRangeSessions, sharedRangeSessions,
    updateSharedRangeFromSessions, screeningRangeSessions, shortcutBatchSessions,
    screeningStageLabel, screeningProgressBar, shortcutBatchContinuousProgress,
    selectedValidationCandidateName, strategyConsensus, strategyShortlist,
    strategyShortlistNeedsIndependentDeputies, screeningResultShortcutMatch,
    combinationResultsByCount,
  };
}
