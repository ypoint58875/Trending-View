import assert from "node:assert/strict";
import { NIKKEI_TEN_SESSION_PROFILE } from "../lib/analysis/cycle-parameter-profile";
import test from "node:test";
import {
  advanceRuleLockedValidatedCycle, createValidatedCycleStrategy, continueValidatedCycleStrategy, mergeValidatedCycleRepair,
  assertValidatedCycleHistory, prepareValidatedCycleHistory, validatedCycleFocusRange, ValidatedCycleError, type ValidatedCycleSettings,
} from "../lib/analysis/validated-cycle-strategy";
import { buildStrategyCycleRollingReport, buildStrategyCycleRollingSchedule,
  bridgeCycleMarketHistory, refreshRecentCycleBars, resolveRuleLockedCycleSnapshots,
  resolveStrategyCycleRecentSignals, runStrategyCycleCloseBacktest, strategyCycleRecentSignals,
  type StrategyCycleSelectionSnapshot } from "../lib/analysis/strategy-cycle-validation";
import {
  cycleTaskHistoryDigest, cycleTaskRecentPrefixDigests, reusableCycleTaskSnapshots, type StoredStrategyCycleValidationTask,
} from "../lib/analysis/strategy-cycle-validation-store";
import { SCREENING_RESULT_MODEL_VERSION } from "../lib/analysis/strategy-combinations";
import { waitForScreeningBatchInLocalEngine } from "../lib/analysis/screening-local-engine-client";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  DEFAULT_POSITION_OVERLAY_OPTIONS,
  NO_REBOUND_POSITION_OVERLAY_OPTIONS,
  SmaPositionOverlay,
} from "../lib/analysis/sma-position-overlay";
import type { MarketSeries } from "../lib/market/types";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ValidatedCycleShortcuts } from "../app/components/ValidatedCycleShortcuts";
import { zhCN, validatedCycleErrorMessage } from "../app/i18n/zh-CN";

const afterClose = new Date("2026-10-27T06:30:00Z");
const settings: ValidatedCycleSettings = { interval: "1d", initialCash: 100_000,
  commissionRate: 0.0003, slippageRate: 0.0005, executionPolicy: "hybrid",
  positionOverlay: DEFAULT_POSITION_OVERLAY_OPTIONS };

function series(count = 29): MarketSeries {
  return { instrument: { secid: "^N225", code: "^N225", name: "Nikkei 225", exchange: "JPX",
    assetType: "index", provider: "yahoo" }, interval: "1d", priceAdjustment: "raw", source: "yahoo",
    previousClose: 100, fetchedAt: afterClose.toISOString(), latestBarStatus: "complete",
    bars: Array.from({ length: count }, (_, index) => {
      const timestamp = Date.UTC(2026, 8, 28 + index);
      const close = 100 + index * 0.4 + Math.sin(index) * 4;
      return { time: new Date(timestamp).toISOString().slice(0, 10), timestamp, open: close,
        high: close + 1, low: close - 1, close, volume: 1000, amount: 100_000,
        amplitude: 2, changePercent: 0, change: 0, turnoverRate: 0 };
    }) };
}

function snapshot(input: MarketSeries, index: number): StrategyCycleSelectionSnapshot {
  return { decisionIndex: index, decisionTime: input.bars[index]!.time, screeningWindow: 10,
    plan: { strategyA: { strategyId: "roc-momentum", parameters: { period: 1, entry: 1, exit: -1 } },
      strategyB: null, strategyAAllocation: 1, strategyBAllocation: 0 },
    fixedRelativeLongStrategy: null, label: "Test winner" };
}

function seed(input = series()) {
  const schedule = buildStrategyCycleRollingSchedule(input.bars, 14, 10)!;
  return createValidatedCycleStrategy(input, schedule.decisionIndexes.map((index) => snapshot(input, index)),
    14, 10, settings, afterClose);
}

test("officially verified corrections beyond the recent tail require replacement selections", () => {
  const profile = seed();
  const input = series();
  const affectedIndex = 22;
  const bar = input.bars[affectedIndex]!;
  bar.close += 0.25;
  const verified = new Set([bar.time]);
  assert.throws(() => prepareValidatedCycleHistory(profile, input), ValidatedCycleError);
  assert.equal(prepareValidatedCycleHistory(profile, input, true, verified).firstChangedTime, bar.time);
  const repaired = seed(input);
  const merged = mergeValidatedCycleRepair(profile, repaired, true, verified);
  assert.equal(merged.series.bars[affectedIndex]!.close, bar.close);
  assert.deepEqual(merged.report, repaired.report);
  const incomplete = { ...repaired, snapshots: repaired.snapshots.filter((s) => s.decisionTime < bar.time) };
  assert.throws(() => mergeValidatedCycleRepair(profile, incomplete, true, verified),
    (error) => error instanceof ValidatedCycleError && error.code === "gap");
});

