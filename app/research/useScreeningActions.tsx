import { readSavedBacktests } from "@/lib/analysis/saved-backtests-client";
import { appendValidatedCycle, seedCompletedValidatedCycles } from "@/lib/analysis/validated-cycle-strategy-store";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "@/lib/analysis/sma-position-overlay";
import { ValidatedCycleError } from "@/lib/analysis/validated-cycle-strategy";
import { isNikkeiCycleInstrument } from "@/lib/analysis/strategy-cycle-validation";
import {
  zhCN as copy, nikkeiCycleVerificationMessage, validatedCycleErrorMessage,
} from "../i18n/zh-CN";
import { type ScreeningObjective } from "@/lib/analysis/screening";
import { VOLUME_REQUIRED_STRATEGY_IDS } from "@/lib/analysis/strategies";
import {
  DEFAULT_SAMPLE_VALIDATION_SESSIONS, ScreeningValidationError,
  resolveTrailingTradingSessionRange, type ScreeningValidationConfig,
} from "@/lib/analysis/screening-validation";
import { runScreeningInWorker } from "@/lib/analysis/screening-worker-client";
import {
  combinationScreeningResultPlan as combinationResultPlan,
  singleScreeningResultPlan as singleResultPlan,
} from "@/lib/analysis/screening-plan";
import { clearLatestScreeningResult, writeLatestScreeningResult } from "@/lib/analysis/screening-result-cache";
import {
  createSaveScreeningRunInput, fingerprintMarketSeries, type ScreeningRunRecord,
} from "@/lib/analysis/screening-runs";
import {
  SHORTCUT_BATCH_CHECKPOINT_KEY, createShortcutBatchConfigSignature,
  parseShortcutBatchCheckpoint, pendingShortcutBatchInstrumentKeys,
  selectBestShortcutScreeningResult, type ShortcutBatchCheckpoint,
} from "@/lib/analysis/shortcut-batch-screening";
import {
  createSaveBacktestInput, promoteSavedBacktestWithinFolder, savedBacktestInstrumentKey,
  type SavedBacktestRecord, type SavedBacktestFolder,
} from "@/lib/analysis/saved-backtests";
import type { MarketInstrument, MarketSeries } from "@/lib/market/types";
import { NikkeiCycleVerificationError } from "@/lib/market/nikkei-freshness";
import { refreshShortcutMarketInstrument } from "@/lib/market/shortcut-refresh";
import { canonicalMarketInstrumentKey } from "@/lib/market/canonical";
import { assessMarketVolumeCoverage } from "@/lib/market/quality";
import {
  emptyCombinationProgress, DAILY_INTERVAL, HISTORICAL_EXECUTION_POLICY, datePart,
  defaultMultiRangeWindows, INTRADAY_INTERVAL,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useResearchEffects } from "./useResearchEffects";
import type { useStrategyActions } from "./useStrategyActions";

