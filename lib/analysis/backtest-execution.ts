import type { MarketBar } from "@/lib/market/types";
import { getStrategy, type StrategyId, type StrategyParameters } from "./strategies";
import { buildStrategyOrderTimeline, resolveStrategyOrderFills } from "./strategy-execution";
import type { StrategyOrderSeries } from "./strategy-orders";
import {
  normalizeSmaPositionOverlay, SmaPositionOverlay, type PositionRiskExitReason,
} from "./sma-position-overlay";
import {
  applyMovingAverageSlopeEntryFilter, cloneMovingAverageSlopeFilter,
  resolveMovingAverageEntryAllowedSeries,
} from "./entry-filter";
import { DEFAULT_INTRADAY_ENTRY_CUTOFF_BARS } from "./intraday";
import {
  type BacktestSettings, type BacktestResult, createBacktestExecutionContext, type BacktestTrade,
  type EquityPoint,
} from "./backtest-model";
import {
  type OnlineReturnStatistics, addOnlineReturn, summarizePerformanceOnline, onlineSharpe,
  calculateBenchmarkReturn, summarizePerformance,
} from "./backtest-performance";

export function runBacktest(
  allBars: MarketBar[],
  strategyId: StrategyId,
  parameters: StrategyParameters,
  settings: BacktestSettings,
): BacktestResult {
  const strategy = getStrategy(strategyId);
  const fullOrders =
    settings.executionPolicy === "next-open"
      ? undefined
      : strategy.buildOrders?.(allBars, parameters);
  const entryAllowed = resolveMovingAverageEntryAllowedSeries(
    allBars,
    settings.entryFilter,
    settings.entryFilterAllowed,
  );
  const fullTarget = fullOrders
    ? buildStrategyOrderTimeline(allBars, fullOrders, entryAllowed).target
    : applyMovingAverageSlopeEntryFilter(
        strategy.buildTarget(allBars, parameters),
        entryAllowed,
      );
  return runBacktestFromTarget(
    allBars,
    strategyId,
    parameters,
    fullTarget,
    {
      ...settings,
      entryFilterAllowed: entryAllowed ?? undefined,
    },
    fullOrders,
  );
}

