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

const startDateById = new Map(
  trendPayload.results.map((r) => [r.id, r.start_date]),
);

const stratTrend = STRATEGIES.find((s) => s.id.includes("ma")) ?? STRATEGIES[0]!;
const stratMom = STRATEGIES.find((s) => s.id.includes("roc")) ?? STRATEGIES[1]!;

const rawTrendTarget = stratTrend.buildTarget(bars, stratTrend.defaultParameters);
const rawMomTarget = stratMom.buildTarget(bars, stratMom.defaultParameters);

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

function evalTarget(
  strat: (typeof STRATEGIES)[number],
  target: readonly number[],
  startTime: string,
) {
  const bt = runBacktestFromTarget(bars, strat.id, strat.defaultParameters, target, {
    initialCash: 100_000,
    commissionRate: 0.0003,
    slippageRate: 0.0002,
    interval: "1d",
    executionPolicy: "hybrid",
    positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
    startTime,
  });
  const startIdx = bars.findIndex((b) => b.time >= startTime);
  const years = Math.max((bars.length - 1 - Math.max(0, startIdx)) / 252, 1e-6);
  const equityMult = 1 + bt.totalReturn / 100;
  const cagr = equityMult > 0 ? (Math.pow(equityMult, 1 / years) - 1) * 100 : -100;
  const calmar = bt.maxDrawdown < -1e-6 ? cagr / Math.abs(bt.maxDrawdown) : 0;
  return {
    totalReturn: Number(bt.totalReturn.toFixed(2)),
    cagr: Number(cagr.toFixed(2)),
    maxDrawdown: Number(bt.maxDrawdown.toFixed(2)),
    calmar: Number(calmar.toFixed(3)),
    sharpe: Number((bt.sharpe ?? 0).toFixed(3)),
    winRate: Number(bt.winRate.toFixed(1)),
    trades: bt.trades.length,
  };
}

const baselineCache = new Map<string, { trend: ReturnType<typeof evalTarget>; mom: ReturnType<typeof evalTarget> }>();
function getBaseline(startTime: string) {
  let cached = baselineCache.get(startTime);
  if (!cached) {
    cached = {
      trend: evalTarget(stratTrend, rawTrendTarget, startTime),
      mom: evalTarget(stratMom, rawMomTarget, startTime),
    };
    baselineCache.set(startTime, cached);
  }
  return cached;
}

const results = [];
for (const [id, mask] of Object.entries(masksPayload.masks)) {
  const startTime = startDateById.get(id) ?? "2007-07-20";
  const base = getBaseline(startTime);
  const filteredTrend = evalTarget(stratTrend, applyEntryGate(rawTrendTarget, mask), startTime);
  const filteredMom = evalTarget(stratMom, applyEntryGate(rawMomTarget, mask), startTime);

  results.push({
    id,
    startDate: startTime,
    trendStrategy: stratTrend.id,
    momStrategy: stratMom.id,
    baseTrend: base.trend,
    filteredTrend,
    deltaTrendCalmar: Number((filteredTrend.calmar - base.trend.calmar).toFixed(3)),
    deltaTrendCagr: Number((filteredTrend.cagr - base.trend.cagr).toFixed(2)),
    deltaTrendDd: Number((filteredTrend.maxDrawdown - base.trend.maxDrawdown).toFixed(2)),
    baseMom: base.mom,
    filteredMom,
    deltaMomCalmar: Number((filteredMom.calmar - base.mom.calmar).toFixed(3)),
    deltaMomCagr: Number((filteredMom.cagr - base.mom.cagr).toFixed(2)),
    deltaMomDd: Number((filteredMom.maxDrawdown - base.mom.maxDrawdown).toFixed(2)),
    avgDeltaCalmar: Number(
      (((filteredTrend.calmar - base.trend.calmar) + (filteredMom.calmar - base.mom.calmar)) / 2).toFixed(3),
    ),
  });
}

const fullBase = getBaseline("2007-07-20");
writeFileSync(
  "research/nikkei-100-indicators/output/cycle_results_100.json",
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      strategies: { trend: stratTrend.id, mom: stratMom.id },
      fullBaseline: fullBase,
      results,
    },
    null,
    2,
  ),
);
console.log(
  `Evaluated ${results.length} indicators on Cycle Validation v17 (${stratTrend.id} & ${stratMom.id}). ` +
    `Full baseline trend=${fullBase.trend.cagr}% CAGR / ${fullBase.trend.maxDrawdown}% DD / ${fullBase.trend.calmar} Calmar; ` +
    `mom=${fullBase.mom.cagr}% CAGR / ${fullBase.mom.maxDrawdown}% DD / ${fullBase.mom.calmar} Calmar.`,
);
