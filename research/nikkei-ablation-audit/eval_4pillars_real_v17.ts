/**
 * Exact 4-Pillar (Derivatives, Credit, Corporate Bonds, US Dollar)
 * Evaluation, Redundancy/Reverse Audit, and Combination Optimization
 * on the user's REAL IndexedDB Multi-Strategy 10-Day v17 Account (+447.76%).
 *
 * Strictly causal (obs_date < nikkei_date, max 10-day stale gap).
 * Evaluates across Full (2,024d: 2018-08-10..2026-12-02) and trailing 500d / 250d / 128d.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import { NO_REBOUND_POSITION_OVERLAY_OPTIONS } from "../../lib/analysis/sma-position-overlay";
import type { MarketBar } from "../../lib/market/types";

const profile = JSON.parse(
  readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"),
)[0];
const bars: MarketBar[] = profile.series.bars;
const startIdx = bars.findIndex((b) => b.time === profile.startTime);
const decIdxs = profile.snapshots.map((s: { decisionIndex: number }) => s.decisionIndex);

// 1. Exact production v17 replay (+447.76%)
const prodV17 = buildStrategyCycleRollingReport(
  bars,
  profile.snapshots,
  bars.length - startIdx,
  profile.screeningWindow,
  { ...profile.settings, positionOverlay: NO_REBOUND_POSITION_OVERLAY_OPTIONS },
  decIdxs,
);
const diag = prodV17.dayDiagnostics ?? [];
const evalDates = diag.map((d) => d.time);
const barIdxByTime = new Map(bars.map((b, i) => [b.time, i]));
const evalCloses = evalDates.map((t) => bars[barIdxByTime.get(t)!]!.close);
const baseTargets = diag.map((d) => d.target);

// 2. Load raw external series (strictly causal alignment: obs_date < eval_date, max 10d stale)
function loadYahooCsv(path: string, preferAdj = true): Array<{ date: string; value: number }> {
  const lines = readFileSync(path, "utf8").trim().split(/\r?\n/);
  const headers = lines[0]!.split(",");
  const colIdx = preferAdj && headers.includes("Adj Close")
    ? headers.indexOf("Adj Close")
    : headers.indexOf("Close");
  const byDate = new Map<string, number>();
  for (const line of lines.slice(1)) {
    const parts = line.split(",");
    const d = parts[0]?.trim() ?? "";
    const v = Number(parts[colIdx]);
    if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(v) && v > 0) byDate.set(d, v);
  }
  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({ date, value }));
}

function ratioSeries(
  num: Array<{ date: string; value: number }>,
  den: Array<{ date: string; value: number }>,
): Array<{ date: string; value: number }> {
  const denMap = new Map(den.map((r) => [r.date, r.value]));
  const out: Array<{ date: string; value: number }> = [];
  for (const r of num) {
    const dv = denMap.get(r.date);
    if (dv && dv > 0) out.push({ date: r.date, value: r.value / dv });
  }
  return out;
}

function alignPrior(dates: readonly string[], series: readonly { date: string; value: number }[], maxStaleDays = 10): (number | null)[] {
  let cursor = -1;
  return dates.map((d) => {
    while (cursor + 1 < series.length && series[cursor + 1]!.date < d) cursor++;
    if (cursor < 0) return null;
    const ageDays = (Date.parse(d) - Date.parse(series[cursor]!.date)) / 86_400_000;
    return ageDays <= maxStaleDays ? series[cursor]!.value : null;
  });
}

function rollingMean(vals: readonly (number | null)[], win: number, minSamples: number): (number | null)[] {
  let sum = 0, cnt = 0;
  return vals.map((v, i) => {
    if (v !== null) { sum += v; cnt++; }
    const exp = vals[i - win];
    if (exp != null) { sum -= exp; cnt--; }
    return cnt >= minSamples ? sum / cnt : null;
  });
}

function roc(vals: readonly (number | null)[], lag: number): (number | null)[] {
  return vals.map((v, i) => {
    const prev = i >= lag ? vals[i - lag] : null;
    return v !== null && prev != null && prev > 0 ? v / prev - 1 : null;
  });
}

const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const credJson = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));

const vixRaw: Array<{ date: string; value: number }> = aux.vix;
const vvixRaw: Array<{ date: string; value: number }> = volJson.vvix;
const vix3mRaw: Array<{ date: string; value: number }> = volJson.vix3m;
const hygIefRaw: Array<{ date: string; value: number }> = credJson.values;

const skewRaw = loadYahooCsv("research/nikkei-credit-dollar-derivatives/data/raw/skew.csv", false);
const lqdRaw = loadYahooCsv("research/nikkei-credit-dollar-derivatives/data/raw/lqd.csv", true);
const hygRaw = loadYahooCsv("research/nikkei-credit-dollar-derivatives/data/raw/hyg.csv", true);
const iefRaw = loadYahooCsv("research/nikkei-credit-dollar-derivatives/data/raw/ief.csv", true);
const shyRaw = loadYahooCsv("research/nikkei-credit-dollar-derivatives/data/raw/shy.csv", true);
const embRaw = loadYahooCsv("research/nikkei-credit-dollar-derivatives/data/raw/emb.csv", true);
const dxyRaw = loadYahooCsv("research/nikkei-100-indicators/data/raw_factors/dxy.csv", false);
const usdjpyRaw = loadYahooCsv("research/nikkei-100-indicators/data/raw_factors/usdjpy.csv", false);
const moveRaw = loadYahooCsv("research/nikkei-100-indicators/data/raw_factors/move.csv", false);

// Align over ALL bars so rolling windows (SMA60/63, 20d ROC) have full warmup before startIdx
const allDates = bars.map((b) => b.time);
const aVix = alignPrior(allDates, vixRaw);
const aVixTerm = alignPrior(allDates, ratioSeries(vixRaw, vix3mRaw));
const aVvix = alignPrior(allDates, vvixRaw);
const aSkew = alignPrior(allDates, skewRaw);
const aMove = alignPrior(allDates, moveRaw);
const aHygIef = alignPrior(allDates, hygIefRaw);
const aHygShy = alignPrior(allDates, ratioSeries(hygRaw, shyRaw));
const aHygLqd = alignPrior(allDates, ratioSeries(hygRaw, lqdRaw));
const aLqdIef = alignPrior(allDates, ratioSeries(lqdRaw, iefRaw));
const aEmbIef = alignPrior(allDates, ratioSeries(embRaw, iefRaw));
const aDxy = alignPrior(allDates, dxyRaw);
const aUsdJpy = alignPrior(allDates, usdjpyRaw);

const vvixSma60 = rollingMean(aVvix, 60, 30);
const hygIefSma63 = rollingMean(aHygIef, 63, 30);
const hygLqdSma63 = rollingMean(aHygLqd, 63, 30);
const lqdIefSma63 = rollingMean(aLqdIef, 63, 30);
const dxySma50 = rollingMean(aDxy, 50, 25);

const moveRoc20 = roc(aMove, 20);
const hygIefRoc20 = roc(aHygIef, 20);
const hygShyRoc20 = roc(aHygShy, 20);
const hygLqdRoc20 = roc(aHygLqd, 20);
const lqdIefRoc20 = roc(aLqdIef, 20);
const embIefRoc20 = roc(aEmbIef, 20);
const dxyRoc20 = roc(aDxy, 20);
const yenRoc5 = roc(aUsdJpy, 5);

// Stress flags (true = stress / risk-off) aligned to evalDates
const sliceEval = (arr: boolean[]) => evalDates.map((t) => arr[barIdxByTime.get(t)!]!);

const stVixTerm100 = sliceEval(aVixTerm.map((v) => v !== null && v >= 1.0));
const stVixTerm105 = sliceEval(aVixTerm.map((v) => v !== null && v >= 1.05));
const stVvix115 = sliceEval(aVvix.map((v) => v !== null && v >= 115));
const stVvixSpike = sliceEval(aVvix.map((v, i) => v !== null && vvixSma60[i] !== null && v / vvixSma60[i]! >= 1.2));
const stSkew145 = sliceEval(aSkew.map((v) => v !== null && v >= 145));
const stMoveSpike = sliceEval(moveRoc20.map((v) => v !== null && v >= 0.25));

const stHygIef63 = sliceEval(aHygIef.map((v, i) => v !== null && hygIefSma63[i] !== null && v < hygIefSma63[i]!));
const stHygIefDrop3 = sliceEval(hygIefRoc20.map((v) => v !== null && v <= -0.03));
const stHygIefDrop2 = sliceEval(hygIefRoc20.map((v) => v !== null && v <= -0.02));
const stHygShyDrop25 = sliceEval(hygShyRoc20.map((v) => v !== null && v <= -0.025));
const stHygLqd63 = sliceEval(aHygLqd.map((v, i) => v !== null && hygLqdSma63[i] !== null && v < hygLqdSma63[i]!));
const stHygLqdDrop25 = sliceEval(hygLqdRoc20.map((v) => v !== null && v <= -0.025));
const stHygLqdDrop2 = sliceEval(hygLqdRoc20.map((v) => v !== null && v <= -0.02));
const stLqdIef63 = sliceEval(aLqdIef.map((v, i) => v !== null && lqdIefSma63[i] !== null && v < lqdIefSma63[i]!));
const stLqdIefDrop2 = sliceEval(lqdIefRoc20.map((v) => v !== null && v <= -0.02));
const stEmbIefDrop3 = sliceEval(embIefRoc20.map((v) => v !== null && v <= -0.03));

const stDxy50 = sliceEval(aDxy.map((v, i) => v !== null && dxySma50[i] !== null && v > dxySma50[i]!));
const stDxySpike3 = sliceEval(dxyRoc20.map((v) => v !== null && v >= 0.03));
const stDxySpike4 = sliceEval(dxyRoc20.map((v) => v !== null && v >= 0.04));
const stYenSurge = sliceEval(yenRoc5.map((v) => v !== null && v <= -0.025));

const andB = (...arrs: boolean[][]) => evalDates.map((_, i) => arrs.every((a) => a[i]!));
const voteB = (minCnt: number, ...arrs: boolean[][]) =>
  evalDates.map((_, i) => arrs.reduce((s, a) => s + (a[i] ? 1 : 0), 0) >= minCnt);

const SPECS: Array<{ id: string; group: string; stress: boolean[] }> = [
  // Pillar 1: Derivatives
  { id: "drv_vix_term_100", group: "1_Derivatives", stress: stVixTerm100 },
  { id: "drv_vix_term_105", group: "1_Derivatives", stress: stVixTerm105 },
  { id: "drv_vvix_115", group: "1_Derivatives", stress: stVvix115 },
  { id: "drv_vvix_sma60_120", group: "1_Derivatives", stress: stVvixSpike },
  { id: "drv_skew_145", group: "1_Derivatives", stress: stSkew145 },
  { id: "drv_move_spike25", group: "1_Derivatives", stress: stMoveSpike },
  // Pillar 2 & 3: Credit / Corporate Bonds
  { id: "bond_hyg_ief_sma63", group: "2_CorpBond_Credit", stress: stHygIef63 },
  { id: "bond_hyg_ief_drop3", group: "2_CorpBond_Credit", stress: stHygIefDrop3 },
  { id: "bond_hyg_shy_drop25", group: "2_CorpBond_Credit", stress: stHygShyDrop25 },
  { id: "bond_hyg_lqd_sma63", group: "2_CorpBond_Credit", stress: stHygLqd63 },
  { id: "bond_hyg_lqd_drop25", group: "2_CorpBond_Credit", stress: stHygLqdDrop25 },
  { id: "bond_lqd_ief_sma63", group: "2_CorpBond_Credit", stress: stLqdIef63 },
  { id: "bond_lqd_ief_drop2", group: "2_CorpBond_Credit", stress: stLqdIefDrop2 },
  { id: "bond_emb_ief_drop3", group: "2_CorpBond_Credit", stress: stEmbIefDrop3 },
  // Pillar 4: US Dollar
  { id: "usd_dxy_above_sma50", group: "3_USDollar", stress: stDxy50 },
  { id: "usd_dxy_spike3", group: "3_USDollar", stress: stDxySpike3 },
  { id: "usd_dxy_spike4", group: "3_USDollar", stress: stDxySpike4 },
  { id: "usd_yen_surge25", group: "3_USDollar", stress: stYenSurge },
  // Joint Confluences
  { id: "jnt_vvix_and_vix_term", group: "4_Joint", stress: andB(stVvixSpike, stVixTerm100) },
  { id: "jnt_dxy3_and_hyg63", group: "4_Joint", stress: andB(stDxySpike3, stHygIef63) },
  { id: "jnt_dxy3_and_hyg_drop3", group: "4_Joint", stress: andB(stDxySpike3, stHygIefDrop3) },
  { id: "jnt_dxy3_and_vix_term", group: "4_Joint", stress: andB(stDxySpike3, stVixTerm100) },
  { id: "jnt_dxy3_credit_vix", group: "4_Joint", stress: andB(stDxySpike3, stHygIef63, stVixTerm100) },
  { id: "jnt_dxy50_and_hyg_lqd", group: "4_Joint", stress: andB(stDxy50, stHygLqd63) },
  { id: "jnt_yen_and_vix_term", group: "4_Joint", stress: andB(stYenSurge, stVixTerm100) },
  { id: "jnt_yen_and_hyg_drop2", group: "4_Joint", stress: andB(stYenSurge, stHygIefDrop2) },
  { id: "jnt_vix_term_hyg_drop3", group: "4_Joint", stress: andB(stVixTerm100, stHygIefDrop3) },
  { id: "jnt_vix_term_lqd_drop2", group: "4_Joint", stress: andB(stVixTerm100, stLqdIefDrop2) },
  { id: "jnt_dual_credit", group: "4_Joint", stress: andB(stHygLqdDrop2, stLqdIefDrop2) },
  { id: "jnt_vix_term_and_move", group: "4_Joint", stress: andB(stVixTerm100, stMoveSpike) },
  { id: "jnt_vote_2of4", group: "4_Joint", stress: voteB(2, stVixTerm100, stHygIefDrop3, stLqdIefDrop2, stDxySpike3) },
  { id: "jnt_vote_3of4", group: "4_Joint", stress: voteB(3, stVixTerm100, stHygIefDrop3, stLqdIefDrop2, stDxySpike3) },
  { id: "jnt_vote_2of4_yen", group: "4_Joint", stress: voteB(2, stVixTerm100, stHygShyDrop25, stDxySpike3, stYenSurge) },
];

type Mode = "entry_gate" | "holding_add_veto" | "cap40" | "cap0_exit";
const comm = profile.settings.commissionRate ?? 0.0003;
const slip = profile.settings.slippageRate ?? 0.0002;
const fee = comm + slip;

function evalOverlay(stress: readonly boolean[] | null, mode: Mode) {
  const allocs = new Array<number>(evalDates.length);
  let prev = 0;
  for (let i = 0; i < evalDates.length; i++) {
    const raw = baseTargets[i]!;
    const st = stress ? stress[i]! : false;
    let next = raw;
    if (st) {
      if (mode === "entry_gate") next = Math.min(raw, prev);
      else if (mode === "holding_add_veto") next = prev > 1e-9 ? Math.min(raw, prev) : raw;
      else if (mode === "cap40") next = Math.min(raw, 0.4);
      else if (mode === "cap0_exit") next = 0;
    }
    allocs[i] = next;
    prev = next;
  }

  const measure = (days: number) => {
    const offset = Math.max(0, allocs.length - days);
    let eq = 1.0, curA = offset > 0 ? allocs[offset - 1]! : 0.0, peak = 1.0, maxDd = 0.0, fills = 0;
    for (let i = offset; i < allocs.length; i++) {
      if (i > offset) eq *= 1 + curA * (evalCloses[i]! / evalCloses[i - 1]! - 1);
      const des = allocs[i]!;
      const turn = Math.abs(des - curA);
      if (turn > 1e-9) { eq *= 1 - turn * fee; curA = des; fills++; }
      if (eq > peak) peak = eq;
      const dd = (eq / peak - 1) * 100;
      if (dd < maxDd) maxDd = dd;
    }
    const years = Math.max((allocs.length - offset) / 252, 1e-6);
    const ret = (eq - 1) * 100;
    const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
    const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
    return { ret: Number(ret.toFixed(2)), cagr: Number(cagr.toFixed(2)), dd: Number(maxDd.toFixed(2)), calmar: Number(calmar.toFixed(3)), fills };
  };
  return { full: measure(allocs.length), d500: measure(500), d250: measure(250), d128: measure(128) };
}

const base = evalOverlay(null, "entry_gate");
console.log(`=== Real Multi-Strategy v17 Baseline (exactUpdateReturn=${prodV17.updateReturn.toFixed(2)}%) ===`);
console.log("  Full(2024d):", base.full, "| 500d:", base.d500, "| 250d:", base.d250, "| 128d:", base.d128);

const modes: Mode[] = ["entry_gate", "holding_add_veto", "cap40", "cap0_exit"];
const summaryRows = [];

for (const spec of SPECS) {
  const stressPct = Number(((100 * spec.stress.filter(Boolean).length) / evalDates.length).toFixed(2));
  const byMode = modes.map((mode) => ({ mode, res: evalOverlay(spec.stress, mode) }));
  // Pick best mode by Calmar (tie-break by Full return)
  byMode.sort((a, b) => (b.res.full.calmar - a.res.full.calmar) || (b.res.full.ret - a.res.full.ret));
  const best = byMode[0]!;
  const dRet = Number((best.res.full.ret - base.full.ret).toFixed(2));
  const dDd = Number((best.res.full.dd - base.full.dd).toFixed(2));
  const dCal = Number((best.res.full.calmar - base.full.calmar).toFixed(3));
  const d500 = Number((best.res.d500.ret - base.d500.ret).toFixed(2));
  const d250 = Number((best.res.d250.ret - base.d250.ret).toFixed(2));
  const d128 = Number((best.res.d128.ret - base.d128.ret).toFixed(2));
  const tag = Math.abs(dRet) < 0.1 && Math.abs(dDd) < 0.05 ? "REDUNDANT" : dCal > 0.005 ? "HELPFUL  " : "REVERSE  ";
  summaryRows.push({
    id: spec.id,
    group: spec.group,
    stressPct,
    tag,
    bestMode: best.mode,
    full: best.res.full,
    dRet,
    dDd,
    dCal,
    d500,
    d250,
    d128,
    allWinNonNeg: dRet >= 0 && d500 >= 0 && d250 >= 0 && d128 >= 0,
  });
}

summaryRows.sort((a, b) => b.dCal - a.dCal || b.dRet - a.dRet);
console.log("\n=== All 33 Single & Joint 4-Pillar Indicators on Real v17 (+447.76%) ===");
for (const r of summaryRows) {
  console.log(
    `  [${r.tag}] ${r.id.padEnd(23)} | ${r.group.padEnd(17)} | st=${r.stressPct.toFixed(1).padStart(4)}% | ` +
    `${r.bestMode.padEnd(16)} | Full=${r.full.ret.toFixed(1).padStart(6)}% (${r.dRet >= 0 ? "+" : ""}${r.dRet.toFixed(1)}%) | ` +
    `DD=${r.full.dd.toFixed(2)}% (${r.dDd >= 0 ? "+" : ""}${r.dDd.toFixed(2)}%) | dCal=${r.dCal >= 0 ? "+" : ""}${r.dCal.toFixed(3)} | ` +
    `sub=[${r.d500 >= 0 ? "+" : ""}${r.d500.toFixed(1)}, ${r.d250 >= 0 ? "+" : ""}${r.d250.toFixed(1)}, ${r.d128 >= 0 ? "+" : ""}${r.d128.toFixed(1)}]${r.allWinNonNeg ? " *" : ""}`,
  );
}

// Test pairwise OR / AND combinations of top helpful candidates
const helpful = summaryRows.filter((r) => r.dCal > 0.005).slice(0, 6);
const specMap = new Map(SPECS.map((s) => [s.id, s.stress]));
console.log("\n=== Pairwise Combinations of Top Helpful Indicators (Real v17) ===");
const comboRows = [];
for (let i = 0; i < helpful.length; i++) {
  for (let j = i + 1; j < helpful.length; j++) {
    const a = helpful[i]!, b = helpful[j]!;
    const sA = specMap.get(a.id)!, sB = specMap.get(b.id)!;
    for (const op of ["OR", "AND"] as const) {
      const comb = evalDates.map((_, k) => (op === "OR" ? (sA[k]! || sB[k]!) : (sA[k]! && sB[k]!)));
      for (const mode of ["entry_gate", "cap0_exit", "cap40"] as Mode[]) {
        const res = evalOverlay(comb, mode);
        const dRet = Number((res.full.ret - base.full.ret).toFixed(2));
        const dDd = Number((res.full.dd - base.full.dd).toFixed(2));
        const dCal = Number((res.full.calmar - base.full.calmar).toFixed(3));
        const d500 = Number((res.d500.ret - base.d500.ret).toFixed(2));
        const d250 = Number((res.d250.ret - base.d250.ret).toFixed(2));
        const d128 = Number((res.d128.ret - base.d128.ret).toFixed(2));
        comboRows.push({
          name: `${a.id} ${op} ${b.id}`,
          mode,
          full: res.full,
          dRet,
          dDd,
          dCal,
          d500,
          d250,
          d128,
          allWinNonNeg: dRet >= 0 && d500 >= 0 && d250 >= 0 && d128 >= 0,
        });
      }
    }
  }
}
comboRows.sort((a, b) => b.dCal - a.dCal || b.dRet - a.dRet);
for (const c of comboRows.slice(0, 12)) {
  console.log(
    `  ${c.name.padEnd(48)} | ${c.mode.padEnd(10)} | Full=${c.full.ret.toFixed(1).padStart(6)}% (${c.dRet >= 0 ? "+" : ""}${c.dRet.toFixed(1)}%) | ` +
    `DD=${c.full.dd.toFixed(2)}% (${c.dDd >= 0 ? "+" : ""}${c.dDd.toFixed(2)}%) | dCal=${c.dCal >= 0 ? "+" : ""}${c.dCal.toFixed(3)} | ` +
    `sub=[${c.d500 >= 0 ? "+" : ""}${c.d500.toFixed(1)}, ${c.d250 >= 0 ? "+" : ""}${c.d250.toFixed(1)}, ${c.d128 >= 0 ? "+" : ""}${c.d128.toFixed(1)}]${c.allWinNonNeg ? " *" : ""}`,
  );
}

writeFileSync(
  "research/nikkei-ablation-audit/output/real_v17_4pillars.json",
  JSON.stringify({ baseline: base, exactUpdateReturn: prodV17.updateReturn, singlesAndJoints: summaryRows, topCombos: comboRows.slice(0, 20) }, null, 2),
);
