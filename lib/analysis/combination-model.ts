import { type CycleParameterProfile } from "./cycle-parameter-profile";
import type { MarketInterval } from "@/lib/market/types";
import {
  type AllocationBacktestResult, type BacktestResult, type BacktestSettings,
} from "./backtest";
import {
  MAX_SCREENING_RESULTS_PER_CATEGORY, compareScreeningResults, type ScreeningCandidate,
  type ScreeningObjective,
} from "./screening";
import { STRATEGIES, type StrategyId, type StrategyParameters } from "./strategies";
import { type StrategyOrderFill } from "./strategy-execution";
import type { StrategyOrderSeries } from "./strategy-orders";
import { type MovingAverageSlopeFilter } from "./entry-filter";
import { type StrategySignalHorizon } from "./combination-timeline";

export const DEFAULT_STRATEGY_A_ALLOCATION = 0.6;
export const DEFAULT_STRATEGY_B_ALLOCATION = 0.4;
export const SCREENING_POSITIONING_MODEL_VERSION = 2;
export const SCREENING_RESULT_MODEL_VERSION = 8;
export const DEFAULT_TACTICAL_ALLOCATION_MODE = "add-on-short-entry" as const;
export const MULTI_STRATEGY_CORE_ALLOCATION = 0.6;
export const MULTI_STRATEGY_BALANCED_ALLOCATION = 0.8;
export const MULTI_STRATEGY_TACTICAL_FULL_SUPPORT = 0.7;
export const MULTI_STRATEGY_TACTICAL_BASE_SUPPORT = 0.3;
export const MULTI_STRATEGY_FULL_HOLD_SUPPORT = 0.4;
export const MULTI_STRATEGY_BASE_HOLD_SUPPORT = 0.6;
export const MULTI_STRATEGY_VOLATILITY_ELEVATED_RATIO = 1.25;
export const MULTI_STRATEGY_VOLATILITY_HIGH_RATIO = 1.5;
export const MULTI_STRATEGY_VOLATILITY_SEVERE_RATIO = 2;
export const TACTICAL_ALLOCATION_MODES = [
  DEFAULT_TACTICAL_ALLOCATION_MODE,
  "reduce-on-short-exit",
] as const;
export type TacticalAllocationMode =
  (typeof TACTICAL_ALLOCATION_MODES)[number];
export const ALLOWED_POSITION_LEVELS = [
  0,
  0.3,
  0.4,
  0.5,
  0.6,
  0.7,
  1,
] as const;
export const STRATEGY_LAYER_ALLOCATION_CANDIDATES = [
  0.3,
  0.4,
  0.5,
  0.6,
  0.7,
] as const;
export const COMBINATION_FINALISTS_PER_STRATEGY = 6;
/** Every eligible family participates in combination search. */
export const COMBINATION_STRATEGY_PERCENTILE = 100;
export const ROLLING_SINGLE_FINALISTS_PER_STRATEGY = 10;
export const SCREENING_ENTRY_FILTER_FINALISTS_PER_STRATEGY = 60;
export const MAX_COMBINATION_PAIR_FINALISTS = 4_096;
export const MAX_COMBINATION_RESULTS = MAX_SCREENING_RESULTS_PER_CATEGORY;
export const MAX_MULTI_STRATEGY_RESULTS_PER_PRIMARY = 3;
export const MAX_MULTI_STRATEGY_FINALISTS_PER_PRIMARY = 16;
export const MAX_MULTI_STRATEGY_FINALISTS_PER_LEVEL =
  MAX_MULTI_STRATEGY_FINALISTS_PER_PRIMARY * STRATEGIES.length;
export const MAX_TRIPLE_PARENT_PAIRS =
  MAX_MULTI_STRATEGY_FINALISTS_PER_LEVEL;
export const MAX_TRIPLE_REFERENCE_FINALISTS =
  MAX_MULTI_STRATEGY_FINALISTS_PER_LEVEL;
export const MAX_QUADRUPLE_PARENT_TRIPLES =
  MAX_MULTI_STRATEGY_FINALISTS_PER_LEVEL;
export const MAX_QUADRUPLE_REFERENCE_FINALISTS =
  MAX_MULTI_STRATEGY_FINALISTS_PER_LEVEL;
export const MAX_QUINTUPLE_PARENT_QUADRUPLES =
  MAX_MULTI_STRATEGY_FINALISTS_PER_LEVEL;
export const MAX_QUINTUPLE_REFERENCE_FINALISTS =
  MAX_MULTI_STRATEGY_FINALISTS_PER_LEVEL;

