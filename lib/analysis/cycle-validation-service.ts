import type { SmaPositionOverlayOptions } from "./sma-position-overlay";
import type { CycleDecisionRuleLockReason } from "./strategy-cycle-validation";
import { verifyNikkeiCycleMarketSeries } from "@/lib/market/shortcut-refresh";
import { nikkeiCycleReviewAnchor } from "@/lib/market/nikkei-freshness";
import { prepareValidatedCycleHistory, type ValidatedCycleStrategy } from "@/lib/analysis/validated-cycle-strategy";
import { readValidatedCycles } from "@/lib/analysis/validated-cycle-strategy-store";
import { SCREENING_POSITIONING_MODEL_VERSION, SCREENING_RESULT_MODEL_VERSION } from "@/lib/analysis/strategy-combinations";
import { cycleParameterProfile } from "@/lib/analysis/cycle-parameter-profile";
import {
  resolveCycleEvaluationSessions, type CycleEvaluationHistory,
} from "@/lib/analysis/cycle-validation-preferences";
import {
  MAX_CYCLE_OPTIMIZATION_UNITS, NIKKEI_CYCLE_MODEL, NIKKEI_CYCLE_CONFLICT_POLICY,
  isNikkeiCycleInstrument, barsAvailableAtCycleDecision, buildStrategyCycleRollingSchedule,
  resolveRuleLockedCycleSnapshots, type StrategyCycleRollingReport,
  type StrategyCycleSelectionSnapshot,
} from "@/lib/analysis/strategy-cycle-validation";
import {
  cycleTaskHistoryDigest, cycleTaskRecentPrefixDigests, reusableCycleTaskSnapshots,
  writeStrategyCycleValidationTask, type StoredStrategyCycleValidationTask,
} from "@/lib/analysis/strategy-cycle-validation-store";
import {
  cancelScreeningInLocalEngine, enqueueScreeningBatchInLocalEngine,
  holdScreeningBatchLeaseInLocalEngine, localScreeningEngineAvailable, screeningJobRequest,
  waitForScreeningBatchInLocalEngine,
} from "@/lib/analysis/screening-local-engine-client";
import type { LocalScreeningJobBatchUnit } from "@/lib/analysis/screening-local-engine-protocol";
import { type ScreeningObjective } from "@/lib/analysis/screening";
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
import { savedBacktestInstrumentKey } from "@/lib/analysis/saved-backtests";
import { VOLUME_REQUIRED_STRATEGY_IDS } from "@/lib/analysis/strategies";
import { resolveCanonicalMarketProfile } from "@/lib/market/canonical";
import { assessMarketVolumeCoverage } from "@/lib/market/quality";
import type { MarketInstrument, MarketSeries } from "@/lib/market/types";

const DAILY_INTERVAL = "1d" as const;
const HISTORICAL_EXECUTION_POLICY = "hybrid" as const;
export interface ActiveSubtaskProgress {
  unitNumber: number;
  decisionTime: string;
  screeningWindow: number;
  completed: number;
  total: number;
  status: "running" | "queued";
}

export interface ProgressState {
  completed: number;
  total: number;
  decisionTime: string;
  screeningWindow: number;
  activeSubtasks?: ActiveSubtaskProgress[];
}

export function matchingCycleProfiles(records: ValidatedCycleStrategy[], instrument: MarketInstrument, windows: readonly number[]) {
  const instrumentKey = resolveCanonicalMarketProfile(instrument).key;
  return records.filter((record) =>
    resolveCanonicalMarketProfile(record.series.instrument).key === instrumentKey && windows.includes(record.screeningWindow));
}

