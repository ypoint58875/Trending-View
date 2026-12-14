/** Stable public entry point. Internal stages import their direct dependencies. */
export {
  DEFAULT_STRATEGY_A_ALLOCATION, DEFAULT_STRATEGY_B_ALLOCATION,
  SCREENING_POSITIONING_MODEL_VERSION, SCREENING_RESULT_MODEL_VERSION,
  DEFAULT_TACTICAL_ALLOCATION_MODE, MULTI_STRATEGY_CORE_ALLOCATION,
  MULTI_STRATEGY_BALANCED_ALLOCATION, MULTI_STRATEGY_TACTICAL_FULL_SUPPORT,
  MULTI_STRATEGY_TACTICAL_BASE_SUPPORT, MULTI_STRATEGY_FULL_HOLD_SUPPORT,
  MULTI_STRATEGY_BASE_HOLD_SUPPORT, MULTI_STRATEGY_VOLATILITY_ELEVATED_RATIO,
  MULTI_STRATEGY_VOLATILITY_HIGH_RATIO, MULTI_STRATEGY_VOLATILITY_SEVERE_RATIO,
  TACTICAL_ALLOCATION_MODES, type TacticalAllocationMode, ALLOWED_POSITION_LEVELS,
  STRATEGY_LAYER_ALLOCATION_CANDIDATES, COMBINATION_FINALISTS_PER_STRATEGY,
  COMBINATION_STRATEGY_PERCENTILE, ROLLING_SINGLE_FINALISTS_PER_STRATEGY,
  SCREENING_ENTRY_FILTER_FINALISTS_PER_STRATEGY, MAX_COMBINATION_PAIR_FINALISTS,
  MAX_COMBINATION_RESULTS, MAX_MULTI_STRATEGY_RESULTS_PER_PRIMARY,
  MAX_MULTI_STRATEGY_FINALISTS_PER_PRIMARY, MAX_MULTI_STRATEGY_FINALISTS_PER_LEVEL,
  MAX_TRIPLE_PARENT_PAIRS, MAX_TRIPLE_REFERENCE_FINALISTS, MAX_QUADRUPLE_PARENT_TRIPLES,
  MAX_QUADRUPLE_REFERENCE_FINALISTS, MAX_QUINTUPLE_PARENT_QUADRUPLES,
  MAX_QUINTUPLE_REFERENCE_FINALISTS, type TwoStrategyAllocation, type ThreeStrategyAllocation,
  type FourStrategyAllocation, type FiveStrategyAllocation, type SixStrategyAllocation,
  type SevenStrategyAllocation, type EightStrategyAllocation, type NineStrategyAllocation,
  type HigherOrderStrategyCount, type HigherOrderStrategyAllocation,
  TWO_STRATEGY_ALLOCATION_CANDIDATES, THREE_STRATEGY_ALLOCATION_CANDIDATES,
  FOUR_STRATEGY_ALLOCATION_CANDIDATES, FIVE_STRATEGY_ALLOCATION_CANDIDATES,
  SIX_STRATEGY_ALLOCATION_CANDIDATES, NINE_STRATEGY_ALLOCATION_CANDIDATES,
  type StrategySelection, type StrategyAllocationPlan, type StrategyCombination,
  type StrategyCombinationResult, type StrategySlot, STRATEGY_SLOTS,
  type CombinationScreeningStage, type CombinationScreeningProgress,
  type CombinationOptimizationResult, type OptimizeStrategyCombinationsOptions,
  type StrategyFinalist, selectCombinationStrategyIds, type EntryFilterCandidate,
  type StrategyPairFinalist, type StrategyTripleFinalist, type StrategyGroupFinalist,
  type CombinationOptimizationCheckpoint,
} from "./combination-model";
export {
  resolveTacticalAllocationMode, buildStrategyPlanAllocationTarget, type StrategySignalHorizon,
  summarizeStrategySignalHorizon, resolveRelativeLongStrategy,
  buildMultiStrategyVolatilityRiskCaps, type StrategyPlanTimeline,
  buildStrategyPlanTimelineFromTargets, buildThreeStrategyPlanTimelineFromTargets,
} from "./combination-timeline";
export {
  buildStrategyPlanTarget, buildStrategyPlanTimeline, type LiveAllocationGuidance,
  buildLiveAllocationGuidance, buildStrategyCombinationTarget, runStrategyCombinationBacktest,
} from "./combination-execution";
export {
  entryFilterKey,
} from "./combination-ranking";
export {
  optimizeStrategyCombinations,
} from "./combination-optimizer";
