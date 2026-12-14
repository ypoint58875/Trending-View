import type { MarketBar } from "@/lib/market/types";
import {
  normalizeSmaPositionOverlay, SmaPositionOverlay, type PositionRiskExitReason,
} from "./sma-position-overlay";
import { DEFAULT_INTRADAY_ENTRY_CUTOFF_BARS } from "./intraday";
import {
  type AllocationSignalEvent, type AllocationRebalance, type AllocationTimelineReader,
  type BacktestSettings, type AllocationIntrabarExecution, type AllocationBacktestResult,
  isAllocationTimelineReader, createBacktestExecutionContext, type EquityPoint,
  type AllocationTimelineState,
} from "./backtest-model";
import {
  type OnlineReturnStatistics, addOnlineReturn, summarizePerformanceOnline, onlineSharpe,
  calculateBenchmarkReturn, summarizePerformance,
} from "./backtest-performance";

function clampAllocation(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), 1);
}

export interface AllocationAccountState {
  cash: number;
  units: number;
}

export function rebalanceAllocationAccount(
  account: AllocationAccountState,
  bar: MarketBar,
  marketPrice: number,
  targetAllocation: number,
  commissionRate: number,
  slippageRate: number,
  signals: readonly AllocationSignalEvent[],
  reason: AllocationRebalance["reason"] = "strategy",
  recordTrade = true,
): AllocationRebalance | true | undefined {
  const equityAtFill = account.cash + account.units * marketPrice;
  if (equityAtFill <= 0 || marketPrice <= 0) return;
  const fromAllocation = clampAllocation(
    (account.units * marketPrice) / equityAtFill,
  );
  const desiredUnits = (equityAtFill * targetAllocation) / marketPrice;
  const unitDelta = desiredUnits - account.units;
  const tolerance = Math.max(desiredUnits, account.units, 1) * 1e-10;

  if (unitDelta > tolerance) {
    const fillPrice = marketPrice * (1 + slippageRate);
    const unitCost = fillPrice * (1 + commissionRate);
    const boughtUnits = Math.min(unitDelta, account.cash / unitCost);
    if (boughtUnits <= tolerance) return;
    account.cash -= boughtUnits * unitCost;
    account.units += boughtUnits;
    if (!recordTrade) return true;
    return {
      time: bar.time,
      fromAllocation,
      targetAllocation,
      fillPrice,
      reason,
      signals: [...signals],
    };
  } else if (unitDelta < -tolerance) {
    const fillPrice = marketPrice * (1 - slippageRate);
    const soldUnits = Math.min(-unitDelta, account.units);
    if (soldUnits <= tolerance) return;
    account.cash += soldUnits * fillPrice * (1 - commissionRate);
    account.units -= soldUnits;
    if (!recordTrade) return true;
    return {
      time: bar.time,
      fromAllocation,
      targetAllocation,
      fillPrice,
      reason,
      signals: [...signals],
    };
  }
}

