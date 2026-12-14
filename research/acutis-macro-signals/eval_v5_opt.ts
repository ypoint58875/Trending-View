/**
 * Backtest & Full-Model Leave-One-Out Ablation / Combination Study:
 * Acutis Capital Macro Signals Candidates on Production V5-Opt (Trend Analysis).
 *
 * Strictly causal:
 * - Daily US/FX/Commodity series aligned by strictly prior date (`obs.date < nikkeiDate`), max 7d staleness.
 * - Weekly FRED series (NFCI, WALCL) lagged by 7 calendar days for publication delay, max 21d staleness.
 * - Next-open execution with 5 bps (0.0005) one-way fee, matching production V5-Opt evaluation.
 * - Evaluated on Full History (2007-07-20..end) and P1 (2007-2015), P2 (2016-2021), P3 (2022-end).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { atr, sma, type NumericSeries } from "../../lib/analysis/indicators";
import { alignPriorTrendSeries } from "../../lib/analysis/trend-panels";
import { buildWeeklyMarketContext } from "../../lib/analysis/weekly-market-context";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "../../lib/analysis/sma200-risk";
import { buildVolDerivativesStressMask, alignedRollingMean } from "../../lib/analysis/vol-derivatives-risk";
import { buildV5OptContext, V5_OPT_START_DATE, type V5OptAllocation } from "../../lib/analysis/v5-opt-context";
import type { MarketBar } from "../../lib/market/types";

interface Obs { date: string; value: number; }

const profile = JSON.parse(
  readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"),
)[0];
const bars: MarketBar[] = profile.series.bars;
const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const creditJson = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const acutis: Record<string, Obs[]> = JSON.parse(
  readFileSync("research/acutis-macro-signals/data/processed/acutis_macro.json", "utf8"),
);

const dates = bars.map((b) => b.time);
const opens = bars.map((b) => b.open);
const closes = bars.map((b) => b.close);
const direction = buildWeeklyMarketContext(bars).observations;
const vix = alignPriorTrendSeries(dates, aux.vix);
const credit = alignPriorTrendSeries(dates, creditJson.values);
const { mask: volStress } = buildVolDerivativesStressMask(dates, vix, volJson.vvix, volJson.vix3m);
const { bias: sma200Bias } = buildSma200RiskSeries(closes);

// Sanity-check exact production V5-Opt baseline
const prodObs = buildV5OptContext(bars, {
  vix: aux.vix,
  credit: creditJson.values,
  vvix: volJson.vvix,
  vix3m: volJson.vix3m,
});

function alignPrior(series: Obs[] | undefined, maxStaleDays = 7, pubLagDays = 0): NumericSeries {
  if (!series?.length) return dates.map(() => null);
  let cursor = -1;
  const lagMs = pubLagDays * 86_400_000;
  const maxMs = maxStaleDays * 86_400_000;
  return dates.map((d) => {
    const t = Date.parse(d);
    while (cursor + 1 < series.length && Date.parse(series[cursor + 1]!.date) + lagMs < t) {
      cursor += 1;
    }
    if (cursor < 0) return null;
    const obsMs = Date.parse(series[cursor]!.date) + lagMs;
    return t - obsMs > maxMs ? null : series[cursor]!.value;
  });
}

function rollingZ(values: NumericSeries, period = 252, minSamples = 120): NumericSeries {
  const out: NumericSeries = new Array(values.length).fill(null);
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v === null) continue;
    let sum = 0, sq = 0, n = 0;
    const start = Math.max(0, i - period + 1);
    for (let j = start; j <= i; j++) {
      const x = values[j];
      if (x === null) continue;
      sum += x;
      sq += x * x;
      n++;
    }
    if (n < minSamples) continue;
    const mean = sum / n;
    const variance = Math.max(0, sq / n - mean * mean);
    const std = Math.sqrt(variance);
    out[i] = std > 1e-12 ? (v - mean) / std : 0;
  }
  return out;
}

function pctChange(values: NumericSeries, lag: number): NumericSeries {
  return values.map((v, i) => {
    const prev = i >= lag ? values[i - lag] : null;
    return v !== null && prev !== null && prev > 0 ? (v / prev - 1) * 100 : null;
  });
}

function diffChange(values: NumericSeries, lag: number): NumericSeries {
  return values.map((v, i) => {
    const prev = i >= lag ? values[i - lag] : null;
    return v !== null && prev !== null ? v - prev : null;
  });
}

// Build Acutis candidate masks
const xluQqq = alignPrior(acutis.xlu_qqq);
const xluQqqSma63 = alignedRollingMean(xluQqq, 63, 30);
const xluQqqZ = rollingZ(xluQqq, 252, 120);
const xluQqqMom20 = pctChange(xluQqq, 20);

const xluSpy = alignPrior(acutis.xlu_spy);
const xluSpySma63 = alignedRollingMean(xluSpy, 63, 30);
const xluSpyZ = rollingZ(xluSpy, 252, 120);

const cg = alignPrior(acutis.copper_gold);
const cgSma63 = alignedRollingMean(cg, 63, 30);
const cgZ = rollingZ(cg, 252, 120);
const cgMom20 = pctChange(cg, 20);

const tlt = alignPrior(acutis.tlt);
const tltSma63 = alignedRollingMean(tlt, 63, 30);
const tltZ = rollingZ(tlt, 252, 120);

const tnx = alignPrior(acutis.tnx);
const tnxChg63 = diffChange(tnx, 63);
const tnxChg20 = diffChange(tnx, 20);
const fvx = alignPrior(acutis.fvx);
const dgs2 = acutis.dgs2?.length ? alignPrior(acutis.dgs2) : fvx;
const dgs2Chg126 = diffChange(dgs2, 126);
const curve10_3 = alignPrior(acutis.curve_10y_3m);
const curve10_2 = alignPrior(acutis.curve_10y_2y);

const nfci = alignPrior(acutis.nfci, 21, 7);
const nfciSma60 = alignedRollingMean(nfci, 60, 20);

const walcl = alignPrior(acutis.walcl, 21, 7);
const walclYoy = pctChange(walcl, 252);
const walcl13w = pctChange(walcl, 65);

const usdjpy = alignPrior(acutis.usdjpy);
const usdjpySma63 = alignedRollingMean(usdjpy, 63, 30);
const usdjpyMom5 = pctChange(usdjpy, 5);
const usdjpyMom10 = pctChange(usdjpy, 10);

const dxy = alignPrior(acutis.dxy);
const dxySma63 = alignedRollingMean(dxy, 63, 30);

// Acutis-style composite Defensive Regime Z-score (positive = defensive/risk-off)
const dgs2ChgZ = rollingZ(dgs2Chg126, 252, 120);
const acutisDefZ: NumericSeries = dates.map((_, i) => {
  const parts: number[] = [];
  if (xluQqqZ[i] !== null) parts.push(xluQqqZ[i]!);
  if (cgZ[i] !== null) parts.push(-cgZ[i]!);
  if (tltZ[i] !== null) parts.push(tltZ[i]!);
  if (dgs2ChgZ[i] !== null) parts.push(dgs2ChgZ[i]!);
  return parts.length >= 3 ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
});

const candidateMasks: Record<string, boolean[]> = {
  "xlu_qqq_gt_sma63": dates.map((_, i) => xluQqq[i] !== null && xluQqqSma63[i] !== null && xluQqq[i]! > xluQqqSma63[i]!),
  "xlu_qqq_z>=1.0": dates.map((_, i) => xluQqqZ[i] !== null && xluQqqZ[i]! >= 1.0),
  "xlu_qqq_z>=1.5": dates.map((_, i) => xluQqqZ[i] !== null && xluQqqZ[i]! >= 1.5),
  "xlu_qqq_mom20>=5%": dates.map((_, i) => xluQqqMom20[i] !== null && xluQqqMom20[i]! >= 5.0),
  "xlu_spy_gt_sma63": dates.map((_, i) => xluSpy[i] !== null && xluSpySma63[i] !== null && xluSpy[i]! > xluSpySma63[i]!),
  "xlu_spy_z>=1.5": dates.map((_, i) => xluSpyZ[i] !== null && xluSpyZ[i]! >= 1.5),
  "copper_gold_lt_sma63": dates.map((_, i) => cg[i] !== null && cgSma63[i] !== null && cg[i]! < cgSma63[i]!),
  "copper_gold_z<=-1.0": dates.map((_, i) => cgZ[i] !== null && cgZ[i]! <= -1.0),
  "copper_gold_z<=-1.5": dates.map((_, i) => cgZ[i] !== null && cgZ[i]! <= -1.5),
  "copper_gold_mom20<=-5%": dates.map((_, i) => cgMom20[i] !== null && cgMom20[i]! <= -5.0),
  "tlt_gt_sma63": dates.map((_, i) => tlt[i] !== null && tltSma63[i] !== null && tlt[i]! > tltSma63[i]!),
  "tlt_lt_sma63": dates.map((_, i) => tlt[i] !== null && tltSma63[i] !== null && tlt[i]! < tltSma63[i]!),
  "tnx_chg63>=50bp": dates.map((_, i) => tnxChg63[i] !== null && tnxChg63[i]! >= 0.5),
  "tnx_chg20>=35bp": dates.map((_, i) => tnxChg20[i] !== null && tnxChg20[i]! >= 0.35),
  "dgs2_chg126>=75bp": dates.map((_, i) => dgs2Chg126[i] !== null && dgs2Chg126[i]! >= 0.75),
  "curve_10y3m<0": dates.map((_, i) => curve10_3[i] !== null && curve10_3[i]! < 0),
  "curve_10y2y<0": dates.map((_, i) => curve10_2[i] !== null && curve10_2[i]! < 0),
  "nfci>0": dates.map((_, i) => nfci[i] !== null && nfci[i]! > 0),
  "nfci_rising": dates.map((_, i) => nfci[i] !== null && nfciSma60[i] !== null && nfci[i]! > nfciSma60[i]!),
  "walcl_yoy<0": dates.map((_, i) => walclYoy[i] !== null && walclYoy[i]! < 0),
  "walcl_13w<0": dates.map((_, i) => walcl13w[i] !== null && walcl13w[i]! < 0),
  "usdjpy_drop5<=-2%": dates.map((_, i) => usdjpyMom5[i] !== null && usdjpyMom5[i]! <= -2.0),
  "usdjpy_drop10<=-3%": dates.map((_, i) => usdjpyMom10[i] !== null && usdjpyMom10[i]! <= -3.0),
  "usdjpy_lt_sma63": dates.map((_, i) => usdjpy[i] !== null && usdjpySma63[i] !== null && usdjpy[i]! < usdjpySma63[i]!),
  "dxy_spike>=1.03": dates.map((_, i) => dxy[i] !== null && dxySma63[i] !== null && dxySma63[i]! > 0 && dxy[i]! / dxySma63[i]! >= 1.03),
  "acutis_def_z>=0.5": dates.map((_, i) => acutisDefZ[i] !== null && acutisDefZ[i]! >= 0.5),
  "acutis_def_z>=1.0": dates.map((_, i) => acutisDefZ[i] !== null && acutisDefZ[i]! >= 1.0),
};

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

interface V5Flags {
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
  extraHoldMask?: boolean[];
  extraCap40Mask?: boolean[];
  extraZeroMask?: boolean[];
}

function runV5(flags: V5Flags): number[] {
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
      const currentVix = vix[i];
      const currentCredit = credit[i];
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
  const finalTargets: number[] = [];
  for (let i = 0; i < dates.length; i++) {
    const rt = refTargets[i];
    if (rt === null) { finalTargets.push(0); continue; }
    const cap: V5OptAllocation = target ?? 0;
    const blkSma: boolean = Boolean(on.sma200Hold && rt > cap && (rt === 40 || isInsideSma200RiskBand(sma200Bias[i]!)));
    const blk0to40 = !on.sma200Hold && rt > cap && rt === 40;
    const blkVol = !blkSma && !blk0to40 && on.volDerivativesHold && rt > cap && volStress[i] === true;
    const blkExtra = !blkSma && !blk0to40 && !blkVol && rt > cap && flags.extraHoldMask?.[i] === true;
    let nextTarget: V5OptAllocation = (blkSma || blk0to40 || blkVol || blkExtra) ? cap : rt;
    if (flags.extraCap40Mask?.[i] === true && nextTarget > 40) nextTarget = 40;
    if (flags.extraZeroMask?.[i] === true) nextTarget = 0;
    target = nextTarget;
    finalTargets.push(target);
  }
  return finalTargets;
}

function sim(targets: number[], sIdx: number, eIdx: number) {
  const fee = 0.0005;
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
  return {
    ret: Number(((eq - 1) * 100).toFixed(2)),
    cagr: Number(cagr.toFixed(2)),
    dd: Number(maxDd.toFixed(2)),
    sharpe: Number(sharpe.toFixed(3)),
    calmar: Number(calmar.toFixed(3)),
    trades,
  };
}

const sFull = dates.findIndex((d) => d >= V5_OPT_START_DATE);
const sP2 = dates.findIndex((d) => d >= "2016-01-01");
const sP3 = dates.findIndex((d) => d >= "2022-01-01");
const eFull = dates.length;

function evalAll(targets: number[]) {
  return {
    full: sim(targets, sFull, eFull),
    p1: sim(targets, sFull, sP2),
    p2: sim(targets, sP2, sP3),
    p3: sim(targets, sP3, eFull),
  };
}

// Verify parity with production buildV5OptContext
const baseTargets = runV5({});
const prodTargets = prodObs.map((o) => o.target ?? 0);
let diffs = 0;
for (let i = sFull; i < eFull; i++) {
  if (baseTargets[i] !== prodTargets[i]) diffs++;
}
console.log(`V5-Opt parity check vs production buildV5OptContext: ${diffs} diffs across ${eFull - sFull} bars (${dates[sFull]}..${dates[eFull - 1]})`);

const baseRes = evalAll(baseTargets);
console.log("\n=== V5-OPT PRODUCTION BASELINE ===");
console.log(`Full: Ret=${baseRes.full.ret}% CAGR=${baseRes.full.cagr}% DD=${baseRes.full.dd}% Sharpe=${baseRes.full.sharpe} Calmar=${baseRes.full.calmar} Trades=${baseRes.full.trades}`);
console.log(`Subperiods: P1=${baseRes.p1.ret}% (DD ${baseRes.p1.dd}%) | P2=${baseRes.p2.ret}% (DD ${baseRes.p2.dd}%) | P3=${baseRes.p3.ret}% (DD ${baseRes.p3.dd}%)`);

// 1. Test every Acutis candidate in Hold Gate mode and Cap-40 / Zero Pause mode
console.log("\n=== ACUTIS CANDIDATES ON V5-OPT (MODE A: HOLD GATE - BLOCK INCREASES) ===");
const holdResults: Array<{ name: string; activePct: number; res: ReturnType<typeof evalAll> }> = [];
for (const [name, mask] of Object.entries(candidateMasks)) {
  const activeCount = mask.slice(sFull).filter(Boolean).length;
  const activePct = Number(((100 * activeCount) / (eFull - sFull)).toFixed(1));
  const res = evalAll(runV5({ extraHoldMask: mask }));
  holdResults.push({ name, activePct, res });
}
holdResults.sort((a, b) => b.res.full.calmar - a.res.full.calmar);
for (const r of holdResults) {
  const dRet = (r.res.full.ret - baseRes.full.ret).toFixed(2);
  const dDd = (r.res.full.dd - baseRes.full.dd).toFixed(2);
  const dCal = (r.res.full.calmar - baseRes.full.calmar).toFixed(3);
  console.log(
    `${r.name.padEnd(24)} act=${String(r.activePct).padStart(4)}% | Ret=${String(r.res.full.ret).padStart(7)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) | DD=${String(r.res.full.dd).padStart(6)}% (${Number(dDd) >= 0 ? "+" : ""}${dDd}) | Cal=${r.res.full.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | P1=${r.res.p1.ret}% P2=${r.res.p2.ret}% P3=${r.res.p3.ret}%`
  );
}

console.log("\n=== ACUTIS CANDIDATES ON V5-OPT (MODE B: CAP AT 40% WHEN ACTIVE) ===");
const cap40Results: Array<{ name: string; activePct: number; res: ReturnType<typeof evalAll> }> = [];
for (const [name, mask] of Object.entries(candidateMasks)) {
  const activeCount = mask.slice(sFull).filter(Boolean).length;
  const activePct = Number(((100 * activeCount) / (eFull - sFull)).toFixed(1));
  const res = evalAll(runV5({ extraCap40Mask: mask }));
  cap40Results.push({ name, activePct, res });
}
cap40Results.sort((a, b) => b.res.full.calmar - a.res.full.calmar);
for (const r of cap40Results.slice(0, 12)) {
  const dRet = (r.res.full.ret - baseRes.full.ret).toFixed(2);
  const dDd = (r.res.full.dd - baseRes.full.dd).toFixed(2);
  const dCal = (r.res.full.calmar - baseRes.full.calmar).toFixed(3);
  console.log(
    `${r.name.padEnd(24)} act=${String(r.activePct).padStart(4)}% | Ret=${String(r.res.full.ret).padStart(7)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) | DD=${String(r.res.full.dd).padStart(6)}% (${Number(dDd) >= 0 ? "+" : ""}${dDd}) | Cal=${r.res.full.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | P1=${r.res.p1.ret}% P2=${r.res.p2.ret}% P3=${r.res.p3.ret}%`
  );
}

console.log("\n=== ACUTIS CANDIDATES ON V5-OPT (MODE C: PAUSE AT 0% WHEN ACTIVE) ===");
const zeroResults: Array<{ name: string; activePct: number; res: ReturnType<typeof evalAll> }> = [];
for (const [name, mask] of Object.entries(candidateMasks)) {
  const activeCount = mask.slice(sFull).filter(Boolean).length;
  const activePct = Number(((100 * activeCount) / (eFull - sFull)).toFixed(1));
  const res = evalAll(runV5({ extraZeroMask: mask }));
  zeroResults.push({ name, activePct, res });
}
zeroResults.sort((a, b) => b.res.full.calmar - a.res.full.calmar);
for (const r of zeroResults.slice(0, 12)) {
  const dRet = (r.res.full.ret - baseRes.full.ret).toFixed(2);
  const dDd = (r.res.full.dd - baseRes.full.dd).toFixed(2);
  const dCal = (r.res.full.calmar - baseRes.full.calmar).toFixed(3);
  console.log(
    `${r.name.padEnd(24)} act=${String(r.activePct).padStart(4)}% | Ret=${String(r.res.full.ret).padStart(7)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) | DD=${String(r.res.full.dd).padStart(6)}% (${Number(dDd) >= 0 ? "+" : ""}${dDd}) | Cal=${r.res.full.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | P1=${r.res.p1.ret}% P2=${r.res.p2.ret}% P3=${r.res.p3.ret}%`
  );
}

// 2. Full-Model Leave-One-Out Ablation on ALL 10 Active Production V5-Opt Rules
console.log("\n=== V5-OPT FULL-MODEL LEAVE-ONE-OUT ABLATION (ALL 10 ACTIVE RULES) ===");
const ablationKeys: Array<[string, keyof V5Flags]> = [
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
const ablationResults: Array<{ name: string; res: ReturnType<typeof evalAll> }> = [];
for (const [label, key] of ablationKeys) {
  const res = evalAll(runV5({ [key]: false }));
  ablationResults.push({ name: label, res });
  const dRet = (res.full.ret - baseRes.full.ret).toFixed(2);
  const dDd = (res.full.dd - baseRes.full.dd).toFixed(2);
  const dCal = (res.full.calmar - baseRes.full.calmar).toFixed(3);
  console.log(
    `${label.padEnd(24)} | Ret=${String(res.full.ret).padStart(7)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) | DD=${String(res.full.dd).padStart(6)}% (${Number(dDd) >= 0 ? "+" : ""}${dDd}) | Cal=${res.full.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | P1=${res.p1.ret}% P2=${res.p2.ret}% P3=${res.p3.ret}%`
  );
}

mkdirSync("research/acutis-macro-signals/output", { recursive: true });
writeFileSync(
  "research/acutis-macro-signals/output/v5_opt_results.json",
  JSON.stringify({ baseRes, holdResults, cap40Results, zeroResults, ablationResults }, null, 2),
);
console.log("\nSaved research/acutis-macro-signals/output/v5_opt_results.json");
