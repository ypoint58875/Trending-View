"use client";
import { loadWorkspaceMarketSeries } from "@/lib/market/workspace-series";
import { verifyNikkeiCycleMarketSeries } from "@/lib/market/shortcut-refresh";
import { NikkeiCycleVerificationError } from "@/lib/market/nikkei-freshness";
import { useWorkspaceMarket } from "../components/WorkspaceMarketProvider";
import { IndicatorTabs } from "../components/IndicatorTabs";
import { completedContextSeries } from "@/lib/analysis/market-context";
import { SmaPositionOverlayControls, useSmaPositionOverlayPreferences } from "../components/SmaPositionOverlayControls";
import { ValidatedCycleShortcuts, useValidatedCycles } from "../components/ValidatedCycleShortcuts";
import { prepareValidatedCycleHistory, createValidatedCycleStrategy, ValidatedCycleError, type ValidatedCycleStrategy } from "@/lib/analysis/validated-cycle-strategy";
import { publishValidatedCycle, readValidatedCycles } from "@/lib/analysis/validated-cycle-strategy-store";
import { validatedCycleRulesMatch } from "@/lib/analysis/validated-cycle-preview";

import {
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SCREENING_POSITIONING_MODEL_VERSION, SCREENING_RESULT_MODEL_VERSION } from "@/lib/analysis/strategy-combinations";
import { ScreeningValidationError } from "@/lib/analysis/screening-validation";
import { cycleParameterProfile } from "@/lib/analysis/cycle-parameter-profile";
import {
  CYCLE_VALIDATION_PREFERENCES_KEY,
  parseCycleValidationPreferences,
  resolveCycleEvaluationSessions,
  type CycleEvaluationHistory,
} from "@/lib/analysis/cycle-validation-preferences";
import { zhCN as copy, validatedCycleErrorMessage } from "@/app/i18n/zh-CN";
import { CommittedNumberInput } from "@/app/components/CommittedNumberInput";
import { StrategyCycleRollingChart } from "@/app/components/StrategyCycleRollingChart";
import {
  CYCLE_DAILY_SCREENING_WINDOW,
  DEFAULT_CYCLE_EVALUATION_SESSIONS,
  MAX_CYCLE_SCREENING_WINDOW,
  MAX_CYCLE_OPTIMIZATION_UNITS,
  MIN_CYCLE_SCREENING_WINDOW,
  NIKKEI_CYCLE_MODEL,
  NIKKEI_CYCLE_CONFLICT_POLICY,
  completedNikkeiCycleSeries,
  isNikkeiCycleInstrument,
  barsAvailableAtCycleDecision,
  buildCycleScreeningWindows,
  buildStrategyCycleRollingSchedule,
  resolveRuleLockedCycleSnapshots,
  type StrategyCycleRollingReport,
  type StrategyCycleSelectionSnapshot,
} from "@/lib/analysis/strategy-cycle-validation";
import {
  clearStrategyCycleValidationTask,
  readLatestStrategyCycleValidationTask,
  cycleTaskHistoryDigest,
  cycleTaskRecentPrefixDigests,
  reusableCycleTaskSnapshots,
  writeStrategyCycleValidationTask,
  type StoredStrategyCycleValidationTask,
} from "@/lib/analysis/strategy-cycle-validation-store";
import {
  cancelScreeningInLocalEngine,
  enqueueScreeningBatchInLocalEngine,
  holdScreeningBatchLeaseInLocalEngine,
  LocalScreeningEngineProtocolError,
  LocalScreeningEngineSubmissionError,
  localScreeningEngineAvailable,
  screeningJobRequest,
  waitForScreeningBatchInLocalEngine,
} from "@/lib/analysis/screening-local-engine-client";
import type { LocalScreeningJobBatchUnit } from "@/lib/analysis/screening-local-engine-protocol";
import {
  SCREENING_OBJECTIVES,
  type ScreeningObjective,
} from "@/lib/analysis/screening";
import { screeningResultPlan } from "@/lib/analysis/screening-plan";
import {
  buildCheckpointIdentity,
  hashMarketBars,
  runScreeningInWorker,
  type WorkerScreeningOptions,
} from "@/lib/analysis/screening-worker-client";
import {
  resolveTrailingTradingSessionRange,
  type ScreeningValidationOutcome,
} from "@/lib/analysis/screening-validation";
import { selectBestShortcutScreeningResult } from "@/lib/analysis/shortcut-batch-screening";
import {
  groupSavedBacktests,
  savedBacktestInstrumentKey,
  type SavedBacktestRecord,
} from "@/lib/analysis/saved-backtests";
import { VOLUME_REQUIRED_STRATEGY_IDS, type StrategyId } from "@/lib/analysis/strategies";
import { resolveCanonicalMarketProfile } from "@/lib/market/canonical";
import { assessMarketVolumeCoverage } from "@/lib/market/quality";
import type { MarketInstrument, MarketSeries } from "@/lib/market/types";

const DAILY_INTERVAL = "1d" as const;
const CYCLE_MAX_COMBINATION_STRATEGIES = 6;
const HISTORICAL_EXECUTION_POLICY = "hybrid" as const;
interface ProgressState {
  completed: number;
  total: number;
  decisionTime: string;
  screeningWindow: number;
}

async function loadStrategyValidationMarketSeries(
  instrument: MarketInstrument,
  signal: AbortSignal,
  refreshLatest = false,
  validationAnchor?: string,
  requiredDates: readonly string[] = [],
): Promise<MarketSeries> {
  const series = await loadWorkspaceMarketSeries(instrument, signal, refreshLatest, requiredDates);
  const completed = completedNikkeiCycleSeries(series);
  if (validationAnchor && completed.bars.at(-1)!.time > validationAnchor && !completed.bars.some(bar => bar.time === validationAnchor))
    throw new Error(copy.cycleValidation.marketError);
  return completed;
}

function resultLabel(result: Parameters<typeof screeningResultPlan>[0]): string {
  const parameterSuffix = (parameters: unknown) => {
    if (!parameters || typeof parameters !== "object") return "";
    const values = Object.values(parameters as Record<string, number>);
    return values.length ? ` (${values.join("/")})` : "";
  };
  if ("strategyId" in result) {
    return `${copy.strategies[result.strategyId].name}${parameterSuffix(result.parameters)}`;
  }
  const source = result as unknown as Record<string, unknown>;
  const names = "ABCDEFGHI".split("").flatMap((letter) => {
    const id = source[`strategy${letter}Id`];
    return typeof id === "string"
      ? [`${copy.strategies[id as StrategyId].name}${parameterSuffix(source[`strategy${letter}Parameters`])}`]
      : [];
  });
  return names.join(" + ");
}