export function runAllocationBacktest(
  allBars: MarketBar[],
  fullTarget: readonly number[] | AllocationTimelineReader,
  settings: BacktestSettings,
  fullSignalEvents?: readonly (readonly AllocationSignalEvent[])[],
  fullIntrabarExecutions?: readonly (
    readonly AllocationIntrabarExecution[]
  )[],
): AllocationBacktestResult {
  const timelineReader = isAllocationTimelineReader(fullTarget)
    ? fullTarget
    : null;
  const arrayTarget = timelineReader
    ? null
    : (fullTarget as readonly number[]);
  if (fullTarget.length !== allBars.length) {
    throw new Error("Allocation target must align with market bars");
  }
  if (fullSignalEvents && fullSignalEvents.length !== allBars.length) {
    throw new Error("Allocation signal events must align with market bars");
  }
  if (
    fullIntrabarExecutions &&
    fullIntrabarExecutions.length !== allBars.length
  ) {
    throw new Error("Allocation intrabar executions must align with market bars");
  }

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

  const account = { cash: Math.max(settings.initialCash, 1), units: 0 };
  let peak = account.cash;
  const commissionRate = Math.max(settings.commissionRate, 0);
  const slippageRate = Math.max(settings.slippageRate, 0);
  const summaryOnly = Boolean(settings.summaryOnly);
  const equity: EquityPoint[] = [];
  const rebalances: AllocationRebalance[] = [];
  let rebalanceCount = 0;
  let maxDrawdown = 0;
  let previousReturnEquity = Math.max(settings.initialCash, 1);
  let sessionCount = 0;
  const returnStatistics: OnlineReturnStatistics = {
    count: 0,
    mean: 0,
    m2: 0,
  };
  const firstBar = selectedBars[0]!;
  const priorTargetIndex = context.startIndex - 1;
  const timelineStateAt = (index: number): AllocationTimelineState =>
    timelineReader
      ? timelineReader.stateAt(index)
      : {
          targetAllocation: clampAllocation(arrayTarget?.[index] ?? 0),
          signals: fullSignalEvents?.[index] ?? [],
          intrabarExecutions:
            settings.executionPolicy === "next-open"
              ? []
              : (fullIntrabarExecutions?.[index] ?? []),
        };
  let previousTimelineState =
    priorTargetIndex >= 0 ? timelineStateAt(priorTargetIndex) : null;
  const openingAllocation =
    !intraday && priorTargetIndex >= 0
      ? clampAllocation(previousTimelineState?.targetAllocation ?? 0)
      : 0;
  if (openingAllocation > 0) {
    const openingEquity = account.cash;
    account.units =
      (openingEquity * openingAllocation) /
      firstBar.open;
    account.cash = openingEquity * (1 - openingAllocation);
  }
  let plannedAllocation = openingAllocation;
  const positionOverlay = normalizeSmaPositionOverlay(settings.positionOverlay);
  if (positionOverlay && intraday) throw new Error("SMA position overlays require daily bars");
  const overlay = positionOverlay ? new SmaPositionOverlay(allBars, positionOverlay, openingAllocation) : null;
  let executionIndex = context.startIndex;

  const rebalanceAtPrice = (
    bar: MarketBar,
    marketPrice: number,
    targetAllocation: number,
    signals: readonly AllocationSignalEvent[],
    reason: AllocationRebalance["reason"] = "strategy",
    atOpen = false,
    riskExitReason?: PositionRiskExitReason,
  ) => {
    const previousUnits = account.units;
    const trade = rebalanceAllocationAccount(
      account, bar, marketPrice, targetAllocation, commissionRate, slippageRate, signals, reason, !summaryOnly,
    );
    if (!trade) return;
    overlay?.recordExecution(executionIndex, previousUnits, account.units,
      marketPrice * (account.units > previousUnits ? 1 + slippageRate : 1 - slippageRate), commissionRate, atOpen);
    rebalanceCount += 1;
    if (trade !== true) {
      if (riskExitReason) {
        trade.riskExitReason = riskExitReason;
        trade.signals = ["long-exit"];
      }
      rebalances.push(trade);
    }
  };

  for (let index = 0; index < selectedBars.length; index += 1) {
    const bar = selectedBars[index]!;
    const originalIndex = context.startIndex + index;
    executionIndex = originalIndex;
    const currentTimelineState = timelineStateAt(originalIndex);
    const session = sessionMetadata[index]!;
    const sameSessionAsPrevious =
      index > 0 &&
      session.sessionKey === sessionMetadata[index - 1]!.sessionKey;
    const canIncreaseIntraday =
      !intraday ||
      session.barsRemaining > DEFAULT_INTRADAY_ENTRY_CUTOFF_BARS;
    if (index > 0 && (!intraday || sameSessionAsPrevious)) {
      const nextAllocation = clampAllocation(
        overlay ? overlay.allocation : previousTimelineState?.targetAllocation ?? 0,
      );
      if (
        Math.abs(nextAllocation - plannedAllocation) > 1e-10 &&
        (nextAllocation <= plannedAllocation || canIncreaseIntraday)
      ) {
        rebalanceAtPrice(
          bar,
          bar.open,
          nextAllocation,
          overlay && !previousTimelineState?.signals.length
            ? [nextAllocation > plannedAllocation ? "long-entry" : "long-exit"]
            : previousTimelineState?.signals ?? [],
          "strategy", true,
          nextAllocation === 0 ? overlay?.riskExitReasonAt(originalIndex - 1) : undefined,
        );
        plannedAllocation = nextAllocation;
      }
    }

    const intrabarExecutions = settings.executionPolicy === "next-open"
      ? []
      : currentTimelineState.intrabarExecutions;
    let intrabarIncrease = false;
    for (const execution of intrabarExecutions) {
      const requestedTarget = clampAllocation(execution.targetAllocation);
      if (requestedTarget >= plannedAllocation) intrabarIncrease = true;
      const targetAllocation = overlay
        ? overlay.request(requestedTarget >= plannedAllocation ? "increase" : "reduce", requestedTarget, originalIndex - 1)
        : requestedTarget;
      if (
        Number.isFinite(execution.fillPrice) &&
        Math.abs(targetAllocation - plannedAllocation) > 1e-10 &&
        (targetAllocation <= plannedAllocation || canIncreaseIntraday)
      ) {
        rebalanceAtPrice(
          bar,
          execution.fillPrice,
          targetAllocation,
          execution.signals,
          "strategy", execution.fillPrice === bar.open,
        );
        plannedAllocation = targetAllocation;
      }
    }

    if (intraday && session.isLast && plannedAllocation > 0) {
      rebalanceAtPrice(
        bar,
        bar.close,
        0,
        ["long-exit"],
        "session-end",
      );
      plannedAllocation = 0;
    }

    if (overlay) {
      const rawPrevious = previousTimelineState?.targetAllocation ?? 0;
      const rawCurrent = currentTimelineState.targetAllocation;
      const changed = Math.abs(rawCurrent - rawPrevious) > 1e-10;
      if (changed && intrabarExecutions.length === 0) overlay.request(rawCurrent > rawPrevious ? "increase" : "reduce", rawCurrent, originalIndex);
      overlay.close(originalIndex, changed || currentTimelineState.signals.length > 0 || intrabarExecutions.length > 0,
        intrabarIncrease, changed && intrabarExecutions.length === 0 && rawCurrent < rawPrevious);
    }

    const currentEquity = account.cash + account.units * bar.close;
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
    previousTimelineState = currentTimelineState;
  }

  const lastBar = selectedBars.at(-1)!;
  const finalEquity = account.cash + account.units * lastBar.close;

  const performance = summaryOnly
    ? summarizePerformanceOnline(
        finalEquity,
        selectedBars[0]!,
        selectedBars.at(-1)!,
        sessionCount,
        maxDrawdown,
        onlineSharpe(returnStatistics),
        rebalanceCount,
        calculateBenchmarkReturn(selectedBars, settings),
        settings,
      )
    : summarizePerformance(
        finalEquity,
        equity,
        selectedBars,
        rebalanceCount,
        settings,
      );
  return {
    ...performance,
    rebalances,
    ...(positionOverlay ? { positionOverlay } : {}),
    ...(overlay ? { latestTargetAllocation: overlay.allocation } : {}),
    executedAllocation: account.units > 0 ? plannedAllocation : 0,
    openingPosition:
      openingAllocation > 0
        ? {
            time: firstBar.time,
            price: firstBar.open,
            allocation: openingAllocation,
          }
        : null,
  };
}
