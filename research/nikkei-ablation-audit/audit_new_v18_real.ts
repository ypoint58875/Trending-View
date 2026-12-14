/**
 * Post-Adoption Exact Production Verification, Leave-One-Out Ablation (2.1),
 * and Combination Optimization (2.2) for New Cycle Validation v18
 * (`nikkei-cycle-skew-ig-v18`: SKEW >= 145 AND LQD/IEF < SMA63 cap0_exit)
 * on the user's REAL IndexedDB Multi-Strategy 10-Day Account (2,024 sessions).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  NO_REBOUND_POSITION_OVERLAY_OPTIONS,
} from "../../lib/analysis/sma-position-overlay";
import { buildSkewIgCreditStressMask, buildVvixSpikeMask } from "../../lib/analysis/vol-derivatives-risk";
import { buildV5OptContext } from "../../lib/analysis/v5-opt-context";
import type { MarketBar } from "../../lib/market/types";

const profile = JSON.parse(
  readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"),
)[0];
const bars: MarketBar[] = profile.series.bars;
const startIdx = bars.findIndex((b) => b.time === profile.startTime);
const decIdxs = profile.snapshots.map((s: { decisionIndex: number }) => s.decisionIndex);

const prodV17 = buildStrategyCycleRollingReport(
  bars, profile.snapshots, bars.length - startIdx, profile.screeningWindow,
  { ...profile.settings, positionOverlay: NO_REBOUND_POSITION_OVERLAY_OPTIONS }, decIdxs,
);
const prodV18 = buildStrategyCycleRollingReport(
  bars, profile.snapshots, bars.length - startIdx, profile.screeningWindow,
  { ...profile.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS }, decIdxs,
);

const barIdxByTime = new Map(bars.map((b, i) => [b.time, i]));
const comm = profile.settings.commissionRate ?? 0.0003;
const slip = profile.settings.slippageRate ?? 0.0002;
const fee = comm + slip;

function summarizeReport(rep: ReturnType<typeof buildStrategyCycleRollingReport>) {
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
        eq *= 1 + curA * (bars[bIdx]!.close / bars[prevIdx]!.close - 1);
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
    return { ret: Number(ret.toFixed(2)), cagr: Number(cagr.toFixed(2)), dd: Number(maxDd.toFixed(2)), calmar: Number(calmar.toFixed(3)), fills };
  };
  const entries: Record<string, number> = {};
  const exits: Record<string, number> = {};
  for (const d of diag) {
    if (d.entry) entries[d.entry] = (entries[d.entry] ?? 0) + 1;
    if (d.exit) exits[d.exit] = (exits[d.exit] ?? 0) + 1;
  }
  return {
    exactUpdateReturn: Number(rep.updateReturn.toFixed(2)),
    full: evalSub(diag.length),
    d500: evalSub(500),
    d250: evalSub(250),
    d128: evalSub(128),
    entries,
    exits,
  };
}

const s17 = summarizeReport(prodV17);
const s18 = summarizeReport(prodV18);
console.log("=== EXACT PRODUCTION COMPARISON ON REAL 10d ACCOUNT ===");
console.log("  v17:", JSON.stringify(s17));
console.log("  v18 (SKEW>=145 & LQD/IEF<SMA63):", JSON.stringify(s18));

// 2.1 & 2.2 Post-adoption ablation & further combination test on top of exact prodV18 timeline
const diag18 = prodV18.dayDiagnostics ?? [];
const evalDates = diag18.map((d) => d.time);
const evalCloses = evalDates.map((t) => bars[barIdxByTime.get(t)!]!.close);
const targets18 = diag18.map((d) => d.target);

const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const credJson = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const allDates = bars.map((b) => b.time);

const v5Obs = buildV5OptContext(bars, { vix: aux.vix, credit: credJson.values, vvix: volJson.vvix, vix3m: volJson.vix3m });
const vvixFull = buildVvixSpikeMask(allDates, volJson.vvix).mask;
const skewFull = buildSkewIgCreditStressMask(allDates, volJson.skew, volJson.igCredit);

// Helper to load Yahoo CSV for USD/JPY
function loadClose(path: string): Array<{ date: string; value: number }> {
  const lines = readFileSync(path, "utf8").trim().split(/\r?\n/);
  const cIdx = lines[0]!.split(",").indexOf("Close");
  return lines.slice(1).flatMap((l) => {
    const p = l.split(",");
    const v = Number(p[cIdx]);
    return /^\d{4}-\d{2}-\d{2}$/.test(p[0] ?? "") && Number.isFinite(v) && v > 0 ? [{ date: p[0]!, value: v }] : [];
  });
}
function alignPrior(dates: readonly string[], series: readonly { date: string; value: number }[]): (number | null)[] {
  let c = -1;
  return dates.map((d) => {
    while (c + 1 < series.length && series[c + 1]!.date < d) c++;
    return c < 0 || Date.parse(d) - Date.parse(series[c]!.date) > 10 * 86_400_000 ? null : series[c]!.value;
  });
}
const aYen = alignPrior(allDates, loadClose("research/nikkei-100-indicators/data/raw_factors/usdjpy.csv"));
const aVix = v5Obs.map((o) => o.vix);
const aVix3m = v5Obs.map((o) => o.vix3m ?? null);

const sliceEval = (arr: boolean[]) => evalDates.map((t) => arr[barIdxByTime.get(t)!]!);
const stVvix = sliceEval(vvixFull);
const stVixTerm100 = sliceEval(allDates.map((_, i) => aVix[i] !== null && aVix3m[i] !== null && aVix3m[i]! > 0 && aVix[i]! / aVix3m[i]! >= 1.0));
const stVixTerm105 = sliceEval(allDates.map((_, i) => aVix[i] !== null && aVix3m[i] !== null && aVix3m[i]! > 0 && aVix[i]! / aVix3m[i]! >= 1.05));
const stYenSurge = sliceEval(allDates.map((_, i) => i >= 5 && aYen[i] !== null && aYen[i - 5] !== null && aYen[i]! / aYen[i - 5]! - 1 <= -0.025));
const stV5Zero = sliceEval(v5Obs.map((o) => (o.target ?? 100) <= 0));
const stSkewOnly = sliceEval(skewFull.alignedSkew.map((v) => v !== null && v >= 145));
const stIgOnly = sliceEval(skewFull.alignedIgCredit.map((v, i) => {
  if (v === null) return false;
  let sum = 0, cnt = 0;
  for (let j = Math.max(0, i - 62); j <= i; j++) { const x = skewFull.alignedIgCredit[j]; if (x != null) { sum += x; cnt++; } }
  return cnt >= 30 && v < sum / cnt;
}));
const stYenVix = evalDates.map((_, i) => stYenSurge[i]! && stVixTerm100[i]!);
const stVvixIg = evalDates.map((_, i) => stVvix[i]! && stIgOnly[i]!);

function simOn(baseT: readonly number[], stress: readonly boolean[] | null, mode: "cap0_exit" | "entry_gate") {
  const allocs = new Array<number>(evalDates.length);
  let prev = 0;
  for (let i = 0; i < evalDates.length; i++) {
    const raw = baseT[i]!;
    const st = stress ? stress[i]! : false;
    const next = !st ? raw : mode === "cap0_exit" ? 0 : Math.min(raw, prev);
    allocs[i] = next;
    prev = next;
  }
  const m = (days: number) => {
    const offset = Math.max(0, allocs.length - days);
    let eq = 1.0, curA = offset > 0 ? allocs[offset - 1]! : 0.0, peak = 1.0, maxDd = 0.0, fills = 0;
    for (let i = offset; i < allocs.length; i++) {
      if (i > offset) eq *= 1 + curA * (evalCloses[i]! / evalCloses[i - 1]! - 1);
      const turn = Math.abs(allocs[i]! - curA);
      if (turn > 1e-9) { eq *= 1 - turn * fee; curA = allocs[i]!; fills++; }
      if (eq > peak) peak = eq;
      const dd = (eq / peak - 1) * 100;
      if (dd < maxDd) maxDd = dd;
    }
    const years = Math.max((allocs.length - offset) / 252, 1e-6);
    const ret = (eq - 1) * 100;
    const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
    return { ret: Number(ret.toFixed(2)), dd: Number(maxDd.toFixed(2)), calmar: Number((maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0).toFixed(3)), fills };
  };
  return { full: m(allocs.length), d500: m(500), d250: m(250), d128: m(128) };
}

// 2.1 Ablation of the 2 new components (SKEW>=145 vs LQD/IEF<SMA63 vs joint)
const targets17 = (prodV17.dayDiagnostics ?? []).map((d) => d.target);
console.log("\n=== 2.1 Component Ablation of New v18 (SKEW>=145 AND LQD/IEF<SMA63) ===");
const ablRows: Array<[string, ReturnType<typeof simOn>]> = [
  ["v17 (neither)", simOn(targets17, null, "cap0_exit")],
  ["ONLY SKEW >= 145 (drop LQD/IEF)", simOn(targets17, stSkewOnly, "cap0_exit")],
  ["ONLY LQD/IEF < SMA63 (drop SKEW)", simOn(targets17, stIgOnly, "cap0_exit")],
  ["BOTH: new v18 (exact prodV18)", simOn(targets18, null, "cap0_exit")],
];
for (const [name, r] of ablRows) {
  console.log(`  ${name.padEnd(36)} | Full=${r.full.ret.toFixed(1).padStart(6)}% (DD ${r.full.dd.toFixed(2)}%, Cal=${r.full.calmar.toFixed(3)}, F=${r.full.fills}) | 500d=${r.d500.ret.toFixed(1)}% | 250d=${r.d250.ret.toFixed(1)}% | 128d=${r.d128.ret.toFixed(1)}%`);
}

// 2.2 Further combinations layered ON TOP of exact new prodV18
console.log("\n=== 2.2 Further Combinations on Top of New Production v18 ===");
const comboTests: Array<[string, boolean[], "cap0_exit" | "entry_gate"]> = [
  ["v18 + (VVIX/SMA60>=1.20) cap0_exit", stVvix, "cap0_exit"],
  ["v18 + (VVIX/SMA60 & LQD/IEF) cap0_exit", stVvixIg, "cap0_exit"],
  ["v18 + (YenSurge & VIX/VIX3M) cap0_exit", stYenVix, "cap0_exit"],
  ["v18 + (VIX/VIX3M>=1.05) entry_gate", stVixTerm105, "entry_gate"],
  ["v18 + (V5-Opt 0% Gate) entry_gate", stV5Zero, "entry_gate"],
  ["v18 + (V5-Opt 0% Exit) cap0_exit", stV5Zero, "cap0_exit"],
];
const base18 = simOn(targets18, null, "cap0_exit");
for (const [name, st, mode] of comboTests) {
  const r = simOn(targets18, st, mode);
  const dRet = Number((r.full.ret - base18.full.ret).toFixed(1));
  const dDd = Number((r.full.dd - base18.full.dd).toFixed(2));
  const dCal = Number((r.full.calmar - base18.full.calmar).toFixed(3));
  console.log(
    `  ${name.padEnd(40)} | Full=${r.full.ret.toFixed(1).padStart(6)}% (${dRet >= 0 ? "+" : ""}${dRet.toFixed(1)}%) | ` +
    `DD=${r.full.dd.toFixed(2)}% (${dDd >= 0 ? "+" : ""}${dDd.toFixed(2)}%) | dCal=${dCal >= 0 ? "+" : ""}${dCal.toFixed(3)} | ` +
    `500d=${r.d500.ret.toFixed(1)}% | 250d=${r.d250.ret.toFixed(1)}% | 128d=${r.d128.ret.toFixed(1)}%`,
  );
}

writeFileSync(
  "research/nikkei-ablation-audit/output/new_v18_audit.json",
  JSON.stringify({ s17, s18 }, null, 2),
);
