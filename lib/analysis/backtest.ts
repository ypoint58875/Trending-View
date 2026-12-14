/** Stable public entry point. Internal stages import their direct dependencies. */
export {
  type BacktestSettings, type BacktestExecutionContext, createBacktestExecutionContext,
  type EquityPoint, type BacktestTrade, type BacktestOpenPosition, type BacktestPerformance,
  type BacktestResult, type AllocationRebalance, type AllocationIntrabarExecution,
  type AllocationBacktestResult, type AllocationOpeningPosition, type AllocationSignalEvent,
  type AllocationTimelineState, type AllocationTimelineReader,
} from "./backtest-model";
export {
  type AllocationAccountState, rebalanceAllocationAccount, runAllocationBacktest,
} from "./backtest-allocation";
export {
  runBacktest, runBacktestFromTarget,
} from "./backtest-execution";