export function runBacktestFromTarget(
  allBars: MarketBar[],
  strategyId: StrategyId,
  parameters: StrategyParameters,
  fullTarget: readonly number[],
  settings: BacktestSettings,
  cachedOrders?: StrategyOrderSeries,
): BacktestResult {
  if (fullTarget.length !== allBars.length) {
    throw new Error("Strategy target must align with market bars");
  }
  const strategy = getStrategy(strategyId);
  const fullOrders =
    settings.executionPolicy === "next-open"
      ? undefined
      : (cachedOrders ?? strategy.buildOrders?.(allBars, parameters));
  if (fullOrders && fullOrders.length !== allBars.length) {
    throw new Error("Strategy order plan must align with market bars");
  }
  const entryAllowed = resolveMovingAverageEntryAllowedSeries(
    allBars,
    settings.entryFilter,
    settings.entryFilterAllowed,
  );
  const effectiveTarget = fullOrders
    ? fullTarget
    : applyMovingAverageSlopeEntryFilter(fullTarget, entryAllowed);
  const context =
    settings.executionContext?.bars === allBars
      ? settings.executionContext
      : createBacktestExecutionContext(allBars, settings);
  const selectedBars = context.selectedBars;
  if (selectedBars.length < 3) {
    throw new Error("Backtest requires at least three bars in the selected range");
  }
  const intraday = settings.interval !== "1d";
  const sessionMetadata = context.sessionMetadata;

  let cash = Math.max(settings.initialCash, 1);
  let units = 0;
  let entryPrice = 0;
  let entryTime = "";
  let entryCost = 0;
  let inheritedPosition = false;
  const commissionRate = Math.max(settings.commissionRate, 0);
  const slippageRate = Math.max(settings.slippageRate, 0);
  const summaryOnly = Boolean(settings.summaryOnly);
  let peak = cash;
  const trades: BacktestTrade[] = [];
  const equity: EquityPoint[] = [];
  let tradeCount = 0;
  let winningTradeCount = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let maxDrawdown = 0;
  let previousReturnEquity = Math.max(settings.initialCash, 1);
  let sessionCount = 0;
  const returnStatistics: OnlineReturnStatistics = {
    count: 0,
    mean: 0,
    m2: 0,
  };

  const closePosition = (
    marketPrice: number,
    exitTime: string,
    exitReason: BacktestTrade["exitReason"] = "strategy",
    riskExitReason?: PositionRiskExitReason,
  ) => {
    if (units === 0) return;
    const previousUnits = units;

    const fillPrice = marketPrice * (1 - slippageRate);
    const proceeds = units * fillPrice;
    const fee = proceeds * commissionRate;
    cash += proceeds - fee;
    if (!inheritedPosition) {
      const returnPercent =
        ((proceeds - fee - entryCost) / Math.max(entryCost, 1)) * 100;
      tradeCount += 1;
      if (returnPercent > 0) {
        winningTradeCount += 1;
        grossProfit += returnPercent;
      } else if (returnPercent < 0) {
        grossLoss += Math.abs(returnPercent);
      }
      if (!summaryOnly) trades.push({
        entryTime,
        exitTime,
        entryPrice,
        exitPrice: fillPrice,
        returnPercent,
        exitReason,
        ...(riskExitReason ? { riskExitReason } : {}),
      });
    }
    units = 0;
    entryPrice = 0;
    entryTime = "";
    entryCost = 0;
    inheritedPosition = false;
    overlay?.recordExecution(executionIndex, previousUnits, units, fillPrice, commissionRate);
  };

  const openPosition = (marketPrice: number, nextEntryTime: string, atOpen = false) => {
    if (cash <= 0) return;
    const previousUnits = units;
    const fillPrice = marketPrice * (1 + slippageRate);
    units = cash / (fillPrice * (1 + commissionRate));
    const entryNotional = units * fillPrice;
    const fee = entryNotional * commissionRate;
    entryCost = entryNotional + fee;
    cash -= entryCost;
    entryPrice = fillPrice;
    entryTime = nextEntryTime;
    inheritedPosition = false;
    overlay?.recordExecution(executionIndex, previousUnits, units, fillPrice, commissionRate, atOpen);
  };

  const firstBar = selectedBars[0]!;
  const priorTargetIndex = context.startIndex - 1;
  if (
    !intraday &&
    priorTargetIndex >= 0 &&
    (effectiveTarget[priorTargetIndex] ?? 0) > 0
  ) {
    entryPrice = firstBar.open;
    entryCost = cash;
    units = cash / firstBar.open;
    cash = 0;
    inheritedPosition = true;
  }

  const positionOverlay = normalizeSmaPositionOverlay(settings.positionOverlay);
  if (positionOverlay && intraday) throw new Error("SMA position overlays require daily bars");
  const overlay = positionOverlay ? new SmaPositionOverlay(allBars, positionOverlay, units > 0 ? 1 : 0) : null;
  let executionIndex = context.startIndex;

  for (let index = 0; index < selectedBars.length; index += 1) {
    const bar = selectedBars[index]!;
    const originalIndex = context.startIndex + index;
    executionIndex = originalIndex;
    const orders = fullOrders?.[originalIndex];
    const session = sessionMetadata[index]!;
    const sameSessionAsPrevious =
      index > 0 &&
      session.sessionKey === sessionMetadata[index - 1]!.sessionKey;
    const canEnterIntraday =
      !intraday ||
      session.barsRemaining > DEFAULT_INTRADAY_ENTRY_CUTOFF_BARS;

    if (overlay && index > 0) {
      if (overlay.allocation > 0 && units === 0) openPosition(bar.open, bar.time, true);
      else if (overlay.allocation <= 0 && units > 0) {
        closePosition(bar.open, bar.time, "strategy", overlay.riskExitReasonAt(originalIndex - 1));
      }
    }
    let hadOrderSignal = false;
    let hadOrderIncrease = false;

    if (orders) {
      const allowEntry =
        canEnterIntraday &&
        (!entryAllowed ||
          (originalIndex > 0 && entryAllowed[originalIndex - 1]));
      const fills = resolveStrategyOrderFills(
        bar,
        orders,
        units > 0 ? "long" : "flat",
        allowEntry,
      );
      for (const fill of fills) {
        hadOrderSignal = true;
        if (fill.action === "buy") hadOrderIncrease = true;
        if (overlay) {
          const desired = overlay.request(fill.action === "buy" ? "increase" : "reduce", fill.action === "buy" ? 1 : 0, originalIndex - 1);
          if ((fill.action === "sell" && desired > 0) || (fill.action === "buy" && (units > 0 || desired <= 0))) continue;
        }
        if (fill.action === "sell") {
          closePosition(fill.fillPrice, bar.time);
        } else {
          openPosition(fill.fillPrice, bar.time, fill.fillPrice === bar.open);
        }
      }
    } else if (!overlay && index > 0 && (!intraday || sameSessionAsPrevious)) {
      const priorTarget = (effectiveTarget[originalIndex - 1] ?? 0) > 0 ? 1 : 0;
      if (priorTarget === 1 && units === 0 && canEnterIntraday) {
        openPosition(bar.open, bar.time, true);
      } else if (priorTarget === 0 && units > 0) {
        closePosition(bar.open, bar.time);
      }
    }

    if (overlay) {
      const current = effectiveTarget[originalIndex] ?? 0, previous = effectiveTarget[originalIndex - 1] ?? 0;
      const changed = Math.abs(current - previous) > 1e-10;
      if (changed && (!fullOrders || (!hadOrderSignal && current > previous))) overlay.request(current > previous ? "increase" : "reduce", current > 0 ? 1 : 0, originalIndex);
      overlay.close(originalIndex, changed || hadOrderSignal, hadOrderIncrease, changed && !fullOrders && current < previous);
    }

    if (intraday && session.isLast && units > 0) {
      closePosition(bar.close, bar.time, "session-end");
    }

    const currentEquity = cash + units * bar.close;
    peak = Math.max(peak, currentEquity);
    const drawdown = peak === 0 ? 0 : ((currentEquity - peak) / peak) * 100;
    maxDrawdown = Math.min(maxDrawdown, drawdown);
    if (!summaryOnly) {
      equity.push({ time: bar.time, equity: currentEquity, drawdown });
    }
    const recordsReturn = intraday ? session.isLast : index > 0;
    if (recordsReturn) {
      addOnlineReturn(
        returnStatistics,
        currentEquity / previousReturnEquity - 1,
      );
    }
    if (intraday ? session.isLast : true) {
      previousReturnEquity = currentEquity;
      if (intraday) sessionCount += 1;
    }
  }

  const lastBar = selectedBars.at(-1)!;
  const finalEquity = cash + units * lastBar.close;

  const performance = summaryOnly
    ? summarizePerformanceOnline(
        finalEquity,
        selectedBars[0]!,
        selectedBars.at(-1)!,
        sessionCount,
        maxDrawdown,
        onlineSharpe(returnStatistics),
        tradeCount,
        calculateBenchmarkReturn(selectedBars, settings),
        settings,
      )
    : summarizePerformance(
        finalEquity,
        equity,
        selectedBars,
        tradeCount,
        settings,
      );

  return {
    strategyId,
    parameters,
    ...performance,
    ...(positionOverlay ? { positionOverlay } : {}),
    ...(overlay ? { latestTargetAllocation: overlay.allocation } : {}),
    winRate:
      tradeCount === 0 ? 0 : (winningTradeCount / tradeCount) * 100,
    profitFactor:
      grossLoss === 0 ? (grossProfit > 0 ? 99 : 0) : grossProfit / grossLoss,
    trades,
    executedAllocation: units > 0 ? 1 : 0,
    openPosition:
      units > 0 && !inheritedPosition
        ? {
            entryTime,
            entryPrice,
          }
        : null,
    ...(settings.entryFilter
      ? { entryFilter: cloneMovingAverageSlopeFilter(settings.entryFilter) }
      : {}),
  };
}
