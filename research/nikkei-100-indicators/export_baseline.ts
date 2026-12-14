import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { buildV5OptContext } from "../../lib/analysis/v5-opt-context";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
} from "../../lib/analysis/sma-position-overlay";
import { runBacktest } from "../../lib/analysis/backtest";
import { STRATEGIES } from "../../lib/analysis/strategies";
import type { MarketBar } from "../../lib/market/types";

const outDir = "research/nikkei-100-indicators/data";
mkdirSync(outDir, { recursive: true });

const packed = deserialize(
  readFileSync("data/state/screening-engine/b01d2c1130f8fb431c37af86/bars.bin"),
);
const bars: MarketBar[] = unpackMarketBars(packed);
const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const credit = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));

const v5Opt = buildV5OptContext(bars, {
  vix: aux.vix,
  credit: credit.values,
});

// Compute a canonical Cycle Validation (v17) baseline using SmaPositionOverlay
// with a representative trend-following strategy from the active registry.
const strat = STRATEGIES.find((s) => s.id.includes("ma")) ?? STRATEGIES[0]!;
const bt = runBacktest(bars, strat.id, strat.defaultParameters, {
  initialCash: 100_000,
  commissionRate: 0.0003,
  slippageRate: 0.0002,
  interval: "1d",
  executionPolicy: "hybrid",
  positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
  startTime: "2007-07-20",
});

const payload = {
  generatedAt: new Date().toISOString(),
  barCount: bars.length,
  startDate: bars[0]?.time,
  endDate: bars.at(-1)?.time,
  bars: bars.map((b) => ({
    time: b.time,
    open: b.open,
    high: b.high,
    low: b.low,
    close: b.close,
    volume: b.volume,
  })),
  v5Opt: v5Opt.map((r) => ({
    time: r.time,
    target: r.target,
    effective: r.effective,
    reason: r.reason,
    vix: r.vix,
    credit: r.credit,
  })),
  cycleBaseline: {
    strategy: `${strat.id}+v17`,
    totalReturn: bt.totalReturn,
    maxDrawdown: bt.maxDrawdown,
    sharpe: bt.sharpe,
    tradeCount: bt.trades.length,
    equity: bt.equity.map((p) => ({
      time: p.time,
      equity: p.equity,
    })),
  },
  auxiliary: {
    breadth: aux.breadth,
    vi: aux.vi,
    vix: aux.vix,
    rates: aux.rates,
    credit: credit.values,
  },
};

writeFileSync(`${outDir}/nikkei_baseline.json`, JSON.stringify(payload));
console.log(
  `Exported ${bars.length} bars (${payload.startDate}..${payload.endDate}), ` +
    `Cycle baseline (${strat.id}+v17) return=${bt.totalReturn.toFixed(2)}%, ` +
    `MaxDD=${bt.maxDrawdown.toFixed(2)}%, Sharpe=${Number(bt.sharpe ?? 0).toFixed(3)}, trades=${bt.trades.length}`,
);
