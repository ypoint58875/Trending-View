import assert from "node:assert/strict";
import test from "node:test";
import { runCycleValidation, type CycleValidationRequest } from "../lib/analysis/cycle-validation-service";
import { DEFAULT_CYCLE_RULE_LOCK_LABELS } from "../lib/analysis/strategy-cycle-validation";
import type { StoredStrategyCycleValidationTask } from "../lib/analysis/strategy-cycle-validation-store";
import type { ScreeningValidationOutcome } from "../lib/analysis/screening-validation";
import type { MarketSeries } from "../lib/market/types";
import { verifyNikkeiCycleOhlc } from "../lib/market/nikkei-freshness";
import { createValidatedCycleStrategy } from "../lib/analysis/validated-cycle-strategy";

const series: MarketSeries = {
  instrument: { secid: "^N225", code: "N225", name: "Nikkei", exchange: "JPX", assetType: "index", provider: "yahoo" },
  source: "yahoo", interval: "1d", priceAdjustment: "raw", latestBarStatus: "complete",
  fetchedAt: "2024-08-02T08:00:00Z", previousClose: 100,
  bars: Array.from({ length: 200 }, (_, i) => {
    const timestamp = Date.UTC(2024, 0, 1 + i);
    return { time: new Date(timestamp).toISOString().slice(0, 10), timestamp,
      open: 100, close: 100, low: 99, high: 101, volume: 1000, amount: 100000,
      change: 0, amplitude: 2, changePercent: 0, turnoverRate: 0 };
  }),
};

test("cycle scheduling persists a paused unit, resumes once and reuses the completed run", async () => {
  const request: CycleValidationRequest = {
    selectedGroup: { instrument: series.instrument, key: "N225" }, screeningWindows: [10, 20],
    maxCombinationStrategies: 6, objective: "totalReturn", initialCash: 100000,
    commissionPercent: 0, slippagePercent: 0, evaluationHistory: { sessions: 8, endTime: null }, storedTask: null,
  };
  const seen = new Set<string>();
  const stored: StoredStrategyCycleValidationTask[] = [];
  const run = (pause: boolean) => {
    const controller = new AbortController();
    return runCycleValidation(request, {
      signal: controller.signal, pauseRequested: () => pause, publish: () => {},
      resultLabel: () => "Winner", describeError: String, onHistory: () => {},
      onTask: task => stored.push(structuredClone(task)),
      onProgress: state => { if (pause && state.completed === 1) controller.abort(); },
      messages: { invalidPeriods: "invalid", insufficientHistory: "history", localEngineError: "engine",
        tooManyUnits: "limit", noResult: "missing", ruleLockedLabels: DEFAULT_CYCLE_RULE_LOCK_LABELS },
    }, async () => series, {
      readValidatedCycles: async () => [],
      verifyNikkeiCycleMarketSeries: async () => ({ series, verifiedDates: new Set<string>() }),
      writeStrategyCycleValidationTask: async task => { assert.equal(task.completedUnits, task.snapshots.length); },
      localScreeningEngineAvailable: async () => false,
      cancelScreeningInLocalEngine: async () => {},
      runScreeningInWorker: async (bars, _settings, _config, options) => {
        const key = options!.checkpointNamespace!;
        assert.ok(!seen.has(key));
        seen.add(key);
        assert.ok(bars.length <= series.bars.length);
        return { singleResults: [{ strategyId: "roc-momentum", parameters: { period: 1 } }], results: [] } as unknown as ScreeningValidationOutcome;
      },
    });
  };
  await assert.rejects(run(true), { name: "AbortError" });
  request.storedTask = stored.at(-1)!;
  assert.equal(request.storedTask.status, "paused");
  assert.equal(request.storedTask.completedUnits, 1);
  const resumed = await run(false);
  assert.equal(resumed.snapshots.length, seen.size);
  assert.ok(seen.size > 1);
  request.storedTask = stored.at(-1)!;
  assert.equal(request.storedTask.status, "completed");
  assert.deepEqual((await run(false)).snapshots, resumed.snapshots);
  const profile = createValidatedCycleStrategy(series, resumed.snapshots, 8, 10, {
    initialCash: 100000, commissionRate: 0, slippageRate: 0, interval: "1d", executionPolicy: "hybrid",
  });
  const drift = structuredClone(series);
  drift.bars[155]!.close += 0.5;
  const recovered = await runCycleValidation(request, {
    signal: new AbortController().signal, pauseRequested: () => false, publish: () => {},
    resultLabel: () => "Winner", describeError: String, onHistory: () => {}, onProgress: () => {}, onTask: () => {},
    messages: { invalidPeriods: "invalid", insufficientHistory: "history", localEngineError: "engine",
      tooManyUnits: "limit", noResult: "missing", ruleLockedLabels: DEFAULT_CYCLE_RULE_LOCK_LABELS },
  }, async () => drift, {
    readValidatedCycles: async () => [profile],
    verifyNikkeiCycleMarketSeries: async (raw, _signal, anchor) => {
      assert.equal(anchor, series.bars[155]!.time);
      return verifyNikkeiCycleOhlc(raw, { ...series, source: "nikkei" }, anchor);
    },
    writeStrategyCycleValidationTask: async task => { assert.equal(task.signature, request.storedTask!.signature); },
    localScreeningEngineAvailable: async () => false,
    runScreeningInWorker: async () => assert.fail("unnecessary rescreen"),
  });
  assert.deepEqual(recovered.series.bars, series.bars);
  assert.deepEqual(recovered.snapshots, resumed.snapshots);
});