test("validated shortcut preserves the complete historical report and clones its inputs", () => {
  const input = series();
  const profile = seed(input);
  assert.deepEqual(profile.report, buildStrategyCycleRollingReport(input.bars, profile.snapshots, 14, 10, settings));
  assert.equal(profile.screeningWindow, 10);
  assert.equal(profile.key, "index:N225:1d:10");
  input.bars[20]!.close = 1;
  assert.notEqual(profile.series.bars[20]!.close, 1);
});

test("research continuation anchors history and preserves the original execution costs and overlay", () => {
  const profile = seed();
  const input = series(30);
  const winner = snapshot(input, 29);
  winner.plan.positionOverlay = { ...DEFAULT_POSITION_OVERLAY_OPTIONS, supplementalEntry: false };
  const updated = continueValidatedCycleStrategy(profile, input, winner, "research:totalReturn", afterClose);
  assert.equal(updated.startTime, profile.startTime);
  assert.equal(updated.series.bars.length, 30);
  assert.deepEqual(updated.snapshots.slice(0, -1), profile.snapshots);
  assert.equal(updated.snapshots.at(-1)?.plan.positionOverlay, undefined);
  assert.deepEqual(updated.settings, settings);
  assert.equal(updated.pending, null);
  assert.deepEqual(updated.report.rebalances.filter((fill) => fill.time <= profile.report.evaluationEndTime), profile.report.rebalances);
  assert.ok(profile.report.rebalances.length > 0);
  assert.equal(updated.report.rebalances[0], profile.report.rebalances[0]);
  assert.deepEqual(updated.report, buildStrategyCycleRollingReport(input.bars, updated.snapshots, 15, 10,
    settings, updated.snapshots.map((item) => item.decisionIndex)));
});

test("same-day provisional screenings replace the tail without changing the confirmed ledger", () => {
  const profile = seed();
  const input = series(30);
  input.latestBarStatus = "in-progress";
  const now = new Date("2026-10-27T06:00:00Z");
  const first = continueValidatedCycleStrategy(profile, input, snapshot(input, 29), "first", now);
  assert.ok(first.pending);
  assert.deepEqual(first.report, profile.report);
  assert.equal(first.snapshots.length, profile.snapshots.length);
  const nextInput = structuredClone(input);
  nextInput.bars[29]!.close += 2;
  const secondWinner = snapshot(nextInput, 29);
  secondWinner.plan.strategyA!.parameters.entry = 5;
  const second = continueValidatedCycleStrategy(first, nextInput, secondWinner, "second", now);
  assert.equal(second.pending?.provenance, "second");
  assert.equal(second.pending?.snapshot.plan.strategyA?.parameters.entry, 5);
  assert.deepEqual(second.report, profile.report);
  nextInput.latestBarStatus = "complete";
  const finalized = continueValidatedCycleStrategy(second, nextInput, secondWinner, "second", afterClose);
  const direct = continueValidatedCycleStrategy(profile, nextInput, secondWinner, "second", afterClose);
  assert.deepEqual(finalized, direct);
  assert.equal(finalized.snapshots.length, profile.snapshots.length + 1);
  assert.equal(continueValidatedCycleStrategy(finalized, nextInput, snapshot(nextInput, 29), "third", afterClose), finalized);
});

test("14:30 boundary requires both session completion and complete source status", () => {
  const profile = seed();
  const input = series(30);
  assert.ok(continueValidatedCycleStrategy(profile, input, snapshot(input, 29), "research",
    new Date("2026-10-27T06:29:59Z")).pending);
  assert.equal(continueValidatedCycleStrategy(profile, input, snapshot(input, 29), "research", afterClose).pending, null);
  input.latestBarStatus = "unknown";
  assert.ok(continueValidatedCycleStrategy(profile, input, snapshot(input, 29), "research", afterClose).pending);
});

test("missing sessions block append and list the dates requiring cycle-validation repair", () => {
  const profile = seed(series(27));
  const input = series(30);
  assert.throws(() => continueValidatedCycleStrategy(profile, input, snapshot(input, 29), "research", afterClose),
    (error: unknown) => error instanceof ValidatedCycleError && error.code === "gap" &&
      JSON.stringify(error.dates) === JSON.stringify([input.bars[27]!.time, input.bars[28]!.time]));
  assert.equal(profile.series.bars.length, 27);
});

test("repair extends the same original account rather than restarting its evaluation window", () => {
  const original = seed(series(27));
  const repaired = mergeValidatedCycleRepair(original, seed(series(30)));
  assert.equal(repaired.startTime, original.startTime);
  assert.deepEqual(repaired.snapshots.slice(0, original.snapshots.length), original.snapshots);
  assert.deepEqual(repaired.settings, original.settings);
  assert.equal(repaired.report.evaluationEndTime, "2026-10-27");
  assert.deepEqual(repaired.report.rebalances.filter((fill) => fill.time <= original.report.evaluationEndTime), original.report.rebalances);
  assert.equal(mergeValidatedCycleRepair(repaired, original), repaired);
});

