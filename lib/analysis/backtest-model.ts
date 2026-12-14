import type { MarketBar, MarketInterval } from "@/lib/market/types";
import { type StrategyId, type StrategyParameters } from "./strategies";
import {
  type PositionRiskExitReason, type SmaPositionOverlayOptions,
} from "./sma-position-overlay";
import { type MovingAverageSlopeFilter } from "./entry-filter";
import { buildIntradaySessionMetadata, type IntradaySessionMetadata } from "./intraday";

export interface BacktestSettings {
  positionOverlay?: SmaPositionOverlayOptions;
  initialCash: number;
  commissionRate: number;
  slippageRate: number;
  startTime?: string;
  endTime?: string;
  interval: MarketInterval;
  executionPolicy?: "hybrid" | "next-open";
  entryFilter?: MovingAverageSlopeFilter | null;
  entryFilterAllowed?: readonly boolean[];
  /** Skip chart/trade detail allocation while preserving execution metrics. */
  summaryOnly?: boolean;
  executionContext?: BacktestExecutionContext;
}

export interface BacktestExecutionContext {
  bars: MarketBar[];
  selectedBars: MarketBar[];
  startIndex: number;
  sessionMetadata: IntradaySessionMetadata[];
}

export function createBacktestExecutionContext(
  bars: MarketBar[],
  settings: Pick<BacktestSettings, "startTime" | "endTime">,
): BacktestExecutionContext {
  const selectedBars = filterRange(bars, settings.startTime, settings.endTime);
  const startIndex = selectedBars.length > 0
    ? bars.indexOf(selectedBars[0]!)
    : 0;
  return {
    bars,
    selectedBars,
    startIndex,
    sessionMetadata: buildIntradaySessionMetadata(selectedBars),
  };
}

export interface EquityPoint {
  time: string;
  equity: number;
  drawdown: number;
}

export interface BacktestTrade {
  entryTime: string;
  exitTime: string;
  entryPrice: number;
  exitPrice: number;
  returnPercent: number;
  exitReason: "strategy" | "range-end" | "session-end";
  riskExitReason?: PositionRiskExitReason;
}

export interface BacktestOpenPosition {
  entryTime: string;
  entryPrice: number;
}

export interface BacktestPerformance {
  positionOverlay?: SmaPositionOverlayOptions;
  /** Latest completed-close overlay intent, possibly pending next-open execution. */
  latestTargetAllocation?: number;
  /** Last executed plan allocation, excluding a newest-close pending target. */
  executedAllocation?: number;
  totalReturn: number;
  annualizedReturn: number;
  benchmarkReturn: number;
  maxDrawdown: number;
  sharpe: number;
  tradeCount: number;
  finalEquity: number;
  score: number;
  equity: EquityPoint[];
}

export interface BacktestResult extends BacktestPerformance {
  strategyId: StrategyId;
  parameters: StrategyParameters;
  winRate: number;
  profitFactor: number;
  trades: BacktestTrade[];
  openPosition?: BacktestOpenPosition | null;
  entryFilter?: MovingAverageSlopeFilter | null;
}

export interface AllocationRebalance {
  time: string;
  fromAllocation: number;
  targetAllocation: number;
  fillPrice: number;
  reason: "strategy" | "range-end" | "session-end";
  riskExitReason?: PositionRiskExitReason;
  signals?: AllocationSignalEvent[];
}

export interface AllocationIntrabarExecution {
  targetAllocation: number;
  fillPrice: number;
  signals: AllocationSignalEvent[];
}

export interface AllocationBacktestResult extends BacktestPerformance {
  rebalances: AllocationRebalance[];
  openingPosition?: AllocationOpeningPosition | null;
}

export interface AllocationOpeningPosition {
  time: string;
  price: number;
  allocation: number;
}

export type AllocationSignalEvent =
  | "long-entry"
  | "long-exit"
  | "short-entry"
  | "short-exit";

export interface AllocationTimelineState {
  targetAllocation: number;
  signals: readonly AllocationSignalEvent[];
  intrabarExecutions: readonly AllocationIntrabarExecution[];
}

export interface AllocationTimelineReader {
  length: number;
  stateAt(index: number): AllocationTimelineState;
}

export function isAllocationTimelineReader(
  value: readonly number[] | AllocationTimelineReader,
): value is AllocationTimelineReader {
  return !Array.isArray(value);
}

function filterRange(bars: MarketBar[], startTime?: string, endTime?: string) {
  const normalize = (value: string) => value.replace("T", " ");
  const start = startTime ? normalize(startTime) : "";
  const end = endTime
    ? endTime.length === 10
      ? `${endTime} 23:59`
      : normalize(endTime)
    : "";
  return bars.filter((bar) => {
    const time = normalize(bar.time);
    return (!start || time >= start) && (!end || time <= end);
  });
}
