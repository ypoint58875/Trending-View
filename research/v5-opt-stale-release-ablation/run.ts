import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import snapshot from "../../data/processed/trend-auxiliary.json";
import creditSnap from "../../data/processed/v5-opt-credit.json";
import volDerivSnap from "../../data/processed/v5-opt-vol-derivatives.json";
import { loadTrendRiskInputs } from "../../lib/market/trend-risk-inputs";
import { atr, sma, type NumericSeries } from "../../lib/analysis/indicators";
import { alignPriorTrendSeries } from "../../lib/analysis/trend-panels";
import { buildWeeklyMarketContext } from "../../lib/analysis/weekly-market-context";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "../../lib/analysis/sma200-risk";
import { buildMoveVolStressMask, buildVolDerivativesStressMask } from "../../lib/analysis/vol-derivatives-risk";
import { V5_OPT_START_DATE, type V5OptAllocation } from "../../lib/analysis/v5-opt-context";
import type { MarketBar } from "../../lib/market/types";

interface RuleFlags {
  atrShock: boolean;
  vixSpike: boolean;
  highRealizedVol: boolean;
  downElevated: boolean;
  vixRecovery: boolean;
  rsiRecovery: boolean;
  normalWeeklyBull: boolean;
  normalLowVolBull: boolean;
  sma200Hold: boolean;
  volDerivativesHold: boolean;
  moveVolHold: boolean;
  // Candidate rules
  blockMissingRiskIncrease: boolean;
  requireAboveSma20OnDeepRelease: boolean;
  requireUpDayOnDeepRelease: boolean;
  requireFreshBullOnRelease: boolean;
  blockVixBackwardationIncrease: boolean;
}

const BASELINE: RuleFlags = {
  atrShock: true,
  vixSpike: true,
  highRealizedVol: true,
  downElevated: true,
  vixRecovery: true,
  rsiRecovery: true,
  normalWeeklyBull: true,
  normalLowVolBull: true,
  sma200Hold: true,
  volDerivativesHold: true,
  moveVolHold: true,
  blockMissingRiskIncrease: false,
  requireAboveSma20OnDeepRelease: false,
  requireUpDayOnDeepRelease: false,
  requireFreshBullOnRelease: false,
  blockVixBackwardationIncrease: false,
};

function seededEma(values: NumericSeries, period: number): NumericSeries {
  const weight = 2 / (period + 1);
  let prior: number | null = null;
  return values.map(v => v === null ? null : (prior = prior === null ? v : v * weight + prior * (1 - weight)));
}

function referenceRsi(closes: number[]): NumericSeries {
  const weight = 1 / 14;
  let gain = 0, loss = 0;
  return closes.map((close, i) => {
    if (!i) return null;
    const delta = close - closes[i - 1];
    gain = (i === 1 ? 0 : gain * (1 - weight)) + Math.max(0, delta) * (i === 1 ? 1 : weight);
    loss = (i === 1 ? 0 : loss * (1 - weight)) + Math.max(0, -delta) * (i === 1 ? 1 : weight);
    return i < 14 ? null : 100 - 100 / (1 + gain / (loss + 1e-12));
  });
}

function realizedVolatility5(closes: number[], i: number) {
  let sum = 0, squares = 0;
  for (let j = i - 4; j <= i; j++) {
    const value = Math.log(closes[j] / closes[j - 1]);
    sum += value;
    squares += value * value;
  }
  return 100 * Math.sqrt(Math.max(0, squares / 5 - (sum / 5) ** 2) * 252);
}

function alignedMean(values: NumericSeries, period: number): NumericSeries {
  let total = 0, count = 0;
  return values.map((value, i) => {
    if (value !== null) { total += value; count++; }
    const expired = values[i - period];
    if (expired != null) { total -= expired; count--; }
    return count === period ? total / period : null;
  });
}