test("historical corrections, missing prefixes, wrong instruments and versions do not silently rewrite history", () => {
  const profile = seed();
  for (const field of ["close", "volume", "amount"] as const) {
    const changed = series(30);
    changed.bars[20]![field] += 1;
    assert.throws(() => continueValidatedCycleStrategy(profile, changed, snapshot(changed, 29), "research", afterClose), ValidatedCycleError);
  }
  const truncated = series(30);
  truncated.bars = truncated.bars.slice(1);
  assert.throws(() => continueValidatedCycleStrategy(profile, truncated, snapshot(truncated, 28), "research", afterClose), ValidatedCycleError);
  const wrong = series(30);
  wrong.instrument = { ...wrong.instrument, secid: "^GSPC", code: "^GSPC" };
  assert.throws(() => continueValidatedCycleStrategy(profile, wrong, snapshot(wrong, 29), "research", afterClose), ValidatedCycleError);
  assert.throws(() => continueValidatedCycleStrategy({ ...profile, version: 2 } as never, series(30), snapshot(series(30), 29), "research", afterClose), ValidatedCycleError);
});

test("published zero-volume backfill preserves frozen screening inputs, reports and repair history", () => {
  const original = series();
  original.bars[20]!.volume = 0;
  original.bars[28]!.volume = 0;
  const profile = seed(original);
  const before = structuredClone(profile);
  const incoming = series(30);
  const incomingBefore = structuredClone(incoming);
  const anchored = assertValidatedCycleHistory(profile, incoming);
  assert.deepEqual(anchored.bars.slice(0, 29), original.bars);
  assert.equal(anchored.bars[29]!.volume, incoming.bars[29]!.volume);
  assert.equal(continueValidatedCycleStrategy(profile, series(), snapshot(series(), 28), "same", afterClose), profile);
  const expectedInput = { ...incoming, bars: [...original.bars, incoming.bars[29]!] };
  const expected = continueValidatedCycleStrategy(profile, expectedInput, snapshot(incoming, 29), "new", afterClose);
  const updated = continueValidatedCycleStrategy(profile, incoming, snapshot(incoming, 29), "new", afterClose);
  assert.deepEqual(updated, expected);
  assert.deepEqual(updated.report.rebalances.filter((fill) => fill.time <= profile.report.evaluationEndTime), profile.report.rebalances);
  const repaired = mergeValidatedCycleRepair(profile, seed(incoming));
  assert.deepEqual(repaired.series.bars.slice(0, 29), original.bars);
  assert.deepEqual(repaired.report, expected.report);
  assert.deepEqual(profile, before);
  assert.deepEqual(incoming, incomingBefore);
  const prefix = { ...incoming, bars: [{ ...original.bars[0]!, time: "2026-09-27" }, ...incoming.bars] };
  const withPrefix = assertValidatedCycleHistory(profile, prefix);
  assert.deepEqual(withPrefix.bars.slice(1, 30), original.bars);
  assert.equal(withPrefix.bars[0]!.time, "2026-09-27");
});

test("history failures identify the date and field without accepting real data corrections", () => {
  const profile = seed();
  for (const field of ["open", "high", "low", "close", "volume", "amount"] as const) {
    const incoming = series(30);
    incoming.bars[20]![field] += 1;
    assert.throws(() => assertValidatedCycleHistory(profile, incoming), (error: unknown) => {
      assert.ok(error instanceof ValidatedCycleError);
      assert.equal(error.code, "history");
      assert.deepEqual(error.dates, [incoming.bars[20]!.time]);
      assert.equal(error.detail, field);
      assert.ok(validatedCycleErrorMessage(error).includes(zhCN.validatedCycle.historyFields[field]));
      assert.ok(validatedCycleErrorMessage(error).includes(incoming.bars[20]!.time));
      return true;
    });
  }
  const missingVolume = series(30);
  missingVolume.bars[20]!.volume = 0;
  assert.throws(() => assertValidatedCycleHistory(profile, missingVolume), ValidatedCycleError);
  const zero = series();
  zero.bars[20]!.volume = 0;
  const amountChanged = series(30);
  amountChanged.bars[20]!.amount += 1;
  assert.throws(() => assertValidatedCycleHistory(seed(zero), amountChanged),
    (error: unknown) => error instanceof ValidatedCycleError && error.detail === "amount");
});

