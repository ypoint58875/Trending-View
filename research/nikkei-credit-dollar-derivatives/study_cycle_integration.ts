/**
 * Real Dynamic Rolling Cycle Validation (v17) Integration Study.
 *
 * Uses the exact production screening schedule (buildStrategyCycleRollingSchedule)
 * and exact production v17 rolling report (buildStrategyCycleRollingReport +
 * CYCLE_POSITION_OVERLAY_OPTIONS) across 2007-07-20 .. 2026-11-17.
 *
 * Tests 4 integration modes on the real rolling winner allocation timeline:
 *   1) entry_gate: block new buys & adds while stress fires (allow holds & exits)
 *   2) holding_add_veto: allow flat initial entries; only block adding to existing holdings
 *   3) cap40: cap portfolio allocation at 40% during stress
 *   4) cap0_exit: force flat 0% during stress
 */
import { readFileSync, writeFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import {
  buildStrategyCycleRollingReport,
  buildStrategyCycleRollingSchedule,
  type StrategyCycleSelectionSnapshot,
} from "../../lib/analysis/strategy-cycle-validation";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "../../lib/analysis/sma-position-overlay";
import { buildScreeningCandidates } from "../../lib/analysis/screening";
import { STRATEGIES } from "../../lib/analysis/strategies";
import type { MarketBar } from "../../lib/market/types";

const packed = deserialize(
  readFileSync("data/state/screening-engine/b01d2c1130f8fb431c37af86/bars.bin"),
);
const bars: MarketBar[] = unpackMarketBars(packed);

const masksPayload = JSON.parse(
  readFileSync("research/nikkei-credit-dollar-derivatives/data/processed/masks.json", "utf8"),
) as {
  dates: string[];
  meta: Record<string, { group: string; name: string; start_date: string }>;
  masks: Record<string, boolean[]>;
};

const sIdx = bars.findIndex((b) => b.time >= "2007-07-20");
const evaluationSessions = bars.length - sIdx;
const schedule = buildStrategyCycleRollingSchedule(bars, evaluationSessions, 10)!;
console.log(`Schedule: ${schedule.decisionIndexes.length} decision dates (${bars[sIdx]!.time}..${bars.at(-1)!.time})`);

const t0 = Date.now();
const stratById = new Map(STRATEGIES.map((s) => [s.id, s]));
const allCandidates = buildScreeningCandidates(["long", "short"], [], "1d");
const decisionIndexes = schedule.decisionIndexes;
const bestScore = new Float64Array(decisionIndexes.length).fill(-Infinity);
const bestCandIdx = new Int32Array(decisionIndexes.length).fill(0);

const feeRate = 0.0005;
function scoreWindow(target: readonly number[], endIdx: number): number {
  const startIdx = Math.max(1, endIdx - 9);
  let eq = 1.0;
  let alloc = 0.0;
  for (let i = startIdx; i <= endIdx; i++) {
    const desired = target[i] ?? 0;
    const turnover = Math.abs(desired - alloc);
    if (turnover > 1e-9) {
      eq *= 1.0 - turnover * feeRate;
      alloc = desired;
    }
    if (i < endIdx) {
      const ret = bars[i + 1]!.close / bars[i]!.close - 1.0;
      eq *= 1.0 + alloc * ret;
    }
  }
  return eq - 1.0;
}

for (let c = 0; c < allCandidates.length; c++) {
  const cand = allCandidates[c]!;
  const strat = stratById.get(cand.strategyId);
  if (!strat) continue;
  const target = strat.buildTarget(bars, cand.parameters);
  for (let j = 0; j < decisionIndexes.length; j++) {
    const sc = scoreWindow(target, decisionIndexes[j]!);
    if (sc > bestScore[j]!) {
      bestScore[j] = sc;
      bestCandIdx[j] = c;
    }
  }
}
console.log(`Stream-screened ${allCandidates.length} candidates across ${decisionIndexes.length} dates in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

const snapshots: StrategyCycleSelectionSnapshot[] = decisionIndexes.map((dIdx, j) => {
  const bestCand = allCandidates[bestCandIdx[j]!]!;
  const strat = stratById.get(bestCand.strategyId)!;
  return {
    decisionIndex: dIdx,
    decisionTime: bars[dIdx]!.time,
    screeningWindow: 10,
    plan: {
      strategyA: { strategyId: bestCand.strategyId, parameters: bestCand.parameters },
      strategyB: null,
      strategyAAllocation: 1,
      strategyBAllocation: 0,
    },
    fixedRelativeLongStrategy: null,
    label: strat.id,
  };
});

const baseReport = buildStrategyCycleRollingReport(
  bars,
  snapshots,
  evaluationSessions,
  10,
  {
    initialCash: 100_000,
    commissionRate: 0.0003,
    slippageRate: 0.0002,
    interval: "1d",
    executionPolicy: "hybrid",
    positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
  },
  schedule.decisionIndexes,
);

const barIdxByTime = new Map(bars.map((b, i) => [b.time, i]));
type Mode = "baseline" | "entry_gate" | "holding_add_veto" | "cap40" | "cap0_exit";

function replay(
  okMask: readonly boolean[] | null,
  mode: Mode,
  startDate: string,
  endDate: string,
) {
  const curve = (baseReport.dayDiagnostics ?? []).filter(
    (p) => p.time >= startDate && p.time <= endDate,
  );
  let eq = 1.0;
  let alloc = 0.0;
  let peak = 1.0;
  let maxDd = 0.0;
  let trades = 0;
  const dailyRets: number[] = [];

  for (let i = 0; i < curve.length; i++) {
    const pt = curve[i]!;
    const bIdx = barIdxByTime.get(pt.time)!;
    const rawTarget = pt.target;
    const ok = okMask ? okMask[bIdx]! : true;

    let desired = rawTarget;
    if (!ok) {
      if (mode === "entry_gate") {
        desired = Math.min(rawTarget, alloc);
      } else if (mode === "holding_add_veto") {
        desired = alloc > 1e-9 ? Math.min(rawTarget, alloc) : rawTarget;
      } else if (mode === "cap40") {
        desired = Math.min(rawTarget, 0.4);
      } else if (mode === "cap0_exit") {
        desired = 0.0;
      }
    }

    const prevEq = eq;
    if (i > 0) {
      const prevBar = bars[barIdxByTime.get(curve[i - 1]!.time)!]!;
      const curBar = bars[bIdx]!;
      eq *= 1.0 + alloc * (curBar.close / prevBar.close - 1.0);
    }
    const turnover = Math.abs(desired - alloc);
    if (turnover > 1e-9) {
      eq *= 1.0 - turnover * feeRate;
      alloc = desired;
      trades++;
    }
    if (i > 0) dailyRets.push(eq / prevEq - 1.0);
    if (eq > peak) peak = eq;
    const dd = (eq / peak - 1.0) * 100.0;
    if (dd < maxDd) maxDd = dd;
  }

  const years = Math.max(curve.length / 252, 1e-6);
  const cagr = (Math.pow(eq, 1 / years) - 1.0) * 100.0;
  const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
  const meanR = dailyRets.reduce((a, b) => a + b, 0) / Math.max(dailyRets.length, 1);
  const stdR = Math.sqrt(
    dailyRets.reduce((a, b) => a + (b - meanR) ** 2, 0) / Math.max(dailyRets.length, 1),
  );
  const sharpe = stdR > 1e-9 ? (meanR * 252) / (stdR * Math.sqrt(252)) : 0;
  return {
    cagr: Number(cagr.toFixed(2)),
    maxDd: Number(maxDd.toFixed(2)),
    calmar: Number(calmar.toFixed(3)),
    sharpe: Number(sharpe.toFixed(3)),
    trades,
  };
}

// Build combined VVIX + VIX/VIX3M masks in addition to top candidates
const mVvix = masksPayload.masks["drv_vvix_no_spike"]!;
const mVixTerm = masksPayload.masks["drv_vix_term_calm"]!;
const extraMasks: Record<string, boolean[]> = {
  "combo_vvix_and_vix_term": mVvix.map((v, i) => v || mVixTerm[i]!), // stress only when BOTH fire
  "combo_vvix_or_vix_term": mVvix.map((v, i) => v && mVixTerm[i]!),  // stress when EITHER fires
};

const CANDIDATES = [
  "drv_vvix_no_spike",
  "drv_vix_term_calm",
  "drv_vvix_calm",
  "combo_vvix_and_vix_term",
  "combo_vvix_or_vix_term",
  "jnt_vix_term_hyg_drop",
  "jnt_vote_2of4_stress",
  "jnt_dxy3_and_hyg_drop",
  "jnt_dxy3_and_vix_term",
  "jnt_yen_and_vix_term",
  "bond_hyg_lqd_no_drop",
  "bond_hyg_shy_no_drop",
  "bond_lqd_ief_no_drop",
];

const periods = [
  { key: "full", s: "2007-07-20", e: "2026-11-17" },
  { key: "p1", s: "2007-07-20", e: "2015-12-31" },
  { key: "p2", s: "2016-01-01", e: "2021-12-31" },
  { key: "p3", s: "2022-01-01", e: "2026-11-17" },
] as const;

const baseByPeriod = Object.fromEntries(
  periods.map((p) => [p.key, replay(null, "baseline", p.s, p.e)]),
);
console.log("Real Rolling v17 Baseline:", JSON.stringify(baseByPeriod));

const modes: Mode[] = ["entry_gate", "holding_add_veto", "cap40", "cap0_exit"];
const rows = [];

for (const cid of CANDIDATES) {
  const mask = extraMasks[cid] ?? masksPayload.masks[cid]!;
  for (const mode of modes) {
    const full = replay(mask, mode, "2007-07-20", "2026-11-17");
    const p1 = replay(mask, mode, "2007-07-20", "2015-12-31");
    const p2 = replay(mask, mode, "2016-01-01", "2021-12-31");
    const p3 = replay(mask, mode, "2022-01-01", "2026-11-17");

    const dCalmar = Number((full.calmar - baseByPeriod.full!.calmar).toFixed(3));
    const dCagr = Number((full.cagr - baseByPeriod.full!.cagr).toFixed(2));
    const dDd = Number((full.maxDd - baseByPeriod.full!.maxDd).toFixed(2));
    const p1d = Number((p1.calmar - baseByPeriod.p1!.calmar).toFixed(3));
    const p2d = Number((p2.calmar - baseByPeriod.p2!.calmar).toFixed(3));
    const p3d = Number((p3.calmar - baseByPeriod.p3!.calmar).toFixed(3));

    rows.push({
      id: cid,
      mode,
      cagr: full.cagr,
      maxDd: full.maxDd,
      calmar: full.calmar,
      sharpe: full.sharpe,
      trades: full.trades,
      dCalmar,
      dCagr,
      dDd,
      p1d,
      p2d,
      p3d,
      allSubNonNeg: p1d >= 0 && p2d >= 0 && p3d >= 0 && dCalmar > 0,
    });
  }
}

writeFileSync(
  "research/nikkei-credit-dollar-derivatives/output/cycle_real_integration.json",
  JSON.stringify({ baseline: baseByPeriod, results: rows }, null, 2),
);

console.log("\n=== Top 15 Real Dynamic Rolling v17 Integrations (sorted by dCalmar) ===");
for (const r of [...rows].sort((a, b) => b.dCalmar - a.dCalmar).slice(0, 15)) {
  console.log(
    `  ${r.id.padEnd(25)} | ${r.mode.padEnd(16)} | dCalmar=${r.dCalmar >= 0 ? "+" : ""}${r.dCalmar.toFixed(3)}${r.allSubNonNeg ? "*" : " "} ` +
    `(CAGR=${r.cagr.toFixed(2)}% [${r.dCagr >= 0 ? "+" : ""}${r.dCagr.toFixed(2)}%], DD=${r.maxDd.toFixed(2)}% [${r.dDd >= 0 ? "+" : ""}${r.dDd.toFixed(2)}%], Tr=${r.trades}) | ` +
    `sub=[${r.p1d >= 0 ? "+" : ""}${r.p1d.toFixed(3)}, ${r.p2d >= 0 ? "+" : ""}${r.p2d.toFixed(3)}, ${r.p3d >= 0 ? "+" : ""}${r.p3d.toFixed(3)}]`,
  );
}
