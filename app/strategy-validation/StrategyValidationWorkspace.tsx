"use client";
import {
  matchingCycleProfiles, prepareCycleProfiles, runCycleValidation, taskSignature, type ProgressState,
} from "@/lib/analysis/cycle-validation-service";
import { loadWorkspaceMarketSeries } from "@/lib/market/workspace-series";
import { verifyNikkeiCycleMarketSeries } from "@/lib/market/shortcut-refresh";
import { nikkeiCycleReviewAnchor, NikkeiCycleVerificationError } from "@/lib/market/nikkei-freshness";
import { useWorkspaceMarket } from "../components/WorkspaceMarketProvider";
import { IndicatorTabs } from "../components/IndicatorTabs";
import { completedContextSeries } from "@/lib/analysis/market-context";
import { SmaPositionOverlayControls, useSmaPositionOverlayPreferences } from "../components/SmaPositionOverlayControls";
import { ValidatedCycleShortcuts, useValidatedCycles } from "../components/ValidatedCycleShortcuts";
import {
  createValidatedCycleStrategy, ValidatedCycleError, type ValidatedCycleStrategy,
} from "@/lib/analysis/validated-cycle-strategy";
import { publishValidatedCycle, readValidatedCycles } from "@/lib/analysis/validated-cycle-strategy-store";
import { validatedCycleRulesMatch } from "@/lib/analysis/validated-cycle-preview";
import {
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ScreeningValidationError } from "@/lib/analysis/screening-validation";
import {
  CYCLE_VALIDATION_PREFERENCES_KEY,
  parseCycleValidationPreferences,
  resolveCycleEvaluationSessions,
  type CycleEvaluationHistory,
} from "@/lib/analysis/cycle-validation-preferences";
import { zhCN as copy, nikkeiCycleVerificationMessage, validatedCycleErrorMessage } from "@/app/i18n/zh-CN";
import { CommittedNumberInput } from "@/app/components/CommittedNumberInput";
import { StrategyCycleRollingChart } from "@/app/components/StrategyCycleRollingChart";
import {
  CYCLE_DAILY_SCREENING_WINDOW, DEFAULT_CYCLE_EVALUATION_SESSIONS, MAX_CYCLE_SCREENING_WINDOW,
  MIN_CYCLE_SCREENING_WINDOW, NIKKEI_CYCLE_MODEL, NIKKEI_CYCLE_CONFLICT_POLICY,
  completedNikkeiCycleSeries, isNikkeiCycleInstrument, buildCycleScreeningWindows,
  buildStrategyCycleRollingSchedule, type StrategyCycleRollingReport,
  type StrategyCycleSelectionSnapshot,
} from "@/lib/analysis/strategy-cycle-validation";
import {
  clearStrategyCycleValidationTask, readLatestStrategyCycleValidationTask,
  cycleTaskHistoryDigest, cycleTaskRecentPrefixDigests, type StoredStrategyCycleValidationTask,
} from "@/lib/analysis/strategy-cycle-validation-store";
import {
  cancelScreeningInLocalEngine, LocalScreeningEngineProtocolError,
  LocalScreeningEngineSubmissionError,
} from "@/lib/analysis/screening-local-engine-client";
import {
  SCREENING_OBJECTIVES,
  type ScreeningObjective,
} from "@/lib/analysis/screening";
import { screeningResultPlan } from "@/lib/analysis/screening-plan";
import {
  groupSavedBacktests, savedBacktestInstrumentKey,
} from "@/lib/analysis/saved-backtests";
import {
  type StrategyId,
} from "@/lib/analysis/strategies";
import { resolveCanonicalMarketProfile } from "@/lib/market/canonical";
import type { MarketInstrument, MarketSeries } from "@/lib/market/types";

const DAILY_INTERVAL = "1d" as const;
const CYCLE_MAX_COMBINATION_STRATEGIES = 6;
const HISTORICAL_EXECUTION_POLICY = "hybrid" as const;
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