export interface TwoStrategyAllocation {
  strategyAAllocation: number;
  strategyBAllocation: number;
  tacticalMode?: TacticalAllocationMode;
}

export interface ThreeStrategyAllocation extends TwoStrategyAllocation {
  strategyCAllocation: number;
}

export interface FourStrategyAllocation extends ThreeStrategyAllocation {
  strategyDAllocation: number;
}

export interface FiveStrategyAllocation extends FourStrategyAllocation {
  strategyEAllocation: number;
}

export interface SixStrategyAllocation extends FiveStrategyAllocation {
  strategyFAllocation: number;
}

export interface SevenStrategyAllocation extends SixStrategyAllocation {
  strategyGAllocation: number;
}

export interface EightStrategyAllocation extends SevenStrategyAllocation {
  strategyHAllocation: number;
}

export interface NineStrategyAllocation extends EightStrategyAllocation {
  strategyIAllocation: number;
}

export type HigherOrderStrategyCount = 4 | 5 | 6 | 7 | 8 | 9;
export type HigherOrderStrategyAllocation =
  | FourStrategyAllocation
  | FiveStrategyAllocation
  | SixStrategyAllocation
  | SevenStrategyAllocation
  | EightStrategyAllocation
  | NineStrategyAllocation;

export const TWO_STRATEGY_ALLOCATION_CANDIDATES: readonly TwoStrategyAllocation[] =
  TACTICAL_ALLOCATION_MODES.flatMap((tacticalMode) => [
    {
      strategyAAllocation: DEFAULT_STRATEGY_A_ALLOCATION,
      strategyBAllocation: DEFAULT_STRATEGY_B_ALLOCATION,
      tacticalMode,
    },
    {
      strategyAAllocation: DEFAULT_STRATEGY_B_ALLOCATION,
      strategyBAllocation: DEFAULT_STRATEGY_A_ALLOCATION,
      tacticalMode,
    },
    {
      strategyAAllocation: 0.5,
      strategyBAllocation: 0.5,
      tacticalMode,
    },
    {
      strategyAAllocation: 0.7,
      strategyBAllocation: 0.3,
      tacticalMode,
    },
    {
      strategyAAllocation: 0.3,
      strategyBAllocation: 0.7,
      tacticalMode,
    },
  ]);

export const THREE_STRATEGY_ALLOCATION_CANDIDATES: readonly ThreeStrategyAllocation[] =
  (() => {
    const allocations: ThreeStrategyAllocation[] = [];
    for (let strategyATenths = 1; strategyATenths <= 8; strategyATenths += 1) {
      for (
        let strategyBTenths = 1;
        strategyBTenths <= 9 - strategyATenths;
        strategyBTenths += 1
      ) {
        const strategyCTenths = 10 - strategyATenths - strategyBTenths;
        if (strategyCTenths < 1) continue;
        allocations.push({
          strategyAAllocation: strategyATenths / 10,
          strategyBAllocation: strategyBTenths / 10,
          strategyCAllocation: strategyCTenths / 10,
          tacticalMode: DEFAULT_TACTICAL_ALLOCATION_MODE,
        });
      }
    }
    return allocations;
  })();

function buildPositiveTenthAllocations(
  strategyCount: HigherOrderStrategyCount,
): number[][] {
  const allocations: number[][] = [];
  const build = (remainingTenths: number, current: number[]) => {
    if (current.length === strategyCount - 1) {
      if (remainingTenths >= 1) {
        allocations.push([...current, remainingTenths].map((value) => value / 10));
      }
      return;
    }
    const remainingSlots = strategyCount - current.length - 1;
    for (
      let allocation = 1;
      allocation <= remainingTenths - remainingSlots;
      allocation += 1
    ) {
      build(remainingTenths - allocation, [...current, allocation]);
    }
  };
  build(10, []);
  return allocations;
}

export const FOUR_STRATEGY_ALLOCATION_CANDIDATES: readonly FourStrategyAllocation[] =
  buildPositiveTenthAllocations(4).map(
      ([strategyAAllocation, strategyBAllocation, strategyCAllocation, strategyDAllocation]) => ({
        strategyAAllocation,
        strategyBAllocation,
        strategyCAllocation,
        strategyDAllocation,
        tacticalMode: DEFAULT_TACTICAL_ALLOCATION_MODE,
      }),
  );

export const FIVE_STRATEGY_ALLOCATION_CANDIDATES: readonly FiveStrategyAllocation[] =
  buildPositiveTenthAllocations(5).map(
      ([strategyAAllocation, strategyBAllocation, strategyCAllocation, strategyDAllocation, strategyEAllocation]) => ({
        strategyAAllocation,
        strategyBAllocation,
        strategyCAllocation,
        strategyDAllocation,
        strategyEAllocation,
        tacticalMode: DEFAULT_TACTICAL_ALLOCATION_MODE,
      }),
  );

