import { Star } from "lucide-react";
import { zhCN as copy } from "../i18n/zh-CN";
import { type BacktestSettings } from "@/lib/analysis/backtest";
import {
  INDICATORS, getDefaultIndicatorParameters, indicatorRequiresVolume, type IndicatorCategoryId,
  type IndicatorId,
} from "@/lib/analysis/indicator-registry";
import {
  areStrategiesEquivalent, getStrategy, type StrategyId, type StrategyParameters,
} from "@/lib/analysis/strategies";
import {
  DEFAULT_STRATEGY_B_ALLOCATION, DEFAULT_TACTICAL_ALLOCATION_MODE, resolveTacticalAllocationMode,
  type StrategyCombinationResult, type StrategySlot,
} from "@/lib/analysis/strategy-combinations";
import { type ScreeningDateWindow } from "@/lib/analysis/screening-validation";
import { combinationScreeningResultPlan as combinationResultPlan } from "@/lib/analysis/screening-plan";
import { type StrategyShortlistEntry } from "@/lib/analysis/strategy-shortlist";
import {
  MAX_SAVED_BACKTEST_SCROLL_RECORDS, createSaveBacktestInput, savedBacktestInstrumentKey,
  type SavedBacktestRecord,
} from "@/lib/analysis/saved-backtests";
import { resolveScreeningResultChartWindows } from "@/lib/analysis/screening-chart";
import {
  cloneMovingAverageSlopeFilter, type MovingAverageSlopeFilter,
} from "@/lib/analysis/entry-filter";
import {
  cloneStrategyPlan, createMovingAverageSlopeFilterDraft, nearestDualAllocation,
  DUAL_ALLOCATION_OPTIONS, datePart, emptyCombinationProgress, type IntervalResearchSnapshot,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useMarketRefresh } from "./useMarketRefresh";
import type { useStrategyAnalysis } from "./useStrategyAnalysis";