interface Precomputed {
  bars: MarketBar[];
  dates: string[];
  closes: number[];
  direction: ReturnType<typeof buildWeeklyMarketContext>["observations"];
  vix: NumericSeries;
  credit: NumericSeries;
  vix20: NumericSeries;
  credit63: NumericSeries;
  ema7: NumericSeries;
  sma20: NumericSeries;
  rsi14: NumericSeries;
  atr18: NumericSeries;
  bias200: NumericSeries;
  volStress: boolean[];
  moveStress: boolean[];
  alignedVvix: NumericSeries;
  alignedVix3m: NumericSeries;
  alignedMove: NumericSeries;
}

function replay(pre: Precomputed, flags: RuleFlags) {
  const { dates, closes, direction, vix, credit, vix20, credit63, ema7, sma20, rsi14, atr18, bias200, volStress, moveStress, alignedVvix, alignedVix3m, alignedMove } = pre;
  let refTarget: V5OptAllocation | null = null;
  let wait = 0;
  let outerTarget: V5OptAllocation | null = null;
  const targets: (V5OptAllocation | null)[] = new Array(dates.length).fill(null);
  const effectives: (V5OptAllocation | null)[] = new Array(dates.length).fill(null);

  for (let i = 0; i < dates.length; i++) {
    const time = dates[i];
    const currentVix = vix[i], currentCredit = credit[i];
    if (time >= V5_OPT_START_DATE) {
      if (refTarget === null) refTarget = 100;
      wait++;
      const close = closes[i], prevAtr = atr18[i - 1], average20 = sma20[i];
      const above20 = average20 !== null && close > average20;
      const below20 = average20 !== null && close < average20;
      const atrPercent = atr18[i] === null ? null : 100 * atr18[i]! / close;
      const highAtr = atrPercent !== null && atrPercent >= 1.8;
      const shock = flags.atrShock && prevAtr != null && prevAtr > 0 && close < ema7[i]! && closes[i - 1] - close >= 2 * prevAtr;
      let peakVix = 0;
      if (i >= 10 && currentVix !== null) {
        for (let j = i - 9; j <= i; j++) peakVix = Math.max(peakVix, vix[j] ?? 0);
      }
      const creditOk = currentCredit === null || credit63[i] === null || currentCredit >= credit63[i]!;
      const vixRecovery = flags.vixRecovery && currentVix !== null && peakVix >= 28 && currentVix <= peakVix * 0.85 && above20;
      const rsiRecovery = flags.rsiRecovery && above20 && creditOk && rsi14[i] !== null && rsi14[i]! < 45
        && rsi14[i - 3] != null && rsi14[i]! > rsi14[i - 3]!;
      const recovery = vixRecovery || rsiRecovery;
      const down = direction[i].confirmed === "down";
      const vixSpike = flags.vixSpike && below20 && currentVix !== null && currentVix >= 18
        && vix20[i] !== null && vix20[i]! > 0 && currentVix / vix20[i]! >= 1.2;
      const highRealizedVol = flags.highRealizedVol && below20 && i >= 5 && realizedVolatility5(closes, i) >= 28;
      const downElev = flags.downElevated && down && below20 && (highAtr || (currentVix !== null && currentVix >= 22));
      const elevated = !recovery && (vixSpike || highRealizedVol || downElev);
      const bull = (flags.normalWeeklyBull && direction[i].confirmed === "up" && (currentVix !== null || !below20))
        || recovery
        || (flags.normalLowVolBull && above20 && currentVix !== null && currentVix < 22 && atrPercent !== null && !highAtr && creditOk);

      let nextRef = refTarget;
      if (shock) nextRef = 0;
      else if (elevated && refTarget > 40 && wait >= 5) nextRef = 40;
      else if (bull && refTarget < 100 && (recovery || wait >= 5)) nextRef = 100;
      if (nextRef !== refTarget) wait = 0;
      refTarget = nextRef;

      const effective = outerTarget;
      const cap = outerTarget ?? 0;
      const wantsIncrease = refTarget > cap;
      const b200 = bias200[i]!;
      const blockedBySma200 = flags.sma200Hold && wantsIncrease && (refTarget === 40 || isInsideSma200RiskBand(b200));
      const blockedByVol = flags.volDerivativesHold && !blockedBySma200 && wantsIncrease && volStress[i] === true;
      const blockedByMove = flags.moveVolHold && !blockedBySma200 && !blockedByVol && wantsIncrease && moveStress[i] === true;

      // Candidate gates
      const blockedByMissingRisk = flags.blockMissingRiskIncrease && wantsIncrease && (
        currentVix === null || currentCredit === null || alignedVvix[i] === null || alignedVix3m[i] === null || alignedMove[i] === null
      );
      const deepBelowBand = b200 < -6;
      const blockedByAboveSma20 = flags.requireAboveSma20OnDeepRelease && wantsIncrease && cap === 0 && deepBelowBand && !above20;
      const blockedByUpDay = flags.requireUpDayOnDeepRelease && wantsIncrease && cap === 0 && deepBelowBand && i > 0 && close <= closes[i - 1];
      const blockedByFreshBull = flags.requireFreshBullOnRelease && wantsIncrease && cap === 0 && !bull && !above20;
      const vixBackw = currentVix !== null && alignedVix3m[i] !== null && alignedVix3m[i]! > 0 && currentVix / alignedVix3m[i]! >= 1.0;
      const blockedByVixBackw = flags.blockVixBackwardationIncrease && wantsIncrease && vixBackw;

      const blocked = blockedBySma200 || blockedByVol || blockedByMove || blockedByMissingRisk
        || blockedByAboveSma20 || blockedByUpDay || blockedByFreshBull || blockedByVixBackw;
      outerTarget = blocked ? cap : refTarget;
      targets[i] = outerTarget;
      effectives[i] = effective;
    }
  }
  return { targets, effectives };
}

