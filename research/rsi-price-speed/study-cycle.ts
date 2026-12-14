/** Apply prespecified diagnostic overlays to the saved 10-session Cycle Validation task. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deserialize } from "node:v8";
import { rebalanceAllocationAccount } from "../../lib/analysis/backtest";
import { rsi10PriceSpeedRatio } from "../../lib/analysis/indicators";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import type { StoredStrategyCycleValidationTask } from "../../lib/analysis/strategy-cycle-validation-store";
import {
  buildStrategyCycleRollingReport,
  buildStrategyCycleRollingSchedule,
  type StrategyCycleDayDiagnostic,
} from "../../lib/analysis/strategy-cycle-validation";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "../../lib/analysis/sma-position-overlay";
import type { ValidatedCycleStrategy } from "../../lib/analysis/validated-cycle-strategy";
import { parseNikkei225DailyCsv } from "../../lib/market/nikkei";
import { verifyNikkeiCycleOhlc } from "../../lib/market/nikkei-freshness";
import type { MarketSeries } from "../../lib/market/types";

const HISTORY = "data/state/screening-engine/batch-49b053c9e11dbebf1c4e086b/bars.bin";
const DIR = resolve("research/rsi-price-speed");
const EPSILON = 1e-10;
const FLOOR = 1;

const readTask = `
import sqlite3, pathlib
path = next(p for p in pathlib.Path(".wrangler/state/v3/d1").rglob("*.sqlite") if p.name != "metadata.sqlite")
with sqlite3.connect(path.absolute().as_uri() + "?mode=ro", uri=True) as db:
    row = db.execute("select observations from trend_risk_cache where feed = ?", ("portable-cycle-validation-task",)).fetchone()
    if row is None:
        raise RuntimeError("The local mirror has no completed cycle task")
    print(row[0])
`;
const taskBytes = execFileSync("python", ["-c", readTask], {
  maxBuffer: 8_000_000,
  env: { ...process.env, PYTHONIOENCODING: "utf-8" },
});
const task = JSON.parse(taskBytes.toString("utf8")) as StoredStrategyCycleValidationTask;
const packed = readFileSync(process.argv[2] ?? HISTORY);
const marketBars = unpackMarketBars(deserialize(packed));
const profilePath = "research/nikkei-ablation-audit/data/real_10d_account.json";
const [reference] = JSON.parse(readFileSync(profilePath, "utf8")) as ValidatedCycleStrategy[];
assert.ok(reference);
const officialAccess = JSON.parse(readFileSync(resolve(DIR, "data/official-nikkei-daily.json"), "utf8")) as {
  accessedAt: string;
};
const officialBytes = readFileSync(resolve(DIR, "data/official-nikkei-daily.csv"));
const market: MarketSeries = { ...reference.series, bars: marketBars };
const official = {
  ...market,
  source: "nikkei",
  bars: parseNikkei225DailyCsv(officialBytes.toString("utf8")),
  fetchedAt: officialAccess.accessedAt,
} satisfies MarketSeries;
const confirmed = verifyNikkeiCycleOhlc(market, official, undefined, new Date(officialAccess.accessedAt));
const bars = confirmed.series.bars;
const signature = JSON.parse(task.signature) as { lastBar: string; barCount: number };
assert.equal(task.status, "completed");
assert.deepEqual(task.screeningWindows, [10]);
assert.equal(bars.length, signature.barCount);
assert.equal(bars.at(-1)?.time, signature.lastBar);
const decisionCalendar = buildStrategyCycleRollingSchedule(bars, task.evaluationSessions, 10)!.decisionIndexes;
const snapshots = task.snapshots.filter((snapshot) => snapshot.screeningWindow === 10);
assert.deepEqual(snapshots.map((snapshot) => snapshot.decisionIndex), decisionCalendar);

const rates = { commission: task.commissionPercent / 100, slippage: task.slippagePercent / 100 };
const baseline = buildStrategyCycleRollingReport(bars, snapshots, task.evaluationSessions, 10, {
  initialCash: task.initialCash, commissionRate: rates.commission, slippageRate: rates.slippage,
  interval: "1d", executionPolicy: "hybrid", positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
});
const days = baseline.dayDiagnostics!;
assert.equal(days.length, task.evaluationSessions);
const evalBars = bars.slice(-days.length);
assert.ok(days.every((day, index) => day.time === evalBars[index]!.time));
const values = rsi10PriceSpeedRatio(bars.map((bar) => bar.close)).slice(-days.length);

type Case = "price-led-up" | "rsi-led-up" | "price-led-down" | "rsi-led-down" | "unclassified";
function ratioCase(ratio: number | null, band = FLOOR): Case {
  if (ratio == null) return "unclassified";
  const magnitude = Math.abs(ratio);
  if (magnitude > band) return ratio > 0 ? "rsi-led-up" : "rsi-led-down";
  if (magnitude < 1 / band) return ratio > 0 ? "price-led-up" : "price-led-down";
  return "unclassified";
}

const windows = [
  { name: "full", first: 0, end: days.length },
  { name: "2018-2021", first: 0, end: days.findIndex((day) => day.time >= "2022-01-01") },
  { name: "2022-2026", first: days.findIndex((day) => day.time >= "2022-01-01"), end: days.length },
  ...[500, 250, 128].map((length) => ({ name: `last-${length}`, first: days.length - length, end: days.length })),
];

interface Point {
  target: number;
  equity: number;
  traded: boolean;
  overridden: boolean;
}

type AdjustTarget = (day: StrategyCycleDayDiagnostic, priorExposure: number, signal: Case) => number;
const identity = (day: StrategyCycleDayDiagnostic) => day.target;
export function simulateCycleTargets(
  adjust: (day: StrategyCycleDayDiagnostic, priorExposure: number, index: number) => number,
  costScale = 1,
): Point[] {
  const account = { cash: task.initialCash, units: 0 };
  let previous = 0;
  return days.map((day, index) => {
    const bar = evalBars[index]!;
    // Keep the native hard exits ahead of every candidate rule.
    const target = day.exit ? day.target : adjust(day, previous, index);
    const changed = Math.abs(target - previous) > EPSILON;
    const fill = changed && rebalanceAllocationAccount(account, bar, bar.close, target,
      rates.commission * costScale, rates.slippage * costScale, [], "strategy", false);
    previous = target;
    return { target, equity: account.cash + account.units * bar.close,
      traded: Boolean(fill), overridden: Math.abs(target - day.target) > EPSILON };
  });
}

function makeTargets(adjust: AdjustTarget, band: number, costScale = 1, ratios = values): Point[] {
  return simulateCycleTargets((day, previous, index) => adjust(day, previous, ratioCase(ratios[index]!, band)), costScale);
}

export function metrics(points: Point[]) {
  return Object.fromEntries(windows.map(({ name, first, end }) => {
    const initial = points[first - 1]?.equity ?? task.initialCash;
    const sampled = points.slice(first, end);
    let peak = initial;
    let previous = initial;
    let maxDrawdown = 0;
    const returns = [];
    for (const row of sampled) {
      peak = Math.max(peak, row.equity);
      maxDrawdown = Math.max(maxDrawdown, 1 - row.equity / peak);
      returns.push(row.equity / previous - 1);
      previous = row.equity;
    }
    const net = previous / initial - 1;
    const annual = (previous / initial) ** (252 / sampled.length) - 1;
    const mean = returns.reduce((sum, value) => sum + value, 0) / returns.length;
    const deviation = Math.sqrt(returns.reduce((sum, value) => sum + (value - mean) ** 2, 0) / returns.length);
    return [name, { returnPct: net * 100, maxDrawdownPct: maxDrawdown * 100,
      calmar: maxDrawdown > 0 ? annual / maxDrawdown : null,
      sharpe: deviation > 0 ? mean / deviation * Math.sqrt(252) : null,
      fills: sampled.filter((row) => row.traded).length, changedSessions: sampled.filter((row) => row.overridden).length }];
  }));
}

const preventAdds = (increases: "entries" | "all", direction: "up" | "down" | "either"): AdjustTarget =>
  (day, prior, signal) => {
    const applies = direction === "either" ? signal === "rsi-led-up" || signal === "rsi-led-down"
      : signal === `rsi-led-${direction}`;
    const isIncrease = day.target > prior + EPSILON;
    return applies && isIncrease && (increases === "all" || prior <= EPSILON) ? prior : day.target;
  };
const deferOrdinaryCut: AdjustTarget = (day, prior, signal) =>
  prior > day.target + EPSILON && signal === "price-led-down" ? prior : day.target;

const candidates: Array<[string, AdjustTarget]> = [
  ["RSI-led rise: delay entries", preventAdds("entries", "up")],
  ["RSI-led rise: delay entries and adds", preventAdds("all", "up")],
  ["RSI-led decline: delay entries", preventAdds("entries", "down")],
  ["RSI-led either direction: delay entries and adds", preventAdds("all", "either")],
  ["Price-led decline: defer ordinary reductions", deferOrdinaryCut],
  ["Combined RSI-led rise guard and price-led decline reduction deferral", (day, prior, signal) =>
    signal === "price-led-down" ? deferOrdinaryCut(day, prior, signal) : preventAdds("all", "up")(day, prior, signal)],
];

const baselinePoints = makeTargets(identity, FLOOR);
const baselineMetrics = metrics(baselinePoints);
assert.ok(Math.abs(baselineMetrics.full!.returnPct - baseline.updateReturn) < 1e-8);
assert.equal(baselineMetrics.full!.fills, baseline.rebalances.length);
const cases: Record<string, Record<Case, number>> = {};
const hardExits: Record<Case, number> = { "price-led-up": 0, "rsi-led-up": 0,
  "price-led-down": 0, "rsi-led-down": 0, unclassified: 0 };
for (let index = 0; index < days.length; index += 1) {
  const day = days[index]!;
  const change = day.target - day.before;
  if (Math.abs(change) <= EPSILON) continue;
  const type = change > 0 ? day.before <= EPSILON ? "establish" : "add"
    : day.target <= EPSILON ? "clear" : "reduce";
  const typeCounts = cases[type] ??= { "price-led-up": 0, "rsi-led-up": 0,
    "price-led-down": 0, "rsi-led-down": 0, unclassified: 0 };
  const observed = ratioCase(values[index]!);
  typeCounts[observed]++;
  if (change < 0 && day.exit) hardExits[observed]++;
}

const outcomes = [1, 1.25].flatMap((band) => candidates.map(([name, adjust]) => ({
  name, band, actualCosts: metrics(makeTargets(adjust, band)),
  stressedCosts: metrics(makeTargets(adjust, band, 4)),
})));
const delaySensitivity = [3, 5, 10].flatMap((window) => {
  const ratios = window === 5 ? values : rsi10PriceSpeedRatio(bars.map((bar) => bar.close), window).slice(-days.length);
  return [1, 1.25].map((band) => ({ window, band, metrics: metrics(makeTargets(deferOrdinaryCut, band, 1, ratios)) }));
});

function deferredEpisodes(points: Point[]) {
  const result = [];
  for (let index = 0; index < points.length; index += 1) {
    if (!points[index]!.overridden) continue;
    const start = index;
    while (index + 1 < points.length && points[index + 1]!.overridden) index += 1;
    const completed = Math.min(index + 1, points.length - 1);
    const initial = points[start - 1]?.equity ?? task.initialCash;
    const baseInitial = baselinePoints[start - 1]?.equity ?? task.initialCash;
    const netRatio = (points[completed]!.equity / initial) / (baselinePoints[completed]!.equity / baseInitial);
    result.push({ date: days[start]!.time, lastOverride: days[index]!.time,
      exposureSessions: index - start + 1, ratio: values[start], relativeReturnPct: (netRatio - 1) * 100 });
  }
  return result;
}

const delayEpisodes = [1, 1.25].map((band) => ({ band, episodes: deferredEpisodes(makeTargets(deferOrdinaryCut, band)) }));
const oneDayDefer = (day: StrategyCycleDayDiagnostic, prior: number, signal: Case) =>
  day.before > day.target + EPSILON ? deferOrdinaryCut(day, prior, signal) : day.target;
const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const summary = {
  settings: { positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS, rates, benchmark: baseline.benchmarkReturn,
    start: baseline.evaluationStartTime, end: baseline.evaluationEndTime, sessionCount: days.length,
    selectionCount: snapshots.length, screeningWindow: task.screeningWindows[0], objective: task.objective,
    maxCombinationStrategies: task.maxCombinationStrategies, taskUpdatedAt: task.updatedAt },
  source: { taskSha256: sha256(taskBytes), packedSha256: sha256(packed), officialSha256: sha256(officialBytes),
    quoteCheckSessions: confirmed.verifiedDates.size },
  cases, hardExits, baseline: baselineMetrics, baselineStressedCosts: metrics(makeTargets(identity, FLOOR, 4)), outcomes,
  delaySensitivity, delayEpisodes, oneDayDelay: metrics(makeTargets(oneDayDefer, FLOOR)),
};
export const cycleResearch = {
  days, settings: summary.settings, source: summary.source,
  baseline: baselineMetrics, baselineStressedCosts: summary.baselineStressedCosts,
};
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const path = resolve(DIR, "output/cycle-value.json");
  const temporary = path + ".tmp";
  writeFileSync(temporary, JSON.stringify(summary, null, 2));
  renameSync(temporary, path);
  console.log(JSON.stringify({ settings: summary.settings, baseline: baselineMetrics, cases, hardExits }, null, 2));
}