export function useStrategyActions(
  researchState: ReturnType<typeof useResearchState>,
  marketRefresh: ReturnType<typeof useMarketRefresh>,
  strategyAnalysis: ReturnType<typeof useStrategyAnalysis>,
) {
  const {
    chartSectionRef, setActiveValidatedKey, setAppliedChartRange, setAppliedStrategyPlan,
    smaOverlay, setStrategyAId, setStrategyAParameters, setStrategyBId, setStrategyBParameters,
    setStrategyCId, setStrategyCParameters, setStrategyAAllocationPercent,
    setStrategyBAllocationPercent, setStrategyCAllocationPercent, setTacticalAllocationMode,
    setStrategyAEntryFilterDraft, setStrategyBEntryFilterDraft, setStrategyCEntryFilterDraft,
    strategyBId, strategyCId, strategyAAllocationPercent, strategyBAllocationPercent,
    strategyAId, strategyCAllocationPercent, validationReport, setFocusedIndicator,
    reliableVolume, setVisibleIndicatorIds, focusedIndicatorVolumeUnavailable, focusedIndicator,
    activeIndicator, setIndicatorSettings, appliedStrategyPlan, setSaveStatus, series,
    instrument, researchInterval, initialCash, commissionPercent, slippagePercent,
    visibleIndicators, setSavedBacktests, setExpandedSavedBacktestGroups, setSavedBacktestsError,
    setScreeningError, setScreenResults, setCombinationResults, setValidationReport,
    screeningAbortRef, setValidationProgress, setScreenEngineStatus, setScreenProgress,
    strategyAParameters, strategyBParameters, strategyCParameters, strategyAEntryFilterDraft,
    strategyBEntryFilterDraft, strategyCEntryFilterDraft, appliedChartRange,
    tacticalAllocationMode, screeningObjective, screenResultsObjective, screeningValidationMode,
    sampleValidationPeriods, screeningCustomRange, screeningMultiRanges, rollingWindowYears,
    screenResults, combinationResults, screenProgress, setScreeningObjective,
    setScreenResultsObjective, setScreeningValidationMode, setSampleValidationPeriods,
    setScreeningCustomRange, setScreeningMultiRanges, setRollingWindowYears, marketSeriesRef,
    canonicalSeriesRef, cachedSeriesActiveRef, currentSeriesKeyRef, latestSeriesDateRef,
    lastMarketRefreshAttemptAtRef, automaticRefreshBackoffRef, setSeries, setCachedPreviewAt,
    setSourceHealth, setErrorCode, setLoading, setFavoriteIndicatorIds,
    effectiveVisibleIndicatorIds, setOpenIndicatorCategory, favoriteIndicatorIds,
  } = researchState;
  const {
    applyTemporaryQuote,
  } = marketRefresh;
  const {
    strategyPlan, savedShortcutBacktest, savedShortcutRange,
  } = strategyAnalysis;
  const scrollToStrategyChart = () => {
    window.requestAnimationFrame(() =>
      chartSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      }),
    );
  };

  const applyCurrentStrategyToChart = () => {
    setActiveValidatedKey(null);
    setAppliedChartRange({ kind: "workspace" });
    setAppliedStrategyPlan(cloneStrategyPlan(strategyPlan));
    scrollToStrategyChart();
  };

  const applySingleStrategy = (
    nextStrategyId: StrategyId,
    nextParameters?: StrategyParameters,
    entryFilter?: MovingAverageSlopeFilter | null,
    screeningWindows?: ScreeningDateWindow[],
    shouldScrollToChart = true,
    positionOverlay: BacktestSettings["positionOverlay"] = smaOverlay.settings,
  ) => {
    const next = getStrategy(nextStrategyId);
    setActiveValidatedKey(null);
    const mergedParameters = {
      ...next.defaultParameters,
      ...nextParameters,
    };
    setStrategyAId(nextStrategyId);
    setStrategyAParameters(mergedParameters);
    setStrategyBId("");
    setStrategyBParameters({});
    setStrategyCId("");
    setStrategyCParameters({});
    setStrategyAAllocationPercent(100);
    setStrategyBAllocationPercent(0);
    setStrategyCAllocationPercent(0);
    setTacticalAllocationMode(DEFAULT_TACTICAL_ALLOCATION_MODE);
    setStrategyAEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(entryFilter),
    );
    setStrategyBEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(),
    );
    setStrategyCEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(),
    );
    setAppliedStrategyPlan({
      positionOverlay,
      strategyA: {
        strategyId: nextStrategyId,
        parameters: { ...mergedParameters },
      },
      strategyB: null,
      strategyC: null,
      strategyAAllocation: 1,
      strategyBAllocation: 0,
      strategyCAllocation: 0,
      tacticalMode: DEFAULT_TACTICAL_ALLOCATION_MODE,
      strategyAEntryFilter: cloneMovingAverageSlopeFilter(entryFilter),
      strategyBEntryFilter: null,
      strategyCEntryFilter: null,
    });
    setAppliedChartRange(
      screeningWindows?.length
        ? { kind: "screening", windows: screeningWindows }
        : { kind: "workspace" },
    );
    if (shouldScrollToChart) scrollToStrategyChart();
  };

  const selectStrategyA = (nextStrategyId: StrategyId | "") => {
    if (
      nextStrategyId &&
      [strategyBId, strategyCId].some(
        (strategyId) =>
          strategyId && areStrategiesEquivalent(nextStrategyId, strategyId),
      )
    ) {
      return;
    }
    setStrategyAId(nextStrategyId);
    setStrategyAParameters(
      nextStrategyId
        ? { ...getStrategy(nextStrategyId).defaultParameters }
        : {},
    );
    if (!nextStrategyId) {
      setStrategyAAllocationPercent(0);
      if (strategyBId && strategyCId) {
        setStrategyBAllocationPercent(60);
        setStrategyCAllocationPercent(40);
      } else if (strategyBId) {
        setStrategyBAllocationPercent(100);
      } else if (strategyCId) {
        setStrategyCAllocationPercent(100);
      }
    } else if (strategyBId && strategyCId) {
      setStrategyAAllocationPercent(40);
      setStrategyBAllocationPercent(30);
      setStrategyCAllocationPercent(30);
    } else if (strategyBId) {
      const nextAllocation = nearestDualAllocation(
        strategyAAllocationPercent,
        strategyBAllocationPercent,
      );
      setStrategyAAllocationPercent(nextAllocation.strategyA);
      setStrategyBAllocationPercent(nextAllocation.strategyB);
    } else if (strategyCId) {
      setStrategyAAllocationPercent(60);
      setStrategyCAllocationPercent(40);
    } else {
      setStrategyAAllocationPercent(100);
    }
  };

  const selectStrategyB = (nextStrategyId: StrategyId | "") => {
    if (
      nextStrategyId &&
      [strategyAId, strategyCId].some(
        (strategyId) =>
          strategyId && areStrategiesEquivalent(nextStrategyId, strategyId),
      )
    ) {
      return;
    }
    setStrategyBId(nextStrategyId);
    setStrategyBParameters(
      nextStrategyId
        ? { ...getStrategy(nextStrategyId).defaultParameters }
        : {},
    );
    if (!nextStrategyId) {
      setStrategyBAllocationPercent(0);
      if (strategyAId && strategyCId) {
        setStrategyAAllocationPercent(60);
        setStrategyCAllocationPercent(40);
      } else if (strategyAId) {
        setStrategyAAllocationPercent(100);
      } else if (strategyCId) {
        setStrategyCAllocationPercent(100);
      }
    } else if (strategyAId && strategyCId) {
      setStrategyAAllocationPercent(40);
      setStrategyBAllocationPercent(30);
      setStrategyCAllocationPercent(30);
    } else if (strategyAId) {
      const nextAllocation = nearestDualAllocation(
        strategyAAllocationPercent,
        strategyBAllocationPercent ||
          DEFAULT_STRATEGY_B_ALLOCATION * 100,
      );
      setStrategyAAllocationPercent(nextAllocation.strategyA);
      setStrategyBAllocationPercent(nextAllocation.strategyB);
    } else if (strategyCId) {
      setStrategyBAllocationPercent(60);
      setStrategyCAllocationPercent(40);
    } else {
      setStrategyBAllocationPercent(100);
    }
  };

  const selectStrategyC = (nextStrategyId: StrategyId | "") => {
    if (
      nextStrategyId &&
      [strategyAId, strategyBId].some(
        (strategyId) =>
          strategyId && areStrategiesEquivalent(nextStrategyId, strategyId),
      )
    ) {
      return;
    }
    setStrategyCId(nextStrategyId);
    setStrategyCParameters(
      nextStrategyId
        ? { ...getStrategy(nextStrategyId).defaultParameters }
        : {},
    );
    if (!nextStrategyId) {
      setStrategyCAllocationPercent(0);
      if (strategyAId && strategyBId) {
        const nextAllocation = nearestDualAllocation(
          strategyAAllocationPercent,
          strategyBAllocationPercent,
        );
        setStrategyAAllocationPercent(nextAllocation.strategyA);
        setStrategyBAllocationPercent(nextAllocation.strategyB);
      } else if (strategyAId) {
        setStrategyAAllocationPercent(100);
      } else if (strategyBId) {
        setStrategyBAllocationPercent(100);
      }
    } else if (strategyAId && strategyBId) {
      setStrategyAAllocationPercent(40);
      setStrategyBAllocationPercent(30);
      setStrategyCAllocationPercent(30);
    } else if (strategyAId || strategyBId) {
      const nextAllocation = nearestDualAllocation(
        strategyAId ? strategyAAllocationPercent : 40,
        strategyBId ? strategyBAllocationPercent : 40,
      );
      if (strategyAId) {
        setStrategyAAllocationPercent(nextAllocation.strategyA);
        setStrategyCAllocationPercent(nextAllocation.strategyB);
      } else {
        setStrategyBAllocationPercent(nextAllocation.strategyA);
        setStrategyCAllocationPercent(nextAllocation.strategyB);
      }
    } else {
      setStrategyCAllocationPercent(100);
    }
  };

  const selectTripleAllocation = (
    slot: StrategySlot,
    nextAllocation: number,
  ) => {
    const current = {
      strategyA: strategyAAllocationPercent,
      strategyB: strategyBAllocationPercent,
      strategyC: strategyCAllocationPercent,
    };
    const otherSlots = (
      ["strategyA", "strategyB", "strategyC"] as const
    ).filter((candidate) => candidate !== slot);
    const remaining = 100 - nextAllocation;
    const firstOther = Math.min(
      Math.max(Math.round(current[otherSlots[0]] / 10) * 10, 10),
      remaining - 10,
    );
    const next = {
      ...current,
      [slot]: nextAllocation,
      [otherSlots[0]]: firstOther,
      [otherSlots[1]]: remaining - firstOther,
    };
    setStrategyAAllocationPercent(next.strategyA);
    setStrategyBAllocationPercent(next.strategyB);
    setStrategyCAllocationPercent(next.strategyC);
  };

  const selectStrategyAAllocation = (nextStrategyAAllocation: number) => {
    if (strategyAId && strategyBId && strategyCId) {
      selectTripleAllocation("strategyA", nextStrategyAAllocation);
      return;
    }
    if (!strategyBId && strategyCId) {
      setStrategyAAllocationPercent(nextStrategyAAllocation);
      setStrategyCAllocationPercent(100 - nextStrategyAAllocation);
      return;
    }
    if (!strategyBId) {
      setStrategyAAllocationPercent(100);
      return;
    }
    const compatible = DUAL_ALLOCATION_OPTIONS.filter(
      (option) => option.strategyA === nextStrategyAAllocation,
    );
    const nextAllocation = compatible.reduce((nearest, option) =>
      Math.abs(option.strategyB - strategyBAllocationPercent) <
      Math.abs(nearest.strategyB - strategyBAllocationPercent)
        ? option
        : nearest,
    );
    setStrategyAAllocationPercent(nextAllocation.strategyA);
    setStrategyBAllocationPercent(nextAllocation.strategyB);
  };

  const selectStrategyBAllocation = (nextStrategyBAllocation: number) => {
    if (strategyAId && strategyBId && strategyCId) {
      selectTripleAllocation("strategyB", nextStrategyBAllocation);
      return;
    }
    if (!strategyAId && strategyCId) {
      setStrategyBAllocationPercent(nextStrategyBAllocation);
      setStrategyCAllocationPercent(100 - nextStrategyBAllocation);
      return;
    }
    if (!strategyAId) {
      setStrategyBAllocationPercent(100);
      return;
    }
    const compatible = DUAL_ALLOCATION_OPTIONS.filter(
      (option) => option.strategyB === nextStrategyBAllocation,
    );
    const nextAllocation = compatible.reduce((nearest, option) =>
      Math.abs(option.strategyA - strategyAAllocationPercent) <
      Math.abs(nearest.strategyA - strategyAAllocationPercent)
        ? option
        : nearest,
    );
    setStrategyAAllocationPercent(nextAllocation.strategyA);
    setStrategyBAllocationPercent(nextAllocation.strategyB);
  };

  const applyCombinationResult = (
    result: StrategyCombinationResult,
    screeningWindows?: ScreeningDateWindow[],
    shouldScrollToChart = true,
  ) => {
    setActiveValidatedKey(null);
    setStrategyAId(result.strategyAId);
    setStrategyAParameters({ ...result.strategyAParameters });
    setStrategyBId(result.strategyBId);
    setStrategyBParameters({ ...result.strategyBParameters });
    setStrategyCId(result.strategyCId ?? "");
    setStrategyCParameters({ ...(result.strategyCParameters ?? {}) });
    setStrategyAAllocationPercent(
      Math.round(result.strategyAAllocation * 100),
    );
    setStrategyBAllocationPercent(
      Math.round(result.strategyBAllocation * 100),
    );
    setStrategyCAllocationPercent(
      Math.round((result.strategyCAllocation ?? 0) * 100),
    );
    setTacticalAllocationMode(
      resolveTacticalAllocationMode(result.tacticalMode),
    );
    setStrategyAEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(
        result.strategyAEntryFilter,
      ),
    );
    setStrategyBEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(
        result.strategyBEntryFilter,
      ),
    );
    setStrategyCEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(result.strategyCEntryFilter),
    );
    setAppliedStrategyPlan(combinationResultPlan(result));
    setAppliedChartRange(
      screeningWindows?.length
        ? { kind: "screening", windows: screeningWindows }
        : { kind: "workspace" },
    );
    if (shouldScrollToChart) scrollToStrategyChart();
  };

  const selectStrategyCAllocation = (nextStrategyCAllocation: number) => {
    if (strategyAId && strategyBId && strategyCId) {
      selectTripleAllocation("strategyC", nextStrategyCAllocation);
      return;
    }
    if (!strategyAId && !strategyBId) {
      setStrategyCAllocationPercent(100);
      return;
    }
    const companionIsA = Boolean(strategyAId);
    const nextAllocation = nearestDualAllocation(
      companionIsA
        ? strategyAAllocationPercent
        : strategyBAllocationPercent,
      nextStrategyCAllocation,
    );
    if (companionIsA) {
      setStrategyAAllocationPercent(nextAllocation.strategyA);
    } else {
      setStrategyBAllocationPercent(nextAllocation.strategyA);
    }
    setStrategyCAllocationPercent(nextAllocation.strategyB);
  };

  const applyShortlistEntry = (entry: StrategyShortlistEntry) => {
    if (entry.kind === "single") {
      applySingleStrategy(
        entry.result.strategyId,
        entry.result.parameters,
        entry.result.entryFilter,
        resolveScreeningResultChartWindows(
          entry.result,
          validationReport,
        ),
        true,
        entry.result.positionOverlay ?? {},
      );
      return;
    }
    applyCombinationResult(
      entry.result,
      resolveScreeningResultChartWindows(
        entry.result,
        validationReport,
      ),
    );
  };

  const toggleIndicator = (nextIndicator: IndicatorId) => {
    setFocusedIndicator(nextIndicator);
    if (!reliableVolume && indicatorRequiresVolume(nextIndicator)) return;
    setVisibleIndicatorIds((current) =>
      current.includes(nextIndicator)
        ? current.filter((id) => id !== nextIndicator)
        : [...current, nextIndicator],
    );
  };

  const toggleFocusedIndicator = () => {
    if (focusedIndicatorVolumeUnavailable) return;
    setVisibleIndicatorIds((current) =>
      current.includes(focusedIndicator)
        ? current.filter((id) => id !== focusedIndicator)
        : [...current, focusedIndicator],
    );
  };

  const updateIndicatorParameter = (key: string, value: number) => {
    const definition = activeIndicator.parameters.find(
      (parameter) => parameter.key === key,
    );
    if (!definition) return;

    const finiteValue = Number.isFinite(value)
      ? value
      : definition.minimum;
    const steppedValue =
      definition.step === 1 ? Math.round(finiteValue) : finiteValue;
    const nextValue = Math.max(steppedValue, definition.minimum);

    setIndicatorSettings((current) => ({
      ...current,
      [focusedIndicator]: {
        ...current[focusedIndicator],
        [key]: nextValue,
      },
    }));
  };

  const resetIndicator = () => {
    setIndicatorSettings((current) => ({
      ...current,
      [focusedIndicator]: getDefaultIndicatorParameters(focusedIndicator),
    }));
  };

  const saveCurrentBacktest = async () => {
    if (!savedShortcutBacktest || !savedShortcutRange || !appliedStrategyPlan) {
      return;
    }
    setSaveStatus("saving");
    try {
      const response = await fetch("/api/saved-backtests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          createSaveBacktestInput(
            series?.instrument ?? instrument,
            researchInterval,
            appliedStrategyPlan,
            datePart(savedShortcutRange.startTime),
            datePart(savedShortcutRange.endTime),
            initialCash,
            commissionPercent,
            slippagePercent,
            savedShortcutBacktest,
            visibleIndicators,
          ),
        ),
      });
      const payload = (await response.json()) as {
        savedBacktest?: SavedBacktestRecord;
        replaced?: boolean;
      };
      if (!response.ok || !payload.savedBacktest) {
        throw new Error("PERSISTENCE_UNAVAILABLE");
      }
      const savedBacktest = payload.savedBacktest;
      setSavedBacktests((current) => {
        const existingIndex = current.findIndex(
          (record) => record.id === savedBacktest.id,
        );
        if (payload.replaced && existingIndex >= 0) {
          return current.map((record, index) =>
            index === existingIndex ? savedBacktest : record,
          );
        }
        return [
          savedBacktest,
          ...current.filter((record) => record.id !== savedBacktest.id),
        ].slice(0, MAX_SAVED_BACKTEST_SCROLL_RECORDS);
      });
      const savedGroupKey = savedBacktestInstrumentKey(
        savedBacktest.instrument,
      );
      setExpandedSavedBacktestGroups((current) =>
        current.includes(savedGroupKey)
          ? current
          : [...current, savedGroupKey],
      );
      setSavedBacktestsError(false);
      setSaveStatus("saved");
      window.setTimeout(() => setSaveStatus("idle"), 1600);
    } catch {
      setSaveStatus("error");
    }
  };

  const clearScreeningPresentationForInstrumentChange = () => {
    setScreeningError("");
    setScreenResults([]);
    setCombinationResults([]);
    setValidationReport(null);
    if (!screeningAbortRef.current) {
      setValidationProgress(null);
      setScreenEngineStatus(null);
      setScreenProgress(emptyCombinationProgress());
    }
  };

  const captureIntervalResearchSnapshot = (): IntervalResearchSnapshot => ({
    strategyAId,
    strategyAParameters: { ...strategyAParameters },
    strategyBId,
    strategyBParameters: { ...strategyBParameters },
    strategyCId,
    strategyCParameters: { ...strategyCParameters },
    strategyAEntryFilterDraft: { ...strategyAEntryFilterDraft },
    strategyBEntryFilterDraft: { ...strategyBEntryFilterDraft },
    strategyCEntryFilterDraft: { ...strategyCEntryFilterDraft },
    appliedStrategyPlan: cloneStrategyPlan(appliedStrategyPlan),
    appliedChartRange:
      appliedChartRange.kind === "screening"
        ? {
            kind: "screening",
            windows: appliedChartRange.windows.map((window) => ({ ...window })),
          }
        : { ...appliedChartRange },
    strategyAAllocationPercent,
    strategyBAllocationPercent,
    strategyCAllocationPercent,
    tacticalAllocationMode,
    screeningObjective,
    screenResultsObjective,
    screeningValidationMode,
    sampleValidationPeriods: sampleValidationPeriods.map((period) => ({
      ...period,
    })),
    screeningCustomRange: { ...screeningCustomRange },
    screeningMultiRanges: screeningMultiRanges.map((range) => ({ ...range })),
    rollingWindowYears,
    screenResults: [...screenResults],
    combinationResults: [...combinationResults],
    validationReport,
    screenProgress: { ...screenProgress },
  });

  const restoreIntervalResearchSnapshot = (
    snapshot: IntervalResearchSnapshot,
  ) => {
    setStrategyAId(snapshot.strategyAId);
    setStrategyAParameters({ ...snapshot.strategyAParameters });
    setStrategyBId(snapshot.strategyBId);
    setStrategyBParameters({ ...snapshot.strategyBParameters });
    setStrategyCId(snapshot.strategyCId);
    setStrategyCParameters({ ...snapshot.strategyCParameters });
    setStrategyAEntryFilterDraft({ ...snapshot.strategyAEntryFilterDraft });
    setStrategyBEntryFilterDraft({ ...snapshot.strategyBEntryFilterDraft });
    setStrategyCEntryFilterDraft({ ...snapshot.strategyCEntryFilterDraft });
    setAppliedStrategyPlan(cloneStrategyPlan(snapshot.appliedStrategyPlan));
    setAppliedChartRange(
      snapshot.appliedChartRange.kind === "screening"
        ? {
            kind: "screening",
            windows: snapshot.appliedChartRange.windows.map((window) => ({
              ...window,
            })),
          }
        : { ...snapshot.appliedChartRange },
    );
    setStrategyAAllocationPercent(snapshot.strategyAAllocationPercent);
    setStrategyBAllocationPercent(snapshot.strategyBAllocationPercent);
    setStrategyCAllocationPercent(snapshot.strategyCAllocationPercent);
    setTacticalAllocationMode(snapshot.tacticalAllocationMode);
    setScreeningObjective(snapshot.screeningObjective);
    setScreenResultsObjective(snapshot.screenResultsObjective);
    setScreeningValidationMode(snapshot.screeningValidationMode);
    setSampleValidationPeriods(
      snapshot.sampleValidationPeriods.map((period) => ({ ...period })),
    );
    setScreeningCustomRange({ ...snapshot.screeningCustomRange });
    setScreeningMultiRanges(
      snapshot.screeningMultiRanges.map((range) => ({ ...range })),
    );
    setRollingWindowYears(snapshot.rollingWindowYears);
    setScreenResults([...snapshot.screenResults]);
    setCombinationResults([...snapshot.combinationResults]);
    setValidationReport(snapshot.validationReport);
    setScreenProgress({ ...snapshot.screenProgress });
    setScreeningError("");
    setValidationProgress(null);
    setScreenEngineStatus(null);
  };

  const clearMarketSeries = () => {
    marketSeriesRef.current = null;
    canonicalSeriesRef.current = null;
    cachedSeriesActiveRef.current = false;
    currentSeriesKeyRef.current = "";
    latestSeriesDateRef.current = "";
    lastMarketRefreshAttemptAtRef.current = 0;
    automaticRefreshBackoffRef.current = {
      failures: 0,
      retryAfter: 0,
    };
    setSeries(null);
    setCachedPreviewAt(null);
    applyTemporaryQuote(null);
    setSourceHealth([]);
    setErrorCode("");
    setLoading(true);
  };

  const toggleIndicatorFavorite = (indicatorId: IndicatorId) => {
    setFavoriteIndicatorIds((current) =>
      current.includes(indicatorId)
        ? current.filter((id) => id !== indicatorId)
        : [...current, indicatorId],
    );
  };

  const renderIndicatorControl = (
    item: (typeof INDICATORS)[number],
    keyPrefix: string,
    closeMenuOnSelect = false,
  ) => {
    const focused = focusedIndicator === item.id;
    const volumeUnavailable =
      indicatorRequiresVolume(item.id) && !reliableVolume;
    const visible = effectiveVisibleIndicatorIds.includes(item.id);
    const accessibleLabel = `${copy.indicators[item.id].name} ${copy.common.separator} ${
      volumeUnavailable
        ? copy.indicatorSettings.volumeUnavailable
        : visible
          ? copy.indicatorSettings.visible
          : copy.indicatorSettings.hidden
    }`;
    return (
      <button
        type="button"
        id={`indicator-tab-${keyPrefix}-${item.id}`}
        aria-controls="indicator-settings-panel"
        aria-pressed={visible}
        aria-current={focused ? "true" : undefined}
        aria-label={accessibleLabel}
        disabled={volumeUnavailable}
        key={`${keyPrefix}-${item.id}`}
        className={`${focused ? "focused" : ""} ${
          visible ? "visible" : ""
        }`.trim()}
        onClick={() => {
          toggleIndicator(item.id);
          if (closeMenuOnSelect) setOpenIndicatorCategory(null);
        }}
        title={accessibleLabel}
      >
        {copy.indicators[item.id].short}
      </button>
    );
  };

  const renderIndicatorMenuItem = (
    item: (typeof INDICATORS)[number],
    category: IndicatorCategoryId,
  ) => {
    const favorite = favoriteIndicatorIds.includes(item.id);
    const favoriteLabel = `${
      favorite
        ? copy.indicatorSettings.removeFavorite
        : copy.indicatorSettings.addFavorite
    } ${copy.indicators[item.id].name}`;

    return (
      <div
        className="indicator-category-item"
        key={`${category}-${item.id}`}
      >
        {renderIndicatorControl(item, category, true)}
        <button
          id={`indicator-favorite-${category}-${item.id}`}
          className={`indicator-item-favorite ${favorite ? "favorite" : ""}`}
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            toggleIndicatorFavorite(item.id);
          }}
          aria-pressed={favorite}
          aria-label={favoriteLabel}
          title={favoriteLabel}
        >
          <Star
            size={13}
            fill={favorite ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
      </div>
    );
  };

  return {
    clearScreeningPresentationForInstrumentChange, clearMarketSeries, applySingleStrategy,
    applyCombinationResult, renderIndicatorMenuItem, renderIndicatorControl,
    updateIndicatorParameter, toggleIndicatorFavorite, toggleFocusedIndicator, resetIndicator,
    saveCurrentBacktest, applyCurrentStrategyToChart, selectStrategyA, selectStrategyB,
    selectStrategyC, selectStrategyAAllocation, selectStrategyBAllocation,
    selectStrategyCAllocation, applyShortlistEntry,
  };
}