test("Nikkei quote precision changes retain frozen historical bars and screening inputs", () => {
  const official = series(30);
  const yahoo = series(30);
  for (const index of [20, 28]) {
    const prices = { open: 64344.37, high: 64589.04, low: 62711.42, close: 63290.11 };
    official.bars[index] = { ...official.bars[index]!, ...prices, volume: 0, amount: 0 };
    yahoo.bars[index] = { ...official.bars[index]!, open: 64344.37109375, high: 64589.0390625,
      low: 62711.421875, close: 63290.109375, volume: 175100000 };
  }
  official.bars[28]!.ohlcSource = { provider: "nikkei", fetchedAt: official.fetchedAt };

  for (const [saved, incoming] of [[official, yahoo], [yahoo, official]] as const) {
    const profile = seed({ ...saved, bars: saved.bars.slice(0, 29) });
    const prepared = prepareValidatedCycleHistory(profile, incoming);
    assert.equal(prepared.firstChangedTime, null);
    assert.deepEqual(prepared.series.bars, saved.bars);
    const winner = snapshot(incoming, 29);
    const continued = continueValidatedCycleStrategy(profile, incoming, winner, "new", afterClose);
    assert.deepEqual(continued, continueValidatedCycleStrategy(profile, saved, winner, "new", afterClose));
  }

  const profile = seed({ ...official, bars: official.bars.slice(0, 29) });
  const sameCent = structuredClone(yahoo);
  sameCent.bars[20]!.open = 64344.372;
  assert.equal(prepareValidatedCycleHistory(profile, sameCent).firstChangedTime, null);
  assert.equal(assertValidatedCycleHistory(profile, sameCent).bars[20]!.open, 64344.37);
  const revised = structuredClone(yahoo);
  revised.bars[20]!.open = 64344.376;
  assert.throws(() => prepareValidatedCycleHistory(profile, revised),
    (error: unknown) => error instanceof ValidatedCycleError && error.code === "history" && error.detail === "open");
  const measuredVolume = seed({ ...yahoo, bars: yahoo.bars.slice(0, 29) });
  const otherProvider = { ...official, source: "eastmoney" as const };
  assert.throws(() => assertValidatedCycleHistory(measuredVolume, otherProvider),
    (error: unknown) => error instanceof ValidatedCycleError && error.detail === "volume");
});

test("explicit continuation calendar cannot duplicate or reorder a decision and default validation stays strict", () => {
  const profile = seed();
  const input = series(30);
  const snapshots = [...profile.snapshots, snapshot(input, 29)];
  const calendar = snapshots.map((item) => item.decisionIndex);
  assert.throws(() => buildStrategyCycleRollingReport(input.bars, snapshots, 15, 10, settings, [...calendar, 29]));
  assert.throws(() => buildStrategyCycleRollingReport(input.bars, snapshots, 15, 10, settings, [...calendar].reverse()));
  assert.throws(() => createValidatedCycleStrategy(input, [], 15, 10, settings, afterClose));
  assert.throws(() => seed(series(10_001)), ValidatedCycleError);
});

test("an explicit research winner is retained even on an otherwise skipped trend day", () => {
  const profile = seed();
  const input = series(30);
  input.bars[29] = { ...input.bars[29]!, close: 150, open: 140, high: 151, low: 139 };
  const defaultSchedule = buildStrategyCycleRollingSchedule(input.bars, 15, 10)!;
  assert.ok(!defaultSchedule.decisionIndexes.includes(29));
  const updated = continueValidatedCycleStrategy(profile, input, snapshot(input, 29), "research", afterClose);
  assert.equal(updated.snapshots.at(-1)?.decisionIndex, 29);
  assert.equal(updated.report.decisionCount, profile.report.decisionCount + 1);
  assert.throws(() => buildStrategyCycleRollingReport(input.bars, updated.snapshots, 15, 10, settings));
});

test("shortcuts render the screening period, full-history end and inherited position", () => {
  const profile = seed();
  const markup = renderToStaticMarkup(createElement(ValidatedCycleShortcuts, {
    records: [profile], error: false, activeKey: profile.key, onOpen() {},
  }));
  assert.ok(markup.includes(`10${zhCN.validatedCycle.nameSuffix}`));
  assert.ok(markup.includes(profile.report.evaluationEndTime));
  assert.ok(markup.includes(zhCN.validatedCycle.position));
  assert.ok(markup.includes('class="active"'));
  assert.ok(!markup.includes(`14${zhCN.validatedCycle.nameSuffix}`));
  assert.equal(renderToStaticMarkup(createElement(ValidatedCycleShortcuts, { records: [], error: false })), "");
  assert.ok(renderToStaticMarkup(createElement(ValidatedCycleShortcuts, { records: [], error: true }))
    .includes(zhCN.validatedCycle.errors.storage));
});

test("validated chart focuses the latest market sessions without advancing the saved report", () => {
  const market = series(182);
  market.bars = market.bars.map((bar) => ({ ...bar, timestamp: bar.timestamp - 700 * 86_400_000,
    time: new Date(bar.timestamp - 700 * 86_400_000).toISOString().slice(0, 10) }));
  const input = { ...market, bars: market.bars.slice(0, 180) };
  const schedule = buildStrategyCycleRollingSchedule(input.bars, 150, 10)!;
  const profile = createValidatedCycleStrategy(input, schedule.decisionIndexes.map((index) => snapshot(input, index)),
    150, 10, settings, afterClose);
  assert.deepEqual(validatedCycleFocusRange(profile, market.bars), {
    startTime: market.bars[54]!.time, endTime: market.bars[181]!.time,
  });
  assert.equal(profile.report.evaluationEndTime, input.bars[179]!.time);
  assert.equal(profile.series.bars.length, 180);
  assert.equal(profile.startTime, input.bars[30]!.time);
  const short = seed();
  assert.equal(validatedCycleFocusRange(short, short.series.bars)?.startTime, short.startTime);
  const markup = renderToStaticMarkup(createElement(ValidatedCycleShortcuts, {
    records: [profile], error: false, embedded: true, onOpen() {},
  }));
  assert.ok(!markup.includes(input.instrument.name));
  assert.ok(markup.includes(`10${zhCN.validatedCycle.nameSuffix}`));
});


