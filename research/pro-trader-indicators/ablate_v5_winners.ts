/**
 * Full-Model Leave-One-Out Ablation, Combination, Sensitivity & 20bp Stress Test
 * for the top V5-Opt institutional candidates:
 *   1. `MOVE / SMA60 >= 1.20` (Hold Gate)
 *   2. `VXN - VIX >= 8` (Hold Gate vs Pause 0%)
 *   3. `VIX9D / VIX >= 1.10` (Hold Gate)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { atr, sma, type NumericSeries } from "../../lib/analysis/indicators";
import { alignPriorTrendSeries } from "../../lib/analysis/trend-panels";
import { buildWeeklyMarketContext } from "../../lib/analysis/weekly-market-context";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "../../lib/analysis/sma200-risk";
import { buildVolDerivativesStressMask, alignedRollingMean } from "../../lib/analysis/vol-derivatives-risk";
import { V5_OPT_START_DATE, type V5OptAllocation } from "../../lib/analysis/v5-opt-context";
import type { MarketBar } from "../../lib/market/types";

interface Obs { date: string; value: number; }

const profile = JSON.parse(readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"))[0];
const bars: MarketBar[] = profile.series.bars;
const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const creditJson = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const pro: Record<string, Obs[]> = JSON.parse(
  readFileSync("research/pro-trader-indicators/data/processed/pro_indicators.json", "utf8"),
);

const dates = bars.map((b) => b.time);
const opens = bars.map((b) => b.open);
const closes = bars.map((b) => b.close);
const direction = buildWeeklyMarketContext(bars).observations;
const vix = alignPriorTrendSeries(dates, aux.vix);
const credit = alignPriorTrendSeries(dates, creditJson.values);
const { mask: volStress } = buildVolDerivativesStressMask(dates, vix, volJson.vvix, volJson.vix3m);
const { bias: sma200Bias } = buildSma200RiskSeries(closes);

function alignPrior(series: Obs[] | undefined, maxStaleDays = 7): NumericSeries {
  if (!series?.length) return dates.map(() => null);
  let cursor = -1;
  const maxMs = maxStaleDays * 86_400_000;
  return dates.map((d) => {
    const t = Date.parse(d);
    while (cursor + 1 < series.length && series[cursor + 1]!.date < d) cursor += 1;
    if (cursor < 0) return null;
    return t - Date.parse(series[cursor]!.date) > maxMs ? null : series[cursor]!.value;
  });
}

const move = alignPrior(pro.move);
const moveSma60 = alignedRollingMean(move, 60, 30);
const vxn = alignPrior(pro.vxn);
const vix9d = alignPrior(pro.vix9d);

const mkMove = (th: number) => dates.map((_, i) => move[i] !== null && moveSma60[i] !== null && move[i]! / moveSma60[i]! >= th);
const mkVxnSpread = (th: number) => dates.map((_, i) => vxn[i] !== null && vix[i] !== null && vxn[i]! - vix[i]! >= th);
const mkVix9d = (th: number) => dates.map((_, i) => vix9d[i] !== null && vix[i] !== null && vix[i]! > 0 && vix9d[i]! / vix[i]! >= th);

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
const rsi14 = seededEma(referenceRsi(closes), 10);
const atr18 = atr([...bars], 18);

interface Flags {
  atrShock?: boolean;
  vixSpike?: boolean;
  rv5?: boolean;
  elevated?: boolean;
  vixRecovery?: boolean;
  rsiRecovery?: boolean;
  creditOk?: boolean;
  weeklyDir?: boolean;
  sma200Hold?: boolean;
  volDerivativesHold?: boolean;
  holdMasks?: boolean[][];
  zeroMasks?: boolean[][];
}

function runV5(flags: Flags): number[] {
  const on = {
    atrShock: true, vixSpike: true, rv5: true, elevated: true,
    vixRecovery: true, rsiRecovery: true, creditOk: true,
    weeklyDir: true, sma200Hold: true, volDerivativesHold: true,
    ...flags,
  };
  let refTarget: V5OptAllocation | null = null;
  let wait = 0;
  const refTargets: (V5OptAllocation | null)[] = [];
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
      const currentVix = vix[i], currentCredit = credit[i];
      let peakVix = 0;
      if (i >= 10 && currentVix !== null) {
        for (let j = i - 9; j <= i; j++) peakVix = Math.max(peakVix, vix[j] ?? 0);
      }
      const creditOk = !on.creditOk || currentCredit === null || credit63[i] === null || currentCredit >= credit63[i]!;
      const vixRec = on.vixRecovery && currentVix !== null && peakVix >= 28 && currentVix <= peakVix * 0.85 && above20;
      const rsiRec = on.rsiRecovery && above20 && creditOk && rsi14[i] !== null && rsi14[i]! < 45 &&
        rsi14[i - 3] != null && rsi14[i]! > rsi14[i - 3]!;
      const recovery = vixRec || rsiRec;
      const down = on.weeklyDir && direction[i]!.confirmed === "down";
      const up = on.weeklyDir && direction[i]!.confirmed === "up";
      const vixSpike = on.vixSpike && below20 && currentVix !== null && currentVix >= 18 &&
        vix20[i] !== null && vix20[i]! > 0 && currentVix / vix20[i]! >= 1.2;
      const highRv = on.rv5 && below20 && i >= 5 && rv5(closes, i) >= 28;
      const elevated = !recovery && (vixSpike || highRv ||
        (on.elevated && down && below20 && (highAtr || (currentVix !== null && currentVix >= 22))));
      const bull = (up && (currentVix !== null || !below20)) || recovery ||
        (above20 && currentVix !== null && currentVix < 22 && atrPct !== null && !highAtr && creditOk);
      let next: V5OptAllocation = refTarget;
      if (shock) next = 0;
      else if (elevated && refTarget > 40 && wait >= 5) next = 40;
      else if (bull && refTarget < 100 && (recovery || wait >= 5)) next = 100;
      if (next !== refTarget) wait = 0;
      refTarget = next;
    }
    refTargets.push(refTarget);
  }
  let target: V5OptAllocation | null = null;
  const out: number[] = [];
  for (let i = 0; i < dates.length; i++) {
    const rt = refTargets[i];
    if (rt === null) { out.push(0); continue; }
    const cap: V5OptAllocation = target ?? 0;
    const blkSma: boolean = Boolean(on.sma200Hold && rt > cap && (rt === 40 || isInsideSma200RiskBand(sma200Bias[i]!)));
    const blk0to40 = !on.sma200Hold && rt > cap && rt === 40;
    const blkVol = !blkSma && !blk0to40 && on.volDerivativesHold && rt > cap && volStress[i] === true;
    const blkExtra = !blkSma && !blk0to40 && !blkVol && rt > cap && (flags.holdMasks?.some((m) => m[i]) ?? false);
    let nextTarget: V5OptAllocation = (blkSma || blk0to40 || blkVol || blkExtra) ? cap : rt;
    if (flags.zeroMasks?.some((m) => m[i])) nextTarget = 0;
    target = nextTarget;
    out.push(target);
  }
  return out;
}

function sim(targets: number[], sIdx: number, eIdx: number, fee = 0.0005) {
  let eq = 1.0, alloc = 0.0, peak = 1.0, maxDd = 0.0, trades = 0;
  const rets: number[] = [];
  for (let t = sIdx; t < eIdx - 1; t++) {
    const desired = targets[t]! / 100;
    const prevEq = eq;
    eq *= 1 + alloc * (opens[t + 1]! / closes[t]! - 1);
    const turn = Math.abs(desired - alloc);
    if (turn > 1e-9) { eq *= 1 - turn * fee; alloc = desired; trades++; }
    eq *= 1 + alloc * (closes[t + 1]! / opens[t + 1]! - 1);
    rets.push(eq / prevEq - 1);
    if (eq > peak) peak = eq;
    const dd = (eq / peak - 1) * 100;
    if (dd < maxDd) maxDd = dd;
  }
  const years = Math.max(rets.length / 252, 1e-6);
  const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length;
  const sharpe = variance > 0 ? (mean / Math.sqrt(variance)) * Math.sqrt(252) : 0;
  const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
  return { ret: Number(((eq - 1) * 100).toFixed(2)), cagr: Number(cagr.toFixed(2)), dd: Number(maxDd.toFixed(2)), sharpe: Number(sharpe.toFixed(3)), calmar: Number(calmar.toFixed(3)), trades };
}

const sFull = dates.findIndex((d) => d >= V5_OPT_START_DATE);
const sP2 = dates.findIndex((d) => d >= "2016-01-01");
const sP3 = dates.findIndex((d) => d >= "2022-01-01");
const eFull = dates.length;

function report(label: string, targets: number[]) {
  const f = sim(targets, sFull, eFull, 0.0005);
  const f20 = sim(targets, sFull, eFull, 0.0020);
  const p1 = sim(targets, sFull, sP2, 0.0005);
  const p2 = sim(targets, sP2, sP3, 0.0005);
  const p3 = sim(targets, sP3, eFull, 0.0005);
  console.log(
    `${label.padEnd(36)} | Ret=${String(f.ret).padStart(7)}% DD=${String(f.dd).padStart(6)}% Sh=${f.sharpe.toFixed(3)} Cal=${f.calmar.toFixed(3)} Tr=${String(f.trades).padStart(3)} | 20bp=${String(f20.ret).padStart(6)}% | P1=${p1.ret}% P2=${p2.ret}% P3=${p3.ret}%`
  );
  return { label, f, f20, p1, p2, p3 };
}

console.log("=== 1. SENSITIVITY CHECK (THRESHOLD ROBUSTNESS) ===");
const base = report("Baseline V5-Opt", runV5({}));
for (const th of [1.15, 1.18, 1.20, 1.22, 1.25]) {
  report(`MOVE/SMA60 >= ${th.toFixed(2)} (Hold)`, runV5({ holdMasks: [mkMove(th)] }));
}
for (const th of [6, 7, 8, 9, 10]) {
  report(`VXN - VIX >= ${th} (Hold)`, runV5({ holdMasks: [mkVxnSpread(th)] }));
}
for (const th of [6, 7, 8, 9, 10]) {
  report(`VXN - VIX >= ${th} (Zero Pause)`, runV5({ zeroMasks: [mkVxnSpread(th)] }));
}

console.log("\n=== 2. COMBINATIONS ON V5-OPT ===");
const m120 = mkMove(1.20);
const vxn8 = mkVxnSpread(8);
const v9d110 = mkVix9d(1.10);
report("MOVE>=1.20 (Hold) + VXN-VIX>=8 (Hold)", runV5({ holdMasks: [m120, vxn8] }));
report("MOVE>=1.20 (Hold) + VXN-VIX>=8 (Zero)", runV5({ holdMasks: [m120], zeroMasks: [vxn8] }));
report("MOVE>=1.20 + VXN-VIX>=8 + VIX9D>=1.10", runV5({ holdMasks: [m120, vxn8, v9d110] }));

console.log("\n=== 3. FULL-MODEL LEAVE-ONE-OUT ABLATION ON COMBO (V5-OPT + MOVE>=1.20 HOLD + VXN-VIX>=8 HOLD) ===");
const comboFlags: Flags = { holdMasks: [m120, vxn8] };
report("FULL 12-RULE COMBO", runV5(comboFlags));
const rules: Array<[string, keyof Flags]> = [
  ["drop atrShock", "atrShock"],
  ["drop vixSpike", "vixSpike"],
  ["drop rv5", "rv5"],
  ["drop elevated", "elevated"],
  ["drop vixRecovery", "vixRecovery"],
  ["drop rsiRecovery", "rsiRecovery"],
  ["drop creditOk", "creditOk"],
  ["drop weeklyDir", "weeklyDir"],
  ["drop sma200Hold", "sma200Hold"],
  ["drop volDerivativesHold", "volDerivativesHold"],
];
for (const [label, key] of rules) {
  report(label, runV5({ ...comboFlags, [key]: false }));
}
report("drop MOVE>=1.20 (Hold)", runV5({ holdMasks: [vxn8] }));
report("drop VXN-VIX>=8 (Hold)", runV5({ holdMasks: [m120] }));