export function useScreeningActions(
  researchState: ReturnType<typeof useResearchState>,
  researchEffects: ReturnType<typeof useResearchEffects>,
  strategyActions: ReturnType<typeof useStrategyActions>,
) {
  const {
    shortcutBatchProgress, shortcutBatchStopRequestedRef, shortcutBatchAbortRef,
    sampleValidationPeriods, savedBacktestGroups, setShortcutBatchProgress, screeningObjective,
    initialCash, commissionPercent, slippagePercent, smaOverlay, setScreenProgress,
    setValidationProgress, setScreenEngineStatus, screenProgressRef, savedBacktestFolders,
    setSavedBacktests, setSavedBacktestFolders, setCycleSyncNeedsRepair, setCycleSyncNotice,
    series, screeningBlockedByVolume, setScreeningError, screeningMultiRanges, startDate,
    endDate, screeningValidationMode, screeningCustomRange, rollingWindowYears,
    screeningAbortRef, screeningCacheRestoreKeyRef, researchInterval, setScreening,
    setScreenResults, setCombinationResults, setValidationReport, reliableVolume,
    visibleInstrumentKeyRef, setScreenResultsObjective, temporaryQuote, setSavedBacktestsError,
    setActiveValidatedKey, intervalResearchSnapshotsRef, setInstrument, setQuery,
    setSearchResults, setSearching,
  } = researchState;
  const {
    loadSavedBacktests,
  } = researchEffects;
  const {
    clearScreeningPresentationForInstrumentChange, clearMarketSeries,
  } = strategyActions;
  const runShortcutBatchScreening = async () => {
    if (shortcutBatchProgress.status === "running") {
      shortcutBatchStopRequestedRef.current = true;
      window.localStorage.removeItem(SHORTCUT_BATCH_CHECKPOINT_KEY);
      shortcutBatchAbortRef.current?.abort();
      return;
    }
    const sessions = Math.max(
      3,
      Math.round(
        sampleValidationPeriods[0]?.sessions ??
          DEFAULT_SAMPLE_VALIDATION_SESSIONS,
      ),
    );
    const shortcutGroups = savedBacktestGroups;
    if (shortcutGroups.length === 0) {
      setShortcutBatchProgress({
        completed: 0,
        total: 0,
        saved: 0,
        failed: 0,
        currentInstrument: "",
        status: "error",
      });
      return;
    }
    const baseConfigSignature = createShortcutBatchConfigSignature({
      sessions,
      objective: screeningObjective,
      initialCash,
      commissionPercent,
      slippagePercent,
      entryFilterEnabled: false,
    });
    const configSignature = smaOverlay.settings
      ? JSON.stringify([baseConfigSignature, smaOverlay.settings]) : baseConfigSignature;
    const storedCheckpoint = parseShortcutBatchCheckpoint(
      window.localStorage.getItem(SHORTCUT_BATCH_CHECKPOINT_KEY),
    );
    const allKeys = shortcutGroups.map((group) => group.key);
    let pendingKeys = pendingShortcutBatchInstrumentKeys(
      allKeys,
      storedCheckpoint,
      configSignature,
    );
    let checkpoint =
      storedCheckpoint?.configSignature === configSignature
        ? storedCheckpoint
        : null;
    if (pendingKeys.length === 0) {
      checkpoint = null;
      pendingKeys = [...allKeys];
    }
    const completedKeys = new Set(checkpoint?.completedInstrumentKeys ?? []);
    const failedKeys = new Set<string>();
    const batchRunId = checkpoint?.runId ?? window.crypto.randomUUID();
    const controller = new AbortController();
    shortcutBatchStopRequestedRef.current = false;
    shortcutBatchAbortRef.current = controller;
    const initialCompleted = allKeys.length - pendingKeys.length;
    let savedCount = initialCompleted;
    setShortcutBatchProgress({
      completed: initialCompleted,
      total: allKeys.length,
      saved: initialCompleted,
      failed: 0,
      currentInstrument: "",
      status: "running",
    });

    let checkpointPersistenceEnabled = checkpoint !== null;
    let lastCheckpointError = checkpoint?.lastError ?? "";
    const persistFailureCheckpoint = (lastError: string) => {
      const nextCheckpoint: ShortcutBatchCheckpoint = {
        version: 2,
        resumeReason: "failure",
        runId: batchRunId,
        configSignature,
        sessions,
        completedInstrumentKeys: [...completedKeys],
        failedInstrumentKeys: [...failedKeys],
        updatedAt: new Date().toISOString(),
        lastError,
      };
      window.localStorage.setItem(
        SHORTCUT_BATCH_CHECKPOINT_KEY,
        JSON.stringify(nextCheckpoint),
      );
    };

    try {
      for (const instrumentKey of pendingKeys) {
        if (controller.signal.aborted) break;
        const group = shortcutGroups.find(
          (candidate) => candidate.key === instrumentKey,
        );
        if (!group) continue;
        setShortcutBatchProgress((current) => ({
          ...current,
          currentInstrument: group.instrument.name,
        }));
        setScreenProgress(emptyCombinationProgress());
        setValidationProgress(null);
        setScreenEngineStatus(null);
        try {
          const refreshed = await refreshShortcutMarketInstrument(
            group.instrument,
            { signal: controller.signal },
          );
          if (!refreshed?.canonicalSeries.bars.length) {
            throw new Error("MARKET_DATA_UNAVAILABLE");
          }
          const marketSeries = refreshed.canonicalSeries;
          const range = resolveTrailingTradingSessionRange(
            marketSeries.bars,
            sessions,
          );
          if (!range) throw new Error("INSUFFICIENT_SAMPLE_DATA");
          const hasReliableVolume = assessMarketVolumeCoverage(
            marketSeries.bars,
          ).reliable;
          const outcome = await runScreeningInWorker(
            marketSeries.bars,
            {
              initialCash,
              commissionRate: commissionPercent / 100,
              slippageRate: slippagePercent / 100,
              startTime: range.startTime,
              endTime: range.endTime,
              interval: DAILY_INTERVAL,
              executionPolicy: HISTORICAL_EXECUTION_POLICY,
              positionOverlay: smaOverlay.settings,
              entryFilter: null,
            },
            {
              mode: "sample",
              periods: [{ sessions, weight: 100 }],
            },
            {
              objective: screeningObjective,
              checkpointNamespace: `${instrumentKey}:1d:shortcut-batch:${sessions}:${batchRunId}`,
              excludedStrategyIds: hasReliableVolume
                ? undefined
                : VOLUME_REQUIRED_STRATEGY_IDS,
              signal: controller.signal,
              onProgress: (progress) => {
                screenProgressRef.current = progress;
                setScreenProgress(progress);
              },
              onValidationProgress: setValidationProgress,
              onEngineStatus: setScreenEngineStatus,
            },
          );
          const best = selectBestShortcutScreeningResult(
            outcome.singleResults,
            outcome.results,
            screeningObjective,
          );
          if (!best) throw new Error("NO_SCREENING_RESULT");
          await syncValidatedWinner(marketSeries, sessions, best, screeningObjective);
          const plan =
            best.kind === "single"
              ? singleResultPlan(best.result)
              : combinationResultPlan(best.result);
          const saveResponse = await fetch("/api/saved-backtests", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(
              createSaveBacktestInput(
                marketSeries.instrument,
                DAILY_INTERVAL,
                plan,
                datePart(range.startTime),
                datePart(range.endTime),
                initialCash,
                commissionPercent,
                slippagePercent,
                best.result,
              ),
            ),
            signal: controller.signal,
          });
          const savePayload = (await saveResponse.json()) as {
            savedBacktest?: SavedBacktestRecord;
          };
          if (!saveResponse.ok || !savePayload.savedBacktest) {
            throw new Error("PERSISTENCE_UNAVAILABLE");
          }

          const folderName = `${sessions}日`;
          let folder = savedBacktestFolders.find(
            (candidate) =>
              candidate.scope === "strategy" &&
              candidate.contextKey === instrumentKey &&
              candidate.name === folderName,
          );
          if (!folder) {
            const folderResponse = await fetch(
              "/api/saved-backtest-folders",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  scope: "strategy",
                  contextKey: instrumentKey,
                  name: folderName,
                }),
                signal: controller.signal,
              },
            );
            if (folderResponse.ok) {
              folder = ((await folderResponse.json()) as {
                folder?: SavedBacktestFolder;
              }).folder;
            } else if (folderResponse.status === 409) {
              const reloadPayload = await readSavedBacktests(controller.signal);
              folder = reloadPayload.savedBacktestFolders?.find(
                (candidate) =>
                  candidate.scope === "strategy" &&
                  candidate.contextKey === instrumentKey &&
                  candidate.name === folderName,
              );
            }
          }
          if (!folder) throw new Error("FOLDER_UNAVAILABLE");
          const resolvedFolder = folder;
          const assignResponse = await fetch(
            "/api/saved-backtest-folders",
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                scope: "strategy",
                folderId: resolvedFolder.id,
                savedBacktestId: savePayload.savedBacktest.id,
              }),
              signal: controller.signal,
            },
          );
          if (!assignResponse.ok) throw new Error("FOLDER_ASSIGNMENT_FAILED");
          const assignedSavedBacktest = {
            ...savePayload.savedBacktest,
            strategyFolderId: resolvedFolder.id,
          };
          const orderedPayload = await readSavedBacktests(controller.signal);
          const fetchedRecords = orderedPayload.savedBacktests;
          if (
            !fetchedRecords?.some(
              (record) => record.id === assignedSavedBacktest.id,
            )
          ) {
            throw new Error("SAVED_BACKTEST_NOT_IN_SHORTCUT_LIST");
          }
          const nextRecords = promoteSavedBacktestWithinFolder(
            fetchedRecords,
            resolvedFolder.id,
            assignedSavedBacktest.id,
          );
          if (
            nextRecords.some(
              (record, index) => record.id !== fetchedRecords[index]?.id,
            )
          ) {
            const orderResponse = await fetch("/api/saved-backtests", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderedIds: nextRecords.map((record) => record.id),
              }),
              signal: controller.signal,
            });
            if (!orderResponse.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
          }
          setSavedBacktests(nextRecords);
          setSavedBacktestFolders((current) =>
            current.some((candidate) => candidate.id === resolvedFolder.id)
              ? current
              : [resolvedFolder, ...current],
          );
          completedKeys.add(instrumentKey);
          failedKeys.delete(instrumentKey);
          savedCount += 1;
          if (checkpointPersistenceEnabled && lastCheckpointError) {
            persistFailureCheckpoint(lastCheckpointError);
          }
        } catch (error) {
          if (controller.signal.aborted) break;
          failedKeys.add(instrumentKey);
          lastCheckpointError = (error as Error).message || "UNKNOWN";
          checkpointPersistenceEnabled = true;
          persistFailureCheckpoint(lastCheckpointError);
        }
        setShortcutBatchProgress((current) => ({
          ...current,
          completed: completedKeys.size,
          saved: savedCount,
          failed: failedKeys.size,
        }));
      }
      if (controller.signal.aborted) {
        if (shortcutBatchStopRequestedRef.current) {
          window.localStorage.removeItem(SHORTCUT_BATCH_CHECKPOINT_KEY);
        }
        setShortcutBatchProgress((current) => ({
          ...current,
          currentInstrument: "",
          status: "cancelled",
        }));
      } else {
        if (failedKeys.size === 0) {
          window.localStorage.removeItem(SHORTCUT_BATCH_CHECKPOINT_KEY);
        } else if (lastCheckpointError) {
          persistFailureCheckpoint(lastCheckpointError);
        }
        setShortcutBatchProgress((current) => ({
          ...current,
          completed: completedKeys.size,
          saved: savedCount,
          failed: failedKeys.size,
          currentInstrument: "",
          status: failedKeys.size === 0 ? "completed" : "error",
        }));
      }
      await loadSavedBacktests();
    } finally {
      if (shortcutBatchAbortRef.current === controller) {
        shortcutBatchAbortRef.current = null;
      }
      shortcutBatchStopRequestedRef.current = false;
    }
  };

  const syncValidatedWinner = async (marketSeries: MarketSeries, sessions: number,
    best: ReturnType<typeof selectBestShortcutScreeningResult>, objective: ScreeningObjective) => {
    if (!best || marketSeries.interval !== DAILY_INTERVAL || !isNikkeiCycleInstrument(marketSeries.instrument)) return;
    try {
      await seedCompletedValidatedCycles(marketSeries, CYCLE_POSITION_OVERLAY_OPTIONS);
      const status = await appendValidatedCycle(marketSeries, {
        decisionIndex: marketSeries.bars.length - 1,
        decisionTime: marketSeries.bars.at(-1)!.time,
        screeningWindow: sessions,
        plan: best.kind === "single" ? singleResultPlan(best.result) : combinationResultPlan(best.result),
        fixedRelativeLongStrategy: best.kind === "combination" ? best.result.relativeLongStrategy ?? null : null,
        label: "Research screening winner",
      }, `research:${objective}`);
      setCycleSyncNeedsRepair(false);
      setCycleSyncNotice(status === "absent" ? "" : copy.validatedCycle[status]);
    } catch (error) {
      const code = error instanceof ValidatedCycleError ? error.code : "storage";
      setCycleSyncNeedsRepair(code === "gap" || code === "history" || error instanceof NikkeiCycleVerificationError);
      setCycleSyncNotice(error instanceof NikkeiCycleVerificationError
        ? nikkeiCycleVerificationMessage(error)
        : error instanceof ValidatedCycleError ? validatedCycleErrorMessage(error) : copy.validatedCycle.errors.storage);
    }
  };

  const startScreening = async () => {
    if (!series?.bars.length) return;
    if (screeningBlockedByVolume) {
      setScreeningError("volume-unavailable");
      return;
    }
    const runObjective = screeningObjective;
    const runSeries = series;
    const runInstrumentKey = canonicalMarketInstrumentKey(
      runSeries.instrument,
    );
    const latestDate = runSeries.bars.at(-1)!.time;
    const resolvedMultiRanges = screeningMultiRanges.every(
      (range) => range.startTime && range.endTime,
    )
      ? screeningMultiRanges
      : defaultMultiRangeWindows(
          runSeries.bars,
          startDate,
          endDate || latestDate,
        );
    const validationConfig: ScreeningValidationConfig =
      screeningValidationMode === "sample"
        ? {
            mode: "sample",
            periods: sampleValidationPeriods.map((period) => ({
              ...period,
            })),
          }
        : screeningValidationMode === "range"
          ? {
              mode: "range",
              range: {
                ...screeningCustomRange,
                startTime: screeningCustomRange.startTime || startDate,
                endTime:
                  screeningCustomRange.endTime || endDate || latestDate,
              },
            }
          : screeningValidationMode === "multi-range"
            ? {
                mode: "multi-range",
                ranges: resolvedMultiRanges.map((range) => ({ ...range })),
              }
          : {
              mode: "rolling",
              range: {
                ...screeningCustomRange,
                startTime: screeningCustomRange.startTime || startDate,
                endTime:
                  screeningCustomRange.endTime || endDate || latestDate,
              },
              windowYears: rollingWindowYears,
            };
    screeningAbortRef.current?.abort();
    const controller = new AbortController();
    screeningAbortRef.current = controller;
    screeningCacheRestoreKeyRef.current = `${runInstrumentKey}:${researchInterval}`;
    void clearLatestScreeningResult();
    setScreening(true);
    setScreeningError("");
    setScreenEngineStatus(null);
    setScreenResults([]);
    setCombinationResults([]);
    setValidationProgress(null);
    setValidationReport(null);
    setScreenProgress(emptyCombinationProgress());
    try {
      const runSettings = {
          positionOverlay: smaOverlay.settings,
          initialCash,
          commissionRate: commissionPercent / 100,
          slippageRate: slippagePercent / 100,
          startTime: startDate,
          endTime: endDate,
          interval: researchInterval,
          executionPolicy: HISTORICAL_EXECUTION_POLICY,
          entryFilter: null,
        };
      const outcome = await runScreeningInWorker(
        runSeries.bars,
        runSettings,
        validationConfig,
        {
          objective: runObjective,
          checkpointNamespace: `${runInstrumentKey}:${researchInterval}`,
          excludedStrategyIds: reliableVolume
            ? undefined
            : VOLUME_REQUIRED_STRATEGY_IDS,
          signal: controller.signal,
          onProgress: (progress) => {
            screenProgressRef.current = progress;
            setScreenProgress(progress);
          },
          onValidationProgress: setValidationProgress,
          onEngineStatus: setScreenEngineStatus,
        },
      );

      if (screeningAbortRef.current !== controller) return;
      if (validationConfig.mode === "sample" && validationConfig.periods.length === 1 &&
        (!endDate || endDate >= latestDate)) {
        await syncValidatedWinner(runSeries, validationConfig.periods[0]!.sessions,
          selectBestShortcutScreeningResult(outcome.singleResults, outcome.results, runObjective), runObjective);
      }
      const completedProgress = {
        ...screenProgressRef.current,
        completed: outcome.evaluatedCount,
        total: outcome.totalCandidates,
        failed: outcome.failedCount,
      };
      if (visibleInstrumentKeyRef.current === runInstrumentKey) {
        setScreenResults(outcome.singleResults);
        setCombinationResults(outcome.results);
        setScreenResultsObjective(runObjective);
        setValidationReport(outcome.validationReport);
        setScreenProgress(completedProgress);
      }
      try {
        await writeLatestScreeningResult({
          instrumentKey: runInstrumentKey,
          interval: researchInterval,
          objective: runObjective,
          singleResults: outcome.singleResults,
          combinationResults: outcome.results,
          validationReport: outcome.validationReport,
          progress: completedProgress,
        });
      } catch {
        // The completed in-memory result remains valid when optional local
        // result caching is unavailable or the browser storage quota is full.
      }
      try {
        const dataFingerprint = await fingerprintMarketSeries(runSeries);
        if (controller.signal.aborted) return;
        const archiveInput = createSaveScreeningRunInput(
          runSeries,
          validationConfig,
          runObjective,
          {
            initialCash,
            commissionPercent,
            slippagePercent,
          },
          outcome,
          dataFingerprint,
          temporaryQuote,
        );
        const archiveResponse = await fetch("/api/screening-runs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(archiveInput),
          signal: controller.signal,
        });
        const archivePayload = (await archiveResponse.json()) as {
          screeningRun?: ScreeningRunRecord;
        };
        if (!archiveResponse.ok || !archivePayload.screeningRun) {
          throw new Error("PERSISTENCE_UNAVAILABLE");
        }
        setSavedBacktestsError(false);
      } catch (archiveError) {
        if ((archiveError as Error).name !== "AbortError") {
          setSavedBacktestsError(true);
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setScreeningError(
          error instanceof ScreeningValidationError
            ? error.code
            : "run",
        );
      }
    } finally {
      if (screeningAbortRef.current === controller) {
        setScreening(false);
        screeningAbortRef.current = null;
      }
    }
  };

  const stopScreening = () => {
    screeningAbortRef.current?.abort();
  };

  const chooseInstrument = (nextInstrument: MarketInstrument) => {
    setActiveValidatedKey(null);
    clearScreeningPresentationForInstrumentChange();
    for (const interval of [DAILY_INTERVAL, INTRADAY_INTERVAL] as const) {
      const snapshot = intervalResearchSnapshotsRef.current[interval];
      intervalResearchSnapshotsRef.current[interval] = {
        ...snapshot,
        screenResults: [],
        combinationResults: [],
        validationReport: null,
        screenProgress: emptyCombinationProgress(),
      };
    }
    visibleInstrumentKeyRef.current = savedBacktestInstrumentKey(
      nextInstrument,
    );
    clearMarketSeries();
    setInstrument(nextInstrument);
    setQuery("");
    setSearchResults([]);
  };

  const updateQuery = (value: string) => {
    setQuery(value);
    if (value.trim().length < 1) {
      setSearchResults([]);
      setSearching(false);
    }
  };

  return {
    chooseInstrument, updateQuery, runShortcutBatchScreening, stopScreening, startScreening,
  };
}