test("unfinished screening reuses its completed prefix across dates and rejects revised inputs", async () => {
  const original = series();
  const updated = series(30);
  const signature = async (input: MarketSeries, objective = "totalReturn") => JSON.stringify({
    resultModelVersion: SCREENING_RESULT_MODEL_VERSION,
    instrumentKey: "index:N225",
    lastBar: input.bars.at(-1)!.time,
    barCount: input.bars.length,
    historyDigest: await cycleTaskHistoryDigest(input.bars),
    screeningWindows: [10],
    evaluationSessions: input.bars.length - 15,
    objective,
  });
  const task = {
    signature: await signature(original),
    snapshots: [snapshot(original, 15)],
    status: "paused",
  } as StoredStrategyCycleValidationTask;
  assert.deepEqual(await reusableCycleTaskSnapshots(task, await signature(updated), updated.bars), task.snapshots);
  assert.deepEqual(await reusableCycleTaskSnapshots(task, await signature(updated, "sharpe"), updated.bars), []);
  updated.bars[2]!.close += 1;
  assert.deepEqual(await reusableCycleTaskSnapshots(task, await signature(updated), updated.bars), []);
});

test("switching to bounded parameters preserves compatible task windows and pre-calibration history", async () => {
  const input = series(55);
  const last = input.bars.length - 1;
  assert.equal(input.bars[last - 2]!.time, "2026-11-19");
  const signature = {
    resultModelVersion: SCREENING_RESULT_MODEL_VERSION, barCount: input.bars.length,
    historyDigest: await cycleTaskHistoryDigest(input.bars), lastBar: input.bars[last]!.time,
    objective: "totalReturn",
  };
  const stable = snapshot(input, last - 2);
  const changed = snapshot(input, last - 1);
  const other = { ...snapshot(input, last), screeningWindow: 15 };
  const task = { signature: JSON.stringify(signature), snapshots: [stable, changed, other] } as StoredStrategyCycleValidationTask;
  const next = JSON.stringify({ ...signature, cycleParameterProfile: NIKKEI_TEN_SESSION_PROFILE });
  assert.deepEqual(await reusableCycleTaskSnapshots(task, next, input.bars), [stable, other]);
});

test("serializing and resuming the close checkpoint matches full replay across appended dates", () => {
  const now = new Date("2026-11-05T07:00:00Z");
  const start = 15;
  const build = (count: number, previous?: ReturnType<typeof seed>, costs = settings) => {
    const input = series(count);
    const sessions = count - start;
    const schedule = buildStrategyCycleRollingSchedule(input.bars, sessions, 10)!;
    const winners = schedule.decisionIndexes.map((index) => snapshot(input, index));
    return createValidatedCycleStrategy(input, winners, sessions, 10, costs, now, previous);
  };
  let profile = build(29);
  assert.ok(profile.report.checkpoint);
  assert.ok(profile.report.rebalances.length > 0);
  for (let count = 30; count <= 38; count += 1) {
    profile = build(count, JSON.parse(JSON.stringify(profile)));
    assert.deepEqual(profile.report, build(count).report);
  }
  const differentCosts = { ...settings, slippageRate: 0.02 };
  assert.deepEqual(build(38, profile, differentCosts).report, build(38, undefined, differentCosts).report);
  const legacy = build(29);
  delete legacy.report.checkpoint;
  assert.deepEqual(build(30, legacy).report, build(30).report);
});


test("close checkpoint without a new winner matches the shared backtester and full replay", () => {
  const original = series();
  const input = series(30);
  const costs = { ...settings, positionOverlay: undefined };
  const calendar = buildStrategyCycleRollingSchedule(original.bars, 14, 10)!.decisionIndexes;
  const winners = calendar.map((index) => snapshot(original, index));
  const first = buildStrategyCycleRollingReport(original.bars, winners, 14, 10, costs);
  const resumed = buildStrategyCycleRollingReport(input.bars, winners, 15, 10, costs, calendar, first);
  assert.deepEqual(resumed, buildStrategyCycleRollingReport(input.bars, winners, 15, 10, costs, calendar));
  assert.equal(resumed.decisionCount, first.decisionCount);
  assert.equal(resumed.skippedDecisionCount, first.skippedDecisionCount + 1);

  const targets = input.bars.map(() => 0);
  const events: Parameters<typeof runStrategyCycleCloseBacktest>[3] = input.bars.map(() => []);
  let allocation = 0;
  for (let index = calendar[0]!; index < input.bars.length; index += 1) {
    const winner = winners.find((item) => item.decisionIndex === index);
    if (winner) {
      const resolved = resolveStrategyCycleRecentSignals(allocation, strategyCycleRecentSignals(input.bars, winner, index));
      events[index] = resolved.signals;
      allocation = resolved.targetAllocation;
    }
    targets[index] = allocation;
  }
  const reference = runStrategyCycleCloseBacktest(input.bars, targets, {
    ...costs, startTime: resumed.evaluationStartTime, endTime: resumed.evaluationEndTime,
  }, events);
  assert.equal(resumed.updateReturn, reference.totalReturn);
  assert.deepEqual(resumed.rebalances, reference.rebalances);
});