function buildHigherOrderAllocationCandidates<T extends HigherOrderStrategyAllocation>(
  strategyCount: HigherOrderStrategyCount,
): readonly T[] {
  const allocationSlots = [
    "strategyA",
    "strategyB",
    "strategyC",
    "strategyD",
    "strategyE",
    "strategyF",
    "strategyG",
    "strategyH",
    "strategyI",
  ] as const;
  return buildPositiveTenthAllocations(strategyCount).map((allocations) => ({
    ...Object.fromEntries(
      allocations.map((allocation, index) => [
        `${allocationSlots[index]}Allocation`,
        allocation,
      ]),
    ),
    tacticalMode: DEFAULT_TACTICAL_ALLOCATION_MODE,
  })) as unknown as readonly T[];
}

export const SIX_STRATEGY_ALLOCATION_CANDIDATES =
  buildHigherOrderAllocationCandidates<SixStrategyAllocation>(6);
export const NINE_STRATEGY_ALLOCATION_CANDIDATES =
  buildHigherOrderAllocationCandidates<NineStrategyAllocation>(9);

export interface StrategySelection {
  strategyId: StrategyId;
  parameters: StrategyParameters;
}

export interface StrategyAllocationPlan {
  positionOverlay?: BacktestSettings["positionOverlay"];
  strategyA: StrategySelection | null;
  strategyB: StrategySelection | null;
  strategyC?: StrategySelection | null;
  strategyD?: StrategySelection | null;
  strategyE?: StrategySelection | null;
  strategyF?: StrategySelection | null;
  strategyG?: StrategySelection | null;
  strategyH?: StrategySelection | null;
  strategyI?: StrategySelection | null;
  strategyAAllocation: number;
  strategyBAllocation: number;
  strategyCAllocation?: number;
  strategyDAllocation?: number;
  strategyEAllocation?: number;
  strategyFAllocation?: number;
  strategyGAllocation?: number;
  strategyHAllocation?: number;
  strategyIAllocation?: number;
  tacticalMode?: TacticalAllocationMode;
  strategyAEntryFilter?: MovingAverageSlopeFilter | null;
  strategyBEntryFilter?: MovingAverageSlopeFilter | null;
  strategyCEntryFilter?: MovingAverageSlopeFilter | null;
  strategyDEntryFilter?: MovingAverageSlopeFilter | null;
  strategyEEntryFilter?: MovingAverageSlopeFilter | null;
  strategyFEntryFilter?: MovingAverageSlopeFilter | null;
  strategyGEntryFilter?: MovingAverageSlopeFilter | null;
  strategyHEntryFilter?: MovingAverageSlopeFilter | null;
  strategyIEntryFilter?: MovingAverageSlopeFilter | null;
  /** Legacy shared filter, read only for backward compatibility. */
  entryFilter?: MovingAverageSlopeFilter | null;
}

export interface StrategyCombination {
  strategyAId: StrategyId;
  strategyAParameters: StrategyParameters;
  strategyBId: StrategyId;
  strategyBParameters: StrategyParameters;
  strategyCId?: StrategyId;
  strategyCParameters?: StrategyParameters;
  strategyDId?: StrategyId;
  strategyDParameters?: StrategyParameters;
  strategyEId?: StrategyId;
  strategyEParameters?: StrategyParameters;
  strategyFId?: StrategyId;
  strategyFParameters?: StrategyParameters;
  strategyGId?: StrategyId;
  strategyGParameters?: StrategyParameters;
  strategyHId?: StrategyId;
  strategyHParameters?: StrategyParameters;
  strategyIId?: StrategyId;
  strategyIParameters?: StrategyParameters;
  strategyAAllocation: number;
  strategyBAllocation: number;
  strategyCAllocation?: number;
  strategyDAllocation?: number;
  strategyEAllocation?: number;
  strategyFAllocation?: number;
  strategyGAllocation?: number;
  strategyHAllocation?: number;
  strategyIAllocation?: number;
  tacticalMode?: TacticalAllocationMode;
  strategyAEntryFilter?: MovingAverageSlopeFilter | null;
  strategyBEntryFilter?: MovingAverageSlopeFilter | null;
  strategyCEntryFilter?: MovingAverageSlopeFilter | null;
  strategyDEntryFilter?: MovingAverageSlopeFilter | null;
  strategyEEntryFilter?: MovingAverageSlopeFilter | null;
  strategyFEntryFilter?: MovingAverageSlopeFilter | null;
  strategyGEntryFilter?: MovingAverageSlopeFilter | null;
  strategyHEntryFilter?: MovingAverageSlopeFilter | null;
  strategyIEntryFilter?: MovingAverageSlopeFilter | null;
  /** Legacy shared filter, read only for backward compatibility. */
  entryFilter?: MovingAverageSlopeFilter | null;
}