function formatReturn(value: number | null): string {
  if (value === null) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function matchingCycleProfiles(records: ValidatedCycleStrategy[], instrument: MarketInstrument, windows: readonly number[]) {
  const instrumentKey = resolveCanonicalMarketProfile(instrument).key;
  return records.filter((record) =>
    resolveCanonicalMarketProfile(record.series.instrument).key === instrumentKey && windows.includes(record.screeningWindow));
}

function prepareCycleProfiles(series: MarketSeries, profiles: ValidatedCycleStrategy[], verifiedDates?: ReadonlySet<string>) {
  const correctedWindows = new Set<number>();
  let firstChangedTime: string | null = null;
  for (const profile of profiles) {
    const prepared = prepareValidatedCycleHistory(profile, series, true, verifiedDates);
    series = prepared.series;
    if (prepared.firstChangedTime) {
      correctedWindows.add(profile.screeningWindow);
      if (!firstChangedTime || prepared.firstChangedTime < firstChangedTime) firstChangedTime = prepared.firstChangedTime;
    }
  }
  return { series, profiles, correctedWindows, firstChangedTime };
}

function taskSignature(input: {
  instrument: MarketInstrument;
  series: MarketSeries;
  historyDigest?: string;
  recentPrefixDigests?: string[];
  screeningWindows: number[];
  maxCombinationStrategies: number;
  evaluationSessions: number;
  objective: ScreeningObjective;
  initialCash: number;
  commissionPercent: number;
  slippagePercent: number;
}): string {
  return JSON.stringify({
    rollingSchedule: NIKKEI_CYCLE_MODEL,
    cycleParameterProfile: cycleParameterProfile(isNikkeiCycleInstrument(input.instrument),
      input.series.bars.at(-1)?.time ?? "", input.screeningWindows, input.objective, input.maxCombinationStrategies),
    resultModelVersion: SCREENING_RESULT_MODEL_VERSION,
    conflictPolicy: NIKKEI_CYCLE_CONFLICT_POLICY,
    instrumentKey: savedBacktestInstrumentKey(input.instrument),
    lastBar: input.series.bars.at(-1)?.time,
    barCount: input.series.bars.length,
    historyDigest: input.historyDigest,
    recentPrefixDigests: input.recentPrefixDigests,
    positioningModelVersion: input.historyDigest ? SCREENING_POSITIONING_MODEL_VERSION : undefined,
    screeningWindows: input.screeningWindows,
    maxCombinationStrategies: input.maxCombinationStrategies,
    evaluationSessions: input.evaluationSessions,
    objective: input.objective,
    initialCash: input.initialCash,
    commissionPercent: input.commissionPercent,
    slippagePercent: input.slippagePercent,
  });
}

export function StrategyValidationWorkspace() {
  const { nikkei, publish } = useWorkspaceMarket();
  const c = copy.cycleValidation;
  const validatedCycles = useValidatedCycles();
  const [records, setRecords] = useState<SavedBacktestRecord[]>([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [evaluationHistory, setEvaluationHistory] = useState<CycleEvaluationHistory>({
    sessions: DEFAULT_CYCLE_EVALUATION_SESSIONS, endTime: null,
  });
  const [availableBars, setAvailableBars] = useState<MarketSeries["bars"] | null>(null);
  const latestCompletedTime = availableBars?.at(-1)?.time ?? null;
  const evaluationSessions = useMemo(
    () => resolveCycleEvaluationSessions(evaluationHistory, availableBars ?? []),
    [evaluationHistory, availableBars],
  );
  const [screeningWindow, setScreeningWindow] = useState(CYCLE_DAILY_SCREENING_WINDOW);
  const [screeningWindowMaximum, setScreeningWindowMaximum] = useState(CYCLE_DAILY_SCREENING_WINDOW);
  const [screeningWindowStep, setScreeningWindowStep] = useState(2);
  const maxCombinationStrategies = CYCLE_MAX_COMBINATION_STRATEGIES;
  const smaOverlay = useSmaPositionOverlayPreferences(true);
  const lastReportCalculationRef = useRef<string | null>(null);
  const reportInputsRef = useRef<{
    series: MarketSeries; snapshots: StrategyCycleSelectionSnapshot[]; sessions: number; windows: readonly number[];
    costs?: { initialCash: number; commissionPercent: number; slippagePercent: number };
  } | null>(null);
  const [objective, setObjective] = useState<ScreeningObjective>("totalReturn");
  const [initialCash, setInitialCash] = useState(100_000);
  const [commissionPercent, setCommissionPercent] = useState(0.03);
  const [slippagePercent, setSlippagePercent] = useState(0.02);
  const [loading, setLoading] = useState(true);
  const [shortcutsReady, setShortcutsReady] = useState(false);
  const [shortcutLoadError, setShortcutLoadError] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [storedTask, setStoredTask] = useState<StoredStrategyCycleValidationTask | null>(null);
  const [rollingReports, setRollingReports] = useState<StrategyCycleRollingReport[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [selectedReportWindow, setSelectedReportWindow] = useState(CYCLE_DAILY_SCREENING_WINDOW);
  const [reportBars, setReportBars] = useState<MarketSeries["bars"]>([]);
  const [contextHistoryBars, setContextHistoryBars] = useState<MarketSeries["bars"]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const pauseRequestedRef = useRef(false);
  const runningRef = useRef(false);
  const queuedJobIdsRef = useRef<string[]>([]);
  const restoredReportSignatureRef = useRef("");
  const autoResumeSignatureRef = useRef("");


  const groups = useMemo(() => {
    const result = groupSavedBacktests(records).filter((group) => isNikkeiCycleInstrument(group.instrument));
    const localInstruments = [storedTask?.instrument, ...validatedCycles.records.map((record) => record.series.instrument)];
    for (const instrument of localInstruments) {
      if (!instrument || !isNikkeiCycleInstrument(instrument)) continue;
      const key = savedBacktestInstrumentKey(instrument);
      if (!result.some((group) => group.key === key)) result.push({ key, instrument, instrumentFolderId: null, records: [] });
    }
    return result;
  }, [records, storedTask?.instrument, validatedCycles.records]);
  const selectedGroup = groups.find((group) => group.key === selectedKey) ?? groups[0] ?? null;
  const screeningWindows = useMemo(
    () => buildCycleScreeningWindows(screeningWindow, screeningWindowMaximum, screeningWindowStep),
    [screeningWindow, screeningWindowMaximum, screeningWindowStep],
  );
  const rollingReport = rollingReports.find(
    (report) => report.screeningWindow === selectedReportWindow,
  ) ?? rollingReports[0] ?? null;
  useEffect(() => {
    let active = true;
    let preferences = null;
    try {
      preferences = parseCycleValidationPreferences(window.localStorage.getItem(CYCLE_VALIDATION_PREFERENCES_KEY));
    } catch {
      // The task checkpoint remains available when browser preferences cannot be read.
    }
    if (preferences) {
      setScreeningWindow(preferences.screeningWindow);
      setScreeningWindowMaximum(preferences.screeningWindowMaximum);
      setScreeningWindowStep(preferences.screeningWindowStep);
      setSelectedReportWindow(preferences.screeningWindow);
      setEvaluationHistory(preferences.history);
    }
    void readLatestStrategyCycleValidationTask().then((restoredTask) => {
      if (!active) return;
      const task = restoredTask?.signature.includes(`"rollingSchedule":"${NIKKEI_CYCLE_MODEL}"`)
        && restoredTask.signature.includes(`"conflictPolicy":"${NIKKEI_CYCLE_CONFLICT_POLICY}"`)
        && isNikkeiCycleInstrument(restoredTask.instrument)
        ? restoredTask
        : null;
      setStoredTask(task);
      queuedJobIdsRef.current = task?.queuedUnits.map((unit) => unit.jobId) ?? [];
      if (task) setSelectedKey(savedBacktestInstrumentKey(task.instrument));
      if (task) {
        const restoredWindow = task.screeningWindows[0] ?? CYCLE_DAILY_SCREENING_WINDOW;
        const preferenceWindows = preferences && buildCycleScreeningWindows(
          preferences.screeningWindow, preferences.screeningWindowMaximum, preferences.screeningWindowStep,
        );
        if (!preferenceWindows || (task.status === "running" &&
          preferenceWindows.join(",") !== task.screeningWindows.join(","))) {
          setScreeningWindow(restoredWindow);
          setScreeningWindowMaximum(task.screeningWindows.at(-1) ?? restoredWindow);
          setScreeningWindowStep(task.screeningWindows.length > 1
            ? task.screeningWindows[1]! - task.screeningWindows[0]!
            : 2);
          setSelectedReportWindow(restoredWindow);
        }
        if (!preferences || task.status === "running") {
          const { lastBar } = JSON.parse(task.signature) as { lastBar?: string };
          setEvaluationHistory({ sessions: Math.max(3, task.evaluationSessions), endTime: lastBar ?? null });
        }
        setObjective(task.objective);
        setInitialCash(task.initialCash);
        setCommissionPercent(task.commissionPercent);
        setSlippagePercent(task.slippagePercent);
        setProgress({
          completed: task.completedUnits,
          total: task.totalUnits,
          decisionTime: task.snapshots.at(-1)?.decisionTime ?? "",
          screeningWindow: task.snapshots.at(-1)?.screeningWindow ?? 0,
        });
      }
      setLoading(false);
    }).catch(() => {
      if (active) {
        setError(c.restoreError);
        setLoading(false);
      }
    });
    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, [c.restoreError]);

  useEffect(() => {
    if (loading) return;
    try {
      window.localStorage.setItem(CYCLE_VALIDATION_PREFERENCES_KEY, JSON.stringify({
        screeningWindow, screeningWindowMaximum, screeningWindowStep, history: evaluationHistory,
      }));
    } catch {
      // The current settings still work when browser storage is unavailable.
    }
  }, [loading, screeningWindow, screeningWindowMaximum, screeningWindowStep, evaluationHistory]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10_000);
    void fetch("/api/saved-backtests", { cache: "no-store", signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
      const payload = await response.json() as { savedBacktests?: SavedBacktestRecord[] };
      if (!controller.signal.aborted) setRecords(payload.savedBacktests ?? []);
    }).catch(() => {
      if (active) setShortcutLoadError(true);
    }).finally(() => {
      window.clearTimeout(timer);
      if (active) setShortcutsReady(true);
    });
    return () => { active = false; window.clearTimeout(timer); controller.abort(); };
  }, []);

  useEffect(() => {
    if (!selectedGroup) {
      setAvailableBars(null);
      return;
    }
    if (nikkei && isNikkeiCycleInstrument(selectedGroup.instrument)) {
      const completed = completedNikkeiCycleSeries(nikkei);
      setAvailableBars(completed.bars);
      setContextHistoryBars((current) =>
        completed.bars.length >= current.length ? completedContextSeries(nikkei).bars : current,
      );
      return;
    }
    const controller = new AbortController();
    let active = true;
    setAvailableBars(null);
    void loadStrategyValidationMarketSeries(
      selectedGroup.instrument,
      controller.signal,
    ).then((series) => {
      if (!active) return;
      publish(series);
      setAvailableBars(series.bars);
    }).catch((caught) => {
      if ((caught as Error).name !== "AbortError" && active) {
        setAvailableBars(null);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [c.marketError, selectedGroup, nikkei, publish]);

  useEffect(() => {
    if (loading || !latestCompletedTime) return;
    setEvaluationHistory((current) => current.endTime === null
      ? { ...current, endTime: latestCompletedTime }
      : current);
  }, [loading, latestCompletedTime]);

  const reportConfiguration = JSON.stringify([
    initialCash, commissionPercent, slippagePercent, smaOverlay.settings,
  ]);
  const calculateReports = useCallback((
    series: MarketSeries,
    snapshots: StrategyCycleSelectionSnapshot[],
    sessions: number,
    windows: readonly number[],
    restoredCosts?: {
      initialCash: number;
      commissionPercent: number;
      slippagePercent: number;
    },
    previous: readonly ValidatedCycleStrategy[] = [],
    correctedWindows: ReadonlySet<number> = new Set(),
    verifiedDates?: ReadonlySet<string>,
  ): void => {
    const schedule = buildStrategyCycleRollingSchedule(series.bars, sessions, Math.max(...windows));
    if (!schedule) return;
    lastReportCalculationRef.current = reportConfiguration;
    reportInputsRef.current = { series, snapshots, sessions, windows, costs: restoredCosts };
    const reportInitialCash = restoredCosts?.initialCash ?? initialCash;
    const reportCommissionPercent =
      restoredCosts?.commissionPercent ?? commissionPercent;
    const reportSlippagePercent = restoredCosts?.slippagePercent ?? slippagePercent;
    const settings = {
      positionOverlay: smaOverlay.settings,
      initialCash: reportInitialCash,
      commissionRate: reportCommissionPercent / 100,
      slippageRate: reportSlippagePercent / 100,
      interval: DAILY_INTERVAL,
      executionPolicy: HISTORICAL_EXECUTION_POLICY,
    };
    const profiles = windows.map((window) => createValidatedCycleStrategy(
      series, snapshots, sessions, window, settings, undefined,
      previous.find((profile) => profile.screeningWindow === window),
    ));
    setContextHistoryBars(completedContextSeries(series).bars);
    setReportBars(series.bars.slice(schedule.evaluationStartIndex, schedule.evaluationEndIndex + 1));
    setRollingReports(profiles.map((profile) => profile.report));
    void Promise.all(profiles.map((profile) => publishValidatedCycle(profile,
      correctedWindows.has(profile.screeningWindow)
        ? previous.find((item) => item.screeningWindow === profile.screeningWindow)?.revision : undefined, verifiedDates,
    ))).catch((caught) => {
      setError(caught instanceof ValidatedCycleError ? validatedCycleErrorMessage(caught) : copy.validatedCycle.errors.storage);
    });
    setSelectedReportWindow((current) =>
      windows.includes(current) ? current : windows[0] ?? CYCLE_DAILY_SCREENING_WINDOW,
    );
  }, [commissionPercent, initialCash, slippagePercent, smaOverlay.settings, reportConfiguration]);

  useEffect(() => {
    const input = reportInputsRef.current;
    if (input && smaOverlay.ready && !running && lastReportCalculationRef.current !== reportConfiguration) {
      calculateReports(input.series, input.snapshots, input.sessions, input.windows, input.costs);
    }
  }, [calculateReports, reportConfiguration, smaOverlay.ready, running]);

  useEffect(() => {
    if (
      !storedTask ||
      storedTask.status !== "completed" ||
      rollingReports.length > 0 ||
      running ||
      !smaOverlay.ready ||
      !validatedCycles.ready ||
      validatedCycles.records.some((record) => record.screeningWindow === selectedReportWindow &&
        resolveCanonicalMarketProfile(record.series.instrument).key === resolveCanonicalMarketProfile(storedTask.instrument).key) ||
      restoredReportSignatureRef.current === storedTask.signature
    ) {
      return;
    }
    restoredReportSignatureRef.current = storedTask.signature;
    const controller = new AbortController();
    void loadStrategyValidationMarketSeries(
      storedTask.instrument,
      controller.signal,
    ).then(async (cachedSeries) => {
      const signature = JSON.parse(storedTask.signature) as { lastBar: string; barCount: number; historyDigest?: string; recentPrefixDigests?: string[] };
      if (!signature.historyDigest) throw new Error(c.staleTask);
      const profiles = matchingCycleProfiles(await readValidatedCycles(), storedTask.instrument, storedTask.screeningWindows)
        .filter((profile) => profile.report.evaluationEndTime <= signature.lastBar);
      const verification = await verifyNikkeiCycleMarketSeries(
        { ...cachedSeries, bars: cachedSeries.bars.filter((bar) => bar.time <= signature.lastBar) },
        controller.signal, undefined, signature.lastBar,
      );
      const { series, correctedWindows } = prepareCycleProfiles(verification.series, profiles, verification.verifiedDates);
      if (series.bars.length !== signature.barCount) throw new Error(c.staleTask);
      if (taskSignature({
        instrument: storedTask.instrument,
        series,
        historyDigest: await cycleTaskHistoryDigest(series.bars),
        recentPrefixDigests: signature.recentPrefixDigests && await cycleTaskRecentPrefixDigests(series.bars),
        screeningWindows: storedTask.screeningWindows,
        maxCombinationStrategies: storedTask.maxCombinationStrategies ?? 6,
        evaluationSessions: storedTask.evaluationSessions,
        objective: storedTask.objective,
        initialCash: storedTask.initialCash,
        commissionPercent: storedTask.commissionPercent,
        slippagePercent: storedTask.slippagePercent,
      }) !== storedTask.signature) throw new Error(c.staleTask);
      calculateReports(
        series,
        storedTask.snapshots,
        storedTask.evaluationSessions,
        storedTask.screeningWindows,
        {
          initialCash: storedTask.initialCash,
          commissionPercent: storedTask.commissionPercent,
          slippagePercent: storedTask.slippagePercent,
        },
        profiles,
        correctedWindows,
        verification.verifiedDates,
      );
    }).catch((caught) => {
      if ((caught as Error).name === "AbortError") return;
      setError(caught instanceof NikkeiCycleVerificationError
        ? c.officialVerificationPending.replace("{date}", caught.date ?? "—")
        : caught instanceof Error ? caught.message : c.marketError);
    });
    return () => controller.abort();
  }, [c.marketError, c.officialVerificationPending, c.staleTask, calculateReports, rollingReports.length, running, storedTask,
    validatedCycles.ready, validatedCycles.records, selectedReportWindow, smaOverlay.ready]);

  const showValidatedCycle = useCallback((record: ValidatedCycleStrategy) => {
    reportInputsRef.current = null;
    setContextHistoryBars(completedContextSeries(record.series).bars);
    setReportBars(record.series.bars.filter((bar) => bar.time >= record.startTime));
    setSelectedReportWindow(record.screeningWindow);
    const synchronized = validatedCycleRulesMatch(record, smaOverlay.settings);
    setPreviewLoading(!synchronized);
    setRollingReports(synchronized ? [record.report] : []);
  }, [smaOverlay.settings]);

  useEffect(() => {
    if (running || loading || !smaOverlay.ready) return;
    const instrument = selectedGroup?.instrument ?? storedTask?.instrument;
    const profiles = validatedCycles.records.filter((record) => instrument &&
      resolveCanonicalMarketProfile(record.series.instrument).key === resolveCanonicalMarketProfile(instrument).key);
    const profile = profiles.find((record) => record.screeningWindow === selectedReportWindow) ?? (!storedTask ? profiles[0] : undefined);
    if (profile) showValidatedCycle(profile);
  }, [validatedCycles.records, loading, running, selectedReportWindow, selectedGroup, storedTask, showValidatedCycle, smaOverlay.ready]);

  const start = useCallback(async () => {
    if (!selectedGroup || running) return;
    setError("");
    reportInputsRef.current = null;
    const controller = new AbortController();
    abortRef.current = controller;
    pauseRequestedRef.current = false;
    runningRef.current = true;
    setRunning(true);
    let currentTask: Omit<StoredStrategyCycleValidationTask, "key" | "version" | "updatedAt"> | null = null;
    try {
      if (screeningWindows.length === 0) throw new Error(c.invalidPeriods);
      const previous = matchingCycleProfiles(await readValidatedCycles(), selectedGroup.instrument, screeningWindows);
      const anchors = previous.map((profile) => profile.report.evaluationEndTime);
      if (storedTask && savedBacktestInstrumentKey(storedTask.instrument) === savedBacktestInstrumentKey(selectedGroup.instrument)) {
        const { lastBar } = JSON.parse(storedTask.signature) as { lastBar?: string };
        if (lastBar) anchors.push(lastBar);
      }
      const validationAnchor = anchors.sort()[0];
      const requiredDates = [...new Set([
        ...previous.map(profile => profile.series.bars[0]!.time),
        ...anchors,
      ])];
      const refreshed = await loadStrategyValidationMarketSeries(
        selectedGroup.instrument,
        controller.signal,
        true,
        validationAnchor,
        requiredDates,
      );
      const verification = await verifyNikkeiCycleMarketSeries(refreshed, controller.signal, validationAnchor);
      publish(refreshed);
      const { series, profiles, correctedWindows, firstChangedTime } = prepareCycleProfiles(
        verification.series, previous, verification.verifiedDates,
      );
      const requestedSessions = resolveCycleEvaluationSessions(evaluationHistory, series.bars);
      const profileStart = profiles.map((profile) => series.bars.findIndex((bar) => bar.time === profile.startTime));
      const runEvaluationSessions = profileStart.length && profileStart.every((index) => index >= 0)
        ? Math.max(requestedSessions, series.bars.length - Math.min(...profileStart)) : requestedSessions;
      const [historyDigest, recentPrefixDigests] = await Promise.all([
        cycleTaskHistoryDigest(series.bars), cycleTaskRecentPrefixDigests(series.bars),
      ]);
      const signatureForSessions = (sessions: number) => taskSignature({
        instrument: selectedGroup.instrument,
        series,
        historyDigest,
        recentPrefixDigests,
        screeningWindows,
        maxCombinationStrategies,
        evaluationSessions: sessions,
        objective,
        initialCash,
        commissionPercent,
        slippagePercent,
      });
      const taskSnapshots = await reusableCycleTaskSnapshots(storedTask, signatureForSessions(runEvaluationSessions), series.bars);
      const schedule = buildStrategyCycleRollingSchedule(
        series.bars,
        runEvaluationSessions,
        screeningWindows.at(-1)!,
      );
      if (!schedule) throw new Error(c.insufficientHistory);
      let optimizationUnits = schedule.optimizationUnits * screeningWindows.length;
      const signature = signatureForSessions(runEvaluationSessions);
      if (storedTask && storedTask.signature !== signature) {
        await cancelScreeningInLocalEngine(
          storedTask.queuedUnits.map((unit) => unit.jobId),
        );
      }
      const decisionByTime = new Map(schedule.decisionIndexes.map((index) => [series.bars[index]!.time, index]));
      const reusable = new Map<string, StrategyCycleSelectionSnapshot>();
      const selectedWindows = new Set(screeningWindows);
      // Published selections own the historical cycle when a task overlaps it.
      const publishedSnapshots = profiles.flatMap((profile) => profile.snapshots.filter((snapshot) =>
        !firstChangedTime || snapshot.decisionTime < firstChangedTime));
      const evaluationIndexes = new Map(series.bars.slice(schedule.evaluationStartIndex)
        .map((bar, offset) => [bar.time, schedule.evaluationStartIndex + offset]));
      for (const snapshot of [...taskSnapshots, ...publishedSnapshots]) {
        const decisionIndex = evaluationIndexes.get(snapshot.decisionTime);
        if (decisionIndex === undefined || !selectedWindows.has(snapshot.screeningWindow)) continue;
        if (!decisionByTime.has(snapshot.decisionTime)) continue;
        reusable.set(`${snapshot.screeningWindow}:${decisionIndex}`, { ...snapshot, decisionIndex });
      }
      const settings = {
        initialCash,
        commissionRate: commissionPercent / 100,
        slippageRate: slippagePercent / 100,
        interval: DAILY_INTERVAL,
        executionPolicy: HISTORICAL_EXECUTION_POLICY,
      };
      const ruleLockSettings = {
        ...settings,
        positionOverlay: smaOverlay.settings,
      };
      const ruleLockReportCache = new Map<number, StrategyCycleRollingReport>();
      resolveRuleLockedCycleSnapshots(
        series.bars,
        schedule,
        screeningWindows,
        ruleLockSettings,
        reusable,
        (reason) => c.ruleLockedLabels[reason],
        ruleLockReportCache,
      );
      let snapshots = [...reusable.values()];
      const completed = new Set(reusable.keys());
      const pendingUnits = optimizationUnits - completed.size;
      if (pendingUnits > MAX_CYCLE_OPTIMIZATION_UNITS) {
        throw new Error(c.tooManyUnits.replace("{count}", String(pendingUnits)));
      }
      const initialQueuedUnits = storedTask?.signature === signature
        ? storedTask.queuedUnits.filter(
            (unit) => !completed.has(`${unit.screeningWindow}:${unit.decisionIndex}`),
          )
        : [];
      const queuedByKey = new Map(
        initialQueuedUnits.map((unit) => [
          `${unit.screeningWindow}:${unit.decisionIndex}`,
          unit,
        ]),
      );
      currentTask = {
        signature,
        instrument: selectedGroup.instrument,
        screeningWindows,
        updateIntervals: [],
        maxCombinationStrategies,
        evaluationSessions: runEvaluationSessions,
        objective,
        initialCash,
        commissionPercent,
        slippagePercent,
        completedUnits: completed.size,
        totalUnits: optimizationUnits,
        snapshots,
        queuedUnits: [...queuedByKey.values()],
        status: "running",
        lastError: null,
      };

      const localEngine = pendingUnits > 0 ? await localScreeningEngineAvailable() : false;
      if (
        !localEngine &&
        storedTask?.signature === signature &&
        initialQueuedUnits.length > 0
      ) {
        throw new Error(c.localEngineError);
      }
      if (localEngine) {
        await writeStrategyCycleValidationTask(currentTask);
        const batchJobs: LocalScreeningJobBatchUnit[] = [];
        const batchUnits: Array<{
          decisionIndex: number;
          decisionTime: string;
          screeningWindow: number;
          unitKey: string;
        }> = [];
        for (const decisionIndex of schedule.decisionIndexes) {
          if (screeningWindows.every((window) => completed.has(`${window}:${decisionIndex}`))) continue;
          const availableBars = barsAvailableAtCycleDecision(series.bars, decisionIndex);
          const barsHash = hashMarketBars(availableBars);
          const volumeReliable = assessMarketVolumeCoverage(availableBars).reliable;
          for (const screeningWindow of screeningWindows) {
            if (controller.signal.aborted) throw new DOMException("Paused", "AbortError");
            const unitKey = `${screeningWindow}:${decisionIndex}`;
            if (completed.has(unitKey)) continue;
            const range = resolveTrailingTradingSessionRange(availableBars, screeningWindow);
            if (!range) throw new Error(c.insufficientHistory);
            const options: WorkerScreeningOptions = {
              cycleParameterProfile: cycleParameterProfile(isNikkeiCycleInstrument(selectedGroup.instrument),
                range.endTime, [screeningWindow], objective, maxCombinationStrategies),
              objective,
              excludedStrategyIds: volumeReliable ? undefined : VOLUME_REQUIRED_STRATEGY_IDS,
              checkpointNamespace: `cycle:${selectedGroup.key}:${decisionIndex}:${screeningWindow}`,
              signal: controller.signal,
              preserveLocalJobOnAbort: true,
              maxCombinationStrategies,
            };
            const validationConfig = {
              mode: "sample" as const,
              periods: [{ sessions: screeningWindow, weight: 100 }],
            };
            const checkpoint = buildCheckpointIdentity(
              availableBars,
              { ...settings, startTime: range.startTime, endTime: range.endTime },
              validationConfig,
              options,
              barsHash,
            );
            const request = screeningJobRequest(
              availableBars,
              { ...settings, startTime: range.startTime, endTime: range.endTime },
              validationConfig,
              options,
              checkpoint,
            );
            const { bars: _bars, ...unitRequest } = request;
            void _bars;
            batchJobs.push({ ...unitRequest, barCount: availableBars.length });
            batchUnits.push({
              decisionIndex,
              decisionTime: series.bars[decisionIndex]!.time,
              screeningWindow,
              unitKey,
            });
          }
        }
        const recordQueued = async (jobIds: string[], offset: number) => {
          jobIds.forEach((jobId, index) => {
            const unit = batchUnits[offset + index]!;
            queuedByKey.set(unit.unitKey, {
              decisionIndex: unit.decisionIndex,
              decisionTime: unit.decisionTime,
              screeningWindow: unit.screeningWindow,
              jobId,
            });
          });
          if (!currentTask) throw new Error(c.localEngineError);
          currentTask = { ...currentTask, queuedUnits: [...queuedByKey.values()] };
          queuedJobIdsRef.current = currentTask.queuedUnits.map(unit => unit.jobId);
          await writeStrategyCycleValidationTask(currentTask);
          setStoredTask({ ...currentTask, key: "latest", version: 2, updatedAt: new Date().toISOString() });
        };
        const jobIds = batchJobs.length
          ? await enqueueScreeningBatchInLocalEngine(
              series.bars,
              batchJobs,
              controller.signal,
              recordQueued,
            )
          : [];
        if (!jobIds) throw new Error(c.localEngineError);
        void holdScreeningBatchLeaseInLocalEngine(
          queuedJobIdsRef.current,
          controller.signal,
        );
      }

      const recordOutcome = async (
        unit: {
          decisionIndex: number;
          decisionTime: string;
          screeningWindow: number;
        },
        outcome: ScreeningValidationOutcome,
      ): Promise<readonly string[]> => {
        const unitKey = `${unit.screeningWindow}:${unit.decisionIndex}`;
        if (completed.has(unitKey)) return [];
        const best = selectBestShortcutScreeningResult(
          outcome.singleResults,
          outcome.results,
          objective,
        );
        if (!best) throw new Error(c.noResult);
        const snapshot: StrategyCycleSelectionSnapshot = {
          decisionIndex: unit.decisionIndex,
          decisionTime: unit.decisionTime,
          screeningWindow: unit.screeningWindow,
          plan: screeningResultPlan(best.result),
          fixedRelativeLongStrategy:
            best.kind === "combination" ? best.result.relativeLongStrategy : null,
          label: resultLabel(best.result),
        };
        reusable.set(unitKey, snapshot);
        snapshots.push(snapshot);
        completed.add(unitKey);
        queuedByKey.delete(unitKey);
        const newlyLocked = resolveRuleLockedCycleSnapshots(
          series.bars,
          schedule,
          [unit.screeningWindow],
          ruleLockSettings,
          reusable,
          (reason) => c.ruleLockedLabels[reason],
          ruleLockReportCache,
        );
        const skippedJobIds: string[] = [];
        for (const locked of newlyLocked) {
          const lockedKey = `${locked.screeningWindow}:${locked.decisionIndex}`;
          snapshots.push(locked);
          completed.add(lockedKey);
          const queuedUnit = queuedByKey.get(lockedKey);
          if (queuedUnit) {
            skippedJobIds.push(queuedUnit.jobId);
            queuedByKey.delete(lockedKey);
          }
        }
        if (skippedJobIds.length > 0) {
          void cancelScreeningInLocalEngine(skippedJobIds);
        }
        queuedJobIdsRef.current = [...queuedByKey.values()].map((item) => item.jobId);
        const latestDecisionTime = newlyLocked.at(-1)?.decisionTime ?? unit.decisionTime;
        currentTask = {
          ...currentTask!,
          completedUnits: completed.size,
          totalUnits: optimizationUnits,
          snapshots,
          queuedUnits: [...queuedByKey.values()],
          status: "running",
        };
        await writeStrategyCycleValidationTask(currentTask);
        setStoredTask({ ...currentTask, key: "latest", version: 2, updatedAt: new Date().toISOString() });
        setProgress({
          completed: completed.size,
          total: optimizationUnits,
          decisionTime: latestDecisionTime,
          screeningWindow: unit.screeningWindow,
        });
        return skippedJobIds;
      };

      const screenUnit = async (decisionIndex: number, screeningWindow: number) => {
        controller.signal.throwIfAborted();
        const availableBars = barsAvailableAtCycleDecision(series.bars, decisionIndex);
        const range = resolveTrailingTradingSessionRange(availableBars, screeningWindow);
        if (!range) throw new Error(c.insufficientHistory);
        const decisionTime = series.bars[decisionIndex]!.time;
        setProgress({ completed: completed.size, total: optimizationUnits, decisionTime, screeningWindow });
        const outcome = await runScreeningInWorker(
          availableBars,
          { ...settings, startTime: range.startTime, endTime: range.endTime },
          { mode: "sample", periods: [{ sessions: screeningWindow, weight: 100 }] },
          {
            cycleParameterProfile: cycleParameterProfile(isNikkeiCycleInstrument(selectedGroup.instrument),
              range.endTime, [screeningWindow], objective, maxCombinationStrategies),
            objective,
            excludedStrategyIds: assessMarketVolumeCoverage(availableBars).reliable ? undefined : VOLUME_REQUIRED_STRATEGY_IDS,
            checkpointNamespace: `cycle:${selectedGroup.key}:${decisionIndex}:${screeningWindow}`,
            signal: controller.signal,
            maxCombinationStrategies,
          },
        );
        await recordOutcome({ decisionIndex, decisionTime, screeningWindow }, outcome);
      };

      if (localEngine) {
        const pendingUnits = currentTask.queuedUnits.filter(
          (unit) => !completed.has(`${unit.screeningWindow}:${unit.decisionIndex}`),
        );
        const unitByJobId = new Map(
          pendingUnits.map((unit) => [unit.jobId, unit]),
        );
        await waitForScreeningBatchInLocalEngine(
          pendingUnits.map((unit) => unit.jobId),
          { signal: controller.signal },
          async (jobId, outcome) => {
            const unit = unitByJobId.get(jobId);
            if (!unit) throw new Error(c.localEngineError);
            return recordOutcome(unit, outcome);
          },
        );
      } else {
        for (const decisionIndex of schedule.decisionIndexes) {
          for (const screeningWindow of screeningWindows) {
            if (!completed.has(`${screeningWindow}:${decisionIndex}`)) await screenUnit(decisionIndex, screeningWindow);
          }
        }
      }
      const accepted: StrategyCycleSelectionSnapshot[] = [];
      for (const window of screeningWindows) {
        const cached = new Map(snapshots.filter((item) => item.screeningWindow === window)
          .map((item) => [item.decisionIndex, item]));
        for (const index of schedule.decisionIndexes) {
          const item = cached.get(index);
          if (item) accepted.push(item);
        }
      }
      snapshots = accepted;
      currentTask = { ...currentTask, completedUnits: snapshots.length, totalUnits: snapshots.length,
        snapshots, queuedUnits: [], status: "completed" };
      queuedJobIdsRef.current = [];
      await writeStrategyCycleValidationTask(currentTask);
      setEvaluationHistory({
        sessions: runEvaluationSessions,
        endTime: series.bars.at(-1)!.time,
      });
      setStoredTask({ ...currentTask, key: "latest", version: 2, updatedAt: new Date().toISOString() });
      setProgress({
        completed: snapshots.length,
        total: snapshots.length,
        decisionTime: snapshots.at(-1)?.decisionTime ?? "",
        screeningWindow: snapshots.at(-1)?.screeningWindow ?? 0,
      });
      // Extra dates were selected against these exact saved accounts. Do not
      // publish against a different revision if another window changed one.
      calculateReports(series, snapshots, runEvaluationSessions, screeningWindows, undefined, profiles,
        new Set([...correctedWindows, ...profiles.map((profile) => profile.screeningWindow)]), verification.verifiedDates);
    } catch (caught) {
      if ((caught as Error).name === "AbortError") {
        if (pauseRequestedRef.current && currentTask) {
          await cancelScreeningInLocalEngine(
            currentTask.queuedUnits.map((unit) => unit.jobId),
          );
        }
        if (pauseRequestedRef.current && currentTask) {
          await writeStrategyCycleValidationTask({ ...currentTask, status: "paused" });
        }
      } else {
        const message = caught instanceof ScreeningValidationError
          ? copy.screening.validationErrors[caught.code]
          : caught instanceof ValidatedCycleError
          ? validatedCycleErrorMessage(caught)
          : caught instanceof NikkeiCycleVerificationError
          ? c.officialVerificationPending.replace("{date}", caught.date ?? "—")
          : caught instanceof LocalScreeningEngineProtocolError
          ? c.localEngineRestartRequired
          : caught instanceof LocalScreeningEngineSubmissionError
          ? c.localEngineSubmissionFailed.replace("{status}", String(caught.status)).replace("{detail}", caught.detail)
          : caught instanceof Error
            ? caught.message
            : c.unknownError;
        setError(message);
        if (currentTask) await writeStrategyCycleValidationTask({ ...currentTask, status: "error", lastError: message });
      }
    } finally {
      controller.abort();
      abortRef.current = null;
      runningRef.current = false;
      setRunning(false);
    }
  }, [
    publish,
    c,
    calculateReports,
    commissionPercent,
    evaluationHistory,
    initialCash,
    maxCombinationStrategies,
    objective,
    running,
    screeningWindow,
    screeningWindowMaximum,
    screeningWindowStep,
    screeningWindows,
    selectedGroup,
    slippagePercent,
    smaOverlay.settings,
    storedTask,
  ]);

  useEffect(() => {
    if (
      loading ||
      validatedCycles.upgrading ||
      running ||
      !selectedGroup ||
      storedTask?.status !== "running" ||
      (storedTask.maxCombinationStrategies ?? CYCLE_MAX_COMBINATION_STRATEGIES) !== maxCombinationStrategies ||
      autoResumeSignatureRef.current === storedTask.signature
    ) {
      return;
    }
    autoResumeSignatureRef.current = storedTask.signature;
    void start();
  }, [loading, validatedCycles.upgrading, running, selectedGroup, start, storedTask, maxCombinationStrategies]);

  const reset = async () => {
    setPreviewLoading(false);
    pauseRequestedRef.current = true;
    abortRef.current?.abort();
    await cancelScreeningInLocalEngine(
      storedTask?.queuedUnits.map((unit) => unit.jobId) ?? [],
    );
    await clearStrategyCycleValidationTask();
    queuedJobIdsRef.current = [];
    setStoredTask(null);
    setProgress(null);
    setRollingReports([]);
    setReportBars([]);
    setContextHistoryBars([]);
    reportInputsRef.current = null;
    setError("");
  };

  const pause = () => {
    pauseRequestedRef.current = true;
    abortRef.current?.abort();
  };

  const evaluationSessionMaximum =
    availableBars?.length || Math.max(DEFAULT_CYCLE_EVALUATION_SESSIONS, evaluationSessions);

  return (
    <main className="cycle-validation-shell" aria-label={c.title}>
      <section className="cycle-validation-layout">
        <aside className="cycle-settings panel">
          <ValidatedCycleShortcuts records={validatedCycles.records} error={validatedCycles.error}
            onOpen={running ? undefined : showValidatedCycle} />
          <div className="panel-heading"><div><span className="eyebrow">{c.settingsEyebrow}</span><strong>{c.settingsTitle}</strong></div></div>
          {loading && <p className="cycle-muted"><LoaderCircle className="spin" size={15} />{c.loading}</p>}
            <div className="cycle-form">
              <label><span>{c.instrument}</span><select value={selectedGroup?.key ?? ""} disabled={running} onChange={(event) => setSelectedKey(event.target.value)}>
                {groups.map((group) => <option key={group.key} value={group.key}>{group.instrument.name} · {group.instrument.code}</option>)}
              </select></label>
              {shortcutLoadError && <p className="cycle-warning" role="alert">{c.loadError}</p>}
              {!loading && shortcutsReady && validatedCycles.ready && groups.length === 0 && <p className="cycle-warning">{c.noShortcuts}</p>}
              <div className="cycle-form-row">
                <label><span>{c.cycleScreeningPeriodStart}</span><CommittedNumberInput value={screeningWindow} min={MIN_CYCLE_SCREENING_WINDOW} max={MAX_CYCLE_SCREENING_WINDOW} step={1} integer disabled={loading || running} onCommit={(value) => { setScreeningWindow(value); setScreeningWindowMaximum((current) => Math.max(current, value)); }} /></label>
                <label><span>{c.cycleScreeningPeriodEnd}</span><CommittedNumberInput value={screeningWindowMaximum} min={MIN_CYCLE_SCREENING_WINDOW} max={MAX_CYCLE_SCREENING_WINDOW} step={1} integer disabled={loading || running} onCommit={(value) => { setScreeningWindowMaximum(value); setScreeningWindow((current) => Math.min(current, value)); }} /></label>
                <label><span>{c.cycleScreeningPeriodStep}</span><CommittedNumberInput value={screeningWindowStep} min={1} max={MAX_CYCLE_SCREENING_WINDOW - MIN_CYCLE_SCREENING_WINDOW} step={1} integer disabled={loading || running} onCommit={setScreeningWindowStep} /></label>
              </div>
              <label><span>{c.evaluationSessions}</span><CommittedNumberInput value={evaluationSessions} min={Math.min(3, evaluationSessionMaximum)} max={evaluationSessionMaximum} step={1} integer disabled={loading || running} onCommit={(value) => {
                if (value !== evaluationSessions) setEvaluationHistory({ sessions: value, endTime: latestCompletedTime });
              }} /></label>
              <label><span>{c.objective}</span><select value={objective} disabled={running} onChange={(event) => setObjective(event.target.value as ScreeningObjective)}>
                {SCREENING_OBJECTIVES.map((value) => <option key={value} value={value}>{c.objectives[value]}</option>)}
              </select></label>
              <div className="cycle-form-row">
                <label><span>{c.initialCash}</span><input type="number" min={1} value={initialCash} disabled={running} onChange={(event) => setInitialCash(Math.max(1, Number(event.target.value) || 1))} /></label>
                <label><span>{c.commission}</span><input type="number" min={0} step="0.01" value={commissionPercent} disabled={running} onChange={(event) => setCommissionPercent(Math.max(0, Number(event.target.value) || 0))} /></label>
                <label><span>{c.slippage}</span><input type="number" min={0} step="0.01" value={slippagePercent} disabled={running} onChange={(event) => setSlippagePercent(Math.max(0, Number(event.target.value) || 0))} /></label>
              </div>
              <div className="cycle-actions">
                <button type="button" className="primary" disabled={loading || !validatedCycles.ready || validatedCycles.upgrading || running || !selectedGroup} onClick={() => void start()}><Play size={15} />{storedTask ? c.resume : c.start}</button>
                <button type="button" disabled={!running} onClick={pause}><Pause size={15} />{c.pause}</button>
                <button type="button" disabled={running} onClick={() => void reset()}><RotateCcw size={15} />{c.reset}</button>
              </div>
              <SmaPositionOverlayControls cycle />
            </div>
        </aside>

        <div className="cycle-results">
          <section className="panel cycle-progress-card">
            <div className="panel-heading"><div><span className="eyebrow">{c.progressEyebrow}</span><strong>{c.progressTitle}</strong></div><span>{progress ? `${progress.completed}/${progress.total}` : "0/0"}</span></div>
            <progress value={progress?.completed ?? 0} max={Math.max(progress?.total ?? 1, 1)} />
            <p>{running && progress ? c.runningUnit.replace("{date}", progress.decisionTime.slice(0, 10)).replace("{window}", String(progress.screeningWindow)) : storedTask?.status === "completed" ? c.completed : c.ready}</p>
            {error && <div className="cycle-error" role="alert">{error}</div>}
          </section>

          <section className="panel cycle-matrix-card">
            <div className="panel-heading"><div><span className="eyebrow">{c.matrixEyebrow}</span><strong>{c.matrixTitle}</strong></div></div>
            {rollingReport ? <div className="cycle-report-section">
              <div className="cycle-horizon-grid">{([
                [c.rollingBenchmark, rollingReport.benchmarkReturn],
                [c.rollingLatest, rollingReport.updateReturn],
              ] as const).map(([label, value]) => <article key={label}>
                <strong>{label}</strong>
                <b className={value >= 0 ? "positive" : "negative"}>{formatReturn(value)}</b>
              </article>)}</div>
              <div className="cycle-rolling-chart-section">
                <strong>{c.rollingChartTitle}</strong>
                <div className="cycle-rolling-mode-buttons">
                  <IndicatorTabs tabs={rollingReports.map(report => ({key:String(report.screeningWindow),label:c.screeningWindowOption.replace("{window}", String(report.screeningWindow))}))}
                    value={String(rollingReport.screeningWindow)} onChange={value => setSelectedReportWindow(Number(value))} label={c.rollingChartTitle} />
                </div>
                <StrategyCycleRollingChart
                  bars={reportBars}
                  contextBars={contextHistoryBars}
                  rebalances={rollingReport.rebalances}
                  labels={{
                    price: c.price,
                    establish: c.rollingEstablish,
                    increase: c.rollingIncrease,
                    reduce: c.rollingReduce,
                    clear: c.rollingClear,
                    earlyStop: copy.positionOverlay.earlyStop,
                    atrShock: copy.positionOverlay.atrShock,
                    targetAllocation: c.targetAllocation,
                    fillPrice: c.rollingFillPrice,
                  }}
                  ariaLabel={c.rollingChartAriaLabel.replace("{mode}", c.rollingLatest)}
                  dataKey={`${rollingReport.screeningWindow}:${rollingReport.evaluationStartTime}:${rollingReport.evaluationEndTime}`}
                />
              </div>
            </div> : <p className="cycle-empty">{previewLoading ? c.previewLoading : c.noMatrix}</p>}
          </section>
        </div>
      </section>
    </main>
  );
}