test("a same-date repair replaces both revised sessions and keeps earlier winners", () => {
  const previous = seed();
  const input = series();
  input.bars[27]!.close += 1;
  input.bars[28]!.close -= 1;
  const prepared = prepareValidatedCycleHistory(previous, input);
  assert.equal(prepared.firstChangedTime, input.bars[27]!.time);
  const winners = buildStrategyCycleRollingSchedule(input.bars, 14, 10)!.decisionIndexes.map((index) => {
    const winner = snapshot(input, index);
    if (index >= 27) winner.label = "Rescreened";
    return winner;
  });
  const repaired = createValidatedCycleStrategy(prepared.series, winners, 14, 10, settings, afterClose, previous);
  const result = mergeValidatedCycleRepair(previous, repaired, true);
  const later = series(34);
  later.bars[27] = input.bars[27]!;
  later.bars[28] = input.bars[28]!;
  assert.equal(prepareValidatedCycleHistory(previous, later).firstChangedTime, input.bars[27]!.time);
  assert.deepEqual(result.series.bars, input.bars);
  assert.deepEqual(result.snapshots, winners);
  assert.deepEqual(result.report, repaired.report);
  assert.deepEqual(result.report, createValidatedCycleStrategy(input, winners, 14, 10, settings, afterClose).report);
  assert.equal(mergeValidatedCycleRepair(previous, repaired), previous);
  input.bars[26]!.close += 2;
  assert.throws(() => prepareValidatedCycleHistory(previous, input), ValidatedCycleError);
});

test("a long market gap bridges the latest batch and replays every missing session", () => {
  const previous = seed(series(25));
  const input = series(34);
  const recent = { ...input, bars: input.bars.slice(-5) };
  const historical = { ...input, bars: input.bars.slice(0, 31) };
  const anchor = previous.series.bars.at(-1)!.time;
  const bridged = bridgeCycleMarketHistory(historical, recent, anchor);
  assert.deepEqual(bridged?.bars, input.bars);
  assert.equal(bridgeCycleMarketHistory({ ...historical, bars: historical.bars.slice(0, 29) }, recent, anchor), null);
  const sessions = 14 + input.bars.length - previous.series.bars.length;
  const schedule = buildStrategyCycleRollingSchedule(input.bars, sessions, 10)!;
  const repaired = createValidatedCycleStrategy(bridged!, schedule.decisionIndexes.map((index) => snapshot(input, index)),
    sessions, 10, settings, new Date("2026-11-05T07:00:00Z"), previous);
  const result = mergeValidatedCycleRepair(previous, repaired, true);
  assert.equal(result.series.bars.length - previous.series.bars.length, 9);
  assert.deepEqual(result.report, repaired.report);
  assert.deepEqual(result.snapshots.map((winner) => winner.decisionIndex), schedule.decisionIndexes);
});

test("primary refresh and task reuse both respect the two-session revision window", async () => {
  const original = series();
  const updated = series();
  for (const index of [26, 27, 28]) updated.bars[index]!.close += 1;
  const merged = refreshRecentCycleBars(original, updated, afterClose);
  assert.deepEqual(merged.bars.slice(-3), [original.bars[26], updated.bars[27], updated.bars[28]]);
  const signature = async (input: MarketSeries) => JSON.stringify({
    resultModelVersion: SCREENING_RESULT_MODEL_VERSION,
    lastBar: input.bars.at(-1)!.time,
    barCount: input.bars.length,
    historyDigest: await cycleTaskHistoryDigest(input.bars),
    recentPrefixDigests: await cycleTaskRecentPrefixDigests(input.bars),
  });
  const task = { signature: await signature(original), snapshots: [26, 27, 28].map((index) => snapshot(original, index)) } as StoredStrategyCycleValidationTask;
  assert.deepEqual(await reusableCycleTaskSnapshots(task, await signature(merged), merged.bars), task.snapshots.slice(0, 1));
  assert.deepEqual(await reusableCycleTaskSnapshots(task, await signature(updated), updated.bars), []);
  const later = series(34);
  later.bars[27] = merged.bars[27]!;
  later.bars[28] = merged.bars[28]!;
  assert.deepEqual(await reusableCycleTaskSnapshots(task, await signature(later), later.bars), task.snapshots.slice(0, 1));
});

