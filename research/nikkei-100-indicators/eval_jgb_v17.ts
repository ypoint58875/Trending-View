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
const jgbMasks = JSON.parse(
  readFileSync("research/nikkei-100-indicators/data/jgb_masks.json", "utf8"),
) as { dates: string[]; masks: Record<string, boolean[]> };

const stratTrend = STRATEGIES.find((s) => s.id.includes("ma")) ?? STRATEGIES[0]!;
const stratMom = STRATEGIES.find((s) => s.id.includes("roc")) ?? STRATEGIES[1]!;

function applyEntryGate(rawTarget: readonly number[], mask: readonly boolean[]): number[] {
  const out = new Array<number>(rawTarget.length);
  let prev = 0;
  for (let i = 0; i < rawTarget.length; i++) {
    const desired = rawTarget[i] ?? 0;
    const next = mask[i] ? desired : Math.min(desired, prev);
    out[i] = next;
    prev = next;
  }
  return out;
}

function evalRange(
  subBars: MarketBar[],
  strat: (typeof STRATEGIES)[number],
  target: readonly number[],
  startTime: string,
) {
  const bt = runBacktestFromTarget(subBars, strat.id, strat.defaultParameters, target, {
    initialCash: 100_000,
    commissionRate: 0.0003,
    slippageRate: 0.0002,
    interval: "1d",
    executionPolicy: "hybrid",
    positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
    startTime,
  });
  const sIdx = subBars.findIndex((b) => b.time >= startTime);
  const years = Math.max((subBars.length - 1 - Math.max(0, sIdx)) / 252, 1e-6);
  const mult = 1 + bt.totalReturn / 100;
  const cagr = mult > 0 ? (Math.pow(mult, 1 / years) - 1) * 100 : -100;
  const calmar = bt.maxDrawdown < -1e-6 ? cagr / Math.abs(bt.maxDrawdown) : 0;
  return {
    cagr: Number(cagr.toFixed(2)),
    maxDD: Number(bt.maxDrawdown.toFixed(2)),
    calmar: Number(calmar.toFixed(3)),
  };
}

const periods = [
  { name: "FULL_2007_2026", start: "2007-07-20", end: "2026-11-17" },
  { name: "P1_2007_2015", start: "2007-07-20", end: "2015-12-31" },
  { name: "P2_2016_2026", start: "2016-01-04", end: "2026-11-17" },
  { name: "P2a_2016_2020_YCC", start: "2016-01-04", end: "2020-12-31" },
  { name: "P2b_2021_2026_ExitYCC", start: "2021-01-04", end: "2026-11-17" },
];

const rows = [];
for (const p of periods) {
  const eIdx = bars.findLastIndex((b) => b.time <= p.end) + 1;
  const subBars = bars.slice(0, eIdx);
  const rawT = stratTrend.buildTarget(subBars, stratTrend.defaultParameters);
  const rawM = stratMom.buildTarget(subBars, stratMom.defaultParameters);
  const bT = evalRange(subBars, stratTrend, rawT, p.start);
  const bM = evalRange(subBars, stratMom, rawM, p.start);

  for (const [vid, fullMask] of Object.entries(jgbMasks.masks)) {
    const mask = fullMask.slice(0, eIdx);
    const fT = evalRange(subBars, stratTrend, applyEntryGate(rawT, mask), p.start);
    const fM = evalRange(subBars, stratMom, applyEntryGate(rawM, mask), p.start);
    const dT = Number((fT.calmar - bT.calmar).toFixed(3));
    const dM = Number((fM.calmar - bM.calmar).toFixed(3));
    rows.push({
      id: vid,
      period: p.name,
      trend_cagr: fT.cagr,
      trend_dd: fT.maxDD,
      base_trend_calmar: bT.calmar,
      trend_calmar: fT.calmar,
      dTrendCalmar: dT,
      dMomCalmar: dM,
      avg_dCalmar: Number(((dT + dM) / 2).toFixed(3)),
    });
  }
}

writeFileSync(
  "research/nikkei-100-indicators/output/jgb_v17_20y.json",
  JSON.stringify(rows, null, 2),
);
console.log("=== JGB 10Y 20-YEAR CYCLE VALIDATION (v17) SUBPERIOD RESULTS ===");
console.table(rows);