export function StrategyValidationWorkspace() {
  const {
    nikkei,
    publish,
    savedBacktests: records,
    savedBacktestsReady: shortcutsReady,
    savedBacktestsError: shortcutLoadError,
    refreshSavedBacktests,
  } = useWorkspaceMarket();
  const c = copy.cycleValidation;
  const validatedCycles = useValidatedCycles();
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
    void refreshSavedBacktests();
  }, [refreshSavedBacktests]);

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
      const history = { ...cachedSeries, bars: cachedSeries.bars.filter(bar => bar.time <= signature.lastBar) };
      const verification = await verifyNikkeiCycleMarketSeries(
        history, controller.signal, nikkeiCycleReviewAnchor(history, profiles), signature.lastBar,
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
        ? nikkeiCycleVerificationMessage(caught)
        : caught instanceof ValidatedCycleError ? validatedCycleErrorMessage(caught)
        : caught instanceof Error ? caught.message : c.marketError);
    });
    return () => controller.abort();
  }, [c.marketError, c.staleTask, calculateReports, rollingReports.length, running, storedTask,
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
    const describeError = (caught: unknown) => {
      return caught instanceof ScreeningValidationError
          ? copy.screening.validationErrors[caught.code]
          : caught instanceof ValidatedCycleError
          ? validatedCycleErrorMessage(caught)
          : caught instanceof NikkeiCycleVerificationError
          ? nikkeiCycleVerificationMessage(caught)
          : caught instanceof LocalScreeningEngineProtocolError
          ? c.localEngineRestartRequired
          : caught instanceof LocalScreeningEngineSubmissionError
          ? c.localEngineSubmissionFailed.replace("{status}", String(caught.status)).replace("{detail}", caught.detail)
          : caught instanceof Error
            ? caught.message
            : c.unknownError;
    };
    try {
      const result = await runCycleValidation({
        selectedGroup, screeningWindows, maxCombinationStrategies, evaluationHistory, objective,
        initialCash, commissionPercent, slippagePercent, positionOverlay: smaOverlay.settings, storedTask,
      }, {
        signal: controller.signal, pauseRequested: () => pauseRequestedRef.current, publish,
        onTask: setStoredTask, onHistory: setEvaluationHistory, onProgress: setProgress,
        describeError, resultLabel, messages: c,
      }, loadStrategyValidationMarketSeries);
      calculateReports(result.series, result.snapshots, result.runEvaluationSessions, screeningWindows,
        undefined, result.profiles, result.correctedWindows, result.verifiedDates);
    } catch (caught) {
      if ((caught as Error).name !== "AbortError") setError(describeError(caught));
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
            <p>{error ? c.updateStopped : running
              ? progress ? c.runningUnit.replace("{date}", progress.decisionTime.slice(0, 10)).replace("{window}", String(progress.screeningWindow)) : c.ready
              : storedTask?.status === "completed" ? c.completed : c.ready}</p>
            {running && progress?.activeSubtasks && progress.activeSubtasks.length > 0 && (
              <div className="cycle-subtasks" aria-label={c.subtaskTitle}>
                {progress.activeSubtasks.map((subtask) => {
                  const pct = subtask.total > 0 ? Math.min(100, (subtask.completed / subtask.total) * 100) : null;
                  return (
                    <div key={`${subtask.unitNumber}:${subtask.screeningWindow}`} className="cycle-subtask-item">
                      <div className="cycle-subtask-header">
                        <span>{c.subtaskLabel.replace("{index}", String(subtask.unitNumber)).replace("{date}", subtask.decisionTime.slice(0, 10)).replace("{window}", String(subtask.screeningWindow))}</span>
                        <span>{subtask.status === "queued" ? c.subtaskQueued : pct !== null ? `${pct.toFixed(1)}% (${subtask.completed.toLocaleString()}/${subtask.total.toLocaleString()})` : c.subtaskPreparing}</span>
                      </div>
                      <progress value={subtask.total > 0 ? subtask.completed : 0} max={Math.max(subtask.total, 1)} />
                    </div>
                  );
                })}
              </div>
            )}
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