test("rule-locked decision dates are state-invariant across all 4 lock reasons and match full screening", () => {
  const input = series(42);
  // Bars 0..19: flat around 100 so roc-momentum(1) target is 0 before bar 20
  for (let i = 0; i < 20; i += 1) {
    const close = 100;
    input.bars[i] = { ...input.bars[i]!, open: close, high: close + 0.5, low: close - 0.5, close };
  }
  // Bar 20: +5% jump with close slightly below open so it is a scheduled decision day and roc-momentum(1) triggers increase -> enters 100%
  input.bars[20] = { ...input.bars[20]!, open: 105.2, high: 105.5, low: 104.5, close: 105 };
  // Bar 21: >4% drop from entryClose=105 (105 * 0.96 = 100.8) within 5-session window -> triggers early-stop
  input.bars[21] = { ...input.bars[21]!, open: 101, high: 101.2, low: 99.8, close: 100 };
  // Bars 22..25: inside 5-session post-stop cooldown without bullish engulfing -> triggers stop-wait
  for (let i = 22; i <= 25; i += 1) {
    const close = 100 - (i - 21) * 0.2;
    input.bars[i] = { ...input.bars[i]!, open: close + 0.05, high: close + 0.3, low: close - 0.3, close };
  }
  // Bars 26..29: past cooldown (blockedUntil = 27), flat account with declining WMA7 and no engulfing -> triggers wma-gate
  for (let i = 26; i <= 29; i += 1) {
    const close = 99 - (i - 25) * 0.25;
    input.bars[i] = { ...input.bars[i]!, open: close + 0.05, high: close + 0.3, low: close - 0.3, close };
  }
  // Bar 30: +4% jump to 102 so WMA7 turns positive and roc-momentum(1) triggers increase -> enters 100%
  input.bars[30] = { ...input.bars[30]!, open: 102.2, high: 102.5, low: 101.5, close: 102 };
  // Bars 31..36: hold for >5 sessions (past early-stop window) around 102.5
  for (let i = 31; i <= 36; i += 1) {
    const close = 102.5;
    input.bars[i] = { ...input.bars[i]!, open: close, high: close + 0.4, low: close - 0.4, close };
  }
  // Bar 37: sharp drop below EMA7 exceeding 2 * prevATR14 with green close>open so it is a scheduled decision day -> triggers atr-shock
  input.bars[37] = { ...input.bars[37]!, open: 97.8, high: 100.2, low: 97.5, close: 98 };
  for (let i = 38; i < 42; i += 1) {
    const close = 98 - (i - 37) * 0.2;
    input.bars[i] = { ...input.bars[i]!, open: close + 0.05, high: close + 0.3, low: close - 0.3, close };
  }

  const cycleSettings: ValidatedCycleSettings = {
    ...settings,
    positionOverlay: NO_REBOUND_POSITION_OVERLAY_OPTIONS,
  };
  const schedule = buildStrategyCycleRollingSchedule(input.bars, 22, 10)!;
  const fullSnapshots = schedule.decisionIndexes.map((index) => snapshot(input, index));
  const reusable = new Map<string, StrategyCycleSelectionSnapshot>();
  const reportCache = new Map();
  const seenReasons = new Set<string>();

  for (const decisionIndex of schedule.decisionIndexes) {
    const locked = resolveRuleLockedCycleSnapshots(
      input.bars,
      schedule,
      [10],
      cycleSettings,
      reusable,
      (reason) => zhCN.cycleValidation.ruleLockedLabels[reason],
      reportCache,
    );
    for (const item of locked) {
      assert.ok(item.ruleLockReason);
      seenReasons.add(item.ruleLockReason);
      assert.deepEqual(strategyCycleRecentSignals(input.bars, item, item.decisionIndex), []);
    }
    const key = `10:${decisionIndex}`;
    if (!reusable.has(key)) {
      reusable.set(key, snapshot(input, decisionIndex));
    }
  }

  assert.ok(seenReasons.has("early-stop"));
  assert.ok(seenReasons.has("stop-wait"));
  assert.ok(seenReasons.has("wma-gate"));
  assert.ok(seenReasons.has("atr-shock"));

  // Verify state invariance on every rule-locked snapshot across all 6 signal branches
  const probe = new SmaPositionOverlay(input.bars, NO_REBOUND_POSITION_OVERLAY_OPTIONS, 0, 1);
  for (let i = schedule.evaluationStartIndex; i <= schedule.evaluationEndIndex; i += 1) {
    const item = reusable.get(`10:${i}`);
    if (item?.ruleLockReason) {
      const before = probe.checkpoint();
      assert.equal(probe.cycleDecisionRuleLockAt(i), item.ruleLockReason);
      const branches = [
        () => { probe.close(i, false, false, false); },
        () => { probe.close(i, true, false, false); },
        () => { probe.request("increase", 1, i); probe.close(i, true, true, false); },
        () => { probe.request("increase", 0.6, i); probe.close(i, true, true, false); },
        () => { probe.request("reduce", 0.4, i); probe.close(i, true, false, true); },
        () => { probe.request("reduce", 0, i); probe.close(i, true, false, true); },
      ];
      probe.restore(before);
      branches[0]!();
      const expected = { ...probe.checkpoint(), lastIncreaseRequestIndex: 0 };
      for (const branch of branches.slice(1)) {
        probe.restore(before);
        branch();
        assert.deepEqual({ ...probe.checkpoint(), lastIncreaseRequestIndex: 0 }, expected);
      }
      probe.restore(before);
    }
    if (item) {
      const recent = strategyCycleRecentSignals(input.bars, item, i);
      const direction = recent.at(-1)?.direction;
      if (direction) probe.request(direction, recent.at(-1)!.targetAllocation, i);
      probe.close(i, recent.length > 0, direction === "increase", direction === "reduce");
    } else {
      probe.close(i, false);
    }
  }

  const fullReport = buildStrategyCycleRollingReport(input.bars, fullSnapshots, 22, 10, cycleSettings);
  const acceleratedSnapshots = schedule.decisionIndexes.map((index) => reusable.get(`10:${index}`)!);
  const acceleratedReport = buildStrategyCycleRollingReport(input.bars, acceleratedSnapshots, 22, 10, cycleSettings);
  assert.equal(acceleratedReport.updateReturn, fullReport.updateReturn);
  assert.equal(acceleratedReport.newOnConflictReturn, fullReport.newOnConflictReturn);
  assert.deepEqual(acceleratedReport.rebalances, fullReport.rebalances);
  assert.equal(acceleratedReport.decisionCount, fullReport.decisionCount);
  assert.equal(
    acceleratedReport.dayDiagnostics?.filter((day) => day.winner !== undefined).length,
    acceleratedReport.decisionCount,
  );
});

