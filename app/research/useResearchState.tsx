import { useWorkspaceMarket } from "../components/WorkspaceMarketProvider";
import { preferWorkspaceSeries } from "@/lib/market/workspace-series";
import { readWorkspaceSwitchPreferences } from "@/lib/analysis/workspace-switch-preferences";
import { useSmaPositionOverlayPreferences } from "../components/SmaPositionOverlayControls";
import { useValidatedCycles } from "../components/ValidatedCycleShortcuts";
import { seedCompletedValidatedCycles } from "@/lib/analysis/validated-cycle-strategy-store";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "@/lib/analysis/sma-position-overlay";
import { ValidatedCycleError, type ValidatedCycleStrategy } from "@/lib/analysis/validated-cycle-strategy";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChartIndicatorConfiguration } from "../components/PriceChart";
import {
  zhCN as copy, nikkeiCycleVerificationMessage, validatedCycleErrorMessage,
} from "../i18n/zh-CN";
import {
  DEFAULT_FAVORITE_INDICATOR_IDS, createDefaultIndicatorSettings, getIndicator,
  indicatorRequiresVolume, type IndicatorCategoryId, type IndicatorId,
} from "@/lib/analysis/indicator-registry";
import { type ScreeningObjective } from "@/lib/analysis/screening";
import {
  getStrategiesForInterval, type StrategyId, type StrategyParameters,
} from "@/lib/analysis/strategies";
import {
  DEFAULT_STRATEGY_A_ALLOCATION, DEFAULT_STRATEGY_B_ALLOCATION, DEFAULT_TACTICAL_ALLOCATION_MODE,
  type CombinationScreeningProgress, type StrategyAllocationPlan, type TacticalAllocationMode,
} from "@/lib/analysis/strategy-combinations";
import {
  DEFAULT_ROLLING_WINDOW_YEARS, DEFAULT_SAMPLE_VALIDATION_PERIODS,
  DEFAULT_SAMPLE_VALIDATION_SESSIONS, type ScreeningCombinationResult, type ScreeningDateWindow,
  type ScreeningSamplePeriodConfig, type ScreeningSingleResult,
  type ScreeningValidationErrorCode, type ScreeningValidationMode,
  type ScreeningValidationProgress, type ScreeningValidationReport,
} from "@/lib/analysis/screening-validation";
import type { LocalScreeningEngineStatus } from "@/lib/analysis/screening-local-engine-protocol";
import {
  groupSavedBacktests, savedBacktestInstrumentKey,
  type SavedBacktestFolder,
} from "@/lib/analysis/saved-backtests";
import type { MarketInstrument, MarketSeries, MarketTemporaryQuote } from "@/lib/market/types";
import { NikkeiCycleVerificationError } from "@/lib/market/nikkei-freshness";
import { type ShortcutMarketRefreshResult } from "@/lib/market/shortcut-refresh";
import { canonicalMarketInstrumentKey } from "@/lib/market/canonical";
import { type MarketSourceHealthRecord } from "@/lib/market/canonical-cache";
import { assessMarketVolumeCoverage } from "@/lib/market/quality";
import {
  defaultInstrument, isMarketSeries, type WorkspaceInterval, DAILY_INTERVAL,
  type AppliedChartRange, createMovingAverageSlopeFilterDraft, DEFAULT_COMMISSION_PERCENT,
  type ShortcutRefreshProgress, DEFAULT_SCREENING_CUSTOM_RANGE, DEFAULT_SCREENING_MULTI_RANGES,
  emptyCombinationProgress, type IntervalResearchSnapshot, createIntervalResearchSnapshot,
  INTRADAY_INTERVAL, type SavedBacktestDragState, type ShortcutBatchProgress,
  strategyPlanRequiresVolume,
} from "./workspace-shared";

