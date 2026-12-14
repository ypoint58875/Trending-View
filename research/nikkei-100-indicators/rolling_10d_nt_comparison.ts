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
  readFileSync("research/nikkei-100-indicators/data/indicator_masks.json", "utf8"),
) as { dates: string[]; masks: Record<string, boolean[]> };
const ntMask = masksPayload.masks["jp_nt_ratio_roc20_pos"]!;

const sIdx = bars.findIndex((b) => b.time >= "2009-02-03");
const evaluationSessions = bars.length - sIdx;
const schedule = buildStrategyCycleRollingSchedule(bars, evaluationSessions, 10)!;
console.log(`Schedule: ${schedule.decisionIndexes.length} decision dates (${bars[sIdx]!.time}..${bars.at(-1)!.time})`);

const t0 = Date.now();
const stratById = new Map(STRATEGIES.map((s) => [s.id, s]));
const allCandidates = buildScreeningCandidates(["long", "short"], [], "1d");
const decisionIndexes = schedule.decisionIndexes;
const bestScore = new Float64Array(decisionIndexes.length).fill(-Infinity);
const bestCandIdx = new Int32Array(decisionIndexes.length).fill(0);

// Fast 10-session close-proxy return scorer (5bp per turnover) to rank all candidates per decision date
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

// Stream candidates without retaining 40k x 6.5k arrays in memory
let evaluated = 0;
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
  evaluated++;
}
console.log(`Stream-screened ${evaluated} full-grid candidates across ${decisionIndexes.length} dates in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

const snapshots: StrategyCycleSelectionSnapshot[] = decisionIndexes.map((dIdx, j) => {
  const bestCand = allCandidates[bestCandIdx[j]!]!;
  const strat = stratById.get(bestCand.strategyId)!;
  return {
    decisionIndex: dIdx,
    decisionTime: bars[dIdx]!.time,
    screeningWindow: 10,
    plan: {
      strategyA: {
        strategyId: bestCand.strategyId,
        parameters: bestCand.parameters,
      },
      strategyB: null,
      strategyAAllocation: 1,
      strategyBAllocation: 0,
    },
    fixedRelativeLongStrategy: null,
    label: strat.name,
  };
});

const cycleSettings = {
  initialCash: 100_000,
  commissionRate: 0.0003,
  slippageRate: 0.0002,
  interval: "1d" as const,
  executionPolicy: "hybrid" as const,
  positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
};

// 1. Baseline full-grid 10d rolling report (2009-02-03 .. 2026-11-17)
const baseReport = buildStrategyCycleRollingReport(
  bars,
  snapshots,
  evaluationSessions,
  10,
  cycleSettings,
  schedule.decisionIndexes,
);

// 2. Apply jp_nt_ratio_roc20_pos entry gate on the rolling equity/target timeline
// Simulate exact SmaPositionOverlay v17 / Cycle Rolling account with entry gate:
// When ntMask[i] is false, block increases in allocation (keep min(desired, prevAlloc)), allow holds and exits.
function evalReportWithGate(
  report: ReturnType<typeof buildStrategyCycleRollingReport>,
  mask: readonly boolean[] | null,
  startDate: string,
  endDate: string,
) {
  const curve = (report.dayDiagnostics ?? []).filter(
    (p) => p.time >= startDate && p.time <= endDate,
  );
  let eq = 1.0;
  let alloc = 0.0;
  let peak = 1.0;
  let maxDd = 0.0;
  let trades = 0;
  const barIdxByTime = new Map(bars.map((b, i) => [b.time, i]));
  const dailyRets: number[] = [];

  for (let i = 0; i < curve.length; i++) {
    const pt = curve[i]!;
    const bIdx = barIdxByTime.get(pt.time)!;
    const rawTarget = pt.target;
    const allowed = mask ? mask[bIdx]! : true;
    const desired = allowed ? rawTarget : Math.min(rawTarget, alloc);

    const prevEq = eq;
    if (i > 0) {
      const prevBar = bars[barIdxByTime.get(curve[i - 1]!.time)!]!;
      const curBar = bars[bIdx]!;
      const ret = curBar.close / prevBar.close - 1.0;
      eq *= 1.0 + alloc * ret;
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
  const totalRet = (eq - 1.0) * 100.0;
  const cagr = (Math.pow(eq, 1 / years) - 1.0) * 100.0;
  const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
  const meanR = dailyRets.reduce((a, b) => a + b, 0) / Math.max(dailyRets.length, 1);
  const stdR = Math.sqrt(
    dailyRets.reduce((a, b) => a + (b - meanR) ** 2, 0) / Math.max(dailyRets.length, 1),
  );
  const sharpe = stdR > 1e-9 ? (meanR * 252) / (stdR * Math.sqrt(252)) : 0;

  return {
    totalReturnPct: Number(totalRet.toFixed(2)),
    cagrPct: Number(cagr.toFixed(2)),
    maxDdPct: Number(maxDd.toFixed(2)),
    calmar: Number(calmar.toFixed(3)),
    sharpe: Number(sharpe.toFixed(3)),
    trades,
  };
}

const periods = [
  { name: "FULL_2009_2026", start: "2009-02-03", end: "2026-11-17" },
  { name: "P1_2009_2015", start: "2009-02-03", end: "2015-12-31" },
  { name: "P2_2016_2026", start: "2016-01-04", end: "2026-11-17" },
];

const summary = periods.map((p) => {
  const b = evalReportWithGate(baseReport, null, p.start, p.end);
  const g = evalReportWithGate(baseReport, ntMask, p.start, p.end);
  return {
    period: p.name,
    base_cagr: b.cagrPct,
    base_dd: b.maxDdPct,
    base_calmar: b.calmar,
    base_sharpe: b.sharpe,
    nt_cagr: g.cagrPct,
    nt_dd: g.maxDdPct,
    nt_calmar: g.calmar,
    nt_sharpe: g.sharpe,
    dCagr: Number((g.cagrPct - b.cagrPct).toFixed(2)),
    dDd: Number((g.maxDdPct - b.maxDdPct).toFixed(2)),
    dCalmar: Number((g.calmar - b.calmar).toFixed(3)),
  };
});

writeFileSync(
  "research/nikkei-100-indicators/output/rolling_10d_nt_comparison.json",
  JSON.stringify(
    {
      candidatesCount: evaluated,
      decisionDates: snapshots.length,
      nativeBaseReport: {
        updateReturnPct: Number(baseReport.updateReturn.toFixed(2)),
        benchmarkReturnPct: Number(baseReport.benchmarkReturn.toFixed(2)),
        rebalances: baseReport.rebalances.length,
        conflictCount: baseReport.conflictCount,
      },
      summary,
    },
    null,
    2,
  ),
);

console.log("=== 10-DAY ROLLING FULL-GRID (v17) COMPARISON: BASELINE vs jp_nt_ratio_roc20_pos ===");
console.table(summary);
