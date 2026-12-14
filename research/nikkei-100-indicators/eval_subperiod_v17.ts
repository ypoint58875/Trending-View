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
  readFileSync("research/nikkei-100-indicators/data/indicator_masks.json", "utf8"),
) as { dates: string[]; masks: Record<string, boolean[]> };

const trendPayload = JSON.parse(
  readFileSync("research/nikkei-100-indicators/output/trend_results_100.json", "utf8"),
) as { results: Array<{ id: string; start_date: string }> };
const startDateById = new Map(trendPayload.results.map((r) => [r.id, r.start_date]));

const TARGETS = [
  "xasset_copper_gold_up",
  "jp_nt_ratio_above_sma20",
  "jp_nt_ratio_above_sma60",
  "jp_nt_ratio_roc20_pos",
  "jp_nt_ratio_not_extreme",
];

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
    trades: bt.trades.length,
  };
}

const p2Idx = bars.findIndex((b) => b.time >= "2016-01-01");
const p1Bars = bars.slice(0, p2Idx);
const p2Bars = bars;

const rawTrendP1 = stratTrend.buildTarget(p1Bars, stratTrend.defaultParameters);
const rawMomP1 = stratMom.buildTarget(p1Bars, stratMom.defaultParameters);
const rawTrendP2 = stratTrend.buildTarget(p2Bars, stratTrend.defaultParameters);
const rawMomP2 = stratMom.buildTarget(p2Bars, stratMom.defaultParameters);

const out = [];
for (const id of TARGETS) {
  const sDate = startDateById.get(id) ?? "2007-07-20";
  const mask = masksPayload.masks[id]!;
  const maskP1 = mask.slice(0, p2Idx);

  // Period 1
  const bT1 = evalRange(p1Bars, stratTrend, rawTrendP1, sDate);
  const fT1 = evalRange(p1Bars, stratTrend, applyEntryGate(rawTrendP1, maskP1), sDate);
  const bM1 = evalRange(p1Bars, stratMom, rawMomP1, sDate);
  const fM1 = evalRange(p1Bars, stratMom, applyEntryGate(rawMomP1, maskP1), sDate);

  // Period 2
  const bT2 = evalRange(p2Bars, stratTrend, rawTrendP2, "2016-01-04");
  const fT2 = evalRange(p2Bars, stratTrend, applyEntryGate(rawTrendP2, mask), "2016-01-04");
  const bM2 = evalRange(p2Bars, stratMom, rawMomP2, "2016-01-04");
  const fM2 = evalRange(p2Bars, stratMom, applyEntryGate(rawMomP2, mask), "2016-01-04");

  out.push({
    id,
    p1Start: sDate,
    p1_trend_dCalmar: Number((fT1.calmar - bT1.calmar).toFixed(3)),
    p1_mom_dCalmar: Number((fM1.calmar - bM1.calmar).toFixed(3)),
    p1_avg_dCalmar: Number((((fT1.calmar - bT1.calmar) + (fM1.calmar - bM1.calmar)) / 2).toFixed(3)),
    p2_trend_dCalmar: Number((fT2.calmar - bT2.calmar).toFixed(3)),
    p2_mom_dCalmar: Number((fM2.calmar - bM2.calmar).toFixed(3)),
    p2_avg_dCalmar: Number((((fT2.calmar - bT2.calmar) + (fM2.calmar - bM2.calmar)) / 2).toFixed(3)),
    p1_trend: `${fT1.cagr}% / ${fT1.maxDD}% (base ${bT1.cagr}% / ${bT1.maxDD}%)`,
    p2_trend: `${fT2.cagr}% / ${fT2.maxDD}% (base ${bT2.cagr}% / ${bT2.maxDD}%)`,
  });
}

writeFileSync(
  "research/nikkei-100-indicators/output/subperiod_v17.json",
  JSON.stringify(out, null, 2),
);
console.log("=== CYCLE VALIDATION v17 SUBPERIOD SPLIT ===");
console.table(
  out.map((r) => ({
    id: r.id,
    p1Start: r.p1Start,
    p1_trend_dCal: r.p1_trend_dCalmar,
    p1_mom_dCal: r.p1_mom_dCalmar,
    p1_avg_dCal: r.p1_avg_dCalmar,
    p2_trend_dCal: r.p2_trend_dCalmar,
    p2_mom_dCal: r.p2_mom_dCalmar,
    p2_avg_dCal: r.p2_avg_dCalmar,
  })),
);