export function useResearchState() {

  const sharedMarket = useWorkspaceMarket();
  const reloadTrendRiskInputs = sharedMarket.reloadAuxiliary;
  const validatedCycles = useValidatedCycles();
  const [activeValidatedKey, setActiveValidatedKey] = useState<string | null>(null);
  const [validatedChartOpenRevision, setValidatedChartOpenRevision] = useState(0);
  const [savedChartOpenRevision, setSavedChartOpenRevision] = useState(0);
  const [cycleSyncNotice, setCycleSyncNotice] = useState("");
  const [cycleSyncNeedsRepair, setCycleSyncNeedsRepair] = useState(false);
  const [instrument, setInstrument] =
    useState<MarketInstrument>(defaultInstrument);
  const [seriesState, setSeries] = useState<MarketSeries | null>(null);
  const localSeries = isMarketSeries(seriesState) ? seriesState : null;
  const sharedSeries = [sharedMarket.nikkei, sharedMarket.series].find(value => value &&
    canonicalMarketInstrumentKey(value.instrument) === canonicalMarketInstrumentKey(instrument));
  const series = localSeries && sharedSeries ? preferWorkspaceSeries(localSeries, sharedSeries) : localSeries;
  const [researchInterval] = useState<WorkspaceInterval>(DAILY_INTERVAL);
  const activeValidated = validatedCycles.records.find((record) => record.key === activeValidatedKey &&
    canonicalMarketInstrumentKey(record.series.instrument) === canonicalMarketInstrumentKey(series?.instrument ?? instrument) &&
    researchInterval === DAILY_INTERVAL);
  const [chartType, setChartType] = useState<"candlestick" | "line">(
    "candlestick",
  );
  const [focusedIndicator, setFocusedIndicator] =
    useState<IndicatorId>("sma");
  const [visibleIndicatorIds, setVisibleIndicatorIds] = useState<IndicatorId[]>(
    [],
  );
  const [favoriteIndicatorIds, setFavoriteIndicatorIds] = useState<
    IndicatorId[]
  >([...DEFAULT_FAVORITE_INDICATOR_IDS]);
  const [openIndicatorCategory, setOpenIndicatorCategory] =
    useState<IndicatorCategoryId | null>(null);
  const [indicatorSettings, setIndicatorSettings] = useState(
    createDefaultIndicatorSettings,
  );
  const [indicatorPreferencesReady, setIndicatorPreferencesReady] =
    useState(false);
  const [strategyAId, setStrategyAId] = useState<StrategyId | "">("");
  const [strategyAParameters, setStrategyAParameters] =
    useState<StrategyParameters>({});
  const [strategyBId, setStrategyBId] = useState<StrategyId | "">("");
  const [strategyBParameters, setStrategyBParameters] =
    useState<StrategyParameters>({});
  const [strategyCId, setStrategyCId] = useState<StrategyId | "">("");
  const [strategyCParameters, setStrategyCParameters] =
    useState<StrategyParameters>({});
  const [appliedStrategyPlan, setAppliedStrategyPlan] =
    useState<StrategyAllocationPlan | null>(null);
  const [appliedChartRange, setAppliedChartRange] =
    useState<AppliedChartRange>({ kind: "workspace" });
  const [strategyAEntryFilterDraft, setStrategyAEntryFilterDraft] = useState(
    () => createMovingAverageSlopeFilterDraft(),
  );
  const [strategyBEntryFilterDraft, setStrategyBEntryFilterDraft] = useState(
    () => createMovingAverageSlopeFilterDraft(),
  );
  const [strategyCEntryFilterDraft, setStrategyCEntryFilterDraft] = useState(
    () => createMovingAverageSlopeFilterDraft(),
  );
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stored = readWorkspaceSwitchPreferences().entryFilters;
      if (stored.A) setStrategyAEntryFilterDraft(stored.A);
      if (stored.B) setStrategyBEntryFilterDraft(stored.B);
      if (stored.C) setStrategyCEntryFilterDraft(stored.C);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [initialCash, setInitialCash] = useState(100_000);
  const [commissionPercent, setCommissionPercent] = useState(
    DEFAULT_COMMISSION_PERCENT,
  );
  const [slippagePercent, setSlippagePercent] = useState(0.02);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MarketInstrument[]>([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState("");
  const [cachedPreviewAt, setCachedPreviewAt] = useState<number | null>(
    null,
  );
  const [temporaryQuote, setTemporaryQuote] =
    useState<MarketTemporaryQuote | null>(null);
  const [refreshedShortcutMarkets, setRefreshedShortcutMarkets] =
    useState<Map<string, ShortcutMarketRefreshResult>>(
      () => new Map(),
    );
  const [refreshingSavedMarkets, setRefreshingSavedMarkets] =
    useState(false);
  const [shortcutRefreshProgress, setShortcutRefreshProgress] =
    useState<ShortcutRefreshProgress | null>(null);
  const [shortcutRefreshCoolingDown, setShortcutRefreshCoolingDown] =
    useState(false);
  const [sourceHealth, setSourceHealth] = useState<
    MarketSourceHealthRecord[]
  >([]);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [shortcutRefreshRequestVersion, setShortcutRefreshRequestVersion] =
    useState(0);
  const [screening, setScreening] = useState(false);
  const smaOverlay = useSmaPositionOverlayPreferences();
  useEffect(() => {
    if (!series || !smaOverlay.ready) return;
    const controller = new AbortController();
    void seedCompletedValidatedCycles(series, CYCLE_POSITION_OVERLAY_OPTIONS, controller.signal).catch((error) => {
      if (!controller.signal.aborted) setCycleSyncNotice(error instanceof NikkeiCycleVerificationError
        ? nikkeiCycleVerificationMessage(error)
        : error instanceof ValidatedCycleError ? validatedCycleErrorMessage(error) : copy.validatedCycle.errors.storage);
    });
    return () => controller.abort();
  }, [series, smaOverlay.ready]);
  const [screeningError, setScreeningError] = useState<
    ScreeningValidationErrorCode | "volume-unavailable" | "run" | ""
  >("");
  const [screenResults, setScreenResults] = useState<
    ScreeningSingleResult[]
  >([]);
  const [screeningObjective, setScreeningObjective] =
    useState<ScreeningObjective>("totalReturn");
  const [screenResultsObjective, setScreenResultsObjective] =
    useState<ScreeningObjective>("totalReturn");
  const [screeningValidationMode, setScreeningValidationMode] =
    useState<ScreeningValidationMode>("sample");
  const [sampleValidationPeriods, setSampleValidationPeriods] =
    useState<ScreeningSamplePeriodConfig[]>(() =>
      DEFAULT_SAMPLE_VALIDATION_PERIODS.map((period) => ({
        ...period,
      })),
    );
  const [screeningCustomRange, setScreeningCustomRange] = useState(
    DEFAULT_SCREENING_CUSTOM_RANGE,
  );
  const [screeningMultiRanges, setScreeningMultiRanges] = useState<
    ScreeningDateWindow[]
  >(() => DEFAULT_SCREENING_MULTI_RANGES.map((range) => ({ ...range })));
  const [screeningPreferencesReady, setScreeningPreferencesReady] =
    useState(false);
  const [rollingWindowYears, setRollingWindowYears] = useState(
    DEFAULT_ROLLING_WINDOW_YEARS,
  );
  const [validationProgress, setValidationProgress] =
    useState<ScreeningValidationProgress | null>(null);
  const [validationReport, setValidationReport] =
    useState<ScreeningValidationReport | null>(null);
  const [screenProgress, setScreenProgress] =
    useState<CombinationScreeningProgress>(emptyCombinationProgress);
  const [screenEngineStatus, setScreenEngineStatus] =
    useState<LocalScreeningEngineStatus | null>(null);
  const [combinationResults, setCombinationResults] = useState<
    ScreeningCombinationResult[]
  >([]);
  const [chartResultGroupKey, setChartResultGroupKey] = useState("single");
  const [chartResultIndex, setChartResultIndex] = useState(0);
  const [strategyAAllocationPercent, setStrategyAAllocationPercent] = useState(
    DEFAULT_STRATEGY_A_ALLOCATION * 100,
  );
  const [strategyBAllocationPercent, setStrategyBAllocationPercent] = useState(
    DEFAULT_STRATEGY_B_ALLOCATION * 100,
  );
  const [strategyCAllocationPercent, setStrategyCAllocationPercent] =
    useState(0);
  const [tacticalAllocationMode, setTacticalAllocationMode] =
    useState<TacticalAllocationMode>(DEFAULT_TACTICAL_ALLOCATION_MODE);
  const intervalResearchSnapshotsRef = useRef<
    Record<WorkspaceInterval, IntervalResearchSnapshot>
  >({
    "1d": createIntervalResearchSnapshot(DAILY_INTERVAL),
    "1m": createIntervalResearchSnapshot(INTRADAY_INTERVAL),
  });
  const {
    savedBacktests, setSavedBacktests, savedBacktestFolders, setSavedBacktestFolders,
    savedBacktestsLoading, savedBacktestsError, setSavedBacktestsError,
  } = sharedMarket;
  const [expandedSavedBacktestGroups, setExpandedSavedBacktestGroups] =
    useState<string[]>([]);
  const [collapsedSavedBacktestFolderIds, setCollapsedSavedBacktestFolderIds] =
    useState<number[]>([]);
  const [savedBacktestDrag, setSavedBacktestDrag] =
    useState<SavedBacktestDragState | null>(null);
  const [savedBacktestDropTarget, setSavedBacktestDropTarget] = useState("");
  const [savedBacktestOrderSaving, setSavedBacktestOrderSaving] =
    useState(false);
  const [savedBacktestFolderSaving, setSavedBacktestFolderSaving] =
    useState(false);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [shortcutBatchProgress, setShortcutBatchProgress] =
    useState<ShortcutBatchProgress>({
      completed: 0,
      total: 0,
      saved: 0,
      failed: 0,
      currentInstrument: "",
      status: "idle",
    });
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const indicatorMenusRef = useRef<HTMLDivElement>(null);
  const chartSectionRef = useRef<HTMLElement>(null);
  const screeningAbortRef = useRef<AbortController | null>(null);
  const visibleInstrumentKeyRef = useRef(
    savedBacktestInstrumentKey(defaultInstrument),
  );
  const shortcutBatchAbortRef = useRef<AbortController | null>(null);
  const shortcutBatchStopRequestedRef = useRef(false);
  const screeningCacheRestoreKeyRef = useRef("");
  const screenProgressRef = useRef<CombinationScreeningProgress>(
    emptyCombinationProgress(),
  );
  const shortcutRefreshAbortRef = useRef<AbortController | null>(null);
  const currentSeriesKeyRef = useRef("");
  const latestSeriesDateRef = useRef("");
  const marketSeriesRef = useRef<MarketSeries | null>(null);
  const canonicalSeriesRef = useRef<MarketSeries | null>(null);
  const temporaryQuoteRef = useRef<MarketTemporaryQuote | null>(null);
  const refreshedShortcutMarketsRef = useRef<
    Map<string, ShortcutMarketRefreshResult>
  >(new Map());
  const cachedSeriesActiveRef = useRef(false);
  const sourceHistoryAuditKeyRef = useRef("");
  const volumeRepairAttemptKeyRef = useRef("");
  const latestSourceAuditAtRef = useRef(0);
  const credentialAuditRetryAfterRef = useRef(
    new Map<string, number>(),
  );
  const lastMarketRefreshAttemptAtRef = useRef(0);
  const automaticRefreshBackoffRef = useRef({
    failures: 0,
    retryAfter: 0,
  });
  const shortcutRefreshCooldownTimerRef = useRef<number | null>(null);
  const handledShortcutRefreshRequestVersionRef = useRef(0);
  const savedBacktestRollingSyncRef = useRef(new Map<string, string>());
  const primaryBackoffRef = useRef({
    instrumentKey: "",
    failures: 0,
    retryAfter: 0,
  });
  const sharedRangeSessionsRef = useRef(
    DEFAULT_SAMPLE_VALIDATION_SESSIONS,
  );
  const sharedRangeRef = useRef({ startDate: "", endDate: "" });
  const activeIndicator = getIndicator(focusedIndicator);
  const indicatorParameters = indicatorSettings[focusedIndicator];
  const volumeCoverage = useMemo(
    () => assessMarketVolumeCoverage(series?.bars ?? []),
    [series],
  );
  const reliableVolume = volumeCoverage.reliable;
  const focusedIndicatorVolumeUnavailable =
    indicatorRequiresVolume(focusedIndicator) && !reliableVolume;
  const focusedIndicatorVisible =
    visibleIndicatorIds.includes(focusedIndicator) &&
    !focusedIndicatorVolumeUnavailable;
  const effectiveVisibleIndicatorIds = useMemo(
    () =>
      visibleIndicatorIds.filter(
        (id) => reliableVolume || !indicatorRequiresVolume(id),
      ),
    [reliableVolume, visibleIndicatorIds],
  );
  const visibleIndicators = useMemo<readonly ChartIndicatorConfiguration[]>(
    () =>
      effectiveVisibleIndicatorIds.map((id) => ({
        id,
        parameters: indicatorSettings[id],
      })),
    [effectiveVisibleIndicatorIds, indicatorSettings],
  );
  const chartIndicators = visibleIndicators;
  const savedBacktestGroups = useMemo(
    () => groupSavedBacktests(savedBacktests),
    [savedBacktests],
  );
  const cyclesForInstrument = (target: MarketInstrument) => validatedCycles.records.filter((record) =>
    canonicalMarketInstrumentKey(record.series.instrument) === canonicalMarketInstrumentKey(target));
  const contextMarketSeriesForRecord = (record: ValidatedCycleStrategy): MarketSeries => {
    const instrumentKey = canonicalMarketInstrumentKey(record.series.instrument);
    if (series && canonicalMarketInstrumentKey(series.instrument) === instrumentKey) return series;
    const key = savedBacktestInstrumentKey(record.series.instrument);
    const latest = refreshedShortcutMarkets.get(key)?.canonicalSeries;
    const shared = [sharedMarket.nikkei, sharedMarket.series].find(value => value &&
      canonicalMarketInstrumentKey(value.instrument) === instrumentKey);
    const basis = latest ? preferWorkspaceSeries(record.series, latest) : record.series;
    return shared ? preferWorkspaceSeries(basis, shared) : basis;
  };
  const orphanCycles = validatedCycles.records.filter((record) => !savedBacktestGroups.some((group) =>
    canonicalMarketInstrumentKey(record.series.instrument) === canonicalMarketInstrumentKey(group.instrument)));
  const expandedCycleGroupsRef = useRef(new Set<string>());
  useEffect(() => {
    const keys = savedBacktestGroups.filter((group) => validatedCycles.records.some((record) =>
      canonicalMarketInstrumentKey(record.series.instrument) === canonicalMarketInstrumentKey(group.instrument)) &&
      !expandedCycleGroupsRef.current.has(group.key)).map((group) => group.key);
    if (keys.length) {
      keys.forEach((key) => expandedCycleGroupsRef.current.add(key));
      setExpandedSavedBacktestGroups((current) => [...new Set([...current, ...keys])]);
    }
  }, [savedBacktestGroups, validatedCycles.records]);
  const availableStrategies = useMemo(
    () => getStrategiesForInterval(researchInterval),
    [researchInterval],
  );
  const archivedStrategyOption = (id: StrategyId | "") =>
    id && !availableStrategies.some((strategy) => strategy.id === id) ? (
      <option value={id} hidden>{copy.strategies[id].name}</option>
    ) : null;
  const instrumentShortcutFolders = useMemo(
    () =>
      savedBacktestFolders.filter((folder) => folder.scope === "instrument"),
    [savedBacktestFolders],
  );
  const savedBacktestInstrumentSections = useMemo(() => {
    const sections: Array<{
      folder: SavedBacktestFolder | null;
      groups: typeof savedBacktestGroups;
    }> = instrumentShortcutFolders.map((folder) => ({
      folder,
      groups: savedBacktestGroups.filter(
        (group) => group.instrumentFolderId === folder.id,
      ),
    }));
    const unfiledGroups = savedBacktestGroups.filter(
      (group) =>
        group.instrumentFolderId === null ||
        !instrumentShortcutFolders.some(
          (folder) => folder.id === group.instrumentFolderId,
        ),
    );
    if (unfiledGroups.length > 0) {
      sections.push({ folder: null, groups: unfiledGroups });
    }
    return sections;
  }, [instrumentShortcutFolders, savedBacktestGroups]);
  const activeScreeningRunInstrumentKey = savedBacktestInstrumentKey(
    series?.instrument ?? instrument,
  );
  const activeSavedBacktestGroup = savedBacktestGroups.find(
    (group) => group.key === activeScreeningRunInstrumentKey,
  );
  const activeSavedGroupRequiresVolume =
    activeSavedBacktestGroup?.records.some(
      (record) =>
        record.interval === researchInterval &&
        strategyPlanRequiresVolume(record.plan),
    ) ?? false;
  const screeningBlockedByVolume =
    !reliableVolume && activeSavedGroupRequiresVolume;

  return {
    temporaryQuoteRef, setTemporaryQuote, automaticRefreshBackoffRef,
    lastMarketRefreshAttemptAtRef, setLoading, setErrorCode, instrument, researchInterval,
    primaryBackoffRef, canonicalSeriesRef, marketSeriesRef, currentSeriesKeyRef,
    latestSeriesDateRef, volumeRepairAttemptKeyRef, setSeries, sharedRangeRef,
    sharedRangeSessionsRef, setStartDate, setEndDate, setSampleValidationPeriods,
    cachedSeriesActiveRef, setCachedPreviewAt, setSourceHealth, credentialAuditRetryAfterRef,
    sourceHistoryAuditKeyRef, latestSourceAuditAtRef, refreshVersion, setRefreshVersion,
    setShortcutRefreshRequestVersion, query, setSearchResults, setSearching, searchContainerRef,
    openIndicatorCategory, indicatorMenusRef, setOpenIndicatorCategory, screeningAbortRef,
    shortcutBatchAbortRef, shortcutRefreshAbortRef, shortcutRefreshCooldownTimerRef,
    setFocusedIndicator, setVisibleIndicatorIds, setFavoriteIndicatorIds, setIndicatorSettings,
    setIndicatorPreferencesReady, indicatorPreferencesReady, focusedIndicator,
    visibleIndicatorIds, favoriteIndicatorIds, indicatorSettings, setScreeningValidationMode,
    setScreeningMultiRanges, setScreeningPreferencesReady, screeningPreferencesReady,
    screeningValidationMode, screeningMultiRanges, series, screening,
    screeningCacheRestoreKeyRef, setScreenResults, setCombinationResults,
    setScreenResultsObjective, setValidationReport, setScreenProgress, setScreeningError,
    screenProgressRef, screenProgress, sharedMarket,
    setSavedBacktestsError, setSavedBacktests, setSavedBacktestFolders, savedBacktestsLoading,
    savedBacktestsError, savedBacktests, savedBacktestFolders, setShortcutRefreshCoolingDown,
    setShortcutRefreshProgress, refreshingSavedMarkets, shortcutRefreshCoolingDown,
    reloadTrendRiskInputs, setRefreshingSavedMarkets, refreshedShortcutMarketsRef,
    setRefreshedShortcutMarkets, shortcutRefreshRequestVersion,
    handledShortcutRefreshRequestVersionRef, temporaryQuote, strategyAId, strategyBId,
    strategyCId, strategyAAllocationPercent, strategyBAllocationPercent,
    strategyCAllocationPercent, strategyAParameters, strategyBParameters, strategyCParameters,
    tacticalAllocationMode, strategyAEntryFilterDraft, strategyBEntryFilterDraft,
    strategyCEntryFilterDraft, smaOverlay, reliableVolume, startDate, endDate,
    appliedStrategyPlan, appliedChartRange, activeValidated, cachedPreviewAt, sourceHealth,
    initialCash, commissionPercent, slippagePercent, chartSectionRef, setActiveValidatedKey,
    setAppliedChartRange, setAppliedStrategyPlan, setStrategyAId, setStrategyAParameters,
    setStrategyBId, setStrategyBParameters, setStrategyCId, setStrategyCParameters,
    setStrategyAAllocationPercent, setStrategyBAllocationPercent, setStrategyCAllocationPercent,
    setTacticalAllocationMode, setStrategyAEntryFilterDraft, setStrategyBEntryFilterDraft,
    setStrategyCEntryFilterDraft, validationReport, focusedIndicatorVolumeUnavailable,
    activeIndicator, setSaveStatus, visibleIndicators, setExpandedSavedBacktestGroups,
    setValidationProgress, setScreenEngineStatus, screeningObjective, screenResultsObjective,
    sampleValidationPeriods, screeningCustomRange, rollingWindowYears, screenResults,
    combinationResults, setScreeningObjective, setScreeningCustomRange, setRollingWindowYears,
    effectiveVisibleIndicatorIds, setSavedChartOpenRevision, visibleInstrumentKeyRef,
    setInstrument, setInitialCash, setCommissionPercent, setSlippagePercent, savedBacktestGroups,
    savedBacktestRollingSyncRef, setSavedBacktestFolderSaving,
    setCollapsedSavedBacktestFolderIds, savedBacktestFolderSaving, savedBacktestOrderSaving,
    setSavedBacktestDrag, setSavedBacktestDropTarget, savedBacktestDrag,
    setSavedBacktestOrderSaving, shortcutBatchProgress, shortcutBatchStopRequestedRef,
    setShortcutBatchProgress, setCycleSyncNeedsRepair, setCycleSyncNotice,
    screeningBlockedByVolume, setScreening, intervalResearchSnapshotsRef, setQuery,
    setValidatedChartOpenRevision, refreshedShortcutMarkets, validationProgress,
    shortcutRefreshProgress, chartResultGroupKey, chartResultIndex, setChartResultGroupKey,
    setChartResultIndex, searching, searchResults, loading, chartType, setChartType,
    indicatorParameters, focusedIndicatorVisible, chartIndicators, errorCode,
    validatedChartOpenRevision, savedChartOpenRevision, saveStatus, validatedCycles,
    orphanCycles, contextMarketSeriesForRecord, activeValidatedKey, cycleSyncNotice,
    cycleSyncNeedsRepair, savedBacktestInstrumentSections, collapsedSavedBacktestFolderIds,
    savedBacktestDropTarget, expandedSavedBacktestGroups, instrumentShortcutFolders,
    cyclesForInstrument, archivedStrategyOption, availableStrategies, screeningError,
    screenEngineStatus,
  };
}