export interface StrategyCombinationResult extends AllocationBacktestResult {
  strategyAId: StrategyId;
  strategyAParameters: StrategyParameters;
  strategyBId: StrategyId;
  strategyBParameters: StrategyParameters;
  strategyCId?: StrategyId;
  strategyCParameters?: StrategyParameters;
  strategyDId?: StrategyId;
  strategyDParameters?: StrategyParameters;
  strategyEId?: StrategyId;
  strategyEParameters?: StrategyParameters;
  strategyFId?: StrategyId;
  strategyFParameters?: StrategyParameters;
  strategyGId?: StrategyId;
  strategyGParameters?: StrategyParameters;
  strategyHId?: StrategyId;
  strategyHParameters?: StrategyParameters;
  strategyIId?: StrategyId;
  strategyIParameters?: StrategyParameters;
  strategyAAllocation: number;
  strategyBAllocation: number;
  strategyCAllocation?: number;
  strategyDAllocation?: number;
  strategyEAllocation?: number;
  strategyFAllocation?: number;
  strategyGAllocation?: number;
  strategyHAllocation?: number;
  strategyIAllocation?: number;
  tacticalMode?: TacticalAllocationMode;
  relativeLongStrategy: StrategySlot;
  strategyAEntryFilter?: MovingAverageSlopeFilter | null;
  strategyBEntryFilter?: MovingAverageSlopeFilter | null;
  strategyCEntryFilter?: MovingAverageSlopeFilter | null;
  strategyDEntryFilter?: MovingAverageSlopeFilter | null;
  strategyEEntryFilter?: MovingAverageSlopeFilter | null;
  strategyFEntryFilter?: MovingAverageSlopeFilter | null;
  strategyGEntryFilter?: MovingAverageSlopeFilter | null;
  strategyHEntryFilter?: MovingAverageSlopeFilter | null;
  strategyIEntryFilter?: MovingAverageSlopeFilter | null;
  /** Legacy shared-filter compatibility; new results leave this unset. */
  entryFilter?: MovingAverageSlopeFilter | null;
}

export type StrategySlot =
  | "strategyA"
  | "strategyB"
  | "strategyC"
  | "strategyD"
  | "strategyE"
  | "strategyF"
  | "strategyG"
  | "strategyH"
  | "strategyI";

export const STRATEGY_SLOTS: readonly StrategySlot[] = [
  "strategyA",
  "strategyB",
  "strategyC",
  "strategyD",
  "strategyE",
  "strategyF",
  "strategyG",
  "strategyH",
  "strategyI",
];

export type CombinationScreeningStage =
  | "strategies"
  | "entryFilters"
  | "pairs"
  | "allocations"
  | "triples"
  | "tripleAllocations"
  | "quadruples"
  | "quadrupleAllocations"
  | "quintuples"
  | "quintupleAllocations"
  | "sextuples"
  | "sextupleAllocations";

export interface CombinationScreeningProgress {
  completed: number;
  total: number;
  stageCompleted: number;
  stageTotal: number;
  failed: number;
  stage: CombinationScreeningStage;
  strategyAId: StrategyId | null;
  strategyBId: StrategyId | null;
  strategyCId?: StrategyId | null;
  strategyDId?: StrategyId | null;
  strategyEId?: StrategyId | null;
  strategyFId?: StrategyId | null;
}

export interface CombinationOptimizationResult {
  singleResults: BacktestResult[];
  singleCandidatePool: BacktestResult[];
  results: StrategyCombinationResult[];
  evaluatedCount: number;
  totalCandidates: number;
  failedCount: number;
  cancelled: boolean;
}

