/**
 * Backtest Study: Real Institutional Trader Indicators on Production V5-Opt (Trend Analysis).
 *
 * Strictly causal:
 * - US/global daily feeds aligned by strictly prior date (`obs.date < nikkeiDate`), max 7d staleness.
 * - Japan-local feeds (NT Ratio via 1306.T, Nikkei VI) tested with strictly prior date (and same-day close for NT).
 * - Next-open execution with 5 bps one-way fee across 2007-07-20..2026-12-02 (4,733 bars) and P1/P2/P3 subperiods.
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

function alignSeries(series: Obs[] | undefined, allowSameDay = false, maxStaleDays = 7): NumericSeries {
  if (!series?.length) return dates.map(() => null);
  let cursor = -1;
  const maxMs = maxStaleDays * 86_400_000;
  return dates.map((d) => {
    const t = Date.parse(d);
    while (
      cursor + 1 < series.length &&
      (allowSameDay ? series[cursor + 1]!.date <= d : series[cursor + 1]!.date < d)
    ) {
      cursor += 1;
    }
    if (cursor < 0) return null;
    const obsMs = Date.parse(series[cursor]!.date);
    return t - obsMs > maxMs ? null : series[cursor]!.value;
  });
}

function pctChange(values: NumericSeries, lag: number): NumericSeries {
  return values.map((v, i) => {
    const prev = i >= lag ? values[i - lag] : null;
    return v !== null && prev !== null && prev > 0 ? (v / prev - 1) * 100 : null;
  });
}

// Align all institutional series
const move = alignSeries(pro.move);
const moveSma60 = alignedRollingMean(move, 60, 30);

const vix9d = alignSeries(pro.vix9d);
const cor1m = alignSeries(pro.cor1m);
const cor1mSma60 = alignedRollingMean(cor1m, 60, 30);
const cor3m = alignSeries(pro.cor3m);
const cor3mSma60 = alignedRollingMean(cor3m, 60, 30);

const vxn = alignSeries(pro.vxn);
const vxnSma60 = alignedRollingMean(vxn, 60, 30);
const rvx = alignSeries(pro.rvx);
const rvxSma60 = alignedRollingMean(rvx, 60, 30);

const sox = alignSeries(pro.sox);
const soxSma63 = alignedRollingMean(sox, 63, 30);
const soxRet1 = pctChange(sox, 1);
const soxRet5 = pctChange(sox, 5);

// NT Ratio (Nikkei 225 / 1306.T TOPIX ETF)
const topixSame = alignSeries(pro.topix_etf, true);
const ntSame: NumericSeries = dates.map((_, i) =>
  topixSame[i] !== null && topixSame[i]! > 0 ? closes[i]! / topixSame[i]! : null,
);
const ntPrior: NumericSeries = ntSame.map((_, i) => (i > 0 ? ntSame[i - 1]! : null));
const ntPriorSma63 = alignedRollingMean(ntPrior, 63, 30);
const ntPriorRet5 = pctChange(ntPrior, 5);
const ntSameRet5 = pctChange(ntSame, 5);

const rspSpy = alignSeries(pro.rsp_spy);
const rspSpySma63 = alignedRollingMean(rspSpy, 63, 30);
const rspSpyRet20 = pctChange(rspSpy, 20);

const sphbSplv = alignSeries(pro.sphb_splv);
const sphbSplvSma63 = alignedRollingMean(sphbSplv, 63, 30);
const sphbSplvRet20 = pctChange(sphbSplv, 20);

const nvi = alignSeries(aux.vi, false);
const nviSma60 = alignedRollingMean(nvi, 60, 30);

const candidateMasks: Record<string, boolean[]> = {
  "move>=120": dates.map((_, i) => move[i] !== null && move[i]! >= 120),
  "move/sma60>=1.15": dates.map((_, i) => move[i] !== null && moveSma60[i] !== null && move[i]! / moveSma60[i]! >= 1.15),
  "move/sma60>=1.20": dates.map((_, i) => move[i] !== null && moveSma60[i] !== null && move[i]! / moveSma60[i]! >= 1.20),
  "vix9d/vix>=1.00": dates.map((_, i) => vix9d[i] !== null && vix[i] !== null && vix[i]! > 0 && vix9d[i]! / vix[i]! >= 1.00),
  "vix9d/vix>=1.10": dates.map((_, i) => vix9d[i] !== null && vix[i] !== null && vix[i]! > 0 && vix9d[i]! / vix[i]! >= 1.10),
  "vix9d/vix>=1.15": dates.map((_, i) => vix9d[i] !== null && vix[i] !== null && vix[i]! > 0 && vix9d[i]! / vix[i]! >= 1.15),
  "cor1m/sma60>=1.25": dates.map((_, i) => cor1m[i] !== null && cor1mSma60[i] !== null && cor1m[i]! / cor1mSma60[i]! >= 1.25),
  "cor1m/sma60>=1.35": dates.map((_, i) => cor1m[i] !== null && cor1mSma60[i] !== null && cor1m[i]! / cor1mSma60[i]! >= 1.35),
  "cor1m>=40": dates.map((_, i) => cor1m[i] !== null && cor1m[i]! >= 40),
  "cor3m/sma60>=1.20": dates.map((_, i) => cor3m[i] !== null && cor3mSma60[i] !== null && cor3m[i]! / cor3mSma60[i]! >= 1.20),
  "vxn/sma60>=1.20": dates.map((_, i) => vxn[i] !== null && vxnSma60[i] !== null && vxn[i]! / vxnSma60[i]! >= 1.20),
  "vxn-vix>=8": dates.map((_, i) => vxn[i] !== null && vix[i] !== null && vxn[i]! - vix[i]! >= 8),
  "rvx/sma60>=1.20": dates.map((_, i) => rvx[i] !== null && rvxSma60[i] !== null && rvx[i]! / rvxSma60[i]! >= 1.20),
  "sox<sma63": dates.map((_, i) => sox[i] !== null && soxSma63[i] !== null && sox[i]! < soxSma63[i]!),
  "sox_ret1<=-3%": dates.map((_, i) => soxRet1[i] !== null && soxRet1[i]! <= -3.0),
  "sox_ret5<=-5%": dates.map((_, i) => soxRet5[i] !== null && soxRet5[i]! <= -5.0),
  "nt_prior<sma63": dates.map((_, i) => ntPrior[i] !== null && ntPriorSma63[i] !== null && ntPrior[i]! < ntPriorSma63[i]!),
  "nt_prior_ret5<=-2%": dates.map((_, i) => ntPriorRet5[i] !== null && ntPriorRet5[i]! <= -2.0),
  "nt_same_ret5<=-2%": dates.map((_, i) => ntSameRet5[i] !== null && ntSameRet5[i]! <= -2.0),
  "rsp_spy<sma63": dates.map((_, i) => rspSpy[i] !== null && rspSpySma63[i] !== null && rspSpy[i]! < rspSpySma63[i]!),
  "rsp_spy_ret20<=-3%": dates.map((_, i) => rspSpyRet20[i] !== null && rspSpyRet20[i]! <= -3.0),
  "sphb_splv<sma63": dates.map((_, i) => sphbSplv[i] !== null && sphbSplvSma63[i] !== null && sphbSplv[i]! < sphbSplvSma63[i]!),
  "sphb_splv_ret20<=-5%": dates.map((_, i) => sphbSplvRet20[i] !== null && sphbSplvRet20[i]! <= -5.0),
  "nvi/sma60>=1.20": dates.map((_, i) => nvi[i] !== null && nviSma60[i] !== null && nvi[i]! / nviSma60[i]! >= 1.20),
  "nvi>=28": dates.map((_, i) => nvi[i] !== null && nvi[i]! >= 28),
  "nvi-vix>=5": dates.map((_, i) => nvi[i] !== null && vix[i] !== null && nvi[i]! - vix[i]! >= 5),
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

// Precompute reference V5-Opt targets once
const refTargets: (V5OptAllocation | null)[] = [];
{
  let refTarget: V5OptAllocation | null = null;
  let wait = 0;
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
      const shock = prevAtr != null && prevAtr > 0 && close < ema7[i]! && closes[i - 1]! - close >= 2 * prevAtr;
      const currentVix = vix[i], currentCredit = credit[i];
      let peakVix = 0;
      if (i >= 10 && currentVix !== null) {
        for (let j = i - 9; j <= i; j++) peakVix = Math.max(peakVix, vix[j] ?? 0);
      }
      const creditOk = currentCredit === null || credit63[i] === null || currentCredit >= credit63[i]!;
      const vixRec = currentVix !== null && peakVix >= 28 && currentVix <= peakVix * 0.85 && above20;
      const rsiRec = above20 && creditOk && rsi14[i] !== null && rsi14[i]! < 45 &&
        rsi14[i - 3] != null && rsi14[i]! > rsi14[i - 3]!;
      const recovery = vixRec || rsiRec;
      const down = direction[i]!.confirmed === "down";
      const up = direction[i]!.confirmed === "up";
      const vixSpike = below20 && currentVix !== null && currentVix >= 18 &&
        vix20[i] !== null && vix20[i]! > 0 && currentVix / vix20[i]! >= 1.2;
      const highRv = below20 && i >= 5 && rv5(closes, i) >= 28;
      const elevated = !recovery && (vixSpike || highRv ||
        (down && below20 && (highAtr || (currentVix !== null && currentVix >= 22))));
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
}

function runV5WithExtra(opts: { hold?: boolean[]; cap40?: boolean[]; zero?: boolean[] }): number[] {
  let target: V5OptAllocation | null = null;
  const out: number[] = [];
  for (let i = 0; i < dates.length; i++) {
    const rt = refTargets[i];
    if (rt === null) { out.push(0); continue; }
    const cap: V5OptAllocation = target ?? 0;
    const blkSma: boolean = rt > cap && (rt === 40 || isInsideSma200RiskBand(sma200Bias[i]!));
    const blkVol = !blkSma && rt > cap && volStress[i] === true;
    const blkExtra = !blkSma && !blkVol && rt > cap && opts.hold?.[i] === true;
    let nextTarget: V5OptAllocation = (blkSma || blkVol || blkExtra) ? cap : rt;
    if (opts.cap40?.[i] === true && nextTarget > 40) nextTarget = 40;
    if (opts.zero?.[i] === true) nextTarget = 0;
    target = nextTarget;
    out.push(target);
  }
  return out;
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

const prodObs = buildV5OptContext(bars, { vix: aux.vix, credit: creditJson.values, vvix: volJson.vvix, vix3m: volJson.vix3m });
const baseTargets = runV5WithExtra({});
let diffs = 0;
for (let i = sFull; i < eFull; i++) if (baseTargets[i] !== (prodObs[i]!.target ?? 0)) diffs++;
console.log(`V5-Opt parity check: ${diffs} diffs across ${eFull - sFull} bars (${dates[sFull]}..${dates[eFull - 1]})`);

const baseRes = evalAll(baseTargets);
console.log(`Baseline : Ret=${baseRes.full.ret}% DD=${baseRes.full.dd}% Sharpe=${baseRes.full.sharpe} Cal=${baseRes.full.calmar} | P1=${baseRes.p1.ret}% P2=${baseRes.p2.ret}% P3=${baseRes.p3.ret}%`);

function runMode(title: string, mode: "hold" | "cap40" | "zero") {
  console.log(`\n=== ${title} ===`);
  const rows: Array<{ name: string; act: number; res: ReturnType<typeof evalAll> }> = [];
  for (const [name, mask] of Object.entries(candidateMasks)) {
    const active = mask.slice(sFull).filter(Boolean).length;
    if (active === 0) continue;
    const act = Number(((100 * active) / (eFull - sFull)).toFixed(1));
    const res = evalAll(runV5WithExtra({ [mode]: mask }));
    rows.push({ name, act, res });
  }
  rows.sort((a, b) => b.res.full.calmar - a.res.full.calmar);
  for (const r of rows) {
    const dRet = (r.res.full.ret - baseRes.full.ret).toFixed(2);
    const dDd = (r.res.full.dd - baseRes.full.dd).toFixed(2);
    const dCal = (r.res.full.calmar - baseRes.full.calmar).toFixed(3);
    console.log(
      `${r.name.padEnd(22)} act=${String(r.act).padStart(4)}% | Ret=${String(r.res.full.ret).padStart(7)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) | DD=${String(r.res.full.dd).padStart(6)}% (${Number(dDd) >= 0 ? "+" : ""}${dDd}) | Cal=${r.res.full.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | P1=${r.res.p1.ret}% P2=${r.res.p2.ret}% P3=${r.res.p3.ret}%`
    );
  }
  return rows;
}

const holdRows = runMode("V5-OPT MODE A: HOLD GATE (BLOCK INCREASES)", "hold");
const cap40Rows = runMode("V5-OPT MODE B: CAP AT 40% WHEN ACTIVE", "cap40");
const zeroRows = runMode("V5-OPT MODE C: PAUSE AT 0% WHEN ACTIVE", "zero");

mkdirSync("research/pro-trader-indicators/output", { recursive: true });
writeFileSync(
  "research/pro-trader-indicators/output/v5_opt_results.json",
  JSON.stringify({ baseRes, holdRows, cap40Rows, zeroRows }, null, 2),
);
console.log("\nSaved research/pro-trader-indicators/output/v5_opt_results.json");