export function prepareCycleProfiles(series: MarketSeries, profiles: ValidatedCycleStrategy[], verifiedDates?: ReadonlySet<string>) {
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

export function taskSignature(input: {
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

type Task = Omit<StoredStrategyCycleValidationTask, "key" | "version" | "updatedAt">;
export interface CycleValidationRequest {
  selectedGroup: { key: string; instrument: MarketInstrument };
  screeningWindows: number[];
  maxCombinationStrategies: number;
  evaluationHistory: CycleEvaluationHistory;
  objective: ScreeningObjective;
  initialCash: number;
  commissionPercent: number;
  slippagePercent: number;
  positionOverlay?: SmaPositionOverlayOptions;
  storedTask: StoredStrategyCycleValidationTask | null;
}

export interface CycleValidationEvents {
  signal: AbortSignal;
  pauseRequested: () => boolean;
  publish: (series: MarketSeries) => void;
  onTask: (task: StoredStrategyCycleValidationTask) => void;
  onHistory: (history: CycleEvaluationHistory) => void;
  onProgress: (progress: ProgressState) => void;
  describeError: (error: unknown) => string;
  resultLabel: (result: Parameters<typeof screeningResultPlan>[0]) => string;
  messages: {
    invalidPeriods: string;
    insufficientHistory: string;
    localEngineError: string;
    tooManyUnits: string;
    noResult: string;
    ruleLockedLabels: Record<CycleDecisionRuleLockReason, string>;
  };
}

const defaults = {
  readValidatedCycles, verifyNikkeiCycleMarketSeries, writeStrategyCycleValidationTask,
  localScreeningEngineAvailable, runScreeningInWorker, cancelScreeningInLocalEngine,
  enqueueScreeningBatchInLocalEngine, holdScreeningBatchLeaseInLocalEngine,
  waitForScreeningBatchInLocalEngine,
};

/** A single chronological account writer owns all acknowledged and completed units. */
export async function runCycleValidation(
  request: CycleValidationRequest,
  events: CycleValidationEvents,
  loadStrategyValidationMarketSeries: (
    instrument: MarketInstrument, signal: AbortSignal, refresh: boolean,
    anchor: string | undefined, requiredDates: readonly string[],
  ) => Promise<MarketSeries>,
  adapters: Partial<typeof defaults> = {},
) {
  const { selectedGroup, screeningWindows, maxCombinationStrategies, evaluationHistory, objective,
    initialCash, commissionPercent, slippagePercent, positionOverlay, storedTask } = request;
  const { signal, pauseRequested, publish, onTask, onHistory, onProgress, describeError, resultLabel,
    messages: c } = events;
  const { readValidatedCycles, verifyNikkeiCycleMarketSeries, writeStrategyCycleValidationTask,
    localScreeningEngineAvailable, runScreeningInWorker, cancelScreeningInLocalEngine,
    enqueueScreeningBatchInLocalEngine, holdScreeningBatchLeaseInLocalEngine,
    waitForScreeningBatchInLocalEngine } = { ...defaults, ...adapters };
  const persist = async (task: Task) => {
    await writeStrategyCycleValidationTask(task);
    onTask({ ...task, snapshots: [...task.snapshots], key: "latest", version: 2, updatedAt: new Date().toISOString() });
  };
  signal.throwIfAborted();
  let currentTask: Task | null = null;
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
      signal,
      true,
      validationAnchor,
      requiredDates,
    );
    const reviewAnchor = nikkeiCycleReviewAnchor(refreshed, previous, validationAnchor);
    const verification = await verifyNikkeiCycleMarketSeries(refreshed, signal, reviewAnchor);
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
    const optimizationUnits = schedule.optimizationUnits * screeningWindows.length;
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
    function* reusableSnapshots() {
      yield* taskSnapshots;
      for (const profile of profiles) {
        for (const snapshot of profile.snapshots) {
          if (!firstChangedTime || snapshot.decisionTime < firstChangedTime) yield snapshot;
        }
      }
    }
    const evaluationIndexes = new Map(series.bars.slice(schedule.evaluationStartIndex)
      .map((bar, offset) => [bar.time, schedule.evaluationStartIndex + offset]));
    for (const snapshot of reusableSnapshots()) {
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
      positionOverlay,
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
    await persist(currentTask);
    if (localEngine) {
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
          if (signal.aborted) throw new DOMException("Paused", "AbortError");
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
            signal: signal,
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
        await persist(currentTask);
      };
      const jobIds = batchJobs.length
        ? await enqueueScreeningBatchInLocalEngine(
            series.bars,
            batchJobs,
            signal,
            recordQueued,
          )
        : [];
      if (!jobIds) throw new Error(c.localEngineError);
      void holdScreeningBatchLeaseInLocalEngine(
        currentTask.queuedUnits.map(unit => unit.jobId),
        signal,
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
      const latestDecisionTime = newlyLocked.at(-1)?.decisionTime ?? unit.decisionTime;
      currentTask = {
        ...currentTask!,
        completedUnits: completed.size,
        totalUnits: optimizationUnits,
        snapshots: [...snapshots],
        queuedUnits: [...queuedByKey.values()],
        status: "running",
      };
      await persist(currentTask);
      onProgress({
        completed: completed.size,
        total: optimizationUnits,
        decisionTime: latestDecisionTime,
        screeningWindow: unit.screeningWindow,
      });
      return skippedJobIds;
    };

    const screenUnit = async (decisionIndex: number, screeningWindow: number) => {
      signal.throwIfAborted();
      const availableBars = barsAvailableAtCycleDecision(series.bars, decisionIndex);
      const range = resolveTrailingTradingSessionRange(availableBars, screeningWindow);
      if (!range) throw new Error(c.insufficientHistory);
      const decisionTime = series.bars[decisionIndex]!.time;
      onProgress({ completed: completed.size, total: optimizationUnits, decisionTime, screeningWindow });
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
          signal: signal,
          maxCombinationStrategies,
        },
      );
      await recordOutcome({ decisionIndex, decisionTime, screeningWindow }, outcome);
    };

    if (localEngine) {
      const unitOrderByKey = new Map<string, number>();
      let orderCounter = 0;
      for (const decisionIndex of schedule.decisionIndexes) {
        for (const screeningWindow of screeningWindows) {
          orderCounter += 1;
          unitOrderByKey.set(`${screeningWindow}:${decisionIndex}`, orderCounter);
        }
      }
      const pendingUnits = currentTask.queuedUnits.filter(
        (unit) => !completed.has(`${unit.screeningWindow}:${unit.decisionIndex}`),
      );
      const unitByJobId = new Map(
        pendingUnits.map((unit) => [unit.jobId, unit]),
      );
      await waitForScreeningBatchInLocalEngine(
        pendingUnits.map((unit) => unit.jobId),
        { signal: signal },
        async (jobId, outcome) => {
          const unit = unitByJobId.get(jobId);
          if (!unit) throw new Error(c.localEngineError);
          return recordOutcome(unit, outcome);
        },
        (jobs) => {
          const running = jobs
            .filter((job) => job.status === "running")
            .flatMap((job): ActiveSubtaskProgress[] => {
              const unit = unitByJobId.get(job.jobId);
              if (!unit) return [];
              const unitKey = `${unit.screeningWindow}:${unit.decisionIndex}`;
              return [{
                unitNumber: unitOrderByKey.get(unitKey) ?? completed.size + 1,
                decisionTime: unit.decisionTime,
                screeningWindow: unit.screeningWindow,
                completed: job.progress?.completed ?? 0,
                total: job.progress?.total ?? 0,
                status: "running",
              }];
            })
            .sort((a, b) => a.unitNumber - b.unitNumber);
          const first = running[0] ?? (() => {
            const queued = jobs.find((job) => job.status === "queued");
            const unit = queued ? unitByJobId.get(queued.jobId) : undefined;
            if (!unit) return undefined;
            const unitKey = `${unit.screeningWindow}:${unit.decisionIndex}`;
            return {
              unitNumber: unitOrderByKey.get(unitKey) ?? completed.size + 1,
              decisionTime: unit.decisionTime,
              screeningWindow: unit.screeningWindow,
              completed: 0,
              total: 0,
              status: "queued" as const,
            };
          })();
          if (!first) return;
          onProgress({
            completed: completed.size,
            total: optimizationUnits,
            decisionTime: first.decisionTime,
            screeningWindow: first.screeningWindow,
            activeSubtasks: running.length ? running : [first],
          });
        },
      );
    } else {
      for (const decisionIndex of schedule.decisionIndexes) {
        for (const screeningWindow of screeningWindows) {
          if (!completed.has(`${screeningWindow}:${decisionIndex}`)) await screenUnit(decisionIndex, screeningWindow);
        }
      }
    }
    signal.throwIfAborted();
    const accepted: StrategyCycleSelectionSnapshot[] = [];
    for (const window of screeningWindows) {
      const cached = new Map(snapshots.filter((item) => item.screeningWindow === window)
        .map((item) => [item.decisionIndex, item]));
      for (const index of schedule.decisionIndexes) {
        const item = cached.get(index);
        if (!item) throw new Error(c.noResult);
        accepted.push(item);
      }
    }
    snapshots = accepted;
    currentTask = { ...currentTask, completedUnits: snapshots.length, totalUnits: snapshots.length,
      snapshots, queuedUnits: [], status: "completed" };
    await persist(currentTask);
    onHistory({
      sessions: runEvaluationSessions,
      endTime: series.bars.at(-1)!.time,
    });
    onProgress({
      completed: snapshots.length,
      total: snapshots.length,
      decisionTime: snapshots.at(-1)?.decisionTime ?? "",
      screeningWindow: snapshots.at(-1)?.screeningWindow ?? 0,
    });
    // Extra dates were selected against these exact saved accounts. Do not
    // publish against a different revision if another window changed one.
    return {
      series, snapshots, runEvaluationSessions, profiles, verifiedDates: verification.verifiedDates,
      correctedWindows: new Set([...correctedWindows, ...profiles.map((profile) => profile.screeningWindow)]),
    };
  } catch (caught) {
    if ((caught as Error).name === "AbortError") {
      if (pauseRequested() && currentTask) {
        await cancelScreeningInLocalEngine(
          currentTask.queuedUnits.map((unit) => unit.jobId),
        );
        await persist({ ...currentTask, status: "paused" });
      }
    } else {
      const message = describeError(caught);
      if (currentTask) await persist({ ...currentTask, status: "error", lastError: message });
    }
    throw caught;
  }
}