test("advanceRuleLockedValidatedCycle fast-forwards rule-locked daily continuation without screening", () => {
  const full = series(34);
  for (let i = 0; i < 29; i += 1) {
    const close = 110 - i * 0.25;
    full.bars[i] = { ...full.bars[i]!, open: close + 0.05, high: close + 0.3, low: close - 0.3, close };
  }
  // Bars 29..31: continuing mild WMA7 decline without engulfing -> rule-locked ("wma-gate")
  for (let i = 29; i <= 31; i += 1) {
    const close = 102.5 - (i - 28) * 0.25;
    full.bars[i] = { ...full.bars[i]!, open: close + 0.05, high: close + 0.3, low: close - 0.3, close };
  }
  // Bar 32: WMA7 turns positive with close slightly below open -> scheduled decision day that is NOT rule-locked
  full.bars[32] = { ...full.bars[32]!, open: 103.6, high: 103.8, low: 103.2, close: 103.5 };
  full.bars[33] = { ...full.bars[33]!, open: 104.2, high: 104.5, low: 103.8, close: 104.0 };

  const cycleSettings: ValidatedCycleSettings = {
    ...settings,
    positionOverlay: NO_REBOUND_POSITION_OVERLAY_OPTIONS,
  };
  const initialSeries: MarketSeries = { ...full, bars: full.bars.slice(0, 29) };
  const initialSchedule = buildStrategyCycleRollingSchedule(initialSeries.bars, 14, 10)!;
  const initialProfile = createValidatedCycleStrategy(
    initialSeries,
    initialSchedule.decisionIndexes.map((index) => snapshot(initialSeries, index)),
    14,
    10,
    cycleSettings,
    new Date("2026-11-05T07:00:00Z"),
  );

  // Fast-forward across bars 29..31 (rule-locked) and stop before bar 32 (unlocked decision day)
  const advanced = advanceRuleLockedValidatedCycle(
    initialProfile,
    full,
    (reason) => zhCN.cycleValidation.ruleLockedLabels[reason],
    new Date("2026-11-05T07:00:00Z"),
  );
  assert.equal(advanced.series.bars.length, 32);
  assert.equal(advanced.report.evaluationEndTime, full.bars[31]!.time);
  assert.equal(advanced.provenance, "cycle-rule-locked");
  const addedSnapshots = advanced.snapshots.slice(initialProfile.snapshots.length);
  assert.ok(addedSnapshots.length > 0);
  assert.ok(addedSnapshots.every((item) => item.ruleLockReason === "wma-gate"));

  // Compare against screening bars 29..31 with real winners
  const through31Series: MarketSeries = { ...full, bars: full.bars.slice(0, 32) };
  const through31Schedule = buildStrategyCycleRollingSchedule(through31Series.bars, 17, 10)!;
  const screened31 = createValidatedCycleStrategy(
    through31Series,
    through31Schedule.decisionIndexes.map((index) => snapshot(through31Series, index)),
    17,
    10,
    cycleSettings,
    new Date("2026-11-05T07:00:00Z"),
  );
  assert.equal(advanced.report.updateReturn, screened31.report.updateReturn);
  assert.deepEqual(advanced.report.rebalances, screened31.report.rebalances);
});

test("waitForScreeningBatchInLocalEngine drops rule-locked skipped jobIds returned by onCompleted", async () => {
  const originalFetch = globalThis.fetch;
  const completedIds: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/screening/job-statuses")) {
      return new Response(
        JSON.stringify({
          jobs: [
            { jobId: "job-1", status: "completed" },
            { jobId: "job-2", status: "cancelled" },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    if (url.endsWith("/screening/jobs/job-1/result")) {
      return new Response(
        JSON.stringify({ singleResults: [], results: [] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response("Not Found", { status: 404 });
  }) as typeof fetch;

  try {
    await waitForScreeningBatchInLocalEngine(
      ["job-1", "job-2"],
      {},
      (jobId) => {
        completedIds.push(jobId);
        return ["job-2"];
      },
    );
    assert.deepEqual(completedIds, ["job-1"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