interface PeriodMetrics {
  totalReturnPct: number;
  cagrPct: number;
  maxDdPct: number;
  sharpe: number;
  calmar: number;
  exposurePct: number;
  trades: number;
}

function evaluate(bars: MarketBar[], effectives: (V5OptAllocation | null)[], startDate: string, endDate: string): PeriodMetrics {
  const costRate = 0.0005; // 0.03% commission + 0.02% slippage
  let equity = 1.0;
  let peak = 1.0;
  let maxDd = 0;
  let prevAlloc = 0;
  let trades = 0;
  let allocSum = 0;
  let days = 0;
  const dailyRets: number[] = [];

  for (let i = 1; i < bars.length; i++) {
    const b = bars[i];
    if (b.time < startDate || b.time > endDate) continue;
    const eff = effectives[i];
    if (eff === null) continue;
    const alloc = eff / 100;
    const prevBar = bars[i - 1];
    // Rebalance at today's open if alloc changed from yesterday's effective alloc
    const prevClose = prevBar.close;
    const open = b.open > 0 ? b.open : prevClose;
    const close = b.close;
    const overnightRet = prevClose > 0 ? (open / prevClose - 1) : 0;
    const intradayRet = open > 0 ? (close / open - 1) : 0;
    const turnover = Math.abs(alloc - prevAlloc);
    if (turnover > 0) trades++;
    const stepEquity = equity * (1 + prevAlloc * overnightRet) * (1 - turnover * costRate) * (1 + alloc * intradayRet);
    const dayRet = stepEquity / equity - 1;
    equity = stepEquity;
    if (equity > peak) peak = equity;
    const dd = (peak - equity) / peak;
    if (dd > maxDd) maxDd = dd;
    dailyRets.push(dayRet);
    allocSum += alloc;
    days++;
    prevAlloc = alloc;
  }
  const years = days / 245;
  const cagr = years > 0 ? Math.pow(equity, 1 / years) - 1 : 0;
  const mean = dailyRets.length ? dailyRets.reduce((a, b) => a + b, 0) / dailyRets.length : 0;
  const variance = dailyRets.length > 1
    ? dailyRets.reduce((s, r) => s + (r - mean) ** 2, 0) / (dailyRets.length - 1)
    : 0;
  const sharpe = variance > 0 ? (mean / Math.sqrt(variance)) * Math.sqrt(245) : 0;
  const calmar = maxDd > 0 ? cagr / maxDd : 0;
  return {
    totalReturnPct: (equity - 1) * 100,
    cagrPct: cagr * 100,
    maxDdPct: maxDd * 100,
    sharpe,
    calmar,
    exposurePct: days > 0 ? (allocSum / days) * 100 : 0,
    trades,
  };
}

