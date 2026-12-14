/**
 * Backtest Study: Real Institutional Trader Indicators on Production Cycle Validation v18
 * (`nikkei-cycle-skew-ig-v18`) using the user's REAL IndexedDB Multi-Strategy 10-Day Account.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  SmaPositionOverlay,
} from "../../lib/analysis/sma-position-overlay";
import {
  alignedRollingMean,
  buildSkewIgCreditStressMask,
  IG_CREDIT_SMA_MIN_SAMPLES,
  IG_CREDIT_SMA_PERIOD,
} from "../../lib/analysis/vol-derivatives-risk";
import { alignPriorTrendSeries } from "../../lib/analysis/trend-panels";
import type { NumericSeries } from "../../lib/analysis/indicators";
import type { MarketBar } from "../../lib/market/types";

interface Obs { date: string; value: number; }

const profile = JSON.parse(
  readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"),
)[0];
const baseBars: MarketBar[] = profile.series.bars;
const startIdx = baseBars.findIndex((b) => b.time === profile.startTime);
const decIdxs: number[] = profile.snapshots.map((s: { decisionIndex: number }) => s.decisionIndex);
const comm = profile.settings.commissionRate ?? 0.0003;
const slip = profile.settings.slippageRate ?? 0.0002;
const fee = comm + slip;
const barIdxByTime = new Map(baseBars.map((b, i) => [b.time, i]));
const allDates = baseBars.map((b) => b.time);
const closes = baseBars.map((b) => b.close);

const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const pro: Record<string, Obs[]> = JSON.parse(
  readFileSync("research/pro-trader-indicators/data/processed/pro_indicators.json", "utf8"),
);

const vix = alignPriorTrendSeries(allDates, aux.vix);
const macroFull = buildSkewIgCreditStressMask(allDates, volJson.skew, volJson.igCredit, volJson.vvix);
const igMean63 = alignedRollingMean(macroFull.alignedIgCredit, IG_CREDIT_SMA_PERIOD, IG_CREDIT_SMA_MIN_SAMPLES);
const igWeakMask = macroFull.alignedIgCredit.map((v, i) => v !== null && igMean63[i] !== null && v < igMean63[i]!);

function alignSeries(series: Obs[] | undefined, allowSameDay = false, maxStaleDays = 7): NumericSeries {
  if (!series?.length) return allDates.map(() => null);
  let cursor = -1;
  const maxMs = maxStaleDays * 86_400_000;
  return allDates.map((d) => {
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
const topixSame = alignSeries(pro.topix_etf, true);
const ntSame: NumericSeries = allDates.map((_, i) =>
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
  "move>=120": allDates.map((_, i) => move[i] !== null && move[i]! >= 120),
  "move/sma60>=1.15": allDates.map((_, i) => move[i] !== null && moveSma60[i] !== null && move[i]! / moveSma60[i]! >= 1.15),
  "move/sma60>=1.20": allDates.map((_, i) => move[i] !== null && moveSma60[i] !== null && move[i]! / moveSma60[i]! >= 1.20),
  "vix9d/vix>=1.00": allDates.map((_, i) => vix9d[i] !== null && vix[i] !== null && vix[i]! > 0 && vix9d[i]! / vix[i]! >= 1.00),
  "vix9d/vix>=1.10": allDates.map((_, i) => vix9d[i] !== null && vix[i] !== null && vix[i]! > 0 && vix9d[i]! / vix[i]! >= 1.10),
  "vix9d/vix>=1.15": allDates.map((_, i) => vix9d[i] !== null && vix[i] !== null && vix[i]! > 0 && vix9d[i]! / vix[i]! >= 1.15),
  "cor1m/sma60>=1.25": allDates.map((_, i) => cor1m[i] !== null && cor1mSma60[i] !== null && cor1m[i]! / cor1mSma60[i]! >= 1.25),
  "cor1m/sma60>=1.35": allDates.map((_, i) => cor1m[i] !== null && cor1mSma60[i] !== null && cor1m[i]! / cor1mSma60[i]! >= 1.35),
  "cor1m>=40": allDates.map((_, i) => cor1m[i] !== null && cor1m[i]! >= 40),
  "cor3m/sma60>=1.20": allDates.map((_, i) => cor3m[i] !== null && cor3mSma60[i] !== null && cor3m[i]! / cor3mSma60[i]! >= 1.20),
  "vxn/sma60>=1.20": allDates.map((_, i) => vxn[i] !== null && vxnSma60[i] !== null && vxn[i]! / vxnSma60[i]! >= 1.20),
  "vxn-vix>=8": allDates.map((_, i) => vxn[i] !== null && vix[i] !== null && vxn[i]! - vix[i]! >= 8),
  "rvx/sma60>=1.20": allDates.map((_, i) => rvx[i] !== null && rvxSma60[i] !== null && rvx[i]! / rvxSma60[i]! >= 1.20),
  "sox<sma63": allDates.map((_, i) => sox[i] !== null && soxSma63[i] !== null && sox[i]! < soxSma63[i]!),
  "sox_ret1<=-3%": allDates.map((_, i) => soxRet1[i] !== null && soxRet1[i]! <= -3.0),
  "sox_ret5<=-5%": allDates.map((_, i) => soxRet5[i] !== null && soxRet5[i]! <= -5.0),
  "nt_prior<sma63": allDates.map((_, i) => ntPrior[i] !== null && ntPriorSma63[i] !== null && ntPrior[i]! < ntPriorSma63[i]!),
  "nt_prior_ret5<=-2%": allDates.map((_, i) => ntPriorRet5[i] !== null && ntPriorRet5[i]! <= -2.0),
  "nt_same_ret5<=-2%": allDates.map((_, i) => ntSameRet5[i] !== null && ntSameRet5[i]! <= -2.0),
  "rsp_spy<sma63": allDates.map((_, i) => rspSpy[i] !== null && rspSpySma63[i] !== null && rspSpy[i]! < rspSpySma63[i]!),
  "rsp_spy_ret20<=-3%": allDates.map((_, i) => rspSpyRet20[i] !== null && rspSpyRet20[i]! <= -3.0),
  "sphb_splv<sma63": allDates.map((_, i) => sphbSplv[i] !== null && sphbSplvSma63[i] !== null && sphbSplv[i]! < sphbSplvSma63[i]!),
  "sphb_splv_ret20<=-5%": allDates.map((_, i) => sphbSplvRet20[i] !== null && sphbSplvRet20[i]! <= -5.0),
  "nvi/sma60>=1.20": allDates.map((_, i) => nvi[i] !== null && nviSma60[i] !== null && nvi[i]! / nviSma60[i]! >= 1.20),
  "nvi>=28": allDates.map((_, i) => nvi[i] !== null && nvi[i]! >= 28),
  "nvi-vix>=5": allDates.map((_, i) => nvi[i] !== null && vix[i] !== null && nvi[i]! - vix[i]! >= 5),
};

interface Metrics {
  fullRet: number;
  cagr: number;
  dd: number;
  calmar: number;
  fills: number;
  d500Ret: number;
  d500Dd: number;
  d250Ret: number;
  d250Dd: number;
  d128Ret: number;
  d128Dd: number;
}

function summarizeReport(rep: ReturnType<typeof buildStrategyCycleRollingReport>): Metrics {
  const diag = rep.dayDiagnostics ?? [];
  const evalSub = (days: number) => {
    const slice = diag.slice(-days);
    let eq = 1.0, curA = 0.0, peak = 1.0, maxDd = 0.0, fills = 0;
    const offset = diag.length - slice.length;
    if (offset > 0) curA = diag[offset - 1]!.target;
    for (let i = 0; i < slice.length; i++) {
      const bIdx = barIdxByTime.get(slice[i]!.time)!;
      if (i > 0) {
        const prevIdx = barIdxByTime.get(slice[i - 1]!.time)!;
        eq *= 1 + curA * (baseBars[bIdx]!.close / baseBars[prevIdx]!.close - 1);
      }
      const turn = Math.abs(slice[i]!.target - curA);
      if (turn > 1e-9) { eq *= 1 - turn * fee; curA = slice[i]!.target; fills++; }
      if (eq > peak) peak = eq;
      const dd = (eq / peak - 1) * 100;
      if (dd < maxDd) maxDd = dd;
    }
    const years = Math.max(slice.length / 252, 1e-6);
    const ret = (eq - 1) * 100;
    const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
    const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
    return { ret, cagr, dd: maxDd, calmar, fills };
  };
  const full = evalSub(diag.length);
  const d500 = evalSub(500);
  const d250 = evalSub(250);
  const d128 = evalSub(128);
  return {
    fullRet: Number(full.ret.toFixed(2)),
    cagr: Number(full.cagr.toFixed(2)),
    dd: Number(full.dd.toFixed(2)),
    calmar: Number(full.calmar.toFixed(3)),
    fills: full.fills,
    d500Ret: Number(d500.ret.toFixed(2)),
    d500Dd: Number(d500.dd.toFixed(2)),
    d250Ret: Number(d250.ret.toFixed(2)),
    d250Dd: Number(d250.dd.toFixed(2)),
    d128Ret: Number(d128.ret.toFixed(2)),
    d128Dd: Number(d128.dd.toFixed(2)),
  };
}

function runWithMask(customMacroMask: boolean[]): Metrics {
  const barsCopy = [...baseBars];
  const warm = new SmaPositionOverlay(barsCopy, CYCLE_POSITION_OVERLAY_OPTIONS, 0, 1) as unknown as {
    features: { policy?: { skewIgExitStress?: boolean[] } };
  };
  warm.features.policy!.skewIgExitStress = customMacroMask;
  const rep = buildStrategyCycleRollingReport(
    barsCopy, profile.snapshots, barsCopy.length - startIdx, profile.screeningWindow,
    { ...profile.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS }, decIdxs,
  );
  return summarizeReport(rep);
}

const baseV18 = summarizeReport(buildStrategyCycleRollingReport(
  baseBars, profile.snapshots, baseBars.length - startIdx, profile.screeningWindow,
  { ...profile.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS }, decIdxs,
));

console.log(`=== CYCLE VALIDATION v18 REAL 10D ACCOUNT (${profile.startTime}..${baseBars.at(-1)!.time}) ===`);
console.log(`Prod v18 : Full=${baseV18.fullRet}% DD=${baseV18.dd}% Cal=${baseV18.calmar} Fills=${baseV18.fills} | 500d=${baseV18.d500Ret}% (DD ${baseV18.d500Dd}%) | 250d=${baseV18.d250Ret}% | 128d=${baseV18.d128Ret}%`);

// Mode B: Additive Pause (v18 MACRO  OR  Candidate)
console.log("\n=== MODE B: ADDITIVE PAUSE (V18 MACRO  OR  PRO CANDIDATE) ===");
const addOrRes: Array<{ name: string; extraDays: number; m: Metrics }> = [];
for (const [name, mask] of Object.entries(candidateMasks)) {
  const combined = allDates.map((_, i) => Boolean(macroFull.mask[i] || mask[i]));
  const extraDays = combined.slice(startIdx).filter((v, idx) => v && !macroFull.mask[startIdx + idx]).length;
  if (extraDays === 0) continue;
  const m = runWithMask(combined);
  addOrRes.push({ name, extraDays, m });
}
addOrRes.sort((a, b) => b.m.calmar - a.m.calmar);
for (const r of addOrRes) {
  const dRet = (r.m.fullRet - baseV18.fullRet).toFixed(2);
  const dCal = (r.m.calmar - baseV18.calmar).toFixed(3);
  console.log(
    `${r.name.padEnd(22)} +${String(r.extraDays).padStart(4)}d | Full=${String(r.m.fullRet).padStart(6)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) DD=${String(r.m.dd).padStart(6)}% Cal=${r.m.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | 500d=${r.m.d500Ret}% 250d=${r.m.d250Ret}% 128d=${r.m.d128Ret}%`
  );
}

// Mode C: Additive Confirming Pause (v18 MACRO  OR  (Candidate AND LQD/IEF < SMA63))
console.log("\n=== MODE C: ADDITIVE WITH IG CREDIT CONFIRMATION (V18 MACRO  OR  (PRO AND IG<SMA63)) ===");
const addIgRes: Array<{ name: string; extraDays: number; m: Metrics }> = [];
for (const [name, mask] of Object.entries(candidateMasks)) {
  const combined = allDates.map((_, i) => Boolean(macroFull.mask[i] || (mask[i] && igWeakMask[i])));
  const extraDays = combined.slice(startIdx).filter((v, idx) => v && !macroFull.mask[startIdx + idx]).length;
  if (extraDays === 0) continue;
  const m = runWithMask(combined);
  addIgRes.push({ name, extraDays, m });
}
addIgRes.sort((a, b) => b.m.calmar - a.m.calmar);
for (const r of addIgRes) {
  const dRet = (r.m.fullRet - baseV18.fullRet).toFixed(2);
  const dCal = (r.m.calmar - baseV18.calmar).toFixed(3);
  console.log(
    `${r.name.padEnd(22)} +${String(r.extraDays).padStart(4)}d | Full=${String(r.m.fullRet).padStart(6)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) DD=${String(r.m.dd).padStart(6)}% Cal=${r.m.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | 500d=${r.m.d500Ret}% 250d=${r.m.d250Ret}% 128d=${r.m.d128Ret}%`
  );
}

mkdirSync("research/pro-trader-indicators/output", { recursive: true });
writeFileSync(
  "research/pro-trader-indicators/output/cycle_v18_results.json",
  JSON.stringify({ baseV18, addOrRes, addIgRes }, null, 2),
);
console.log("\nSaved research/pro-trader-indicators/output/cycle_v18_results.json");
