import type { MarketBar } from "@/lib/market/types";
import { intradaySessionKey } from "./intraday";
import {
  type BacktestSettings, type EquityPoint, type BacktestPerformance,
} from "./backtest-model";

function standardDeviation(values: number[]) {
  if (values.length < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
    (values.length - 1);
  return Math.sqrt(variance);
}

export interface OnlineReturnStatistics {
  count: number;
  mean: number;
  m2: number;
}

export function addOnlineReturn(
  statistics: OnlineReturnStatistics,
  value: number,
): void {
  if (!Number.isFinite(value)) return;
  statistics.count += 1;
  const delta = value - statistics.mean;
  statistics.mean += delta / statistics.count;
  statistics.m2 += delta * (value - statistics.mean);
}

export function onlineSharpe(statistics: OnlineReturnStatistics): number {
  if (statistics.count < 2) return 0;
  const deviation = Math.sqrt(statistics.m2 / (statistics.count - 1));
  return deviation === 0
    ? 0
    : (statistics.mean / deviation) * Math.sqrt(252);
}

export function calculateBenchmarkReturn(
  bars: MarketBar[],
  settings: BacktestSettings,
): number {
  const intraday = settings.interval !== "1d";
  const commissionRate = Math.max(settings.commissionRate, 0);
  const slippageRate = Math.max(settings.slippageRate, 0);
  if (intraday) {
    let benchmarkEquity = 1;
    let sessionStart = 0;
    for (let index = 1; index <= bars.length; index += 1) {
      if (
        index < bars.length &&
        intradaySessionKey(bars[index]!) ===
          intradaySessionKey(bars[sessionStart]!)
      ) continue;
      const sessionFirst = bars[sessionStart]!;
      const sessionLast = bars[index - 1]!;
      const unitCost =
        sessionFirst.open * (1 + slippageRate) * (1 + commissionRate);
      benchmarkEquity =
        (benchmarkEquity / unitCost) *
        sessionLast.close *
        (1 - slippageRate) *
        (1 - commissionRate);
      sessionStart = index;
    }
    return (benchmarkEquity - 1) * 100;
  }
  const unitCost =
    bars[0]!.open * (1 + slippageRate) * (1 + commissionRate);
  return (bars.at(-1)!.close / unitCost - 1) * 100;
}

export function summarizePerformance(
  finalCash: number,
  equity: EquityPoint[],
  bars: MarketBar[],
  tradeCount: number,
  settings: BacktestSettings,
): BacktestPerformance {
  let peak = 0;
  equity.forEach((point) => {
    peak = Math.max(peak, point.equity);
    point.drawdown = peak === 0 ? 0 : ((point.equity - peak) / peak) * 100;
  });

  const intraday = settings.interval !== "1d";
  const sessionEndEquity = intraday
    ? equity.filter(
        (point, index) =>
          index === equity.length - 1 ||
          point.time.slice(0, 10) !== equity[index + 1]!.time.slice(0, 10),
      )
    : equity;
  const returns = intraday
    ? sessionEndEquity
        .map((point, index) =>
          point.equity /
            (index === 0
              ? Math.max(settings.initialCash, 1)
              : sessionEndEquity[index - 1]!.equity) -
          1,
        )
        .filter(Number.isFinite)
    : equity
        .slice(1)
        .map((point, index) => point.equity / equity[index]!.equity - 1)
        .filter(Number.isFinite);
  const meanReturn =
    returns.reduce((sum, value) => sum + value, 0) / Math.max(returns.length, 1);
  const deviation = standardDeviation(returns);
  const sharpe =
    deviation === 0
      ? 0
      : (meanReturn / deviation) * Math.sqrt(252);
  const initialCash = Math.max(settings.initialCash, 1);
  const totalReturn = ((finalCash - initialCash) / initialCash) * 100;
  const elapsedYears = intraday
    ? sessionEndEquity.length / 252
    : (bars[bars.length - 1]!.timestamp - bars[0]!.timestamp) /
      (365.25 * 24 * 60 * 60 * 1000);
  const annualizedReturn =
    elapsedYears > 0
      ? (Math.pow(
          Math.max(finalCash / initialCash, 0.0001),
          1 / elapsedYears,
        ) -
          1) *
        100
      : totalReturn;
  const maxDrawdown = Math.min(...equity.map((point) => point.drawdown));
  const firstBar = bars[0]!;
  const lastBar = bars[bars.length - 1]!;
  const commissionRate = Math.max(settings.commissionRate, 0);
  const slippageRate = Math.max(settings.slippageRate, 0);
  let benchmarkReturn: number;
  if (intraday) {
    let benchmarkEquity = 1;
    let sessionStart = 0;
    for (let index = 1; index <= bars.length; index += 1) {
      if (
        index < bars.length &&
        intradaySessionKey(bars[index]!) ===
          intradaySessionKey(bars[sessionStart]!)
      ) {
        continue;
      }
      const sessionFirst = bars[sessionStart]!;
      const sessionLast = bars[index - 1]!;
      const entryUnitCost =
        sessionFirst.open * (1 + slippageRate) * (1 + commissionRate);
      const units = benchmarkEquity / entryUnitCost;
      benchmarkEquity =
        units *
        sessionLast.close *
        (1 - slippageRate) *
        (1 - commissionRate);
      sessionStart = index;
    }
    benchmarkReturn = (benchmarkEquity - 1) * 100;
  } else {
    const benchmarkEntryUnitCost =
      firstBar.open * (1 + slippageRate) * (1 + commissionRate);
    benchmarkReturn = (lastBar.close / benchmarkEntryUnitCost - 1) * 100;
  }
  const score =
    totalReturn * 0.45 +
    Math.max(Math.min(sharpe, 5), -5) * 8 +
    maxDrawdown * 0.35;

  return {
    totalReturn,
    annualizedReturn,
    benchmarkReturn,
    maxDrawdown,
    sharpe,
    tradeCount,
    finalEquity: finalCash,
    score,
    equity,
  };
}

export function summarizePerformanceOnline(
  finalCash: number,
  firstBar: MarketBar,
  lastBar: MarketBar,
  sessionCount: number,
  maxDrawdown: number,
  sharpe: number,
  tradeCount: number,
  benchmarkReturn: number,
  settings: BacktestSettings,
): BacktestPerformance {
  const initialCash = Math.max(settings.initialCash, 1);
  const totalReturn = ((finalCash - initialCash) / initialCash) * 100;
  const intraday = settings.interval !== "1d";
  const elapsedYears = intraday
    ? sessionCount / 252
    : (lastBar.timestamp - firstBar.timestamp) /
      (365.25 * 24 * 60 * 60 * 1000);
  const annualizedReturn =
    elapsedYears > 0
      ? (Math.pow(
          Math.max(finalCash / initialCash, 0.0001),
          1 / elapsedYears,
        ) -
          1) *
        100
      : totalReturn;
  const score =
    totalReturn * 0.45 +
    Math.max(Math.min(sharpe, 5), -5) * 8 +
    maxDrawdown * 0.35;
  return {
    totalReturn,
    annualizedReturn,
    benchmarkReturn,
    maxDrawdown,
    sharpe,
    tradeCount,
    finalEquity: finalCash,
    score,
    equity: [],
  };
}
