/**
 * Quick check of v18 optimization space:
 * 1. Post-hoc 1-day ordinary-cut delay vs Native 2-day ordinary-cut confirmation (full + subwindows + 4x costs)
 * 2. Why earlyStop & recovery had 0 impact in v18
 * 3. Leave-one-episode-out check for the user's proposed price-led-down deferral rule
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { deserialize } from "node:v8";
import { rebalanceAllocationAccount } from "../../lib/analysis/backtest";
import { rsi10PriceSpeedRatio } from "../../lib/analysis/indicators";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { CYCLE_POSITION_OVERLAY_OPTIONS, SmaPositionOverlay } from "../../lib/analysis/sma-position-overlay";
import type { StoredStrategyCycleValidationTask } from "../../lib/analysis/strategy-cycle-validation-store";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import type { ValidatedCycleStrategy } from "../../lib/analysis/validated-cycle-strategy";
import { parseNikkei225DailyCsv } from "../../lib/market/nikkei";
import { verifyNikkeiCycleOhlc } from "../../lib/market/nikkei-freshness";
import type { MarketSeries } from "../../lib/market/types";

const HISTORY = "data/state/screening-engine/batch-49b053c9e11dbebf1c4e086b/bars.bin";
const DIR = resolve("research/rsi-price-speed");
const EPS = 1e-10;

const readTask = `
import sqlite3, pathlib
path = next(p for p in pathlib.Path(".wrangler/state/v3/d1").rglob("*.sqlite") if p.name != "metadata.sqlite")
with sqlite3.connect(path.absolute().as_uri() + "?mode=ro", uri=True) as db:
    print(db.execute("select observations from trend_risk_cache where feed = ?", ("portable-cycle-validation-task",)).fetchone()[0])
`;
const task = JSON.parse(
  execFileSync("python", ["-c", readTask], { maxBuffer: 8_000_000, env: { ...process.env, PYTHONIOENCODING: "utf-8" } }).toString("utf8"),
) as StoredStrategyCycleValidationTask;
const marketBars = unpackMarketBars(deserialize(readFileSync(HISTORY)));
const [reference] = JSON.parse(readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8")) as ValidatedCycleStrategy[];
const officialAccess = JSON.parse(readFileSync(resolve(DIR, "data/official-nikkei-daily.json"), "utf8")) as { accessedAt: string };
const market: MarketSeries = { ...reference!.series, bars: marketBars };
const official: MarketSeries = {
  ...market, source: "nikkei",
  bars: parseNikkei225DailyCsv(readFileSync(resolve(DIR, "data/official-nikkei-daily.csv"), "utf8")),
  fetchedAt: officialAccess.accessedAt,
};
const bars = verifyNikkeiCycleOhlc(market, official, undefined, new Date(officialAccess.accessedAt)).series.bars;
const snapshots = task.snapshots.filter((s) => s.screeningWindow === 10);
const rates = { commission: task.commissionPercent / 100, slippage: task.slippagePercent / 100 };
const evalOffset = bars.length - task.evaluationSessions;
const evalBars = bars.slice(evalOffset);

const windows = [
  { name: "full", first: 0, end: evalBars.length },
  { name: "2018-2021", first: 0, end: evalBars.findIndex((b) => b.time >= "2022-01-01") },
  { name: "2022-2026", first: evalBars.findIndex((b) => b.time >= "2022-01-01"), end: evalBars.length },
  ...[500, 250, 128].map((n) => ({ name: `last-${n}`, first: evalBars.length - n, end: evalBars.length })),
];

function evalTargets(targets: number[], costScale = 1) {
  const account = { cash: task.initialCash, units: 0 };
  let previous = 0;
  const pts = targets.map((t, i) => {
    const b = evalBars[i]!;
    const chg = Math.abs(t - previous) > EPS;
    const fill = chg && rebalanceAllocationAccount(account, b, b.close, t, rates.commission * costScale, rates.slippage * costScale, [], "strategy", false);
    previous = t;
    return { equity: account.cash + account.units * b.close, traded: Boolean(fill) };
  });
  return Object.fromEntries(windows.map(({ name, first, end }) => {
    const init = pts[first - 1]?.equity ?? task.initialCash;
    const s = pts.slice(first, end);
    let peak = init, prev = init, dd = 0;
    const rets: number[] = [];
    for (const p of s) { peak = Math.max(peak, p.equity); dd = Math.max(dd, 1 - p.equity / peak); rets.push(p.equity / prev - 1); prev = p.equity; }
    const net = (prev / init - 1) * 100;
    const cagr = ((prev / init) ** (252 / s.length) - 1) * 100;
    const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
    const std = Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length);
    return [name, {
      ret: Number(net.toFixed(2)),
      dd: Number((dd * 100).toFixed(2)),
      cal: dd > 0 ? Number((cagr / (dd * 100)).toFixed(3)) : null,
      sh: std > 0 ? Number(((mean / std) * Math.sqrt(252)).toFixed(3)) : null,
      fills: s.filter((p) => p.traded).length,
    }];
  }));
}

const baseRep = buildStrategyCycleRollingReport(bars, snapshots, task.evaluationSessions, 10, {
  initialCash: task.initialCash, commissionRate: rates.commission, slippageRate: rates.slippage,
  interval: "1d", executionPolicy: "hybrid", positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
});
const days = baseRep.dayDiagnostics!;
const baseTargets = days.map((d) => d.target);

// 1. Check hard exit breakdown in v18
const exitCounts: Record<string, number> = {};
for (const d of days) {
  if (d.exit) exitCounts[d.exit] = (exitCounts[d.exit] ?? 0) + 1;
}
console.log("=== 1. HARD EXIT COUNTS IN V18 ===");
console.log(exitCounts);

// 2. Post-hoc 1-day unconditional ordinary-cut delay (all windows + 4x costs)
let prev = 0;
const ph1Day = days.map((d) => {
  const t = !d.exit && d.before > d.target + EPS ? prev : d.target;
  prev = t;
  return t;
});
console.log("\n=== 2. POST-HOC 1-DAY UNCONDITIONAL ORDINARY-CUT DELAY ===");
console.log("  actual:", JSON.stringify(evalTargets(ph1Day, 1)));
console.log("  4xCost:", JSON.stringify(evalTargets(ph1Day, 4)));

// 3. Native 1-day confirmation (defer first day of ordinary reduction, execute if next day also reduces)
const proto = SmaPositionOverlay.prototype as unknown as Record<string, (...args: unknown[]) => unknown>;
const origClose = proto.close;
const deferredBarByInstance = new WeakMap<object, number>();
proto.close = function (this: Record<string, unknown>, index: unknown, ...rest: unknown[]) {
  const idx = index as number;
  const beforeState = (this.checkpoint as () => Record<string, unknown>)();
  const prevAlloc = (beforeState.previousCloseAllocation as number) ?? 0;
  const res = origClose.call(this, index, ...rest) as number;
  const hardStopped = (this.stoppedAt as number) === idx;
  const macroStress = Boolean(
    ((this.features as { policy?: { skewIgExitStress?: boolean[] } }).policy?.skewIgExitStress)?.[idx],
  );
  const lastDef = deferredBarByInstance.get(this) ?? -999;
  if (!hardStopped && !macroStress && prevAlloc > EPS && res < prevAlloc - EPS && lastDef !== idx - 1) {
    deferredBarByInstance.set(this, idx);
    (this.restore as (s: Record<string, unknown>) => void)(beforeState);
    this.allocation = prevAlloc;
    this.previousCloseAllocation = prevAlloc;
    this.lastClosedIndex = idx;
    this.pending = null;
    this.rangeRequestStart = null;
    this.rangeRequestIndex = -1;
    this.rangePartialAllocation = null;
    return prevAlloc;
  }
  return res;
};
let nat1DayTargets: number[] = [];
try {
  const rep = buildStrategyCycleRollingReport([...bars], snapshots, task.evaluationSessions, 10, {
    initialCash: task.initialCash, commissionRate: rates.commission, slippageRate: rates.slippage,
    interval: "1d", executionPolicy: "hybrid", positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
  });
  nat1DayTargets = rep.dayDiagnostics!.map((d) => d.target);
} finally {
  proto.close = origClose;
}
console.log("\n=== 3. NATIVE 1-DAY ORDINARY-CUT CONFIRMATION ===");
console.log("  actual:", JSON.stringify(evalTargets(nat1DayTargets, 1)));
console.log("  4xCost:", JSON.stringify(evalTargets(nat1DayTargets, 4)));

// 4. Leave-one-episode-out for user's proposed post-hoc price-led-down rule (w=5, b=1)
const ratios = rsi10PriceSpeedRatio(bars.map((b) => b.close), 5).slice(evalOffset);
const epStarts = ["2018-11-16", "2020-07-01", "2022-02-17", "2022-10-13", "2024-04-08", "2026-07-02"];
console.log("\n=== 4. LEAVE-ONE-EPISODE-OUT (POST-HOC PRICE-LED-DOWN w=5, b=1) ===");
for (const skip of ["NONE", ...epStarts]) {
  let p = 0;
  let skipping = false;
  const tgts = days.map((d, i) => {
    const r = ratios[i];
    const isPld = r != null && r < 0 && Math.abs(r) < 1;
    if (d.time === skip) skipping = true;
    if (!isPld) skipping = false;
    const t = !d.exit && !skipping && p > d.target + EPS && isPld ? p : d.target;
    p = t;
    return t;
  });
  const m = evalTargets(tgts, 1);
  console.log(`  skip=${skip.padEnd(10)} | full=${m.full!.ret}% (d=${(m.full!.ret - 511.47).toFixed(2)}%) | DD=${m.full!.dd}% | Cal=${m.full!.cal}`);
}