export interface OptimizeStrategyCombinationsOptions {
  cycleParameterProfile?: CycleParameterProfile;
  candidates?: readonly ScreeningCandidate[];
  excludedStrategyIds?: readonly StrategyId[];
  objective?: ScreeningObjective;
  entryFilters?: readonly MovingAverageSlopeFilter[];
  entryFilterAllowedByKey?: ReadonlyMap<string, readonly boolean[]>;
  allocationCandidates?: readonly TwoStrategyAllocation[];
  tripleAllocationCandidates?: readonly ThreeStrategyAllocation[];
  quadrupleAllocationCandidates?: readonly FourStrategyAllocation[];
  quintupleAllocationCandidates?: readonly FiveStrategyAllocation[];
  sextupleAllocationCandidates?: readonly SixStrategyAllocation[];
  includeTriples?: boolean;
  maxCombinationStrategies?: number;
  retainedSinglesPerStrategy?: number;
  maxPairFinalists?: number;
  maxTripleParentPairs?: number;
  maxTripleFinalists?: number;
  maxQuadrupleParentTriples?: number;
  maxQuadrupleFinalists?: number;
  maxQuintupleParentQuadruples?: number;
  maxQuintupleFinalists?: number;
  signal?: AbortSignal;
  yieldEvery?: number;
  /** Persist an exact intra-stage checkpoint after this many evaluations. */
  checkpointEvery?: number;
  onProgress?: (progress: CombinationScreeningProgress) => void;
  resumeCheckpoint?: CombinationOptimizationCheckpoint | null;
  onCheckpoint?: (checkpoint: CombinationOptimizationCheckpoint) => void;
}

export type NumericTargetSeries = readonly number[] | Uint8Array;

export interface StrategyFinalist {
  result: BacktestResult;
  target: Uint8Array;
  orderFills: ReadonlyMap<number, readonly StrategyOrderFill[]>;
  screeningHorizon: StrategySignalHorizon;
}

export function selectCombinationStrategyIds(
  singleResults: readonly BacktestResult[],
  objective: ScreeningObjective,
): ReadonlySet<StrategyId> {
  const ranked = [...singleResults].sort((left, right) =>
    compareScreeningResults(left, right, objective),
  );
  const retainedCount = Math.min(
    ranked.length,
    Math.max(
      2,
      Math.ceil(
        (ranked.length * COMBINATION_STRATEGY_PERCENTILE) / 100,
      ),
    ),
  );
  return new Set(
    ranked
      .slice(0, retainedCount)
      .map((result) => result.strategyId),
  );
}

export interface EntryFilterCandidate {
  result: BacktestResult;
  rawTarget: number[] | null;
  rawOrders?: StrategyOrderSeries;
}

export interface StrategyPairFinalist {
  strategyA: StrategyFinalist;
  strategyB: StrategyFinalist;
  referenceResult: StrategyCombinationResult;
  settings: StrategyCombinationBacktestSettings;
}

export type StrategyCombinationBacktestSettings = Omit<
  BacktestSettings,
  "interval"
> & {
  interval: MarketInterval;
};

export interface StrategyTripleFinalist {
  strategyA: StrategyFinalist;
  strategyB: StrategyFinalist;
  strategyC: StrategyFinalist;
  referenceResult: StrategyCombinationResult;
  settings: StrategyCombinationBacktestSettings;
}

export interface StrategyGroupFinalist {
  strategies: StrategyFinalist[];
  referenceResult: StrategyCombinationResult;
  settings: StrategyCombinationBacktestSettings;
}

export interface CombinationOptimizationCheckpoint {
  resultModelVersion: typeof SCREENING_RESULT_MODEL_VERSION;
  version: 1;
  progress: CombinationScreeningProgress;
  entryFilterCandidateCount?: number;
  finalistsByStrategy: Array<[StrategyId, StrategyFinalist[]]>;
  entryFilterCandidatesByStrategy: Array<[StrategyId, EntryFilterCandidate[]]>;
  pairFinalists: StrategyPairFinalist[];
  tripleFinalists: StrategyTripleFinalist[];
  higherOrderFinalists: Array<[
    HigherOrderStrategyCount,
    StrategyGroupFinalist[],
  ]>;
  results: StrategyCombinationResult[];
}

export const OPTIMIZATION_STAGE_ORDER: readonly CombinationScreeningStage[] = [
  "strategies", "entryFilters", "pairs", "allocations", "triples",
  "tripleAllocations", "quadruples", "quadrupleAllocations",
  "quintuples", "quintupleAllocations", "sextuples",
  "sextupleAllocations",
];

export function allocationForSlot(
  allocation: HigherOrderStrategyAllocation,
  slot: StrategySlot,
): number {
  const extended = allocation as NineStrategyAllocation;
  return {
    strategyA: extended.strategyAAllocation,
    strategyB: extended.strategyBAllocation,
    strategyC: extended.strategyCAllocation,
    strategyD: extended.strategyDAllocation,
    strategyE: extended.strategyEAllocation ?? 0,
    strategyF: extended.strategyFAllocation ?? 0,
    strategyG: extended.strategyGAllocation ?? 0,
    strategyH: extended.strategyHAllocation ?? 0,
    strategyI: extended.strategyIAllocation ?? 0,
  }[slot];
}
