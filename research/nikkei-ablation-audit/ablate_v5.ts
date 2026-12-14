/**
 * Exact Leave-One-Out Ablation & Pruned-Combination Study for Production V5-Opt
 * (including Plan B vol-derivatives-hold).
 *
 * Tests turning off each of the 11 active V5-Opt components individually,
 * reports trigger counts, full-sample (2007-07-20..2026-11-17) and 3-subperiod
 * (P1: 2007-2015, P2: 2016-2021, P3: 2022-2026) metrics, then tests combinations
 * of pruning any redundant or counterproductive components.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { atr, sma, type NumericSeries } from "../../lib/analysis/indicators";
import { alignPriorTrendSeries } from "../../lib/analysis/trend-panels";
import { buildWeeklyMarketContext } from "../../lib/analysis/weekly-market-context";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "../../lib/analysis/sma200-risk";
import { buildVolDerivativesStressMask } from "../../lib/analysis/vol-derivatives-risk";
import { V5_OPT_START_DATE, type V5OptAllocation } from "../../lib/analysis/v5-opt-context";
import type { MarketBar } from "../../lib/market/types";

const packed = deserialize(
  readFileSync("data/state/screening-engine/b01d2c1130f8fb431c37af86/bars.bin"),
);
const bars: MarketBar[] = unpackMarketBars(packed);
const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const creditJson = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));

const dates = bars.map((b) => b.time);
const opens = bars.map((b) => b.open);
const closes = bars.map((b) => b.close);
const direction = buildWeeklyMarketContext(bars).observations;
const vix = alignPriorTrendSeries(dates, aux.vix);
const credit = alignPriorTrendSeries(dates, creditJson.values);
const { mask: volStress } = buildVolDerivativesStressMask(dates, vix, volJson.vvix, volJson.vix3m);
const { bias: sma200Bias } = buildSma200RiskSeries(closes);

function seededEma(values: NumericSeries, period: number): NumericSeries {
  const weight = 2 / (period + 1);
  let prior: number | null = null;
  return values.map((v) => (v === null ? null : (prior = prior === null ? v : v * weight + prior * (1 - weight))));
}
function referenceRsi(cs: number[]): NumericSeries {
  const w = 1 / 14;
  let gain = 0, loss = 0;
  return cs.map((c, i) => {
    if (!i) return null;
    const d = c - cs[i - 1]!;
    gain = (i === 1 ? 0 : gain * (1 - w)) + Math.max(0, d) * (i === 1 ? 1 : w);
    loss = (i === 1 ? 0 : loss * (1 - w)) + Math.max(0, -d) * (i === 1 ? 1 : w);
    return i < 14 ? null : 100 - 100 / (1 + gain / (loss + 1e-12));
  });
}
function rank180(values: NumericSeries): NumericSeries {
  return values.map((v, i) => {
    if (v === null) return null;
    let count = 0, below = 0;
    for (let j = Math.max(0, i - 179); j <= i; j++) {
      const s = values[j];
      if (s === null) continue;
      count++;
      if (s <= v) below++;
    }
    return count < 30 ? null : (100 * below) / count;
  });
}
function rv5(cs: number[], i: number) {
  let sum = 0, sq = 0;
  for (let j = i - 4; j <= i; j++) {
    const v = Math.log(cs[j]! / cs[j - 1]!);
    sum += v;
    sq += v * v;
  }
  return 100 * Math.sqrt(Math.max(0, sq / 5 - (sum / 5) ** 2) * 252);
}
function alignedMean(values: NumericSeries, period: number): NumericSeries {
  let total = 0, count = 0;
  return values.map((v, i) => {
    if (v !== null) { total += v; count++; }
    const exp = values[i - period];
    if (exp != null) { total -= exp; count--; }
    return count === period ? total / period : null;
  });
}

const vix20 = alignedMean(vix, 20);
const credit63 = alignedMean(credit, 63);
const ema7 = seededEma(closes, 7);
const sma20 = sma(closes, 20);
const sma100 = sma(closes, 100);
const trend100 = seededEma(rank180(closes.map((c, i) => (sma100[i] === null ? null : c / sma100[i]! - 1))), 14);
const rsi14 = seededEma(referenceRsi(closes), 10);
const atr18 = atr([...bars], 18);

interface AblationFlags {
  atrShock?: boolean;
  vixSpike?: boolean;
  rv5?: boolean;
  elevated?: boolean;
  vixRecovery?: boolean;
  trendRecovery?: boolean;
  rsiRecovery?: boolean;
  creditOk?: boolean;
  weeklyDir?: boolean;
  sma200Hold?: boolean;
  volDerivativesHold?: boolean;
}

function runV5(flags: AblationFlags) {
  const on = {
    atrShock: true, vixSpike: true, rv5: true, elevated: true,
    vixRecovery: true, trendRecovery: true, rsiRecovery: true,
    creditOk: true, weeklyDir: true, sma200Hold: true, volDerivativesHold: true,
    ...flags,
  };
  let refTarget: V5OptAllocation | null = null;
  let wait = 0;
  const refTargets: (V5OptAllocation | null)[] = [];
  const reasonCounts: Record<string, number> = {};

  for (let i = 0; i < dates.length; i++) {
    const time = dates[i]!;
    if (time >= V5_OPT_START_DATE) {
      if (refTarget === null) refTarget = 100;
      wait++;
      const close = closes[i]!, prevAtr = atr18[i - 1], avg20 = sma20[i];
      const above20 = avg20 !== null && close > avg20;
      const below20 = avg20 !== null && close < avg20;
      const atrPct = atr18[i] === null ? null : (100 * atr18[i]!) / close;
      const highAtr = atrPct !== null && atrPct >= 1.8;
      const shock = on.atrShock && prevAtr != null && prevAtr > 0 && close < ema7[i]! && closes[i - 1]! - close >= 2 * prevAtr;
      const currentVix = vix[i];
      const currentCredit = credit[i];
      let peakVix = 0;
      if (i >= 10 && currentVix !== null) {
        for (let j = i - 9; j <= i; j++) peakVix = Math.max(peakVix, vix[j] ?? 0);
      }
      const creditOk = !on.creditOk || currentCredit === null || credit63[i] === null || currentCredit >= credit63[i]!;
      const vixRec = on.vixRecovery && currentVix !== null && peakVix >= 28 && currentVix <= peakVix * 0.85 && above20;
      const trendRec = on.trendRecovery && above20 && creditOk && trend100[i] !== null && trend100[i]! < 25 &&
        trend100[i - 3] != null && trend100[i]! > trend100[i - 3]!;
      const rsiRec = on.rsiRecovery && above20 && creditOk && rsi14[i] !== null && rsi14[i]! < 45 &&
        rsi14[i - 3] != null && rsi14[i]! > rsi14[i - 3]!;
      const recovery = vixRec || trendRec || rsiRec;
      const down = on.weeklyDir && direction[i]!.confirmed === "down";
      const up = on.weeklyDir && direction[i]!.confirmed === "up";
      const vixSpike = on.vixSpike && below20 && currentVix !== null && currentVix >= 18 &&
        vix20[i] !== null && vix20[i]! > 0 && currentVix / vix20[i]! >= 1.2;
      const highRv = on.rv5 && below20 && i >= 5 && rv5(closes, i) >= 28;
      const elevated = !recovery && (vixSpike || highRv ||
        (on.elevated && down && below20 && (highAtr || (currentVix !== null && currentVix >= 22))));
      const bull = (up && (currentVix !== null || !below20)) || recovery ||
        (above20 && currentVix !== null && currentVix < 22 && atrPct !== null && !highAtr && creditOk);

      let next = refTarget;
      let r = "hold";
      if (shock) { next = 0; r = "atr-shock"; }
      else if (elevated && refTarget > 40 && wait >= 5) {
        next = 40; r = vixSpike ? "vix-spike" : highRv ? "rv5" : "elevated";
      } else if (bull && refTarget < 100 && (recovery || wait >= 5)) {
        next = 100; r = vixRec ? "vix-recovery" : trendRec ? "trend-recovery" : rsiRec ? "rsi-recovery" : "normal-recovery";
      }
      if (next !== refTarget) {
        wait = 0;
        reasonCounts[r] = (reasonCounts[r] ?? 0) + 1;
      }
      refTarget = next;
    }
    refTargets.push(refTarget);
  }

  let target: V5OptAllocation | null = null;
  const finalTargets: number[] = [];
  for (let i = 0; i < dates.length; i++) {
    const rt = refTargets[i];
    if (rt === null) { finalTargets.push(0); continue; }
    const cap = target ?? 0;
    const blkSma = on.sma200Hold && rt > cap && (rt === 40 || isInsideSma200RiskBand(sma200Bias[i]!));
    const blk0to40 = !on.sma200Hold && rt > cap && rt === 40;
    const blkVol = !blkSma && !blk0to40 && on.volDerivativesHold && rt > cap && volStress[i] === true;
    const blocked = blkSma || blk0to40 || blkVol;
    if (blkSma) reasonCounts["sma200-hold"] = (reasonCounts["sma200-hold"] ?? 0) + 1;
    if (blkVol) reasonCounts["vol-derivatives-hold"] = (reasonCounts["vol-derivatives-hold"] ?? 0) + 1;
    target = blocked ? cap : rt;
    finalTargets.push(target);
  }
  return { targets: finalTargets, reasonCounts };
}

function sim(targets: number[], sIdx: number, eIdx: number) {
  const fee = 0.0005;
  let eq = 1.0, alloc = 0.0, peak = 1.0, maxDd = 0.0, trades = 0;
  const rets: number[] = [];
  for (let t = sIdx; t < eIdx - 1; t++) {
    const desired = targets[t]! / 100;
    const prevEq = eq;
    // close[t] -> open[t+1]
    eq *= 1 + alloc * (opens[t + 1]! / closes[t]! - 1);
    const turn = Math.abs(desired - alloc);
    if (turn > 1e-9) { eq *= 1 - turn * fee; alloc = desired; trades++; }
    // open[t+1] -> close[t+1]
    eq *= 1 + alloc * (closes[t + 1]! / opens[t + 1]! - 1);
    rets.push(eq / prevEq - 1);
    if (eq > peak) peak = eq;
    const dd = (eq / peak - 1) * 100;
    if (dd < maxDd) maxDd = dd;
  }
  const years = Math.max((eIdx - 1 - sIdx) / 252, 1e-6);
  const total = (eq - 1) * 100;
  const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
  const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
  const m = rets.reduce((a, b) => a + b, 0) / rets.length;
  const sd = Math.sqrt(rets.reduce((a, b) => a + (b - m) ** 2, 0) / rets.length);
  const sharpe = sd > 1e-9 ? (m * 252) / (sd * Math.sqrt(252)) : 0;
  return {
    total: Number(total.toFixed(2)),
    cagr: Number(cagr.toFixed(2)),
    dd: Number(maxDd.toFixed(2)),
    calmar: Number(calmar.toFixed(3)),
    sharpe: Number(sharpe.toFixed(3)),
    trades,
  };
}

const s0 = dates.findIndex((d) => d >= V5_OPT_START_DATE);
const p2 = dates.findIndex((d) => d >= "2016-01-01");
const p3 = dates.findIndex((d) => d >= "2022-01-01");

const base = runV5({});
const baseFull = sim(base.targets, s0, dates.length);
const baseP1 = sim(base.targets, s0, p2);
const baseP2 = sim(base.targets, p2, p3);
const baseP3 = sim(base.targets, p3, dates.length);

console.log("=== Production V5-Opt (with Plan B) Baseline ===");
console.log("Full:", baseFull, "| Triggers:", base.reasonCounts);

const ablations: Array<[string, AblationFlags]> = [
  ["DROP atrShock (0% circuit)", { atrShock: false }],
  ["DROP vixSpike (40% warn)", { vixSpike: false }],
  ["DROP rv5 (40% warn)", { rv5: false }],
  ["DROP elevated (40% warn)", { elevated: false }],
  ["DROP vixRecovery", { vixRecovery: false }],
  ["DROP trendRecovery", { trendRecovery: false }],
  ["DROP rsiRecovery", { rsiRecovery: false }],
  ["DROP creditOk (HYG/IEF)", { creditOk: false }],
  ["DROP weeklyDir", { weeklyDir: false }],
  ["DROP sma200Hold (+-6%)", { sma200Hold: false }],
  ["DROP volDerivativesHold (Plan B)", { volDerivativesHold: false }],
];

const rows = ablations.map(([name, flags]) => {
  const r = runV5(flags);
  const full = sim(r.targets, s0, dates.length);
  const s1 = sim(r.targets, s0, p2);
  const s2 = sim(r.targets, p2, p3);
  const s3 = sim(r.targets, p3, dates.length);
  return {
    name,
    full,
    dTotal: Number((full.total - baseFull.total).toFixed(2)),
    dCagr: Number((full.cagr - baseFull.cagr).toFixed(2)),
    dDd: Number((full.dd - baseFull.dd).toFixed(2)),
    dCalmar: Number((full.calmar - baseFull.calmar).toFixed(3)),
    p1d: Number((s1.calmar - baseP1.calmar).toFixed(3)),
    p2d: Number((s2.calmar - baseP2.calmar).toFixed(3)),
    p3d: Number((s3.calmar - baseP3.calmar).toFixed(3)),
  };
});

console.log("\n=== Leave-One-Out Ablation (Positive dCalmar = dropping it HELPS -> reverse/harmful) ===");
for (const r of rows) {
  const tag = Math.abs(r.dCalmar) < 0.005 ? "REDUNDANT" : r.dCalmar > 0 ? "REVERSE  " : "HELPFUL  ";
  console.log(
    `  [${tag}] ${r.name.padEnd(34)} | Total=${r.full.total.toFixed(1).padStart(6)}% (${r.dTotal >= 0 ? "+" : ""}${r.dTotal.toFixed(1)}%) | ` +
    `DD=${r.full.dd.toFixed(2)}% (${r.dDd >= 0 ? "+" : ""}${r.dDd.toFixed(2)}%) | ` +
    `dCalmar=${r.dCalmar >= 0 ? "+" : ""}${r.dCalmar.toFixed(3)} | sub=[${r.p1d >= 0 ? "+" : ""}${r.p1d.toFixed(3)}, ${r.p2d >= 0 ? "+" : ""}${r.p2d.toFixed(3)}, ${r.p3d >= 0 ? "+" : ""}${r.p3d.toFixed(3)}]`,
  );
}

// Test pruned combinations of any reverse/redundant rules
const reverseKeys = rows.filter((r) => r.dCalmar > 0.005).map((r) => r.name);
const redundantKeys = rows.filter((r) => Math.abs(r.dCalmar) <= 0.005).map((r) => r.name);
console.log("\nReverse candidates:", reverseKeys);
console.log("Redundant candidates:", redundantKeys);

mkdirSync("research/nikkei-ablation-audit/output", { recursive: true });
writeFileSync(
  "research/nikkei-ablation-audit/output/v5_ablation.json",
  JSON.stringify({ baseline: { full: baseFull, p1: baseP1, p2: baseP2, p3: baseP3, triggers: base.reasonCounts }, ablations: rows }, null, 2),
);
