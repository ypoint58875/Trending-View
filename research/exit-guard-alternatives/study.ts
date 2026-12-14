/**
 * Exit-Guard Replacement Study for Cycle Validation v19 (nikkei-cycle-defer-cut-v19).
 *
 * Evaluates replacing the SMA11 daily slope >= 0.075% exit guard (both `protected`
 * and `fullClearProtected` in SmaPositionOverlay) with:
 *   1. SMA slope sensitivity grid (period x threshold) to test whether 0.075% is fragile
 *   2. Bollinger Bands (midband, Z-score / %B, upper/lower band slope)
 *   3. Keltner Channel (EMA + ATR normalized distance)
 *   4. Zero-threshold trend rules (SMA/EMA/WMA rising, Close > EMA, LinReg slope > 0, MA cross)
 *   5. ATR-normalized SMA slope, Donchian channel position, RSI level
 *
 * Strictly causal, read-only against the real D1 portable cycle validation task
 * and official Nikkei 225 OHLC history. Zero production code modified.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { deserialize } from "node:v8";
import { rebalanceAllocationAccount } from "../../lib/analysis/backtest";
import { atr, ema, rsi, sma, wma } from "../../lib/analysis/indicators";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  SmaPositionOverlay,
} from "../../lib/analysis/sma-position-overlay";
import type { StoredStrategyCycleValidationTask } from "../../lib/analysis/strategy-cycle-validation-store";
import {
  buildStrategyCycleRollingReport,
  type StrategyCycleDayDiagnostic,
} from "../../lib/analysis/strategy-cycle-validation";
import type { MarketBar } from "../../lib/market/types";

const OUT_DIR = resolve("research/exit-guard-alternatives/output");
const EPS = 1e-10;

mkdirSync(OUT_DIR, { recursive: true });

// 1. Load real exported cycle validation task and matching canonical Nikkei daily bars
const readTask = `
import sqlite3, pathlib
path = next(p for p in pathlib.Path(".wrangler/state/v3/d1").rglob("*.sqlite") if p.name != "metadata.sqlite")
with sqlite3.connect(path.absolute().as_uri() + "?mode=ro", uri=True) as db:
    print(db.execute("select observations from trend_risk_cache where feed = ?", ("portable-cycle-validation-task",)).fetchone()[0])
`;
const task = JSON.parse(
  execFileSync("python", ["-c", readTask], {
    maxBuffer: 8_000_000,
    env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  }).toString("utf8"),
) as StoredStrategyCycleValidationTask;

const snapshots = task.snapshots.filter((s) => s.screeningWindow === 10);
const expectedFirstDecision = snapshots[0]!.decisionTime;
const expectedLastDecision = snapshots.at(-1)!.decisionTime;

const engineDir = resolve("data/state/screening-engine");
const candidateBins = readdirSync(engineDir)
  .map((name) => resolve(engineDir, name, "bars.bin"))
  .filter((p) => {
    try {
      return statSync(p).isFile();
    } catch {
      return false;
    }
  })
  .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);

let bars: MarketBar[] | null = null;
let chosenBin = "";
for (const binPath of candidateBins) {
  const unpacked = unpackMarketBars(deserialize(readFileSync(binPath)));
  const startIdx = unpacked.length - task.evaluationSessions;
  if (
    startIdx >= 10 &&
    unpacked[startIdx]?.time === expectedFirstDecision &&
    unpacked.at(-1)!.time >= expectedLastDecision
  ) {
    bars = unpacked;
    chosenBin = binPath;
    break;
  }
}
if (!bars) {
  throw new Error(
    `Could not find matching bars.bin for evaluationSessions=${task.evaluationSessions} (${expectedFirstDecision}..${expectedLastDecision})`,
  );
}
console.log(`Loaded canonical bars from ${chosenBin} (${bars.length} bars, last=${bars.at(-1)!.time})`);
const rates = {
  commission: task.commissionPercent / 100,
  slippage: task.slippagePercent / 100,
};
const evalOffset = bars.length - task.evaluationSessions;
const evalBars = bars.slice(evalOffset);
const closes = bars.map((b) => b.close);
const highs = bars.map((b) => b.high);
const lows = bars.map((b) => b.low);
const atr14 = atr(bars, 14);

const windows = [
  { name: "full", first: 0, end: evalBars.length },
  { name: "2018-2021", first: 0, end: evalBars.findIndex((b) => b.time >= "2022-01-01") },
  { name: "2022-2026", first: evalBars.findIndex((b) => b.time >= "2022-01-01"), end: evalBars.length },
  ...[500, 250, 128].map((n) => ({ name: `last-${n}`, first: evalBars.length - n, end: evalBars.length })),
];

interface WindowMetric {
  ret: number;
  cagr: number;
  dd: number;
  cal: number;
  sh: number;
  fills: number;
}

function evalTargets(targets: number[], costScale = 1): Record<string, WindowMetric> {
  const account = { cash: task.initialCash, units: 0 };
  let previous = 0;
  const pts = targets.map((t, i) => {
    const b = evalBars[i]!;
    const chg = Math.abs(t - previous) > EPS;
    const fill =
      chg &&
      rebalanceAllocationAccount(
        account,
        b,
        b.close,
        t,
        rates.commission * costScale,
        rates.slippage * costScale,
        [],
        "strategy",
        false,
      );
    previous = t;
    return { equity: account.cash + account.units * b.close, traded: Boolean(fill) };
  });
  return Object.fromEntries(
    windows.map(({ name, first, end }) => {
      const init = pts[first - 1]?.equity ?? task.initialCash;
      const s = pts.slice(first, end);
      let peak = init,
        prev = init,
        dd = 0;
      const rets: number[] = [];
      for (const p of s) {
        peak = Math.max(peak, p.equity);
        dd = Math.max(dd, 1 - p.equity / peak);
        rets.push(p.equity / prev - 1);
        prev = p.equity;
      }
      const net = (prev / init - 1) * 100;
      const cagr = ((prev / init) ** (252 / s.length) - 1) * 100;
      const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
      const std = Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length);
      return [
        name,
        {
          ret: Number(net.toFixed(2)),
          cagr: Number(cagr.toFixed(2)),
          dd: Number((dd * 100).toFixed(2)),
          cal: dd > 0 ? Number((cagr / (dd * 100)).toFixed(3)) : 0,
          sh: std > 0 ? Number(((mean / std) * Math.sqrt(252)).toFixed(3)) : 0,
          fills: s.filter((p) => p.traded).length,
        },
      ];
    }),
  );
}

// Run production buildStrategyCycleRollingReport ONCE to extract exact per-day winning strategy signals
const baselineRep = buildStrategyCycleRollingReport(bars, snapshots, task.evaluationSessions, 10, {
  initialCash: task.initialCash,
  commissionRate: rates.commission,
  slippageRate: rates.slippage,
  interval: "1d",
  executionPolicy: "hybrid",
  positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
});
const baselineDays: StrategyCycleDayDiagnostic[] = baselineRep.dayDiagnostics!;
const baseOverlayWarm = new SmaPositionOverlay(bars, CYCLE_POSITION_OVERLAY_OPTIONS, 0, 1) as unknown as {
  features: { protected: boolean[]; fullClearProtected?: boolean[] };
};
const origProtected = [...baseOverlayWarm.features.protected];
const origFullClearProtected = baseOverlayWarm.features.fullClearProtected
  ? [...baseOverlayWarm.features.fullClearProtected]
  : undefined;

function runWithGuard(
  fullClearGuard: boolean[] | null,
  partialGuard?: boolean[] | null,
): { targets: number[]; metrics: Record<string, WindowMetric>; stress4x: WindowMetric } {
  if (fullClearGuard !== null) {
    const pGuard = partialGuard ?? fullClearGuard;
    baseOverlayWarm.features.protected = [...pGuard];
    baseOverlayWarm.features.fullClearProtected = [...fullClearGuard];
  } else {
    baseOverlayWarm.features.protected = [...origProtected];
    if (origFullClearProtected) {
      baseOverlayWarm.features.fullClearProtected = [...origFullClearProtected];
    }
  }
  try {
    const overlay = new SmaPositionOverlay(bars, CYCLE_POSITION_OVERLAY_OPTIONS, 0, 1);
    const account = { cash: task.initialCash, units: 0 };
    let inherited = 0;
    let planned = 0;
    const targets: number[] = [];
    for (let i = 0; i < baselineDays.length; i += 1) {
      const index = evalOffset + i;
      const d = baselineDays[i]!;
      const prior = inherited;
      if (d.winner === undefined) {
        inherited = overlay.close(index, false);
      } else {
        const dir = d.signal === "increase" || d.signal === "reduce" ? d.signal : null;
        if (dir) overlay.request(dir, d.signalTarget!, index);
        inherited = overlay.close(index, d.signal !== "none", dir === "increase", dir === "reduce");
      }
      const bar = bars[index]!;
      if (Math.abs(prior - planned) > EPS) {
        const prevUnits = account.units;
        const fill = rebalanceAllocationAccount(account, bar, bar.open, prior, rates.commission, rates.slippage, [], "strategy", false);
        if (fill) {
          overlay.recordExecution(
            index,
            prevUnits,
            account.units,
            bar.open * (account.units > prevUnits ? 1 + rates.slippage : 1 - rates.slippage),
            rates.commission,
            true,
          );
        }
        planned = prior;
      }
      if (Math.abs(inherited - prior) > EPS && Math.abs(inherited - planned) > EPS) {
        const prevUnits = account.units;
        const fill = rebalanceAllocationAccount(account, bar, bar.close, inherited, rates.commission, rates.slippage, [], "strategy", false);
        if (fill) {
          overlay.recordExecution(
            index,
            prevUnits,
            account.units,
            bar.close * (account.units > prevUnits ? 1 + rates.slippage : 1 - rates.slippage),
            rates.commission,
            false,
          );
        }
        planned = inherited;
      }
      targets.push(inherited);
    }
    const metrics = evalTargets(targets, 1);
    const stress4x = evalTargets(targets, 4).full!;
    return { targets, metrics, stress4x };
  } finally {
    baseOverlayWarm.features.protected = [...origProtected];
    if (origFullClearProtected) {
      baseOverlayWarm.features.fullClearProtected = [...origFullClearProtected];
    }
  }
}

// Assert 100% bit-for-bit parity between fast replay and full buildStrategyCycleRollingReport
const parityCheck = runWithGuard(null);
const maxDiff = parityCheck.targets.reduce(
  (acc, t, i) => Math.max(acc, Math.abs(t - baselineDays[i]!.target)),
  0,
);
assert.ok(maxDiff < EPS, `Fast replay parity mismatch: maxDiff=${maxDiff}`);
console.log(`Fast replay parity verified: maxDiff=${maxDiff}, baselineReturn=${parityCheck.metrics.full!.ret}%`);

// Helper: rolling population std dev
function rollingStd(values: number[], period: number): Array<number | null> {
  const means = sma(values, period);
  return values.map((_, i) => {
    const m = means[i];
    if (m === null || i < period - 1) return null;
    let sumSq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const diff = values[j]! - m;
      sumSq += diff * diff;
    }
    return Math.sqrt(sumSq / period);
  });
}

// Helper: linear regression slope over last N closes
function linRegSlope(values: number[], period: number): Array<number | null> {
  const meanX = (period - 1) / 2;
  let denom = 0;
  for (let k = 0; k < period; k++) denom += (k - meanX) ** 2;
  return values.map((_, i) => {
    if (i < period - 1) return null;
    let meanY = 0;
    for (let k = 0; k < period; k++) meanY += values[i - period + 1 + k]!;
    meanY /= period;
    let num = 0;
    for (let k = 0; k < period; k++) num += (k - meanX) * (values[i - period + 1 + k]! - meanY);
    return num / denom;
  });
}

interface Candidate {
  family: string;
  name: string;
  params: Record<string, number | string>;
  guard: boolean[] | null;
}

const candidates: Candidate[] = [];

// 0. Baselines
candidates.push({ family: "baseline", name: "v19_SMA11_0.075%", params: { n: 11, thr: 0.075 }, guard: null });
candidates.push({ family: "baseline", name: "NO_GUARD", params: {}, guard: bars.map(() => false) });

// 1. SMA slope sensitivity grid (period x threshold%)
for (const n of [7, 9, 10, 11, 12, 14, 15, 20]) {
  const ma = sma(closes, n);
  for (const thr of [0.0, 0.025, 0.05, 0.075, 0.1, 0.125, 0.15, 0.2, 0.25]) {
    const g = ma.map((v, i) => v == null || ma[i - 1] == null || ma[i - 1]! <= 0 || 100 * (v / ma[i - 1]! - 1) >= thr);
    candidates.push({
      family: "sma_slope",
      name: `SMA(${n})_slope>=${thr.toFixed(3)}%`,
      params: { n, thr },
      guard: g,
    });
  }
}

// 2. Bollinger Bands: Z-score = (Close - SMA_N) / Std_N >= z  (equivalent to %B >= 0.5 + z/(2k))
for (const n of [10, 11, 14, 20, 25]) {
  const mid = sma(closes, n);
  const sd = rollingStd(closes, n);
  for (const z of [-1.0, -0.5, -0.25, 0.0, 0.25, 0.5, 0.75, 1.0]) {
    const g = closes.map((c, i) => {
      const m = mid[i], s = sd[i];
      if (m == null || s == null || s <= 0) return true;
      return (c - m) / s >= z;
    });
    const pctB2 = (0.5 + z / 4).toFixed(3);
    candidates.push({
      family: "bollinger_pos",
      name: `BB(${n})_z>=${z.toFixed(2)}(%B2>=${pctB2})`,
      params: { n, z, pctB2: Number(pctB2) },
      guard: g,
    });
  }
  // Bollinger Lower Band rising (BB(n, 2) lower band)
  const lower = mid.map((m, i) => (m != null && sd[i] != null ? m - 2 * sd[i]! : null));
  const upper = mid.map((m, i) => (m != null && sd[i] != null ? m + 2 * sd[i]! : null));
  candidates.push({
    family: "bollinger_band_slope",
    name: `BB(${n},2)_lower_rising`,
    params: { n, band: "lower" },
    guard: lower.map((v, i) => v == null || lower[i - 1] == null || v >= lower[i - 1]!),
  });
  candidates.push({
    family: "bollinger_band_slope",
    name: `BB(${n},2)_upper_rising`,
    params: { n, band: "upper" },
    guard: upper.map((v, i) => v == null || upper[i - 1] == null || v >= upper[i - 1]!),
  });
}

// 3. Keltner Channel: (Close - EMA_N) / ATR_14 >= k
for (const n of [10, 11, 14, 20]) {
  const mid = ema(closes, n);
  for (const k of [-0.5, -0.25, 0.0, 0.25, 0.5, 0.75, 1.0]) {
    const g = closes.map((c, i) => {
      const m = mid[i], a = atr14[i];
      if (m == null || a == null || a <= 0) return true;
      return (c - m) / a >= k;
    });
    candidates.push({
      family: "keltner_pos",
      name: `KC(${n},ATR14)>=${k.toFixed(2)}`,
      params: { n, k },
      guard: g,
    });
  }
}

// 4. Zero-threshold MA rising (EMA, WMA) & Close > MA & MA cross
for (const n of [7, 9, 10, 11, 12, 14, 15, 20]) {
  const e = ema(closes, n);
  const w = wma(closes, n);
  candidates.push({
    family: "ema_rising",
    name: `EMA(${n})_rising(>=0%)`,
    params: { n },
    guard: e.map((v, i) => v == null || e[i - 1] == null || v >= e[i - 1]!),
  });
  candidates.push({
    family: "wma_rising",
    name: `WMA(${n})_rising(>=0%)`,
    params: { n },
    guard: w.map((v, i) => v == null || w[i - 1] == null || v >= w[i - 1]!),
  });
  candidates.push({
    family: "close_vs_ema",
    name: `Close>=EMA(${n})`,
    params: { n },
    guard: closes.map((c, i) => e[i] == null || c >= e[i]!),
  });
}

// 5. Linear Regression Slope >= 0 (zero-threshold!)
for (const n of [8, 10, 11, 14, 15, 20]) {
  const sl = linRegSlope(closes, n);
  candidates.push({
    family: "linreg_slope",
    name: `LinReg(${n})_slope>=0`,
    params: { n, thr: 0 },
    guard: sl.map((v) => v == null || v >= 0),
  });
  // ATR-normalized linear regression slope
  for (const k of [0.05, 0.1, 0.15]) {
    candidates.push({
      family: "linreg_atr_slope",
      name: `LinReg(${n})/ATR14>=${k.toFixed(2)}`,
      params: { n, k },
      guard: sl.map((v, i) => v == null || atr14[i] == null || atr14[i]! <= 0 || v / atr14[i]! >= k),
    });
  }
}

// 6. ATR-normalized SMA slope: (SMA_N[t] - SMA_N[t-1]) / ATR_14[t-1] >= k
for (const n of [9, 10, 11, 12, 14, 20]) {
  const ma = sma(closes, n);
  for (const k of [0.0, 0.05, 0.075, 0.1, 0.15, 0.2]) {
    candidates.push({
      family: "sma_atr_slope",
      name: `dSMA(${n})/ATR14>=${k.toFixed(3)}`,
      params: { n, k },
      guard: ma.map(
        (v, i) =>
          v == null ||
          ma[i - 1] == null ||
          atr14[i - 1] == null ||
          atr14[i - 1]! <= 0 ||
          (v - ma[i - 1]!) / atr14[i - 1]! >= k,
      ),
    });
  }
}

// 7. Donchian channel position
for (const n of [10, 14, 20]) {
  for (const p of [0.4, 0.5, 0.6, 0.7]) {
    const g = closes.map((c, i) => {
      if (i < n - 1) return true;
      let hi = -Infinity, lo = Infinity;
      for (let j = i - n + 1; j <= i; j++) {
        hi = Math.max(hi, highs[j]!);
        lo = Math.min(lo, lows[j]!);
      }
      return hi <= lo ? true : (c - lo) / (hi - lo) >= p;
    });
    candidates.push({
      family: "donchian_pos",
      name: `Donchian(${n})>=${p.toFixed(1)}`,
      params: { n, p },
      guard: g,
    });
  }
}

// 8. RSI level
for (const n of [10, 14]) {
  const r = rsi(closes, n);
  for (const thr of [45, 50, 55, 60]) {
    candidates.push({
      family: "rsi_level",
      name: `RSI(${n})>=${thr}`,
      params: { n, thr },
      guard: r.map((v) => v == null || v >= thr),
    });
  }
}

console.log(`Evaluating ${candidates.length} exit-guard candidates on real Cycle Validation v19 (${evalBars.length} sessions: ${evalBars[0]!.time}..${evalBars.at(-1)!.time})...`);

const baselineResult = runWithGuard(null);
const baseFull = baselineResult.metrics.full!;
console.log(
  `Baseline v19 (SMA11 >= 0.075%): full=${baseFull.ret}% DD=${baseFull.dd}% Cal=${baseFull.cal} Sh=${baseFull.sh} fills=${baseFull.fills} | 18-21=${baselineResult.metrics["2018-2021"]!.ret}% 22-26=${baselineResult.metrics["2022-2026"]!.ret}% | 500=${baselineResult.metrics["last-500"]!.ret}% 250=${baselineResult.metrics["last-250"]!.ret}% 128=${baselineResult.metrics["last-128"]!.ret}% | 4x=${baselineResult.stress4x.ret}% Cal4x=${baselineResult.stress4x.cal}`,
);

const results = candidates.map((c) => {
  const res = c.guard === null ? baselineResult : runWithGuard(c.guard);
  const protectionRate =
    c.guard === null
      ? null
      : Number(
          (
            (c.guard.slice(evalOffset).filter(Boolean).length / evalBars.length) *
            100
          ).toFixed(1),
        );
  const changedDays = res.targets.filter(
    (t, i) => Math.abs(t - baselineResult.targets[i]!) > EPS,
  ).length;
  return {
    family: c.family,
    name: c.name,
    params: c.params,
    protectionRate,
    changedDays,
    metrics: res.metrics,
    stress4x: res.stress4x,
  };
});

writeFileSync(
  resolve(OUT_DIR, "results.json"),
  JSON.stringify({ evalRange: [evalBars[0]!.time, evalBars.at(-1)!.time], sessions: evalBars.length, results }, null, 2),
);

// Print family summaries & top candidates
function fmt(r: (typeof results)[number]) {
  const m = r.metrics;
  return `${r.name.padEnd(28)} | full=${String(m.full!.ret).padStart(6)}% DD=${String(m.full!.dd).padStart(5)}% Cal=${String(m.full!.cal).padStart(5)} Sh=${String(m.full!.sh).padStart(5)} fills=${String(m.full!.fills).padStart(3)} | 18-21=${String(m["2018-2021"]!.ret).padStart(6)}% 22-26=${String(m["2022-2026"]!.ret).padStart(6)}% | 500=${String(m["last-500"]!.ret).padStart(6)}% 250=${String(m["last-250"]!.ret).padStart(5)}% 128=${String(m["last-128"]!.ret).padStart(5)}% | 4xCal=${r.stress4x.cal}`;
}

console.log("\n=== TOP 20 OVERALL BY FULL CALMAR ===");
const sorted = [...results].sort((a, b) => b.metrics.full!.cal - a.metrics.full!.cal);
for (const r of sorted.slice(0, 20)) console.log("  " + fmt(r));

console.log("\n=== BEST PER FAMILY (BY FULL CALMAR) ===");
const families = [...new Set(results.map((r) => r.family))];
for (const fam of families) {
  const famRows = results.filter((r) => r.family === fam).sort((a, b) => b.metrics.full!.cal - a.metrics.full!.cal);
  const cals = famRows.map((r) => r.metrics.full!.cal).sort((a, b) => a - b);
  const medCal = cals[Math.floor(cals.length / 2)]!;
  console.log(`\n[${fam}] (count=${famRows.length}, medianCal=${medCal.toFixed(3)})`);
  for (const r of famRows.slice(0, 5)) console.log("  " + fmt(r));
}

console.log("\n=== SMA11 THRESHOLD SENSITIVITY (N=11) ===");
for (const r of results.filter((x) => x.family === "sma_slope" && x.params.n === 11)) {
  console.log("  " + fmt(r));
}

console.log("\n=== SMA ZERO-THRESHOLD (thr=0.000%) ACROSS PERIODS ===");
for (const r of results.filter((x) => x.family === "sma_slope" && x.params.thr === 0)) {
  console.log("  " + fmt(r));
}

console.log("\n=== BOLLINGER BANDS (ALL N=20 & BEST N=11/14) ===");
for (const r of results.filter((x) => x.family === "bollinger_pos" && x.params.n === 20)) {
  console.log("  " + fmt(r));
}