async function main() {
  const mRes = await fetch("http://127.0.0.1:3000/api/market?secid=%5EN225&code=N225&provider=yahoo&interval=1d", { signal: AbortSignal.timeout(15000) });
  const mData = await mRes.json();
  const bars: MarketBar[] = mData.bars || mData.series?.bars || [];
  const aux = await loadTrendRiskInputs({
    vix: snapshot.vix, credit: creditSnap.values,
    vvix: volDerivSnap.vvix, vix3m: volDerivSnap.vix3m,
    skew: volDerivSnap.skew, igCredit: volDerivSnap.igCredit, move: volDerivSnap.move,
  }, true);

  const dates = bars.map(b => b.time);
  const closes = bars.map(b => b.close);
  const vix = alignPriorTrendSeries(dates, aux.vix);
  const credit = alignPriorTrendSeries(dates, aux.credit);
  const { bias: bias200 } = buildSma200RiskSeries(closes);
  const vol = buildVolDerivativesStressMask(dates, vix, aux.vvix, aux.vix3m);
  const mov = buildMoveVolStressMask(dates, aux.move);

  const pre: Precomputed = {
    bars, dates, closes,
    direction: buildWeeklyMarketContext(bars).observations,
    vix, credit,
    vix20: alignedMean(vix, 20),
    credit63: alignedMean(credit, 63),
    ema7: seededEma(closes, 7),
    sma20: sma(closes, 20),
    rsi14: seededEma(referenceRsi(closes), 10),
    atr18: atr([...bars], 18),
    bias200,
    volStress: vol.mask,
    moveStress: mov.mask,
    alignedVvix: vol.alignedVvix,
    alignedVix3m: vol.alignedVix3m,
    alignedMove: mov.alignedMove,
  };

  const periods = [
    { name: "full", start: V5_OPT_START_DATE, end: "2099-12-31" },
    { name: "2007-2015", start: V5_OPT_START_DATE, end: "2015-12-31" },
    { name: "2016-2021", start: "2016-01-01", end: "2021-12-31" },
    { name: "2022-now", start: "2022-01-01", end: "2099-12-31" },
  ];

  const runVariant = (label: string, flags: RuleFlags) => {
    const { targets, effectives } = replay(pre, flags);
    const metrics: Record<string, PeriodMetrics> = {};
    for (const p of periods) metrics[p.name] = evaluate(bars, effectives, p.start, p.end);
    const dec11Target = targets[targets.length - 1];
    return { label, dec11Target, metrics };
  };

  const base = runVariant("BASELINE (current V5-Opt)", BASELINE);
  const activeRules: (keyof RuleFlags)[] = [
    "atrShock", "vixSpike", "highRealizedVol", "downElevated",
    "vixRecovery", "rsiRecovery", "normalWeeklyBull", "normalLowVolBull",
    "sma200Hold", "volDerivativesHold", "moveVolHold",
  ];

  console.log("=== PART 1: FULL-MODEL LEAVE-ONE-OUT ABLATION (2007-07-20 .. 2026-12-11) ===");
  const fmt = (r: ReturnType<typeof runVariant>) => {
    const f = r.metrics.full;
    const p1 = r.metrics["2007-2015"];
    const p2 = r.metrics["2016-2021"];
    const p3 = r.metrics["2022-now"];
    return `${r.label.padEnd(36)} | Full: Ret=${f.totalReturnPct.toFixed(1)}% CAGR=${f.cagrPct.toFixed(2)}% DD=${f.maxDdPct.toFixed(2)}% Sh=${f.sharpe.toFixed(3)} Cal=${f.calmar.toFixed(3)} Tr=${f.trades} | Sub(Sh): ${p1.sharpe.toFixed(2)}/${p2.sharpe.toFixed(2)}/${p3.sharpe.toFixed(2)} | Dec11=${r.dec11Target}%`;
  };
  console.log(fmt(base));

  const looResults = activeRules.map(rule => {
    const res = runVariant(`LOO -${rule}`, { ...BASELINE, [rule]: false });
    console.log(fmt(res));
    return { rule, res };
  });

  // Identify weak/redundant/counterproductive rules (where removing them keeps or improves Calmar & Sharpe)
  const weakOrReverse = looResults
    .filter(({ res }) => res.metrics.full.calmar >= base.metrics.full.calmar - 0.002 && res.metrics.full.sharpe >= base.metrics.full.sharpe - 0.002)
    .map(x => x.rule);
  console.log("\nIdentified redundant/weak/reverse rules from LOO:", weakOrReverse);

  console.log("\n=== PART 2: CANDIDATE RULES & COMBINATION / PRUNING OPTIMIZATION ===");
  const candidates: Array<[string, Partial<RuleFlags>]> = [
    ["+C1 blockMissingRiskIncrease", { blockMissingRiskIncrease: true }],
    ["+C2 requireAboveSma20OnDeepRelease", { requireAboveSma20OnDeepRelease: true }],
    ["+C3 requireUpDayOnDeepRelease", { requireUpDayOnDeepRelease: true }],
    ["+C4 requireFreshBullOnRelease", { requireFreshBullOnRelease: true }],
    ["+C5 blockVixBackwardationIncrease", { blockVixBackwardationIncrease: true }],
    ["+C1+C2", { blockMissingRiskIncrease: true, requireAboveSma20OnDeepRelease: true }],
    ["+C1+C3", { blockMissingRiskIncrease: true, requireUpDayOnDeepRelease: true }],
    ["+C1+C4", { blockMissingRiskIncrease: true, requireFreshBullOnRelease: true }],
    ["+C1+C5", { blockMissingRiskIncrease: true, blockVixBackwardationIncrease: true }],
    ["+C2+C5", { requireAboveSma20OnDeepRelease: true, blockVixBackwardationIncrease: true }],
    ["+C1+C2+C5", { blockMissingRiskIncrease: true, requireAboveSma20OnDeepRelease: true, blockVixBackwardationIncrease: true }],
  ];

  // Also test pruning weak/reverse rules alone and combined with top candidates
  const prunePatch: Partial<RuleFlags> = Object.fromEntries(weakOrReverse.map(r => [r, false]));
  if (weakOrReverse.length > 0) {
    candidates.push([`PRUNE(${weakOrReverse.join(",")})`, prunePatch]);
    candidates.push([`PRUNE+C2`, { ...prunePatch, requireAboveSma20OnDeepRelease: true }]);
    candidates.push([`PRUNE+C3`, { ...prunePatch, requireUpDayOnDeepRelease: true }]);
    candidates.push([`PRUNE+C5`, { ...prunePatch, blockVixBackwardationIncrease: true }]);
    candidates.push([`PRUNE+C2+C5`, { ...prunePatch, requireAboveSma20OnDeepRelease: true, blockVixBackwardationIncrease: true }]);
  }

  const combResults = candidates.map(([name, patch]) => {
    const res = runVariant(name, { ...BASELINE, ...patch });
    console.log(fmt(res));
    return res;
  });

  const outDir = join(process.cwd(), "research", "v5-opt-stale-release-ablation", "output");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(
    join(outDir, "results.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), latestBar: dates.at(-1), base, loo: looResults, combinations: combResults }, null, 2),
  );
  console.log("\nSaved full results to research/v5-opt-stale-release-ablation/output/results.json");
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
