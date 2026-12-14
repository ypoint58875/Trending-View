/**
 * Backtest & Full-Model Leave-One-Out Ablation / Combination Study:
 * Acutis Capital Macro Signals Candidates on Production Cycle Validation v18
 * (`nikkei-cycle-skew-ig-v18`) using the user's REAL IndexedDB Multi-Strategy
 * 10-Day Account (2,024+ sessions, 1,303 winners).
 *
 * Strictly causal:
 * - Daily US/FX/Commodity series aligned by strictly prior date (`obs.date < nikkeiDate`), max 7d staleness.
 * - Weekly FRED series (NFCI, WALCL) lagged by 7 calendar days for publication delay, max 21d staleness.
 * - Evaluated across Full saved interval and trailing 500 / 250 / 128 sessions.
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

const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const acutis: Record<string, Obs[]> = JSON.parse(
  readFileSync("research/acutis-macro-signals/data/processed/acutis_macro.json", "utf8"),
);

const macroFull = buildSkewIgCreditStressMask(allDates, volJson.skew, volJson.igCredit, volJson.vvix);
const igMean63 = alignedRollingMean(macroFull.alignedIgCredit, IG_CREDIT_SMA_PERIOD, IG_CREDIT_SMA_MIN_SAMPLES);
const igWeakMask = macroFull.alignedIgCredit.map((v, i) => v !== null && igMean63[i] !== null && v < igMean63[i]!);

function alignPrior(series: Obs[] | undefined, maxStaleDays = 7, pubLagDays = 0): NumericSeries {
  if (!series?.length) return allDates.map(() => null);
  let cursor = -1;
  const lagMs = pubLagDays * 86_400_000;
  const maxMs = maxStaleDays * 86_400_000;
  return allDates.map((d) => {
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
    const std = Math.sqrt(Math.max(0, sq / n - mean * mean));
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

const dgs2ChgZ = rollingZ(dgs2Chg126, 252, 120);
const acutisDefZ: NumericSeries = allDates.map((_, i) => {
  const parts: number[] = [];
  if (xluQqqZ[i] !== null) parts.push(xluQqqZ[i]!);
  if (cgZ[i] !== null) parts.push(-cgZ[i]!);
  if (tltZ[i] !== null) parts.push(tltZ[i]!);
  if (dgs2ChgZ[i] !== null) parts.push(dgs2ChgZ[i]!);
  return parts.length >= 3 ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
});

const candidateMasks: Record<string, boolean[]> = {
  "xlu_qqq_gt_sma63": allDates.map((_, i) => xluQqq[i] !== null && xluQqqSma63[i] !== null && xluQqq[i]! > xluQqqSma63[i]!),
  "xlu_qqq_z>=1.0": allDates.map((_, i) => xluQqqZ[i] !== null && xluQqqZ[i]! >= 1.0),
  "xlu_qqq_z>=1.5": allDates.map((_, i) => xluQqqZ[i] !== null && xluQqqZ[i]! >= 1.5),
  "xlu_qqq_mom20>=5%": allDates.map((_, i) => xluQqqMom20[i] !== null && xluQqqMom20[i]! >= 5.0),
  "xlu_spy_gt_sma63": allDates.map((_, i) => xluSpy[i] !== null && xluSpySma63[i] !== null && xluSpy[i]! > xluSpySma63[i]!),
  "xlu_spy_z>=1.5": allDates.map((_, i) => xluSpyZ[i] !== null && xluSpyZ[i]! >= 1.5),
  "copper_gold_lt_sma63": allDates.map((_, i) => cg[i] !== null && cgSma63[i] !== null && cg[i]! < cgSma63[i]!),
  "copper_gold_z<=-1.0": allDates.map((_, i) => cgZ[i] !== null && cgZ[i]! <= -1.0),
  "copper_gold_z<=-1.5": allDates.map((_, i) => cgZ[i] !== null && cgZ[i]! <= -1.5),
  "copper_gold_mom20<=-5%": allDates.map((_, i) => cgMom20[i] !== null && cgMom20[i]! <= -5.0),
  "tlt_gt_sma63": allDates.map((_, i) => tlt[i] !== null && tltSma63[i] !== null && tlt[i]! > tltSma63[i]!),
  "tlt_lt_sma63": allDates.map((_, i) => tlt[i] !== null && tltSma63[i] !== null && tlt[i]! < tltSma63[i]!),
  "tnx_chg63>=50bp": allDates.map((_, i) => tnxChg63[i] !== null && tnxChg63[i]! >= 0.5),
  "tnx_chg20>=35bp": allDates.map((_, i) => tnxChg20[i] !== null && tnxChg20[i]! >= 0.35),
  "dgs2_chg126>=75bp": allDates.map((_, i) => dgs2Chg126[i] !== null && dgs2Chg126[i]! >= 0.75),
  "curve_10y3m<0": allDates.map((_, i) => curve10_3[i] !== null && curve10_3[i]! < 0),
  "curve_10y2y<0": allDates.map((_, i) => curve10_2[i] !== null && curve10_2[i]! < 0),
  "nfci>0": allDates.map((_, i) => nfci[i] !== null && nfci[i]! > 0),
  "nfci_rising": allDates.map((_, i) => nfci[i] !== null && nfciSma60[i] !== null && nfci[i]! > nfciSma60[i]!),
  "walcl_yoy<0": allDates.map((_, i) => walclYoy[i] !== null && walclYoy[i]! < 0),
  "walcl_13w<0": allDates.map((_, i) => walcl13w[i] !== null && walcl13w[i]! < 0),
  "usdjpy_drop5<=-2%": allDates.map((_, i) => usdjpyMom5[i] !== null && usdjpyMom5[i]! <= -2.0),
  "usdjpy_drop10<=-3%": allDates.map((_, i) => usdjpyMom10[i] !== null && usdjpyMom10[i]! <= -3.0),
  "usdjpy_lt_sma63": allDates.map((_, i) => usdjpy[i] !== null && usdjpySma63[i] !== null && usdjpy[i]! < usdjpySma63[i]!),
  "dxy_spike>=1.03": allDates.map((_, i) => dxy[i] !== null && dxySma63[i] !== null && dxySma63[i]! > 0 && dxy[i]! / dxySma63[i]! >= 1.03),
  "acutis_def_z>=0.5": allDates.map((_, i) => acutisDefZ[i] !== null && acutisDefZ[i]! >= 0.5),
  "acutis_def_z>=1.0": allDates.map((_, i) => acutisDefZ[i] !== null && acutisDefZ[i]! >= 1.0),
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

// Baseline v18 & no-macro baseline
const baseV18 = summarizeReport(buildStrategyCycleRollingReport(
  baseBars, profile.snapshots, baseBars.length - startIdx, profile.screeningWindow,
  { ...profile.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS }, decIdxs,
));
const noMacro = runWithMask(allDates.map(() => false));

console.log(`=== CYCLE VALIDATION v18 REAL 10D ACCOUNT (${profile.startTime}..${baseBars.at(-1)!.time}, ${baseBars.length - startIdx} sessions) ===`);
console.log(`Prod v18 : Full=${baseV18.fullRet}% DD=${baseV18.dd}% Cal=${baseV18.calmar} Fills=${baseV18.fills} | 500d=${baseV18.d500Ret}% (DD ${baseV18.d500Dd}%) | 250d=${baseV18.d250Ret}% | 128d=${baseV18.d128Ret}%`);
console.log(`No Macro : Full=${noMacro.fullRet}% DD=${noMacro.dd}% Cal=${noMacro.calmar} Fills=${noMacro.fills} | 500d=${noMacro.d500Ret}% (DD ${noMacro.d500Dd}%) | 250d=${noMacro.d250Ret}% | 128d=${noMacro.d128Ret}%`);

// Mode A: Standalone Pause (replacing SKEW/VVIX+IG)
console.log("\n=== MODE A: STANDALONE PAUSE (REPLACING V18 SKEW/VVIX+IG) ===");
const standaloneRes: Array<{ name: string; activePct: number; m: Metrics }> = [];
for (const [name, mask] of Object.entries(candidateMasks)) {
  const act = Number(((100 * mask.slice(startIdx).filter(Boolean).length) / (allDates.length - startIdx)).toFixed(1));
  const m = runWithMask(mask);
  standaloneRes.push({ name, activePct: act, m });
}
standaloneRes.sort((a, b) => b.m.calmar - a.m.calmar);
for (const r of standaloneRes.slice(0, 15)) {
  const dCal = (r.m.calmar - baseV18.calmar).toFixed(3);
  console.log(
    `${r.name.padEnd(24)} act=${String(r.activePct).padStart(4)}% | Full=${String(r.m.fullRet).padStart(6)}% DD=${String(r.m.dd).padStart(6)}% Cal=${r.m.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal} vs v18) | 500d=${r.m.d500Ret}% 250d=${r.m.d250Ret}% 128d=${r.m.d128Ret}%`
  );
}

// Mode B: Additive Pause (v18 SKEW/VVIX+IG  OR  Acutis Candidate)
console.log("\n=== MODE B: ADDITIVE PAUSE (V18 MACRO  OR  ACUTIS CANDIDATE) ===");
const additiveOrRes: Array<{ name: string; extraDays: number; m: Metrics }> = [];
for (const [name, mask] of Object.entries(candidateMasks)) {
  const combined = allDates.map((_, i) => Boolean(macroFull.mask[i] || mask[i]));
  const extraDays = combined.slice(startIdx).filter((v, idx) => v && !macroFull.mask[startIdx + idx]).length;
  const m = runWithMask(combined);
  additiveOrRes.push({ name, extraDays, m });
}
additiveOrRes.sort((a, b) => b.m.calmar - a.m.calmar);
for (const r of additiveOrRes.slice(0, 15)) {
  const dRet = (r.m.fullRet - baseV18.fullRet).toFixed(2);
  const dCal = (r.m.calmar - baseV18.calmar).toFixed(3);
  console.log(
    `${r.name.padEnd(24)} +${String(r.extraDays).padStart(4)}d | Full=${String(r.m.fullRet).padStart(6)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) DD=${String(r.m.dd).padStart(6)}% Cal=${r.m.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | 500d=${r.m.d500Ret}% 250d=${r.m.d250Ret}% 128d=${r.m.d128Ret}%`
  );
}

// Mode C: Additive Confirming Pause (v18 MACRO  OR  (Acutis Candidate AND LQD/IEF < SMA63))
console.log("\n=== MODE C: ADDITIVE WITH IG CREDIT CONFIRMATION (V18 MACRO  OR  (ACUTIS AND IG<SMA63)) ===");
const additiveIgRes: Array<{ name: string; extraDays: number; m: Metrics }> = [];
for (const [name, mask] of Object.entries(candidateMasks)) {
  const combined = allDates.map((_, i) => Boolean(macroFull.mask[i] || (mask[i] && igWeakMask[i])));
  const extraDays = combined.slice(startIdx).filter((v, idx) => v && !macroFull.mask[startIdx + idx]).length;
  const m = runWithMask(combined);
  additiveIgRes.push({ name, extraDays, m });
}
additiveIgRes.sort((a, b) => b.m.calmar - a.m.calmar);
for (const r of additiveIgRes.slice(0, 15)) {
  const dRet = (r.m.fullRet - baseV18.fullRet).toFixed(2);
  const dCal = (r.m.calmar - baseV18.calmar).toFixed(3);
  console.log(
    `${r.name.padEnd(24)} +${String(r.extraDays).padStart(4)}d | Full=${String(r.m.fullRet).padStart(6)}% (${Number(dRet) >= 0 ? "+" : ""}${dRet}) DD=${String(r.m.dd).padStart(6)}% Cal=${r.m.calmar.toFixed(3)} (${Number(dCal) >= 0 ? "+" : ""}${dCal}) | 500d=${r.m.d500Ret}% 250d=${r.m.d250Ret}% 128d=${r.m.d128Ret}%`
  );
}

mkdirSync("research/acutis-macro-signals/output", { recursive: true });
writeFileSync(
  "research/acutis-macro-signals/output/cycle_v18_results.json",
  JSON.stringify({ baseV18, noMacro, standaloneRes, additiveOrRes, additiveIgRes }, null, 2),
);
console.log("\nSaved research/acutis-macro-signals/output/cycle_v18_results.json");