test("a partial batch acknowledgement survives failure and oversized work never reaches the queue", async () => {
  const request: CycleValidationRequest = {
    selectedGroup: { instrument: series.instrument, key: "N225" }, screeningWindows: [10, 20],
    maxCombinationStrategies: 6, objective: "totalReturn", initialCash: 100000,
    commissionPercent: 0, slippagePercent: 0, evaluationHistory: { sessions: 80, endTime: null }, storedTask: null,
  };
  const stored: StoredStrategyCycleValidationTask[] = [];
  let submissions = 0;
  const run = () => runCycleValidation(request, {
    signal: new AbortController().signal, pauseRequested: () => false, publish: () => {},
    resultLabel: () => "Winner", describeError: String, onHistory: () => {}, onProgress: () => {},
    onTask: task => stored.push(structuredClone(task)),
    messages: { invalidPeriods: "invalid", insufficientHistory: "history", localEngineError: "engine",
      tooManyUnits: "limit", noResult: "missing", ruleLockedLabels: DEFAULT_CYCLE_RULE_LOCK_LABELS },
  }, async () => series, {
    readValidatedCycles: async () => [],
    verifyNikkeiCycleMarketSeries: async () => ({ series, verifiedDates: new Set<string>() }),
    writeStrategyCycleValidationTask: async () => {},
    localScreeningEngineAvailable: async () => true,
    enqueueScreeningBatchInLocalEngine: async (_, units, _signal, acknowledge) => {
      submissions++;
      assert.ok(units.length > 64);
      await acknowledge!(units.slice(0, 64).map((_, i) => "job-" + i), 0);
      assert.equal(stored.at(-1)?.queuedUnits.length, 64);
      throw new Error("interrupted submission");
    },
  });
  await assert.rejects(run(), /interrupted submission/);
  assert.equal(stored.at(-1)?.status, "error");
  assert.equal(stored.at(-1)?.queuedUnits.length, 64);
  assert.match(stored.at(-1)?.lastError ?? "", /interrupted submission/);
  request.screeningWindows = Array.from({ length: 40 }, (_, index) => index + 10);
  await assert.rejects(run(), /limit/);
  assert.equal(submissions, 1);
});
