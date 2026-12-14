/**
 * Evaluate all single-pillar and joint multi-pillar masks on exact production
 * Cycle Validation v17 (CYCLE_POSITION_OVERLAY_OPTIONS) across:
 *   - Trend strategy (sma-cross) and Momentum strategy (roc-momentum)
 *   - Two integration modes:
 *       1) entry_gate: block increases/new buys while stress fires (allow holds & sells)
 *       2) cap0_exit: force target to 0 while stress fires
 *   - Full period (2007-07-20 .. 2026-11-17) + 3 subperiods (2007-2015, 2016-2021, 2022-2026)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "../../lib/analysis/sma-position-overlay";
import { runBacktestFromTarget } from "../../lib/analysis/backtest";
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

const stratTrend = STRATEGIES.find((s) => s.id.includes("ma")) ?? STRATEGIES[0]!;
const stratMom = STRATEGIES.find((s) => s.id.includes("roc")) ?? STRATEGIES[1]!;

const rawTrendTarget = stratTrend.buildTarget(bars, stratTrend.defaultParameters);
const rawMomTarget = stratMom.buildTarget(bars, stratMom.defaultParameters);

function applyEntryGate(rawTarget: readonly number[], okMask: readonly boolean[]): number[] {
  const out = new Array<number>(rawTarget.length);
  let prev = 0;
  for (let i = 0; i < rawTarget.length; i++) {
    const desired = rawTarget[i] ?? 0;
    const next = okMask[i] ? desired : Math.min(desired, prev);
    out[i] = next;
    prev = next;
  }
  return out;
}

function applyCap0(rawTarget: readonly number[], okMask: readonly boolean[]): number[] {
  const out = new Array<number>(rawTarget.length);
  for (let i = 0; i < rawTarget.length; i++) {
    out[i] = okMask[i] ? (rawTarget[i] ?? 0) : 0;
  }
  return out;
}

function evalTarget(
  strat: (typeof STRATEGIES)[number],
  target: readonly number[],
  startTime: string,
  endTime?: string,
) {
  const bt = runBacktestFromTarget(bars, strat.id, strat.defaultParameters, target, {
    initialCash: 100_000,
    commissionRate: 0.0003,
    slippageRate: 0.0002,
    interval: "1d",
    executionPolicy: "hybrid",
    positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
    startTime,
    ...(endTime ? { endTime } : {}),
  });
  const startIdx = Math.max(0, bars.findIndex((b) => b.time >= startTime));
  let endIdx = bars.length - 1;
  if (endTime) {
    for (let i = bars.length - 1; i >= startIdx; i--) {
      if (bars[i]!.time <= endTime) {
        endIdx = i;
        break;
      }
    }
  }
  const years = Math.max((endIdx - startIdx) / 252, 1e-6);
  const equityMult = 1 + bt.totalReturn / 100;
  const cagr = equityMult > 0 ? (Math.pow(equityMult, 1 / years) - 1) * 100 : -100;
  const calmar = bt.maxDrawdown < -1e-6 ? cagr / Math.abs(bt.maxDrawdown) : 0;
  return {
    cagr: Number(cagr.toFixed(2)),
    maxDrawdown: Number(bt.maxDrawdown.toFixed(2)),
    calmar: Number(calmar.toFixed(3)),
    sharpe: Number((bt.sharpe ?? 0).toFixed(3)),
    trades: bt.trades.length,
  };
}

const baselineCache = new Map<string, { trend: ReturnType<typeof evalTarget>; mom: ReturnType<typeof evalTarget> }>();
function getBaseline(startTime: string, endTime?: string) {
  const key = `${startTime}..${endTime ?? "END"}`;
  let cached = baselineCache.get(key);
  if (!cached) {
    cached = {
      trend: evalTarget(stratTrend, rawTrendTarget, startTime, endTime),
      mom: evalTarget(stratMom, rawMomTarget, startTime, endTime),
    };
    baselineCache.set(key, cached);
  }
  return cached;
}

const results = [];
for (const [id, okMask] of Object.entries(masksPayload.masks)) {
  const meta = masksPayload.meta[id]!;
  const startTime = meta.start_date;
  const baseFull = getBaseline(startTime);

  const gateTrend = evalTarget(stratTrend, applyEntryGate(rawTrendTarget, okMask), startTime);
  const gateMom = evalTarget(stratMom, applyEntryGate(rawMomTarget, okMask), startTime);
  const cap0Trend = evalTarget(stratTrend, applyCap0(rawTrendTarget, okMask), startTime);
  const cap0Mom = evalTarget(stratMom, applyCap0(rawMomTarget, okMask), startTime);

  const gateAvg = ((gateTrend.calmar - baseFull.trend.calmar) + (gateMom.calmar - baseFull.mom.calmar)) / 2;
  const cap0Avg = ((cap0Trend.calmar - baseFull.trend.calmar) + (cap0Mom.calmar - baseFull.mom.calmar)) / 2;
  const bestMode = cap0Avg > gateAvg ? "cap0_exit" : "entry_gate";
  const bestTrend = bestMode === "cap0_exit" ? cap0Trend : gateTrend;
  const bestMom = bestMode === "cap0_exit" ? cap0Mom : gateMom;

  // Subperiod stability using bestMode
  const applyBest = bestMode === "cap0_exit" ? applyCap0 : applyEntryGate;
  const subTargetsTrend = applyBest(rawTrendTarget, okMask);
  const subTargetsMom = applyBest(rawMomTarget, okMask);

  const subperiods = [
    { label: "p1", s: startTime, e: "2015-12-31" },
    { label: "p2", s: "2016-01-01", e: "2021-12-31" },
    { label: "p3", s: "2022-01-01", e: undefined },
  ].map(({ label, s, e }) => {
    const b = getBaseline(s, e);
    const t = evalTarget(stratTrend, subTargetsTrend, s, e);
    const m = evalTarget(stratMom, subTargetsMom, s, e);
    return {
      label,
      dAvgCalmar: Number((((t.calmar - b.trend.calmar) + (m.calmar - b.mom.calmar)) / 2).toFixed(3)),
    };
  });

  results.push({
    id,
    group: meta.group,
    name: meta.name,
    startDate: startTime,
    bestMode,
    gateAvgDCalmar: Number(gateAvg.toFixed(3)),
    cap0AvgDCalmar: Number(cap0Avg.toFixed(3)),
    bestAvgDCalmar: Number(Math.max(gateAvg, cap0Avg).toFixed(3)),
    trendDCalmar: Number((bestTrend.calmar - baseFull.trend.calmar).toFixed(3)),
    trendDCagr: Number((bestTrend.cagr - baseFull.trend.cagr).toFixed(2)),
    trendDDd: Number((bestTrend.maxDrawdown - baseFull.trend.maxDrawdown).toFixed(2)),
    momDCalmar: Number((bestMom.calmar - baseFull.mom.calmar).toFixed(3)),
    momDCagr: Number((bestMom.cagr - baseFull.mom.cagr).toFixed(2)),
    momDDd: Number((bestMom.maxDrawdown - baseFull.mom.maxDrawdown).toFixed(2)),
    p1DCalmar: subperiods[0]!.dAvgCalmar,
    p2DCalmar: subperiods[1]!.dAvgCalmar,
    p3DCalmar: subperiods[2]!.dAvgCalmar,
  });
}

const fullBase = getBaseline("2007-07-20");
writeFileSync(
  "research/nikkei-credit-dollar-derivatives/output/cycle_v17_results.json",
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      trendStrategy: stratTrend.id,
      momStrategy: stratMom.id,
      fullBaseline: fullBase,
      results,
    },
    null,
    2,
  ),
);

const top = [...results].sort((a, b) => b.bestAvgDCalmar - a.bestAvgDCalmar).slice(0, 12);
console.log(`Evaluated ${results.length} indicators on Cycle Validation v17.`);
console.log(`Baseline: trend=${fullBase.trend.cagr}%/${fullBase.trend.maxDrawdown}%/Calmar=${fullBase.trend.calmar}, mom=${fullBase.mom.cagr}%/${fullBase.mom.maxDrawdown}%/Calmar=${fullBase.mom.calmar}`);
for (const r of top) {
  console.log(
    `  ${r.id.padEnd(28)} | ${r.bestMode.padEnd(10)} | avgDCalmar=${r.bestAvgDCalmar >= 0 ? "+" : ""}${r.bestAvgDCalmar.toFixed(3)} ` +
    `(T:${r.trendDCalmar >= 0 ? "+" : ""}${r.trendDCalmar.toFixed(3)}, M:${r.momDCalmar >= 0 ? "+" : ""}${r.momDCalmar.toFixed(3)}) | ` +
    `sub=[${r.p1DCalmar >= 0 ? "+" : ""}${r.p1DCalmar.toFixed(3)}, ${r.p2DCalmar >= 0 ? "+" : ""}${r.p2DCalmar.toFixed(3)}, ${r.p3DCalmar >= 0 ? "+" : ""}${r.p3DCalmar.toFixed(3)}]`,
  );
}
