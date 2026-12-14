import { withinCycleParameterProfile } from "./cycle-parameter-profile";
import type { MarketBar, MarketInterval } from "@/lib/market/types";
import {
  createBacktestExecutionContext, runBacktest, runBacktestFromTarget, type BacktestSettings,
} from "./backtest";
import {
  DEFAULT_SCREENING_YIELD_EVERY, MAX_SCREENING_RESULTS_PER_CATEGORY, buildScreeningCandidates,
  compareScreeningResults, yieldForScreening,
} from "./screening";
import {
  STRATEGIES, areStrategiesEquivalent, getStrategy, type StrategyId,
} from "./strategies";
import {
  buildMovingAverageEntryAllowedSeries, cloneMovingAverageSlopeFilter,
  resolveMovingAverageEntryAllowedSeries, supportsScreeningMovingAverageSlopeFilter,
} from "./entry-filter";
import {
  type OptimizeStrategyCombinationsOptions, type CombinationOptimizationResult,
  type StrategyCombinationBacktestSettings, TWO_STRATEGY_ALLOCATION_CANDIDATES,
  DEFAULT_STRATEGY_A_ALLOCATION, DEFAULT_STRATEGY_B_ALLOCATION, DEFAULT_TACTICAL_ALLOCATION_MODE,
  THREE_STRATEGY_ALLOCATION_CANDIDATES, type HigherOrderStrategyCount,
  type HigherOrderStrategyAllocation, FOUR_STRATEGY_ALLOCATION_CANDIDATES,
  FIVE_STRATEGY_ALLOCATION_CANDIDATES, SIX_STRATEGY_ALLOCATION_CANDIDATES, STRATEGY_SLOTS,
  allocationForSlot, MAX_COMBINATION_PAIR_FINALISTS, MAX_TRIPLE_PARENT_PAIRS,
  MAX_TRIPLE_REFERENCE_FINALISTS, MAX_QUADRUPLE_PARENT_TRIPLES,
  MAX_QUADRUPLE_REFERENCE_FINALISTS, MAX_QUINTUPLE_PARENT_QUADRUPLES,
  MAX_QUINTUPLE_REFERENCE_FINALISTS, COMBINATION_FINALISTS_PER_STRATEGY,
  SCREENING_RESULT_MODEL_VERSION, OPTIMIZATION_STAGE_ORDER, type StrategyFinalist,
  type EntryFilterCandidate, type StrategyPairFinalist, type StrategyTripleFinalist,
  type StrategyGroupFinalist, type StrategyCombinationResult, type CombinationScreeningStage,
  type CombinationScreeningProgress, selectCombinationStrategyIds,
  MAX_MULTI_STRATEGY_FINALISTS_PER_PRIMARY,
} from "./combination-model";
import { resolveTacticalAllocationMode } from "./combination-timeline";
import {
  buildStrategyExecutionSeries, compactTarget, compactOrderFills,
  summarizeStrategySignalHorizonForWindow, runStrategyCombinationBacktest,
} from "./combination-execution";
import {
  entryFilterKey, sameAllocation, sameThreeStrategyAllocation, sameHigherOrderAllocation,
  combinationStrategySetKey, getCombinationResultIndex, retainCombinationResult, retainFinalist,
  retainEntryFilterCandidate, retainPairFinalist, selectPrimaryDiverseCandidates,
  retainTripleFinalist, retainStrategyGroupFinalist, compactBacktestResult,
  compactCombinationResult,
} from "./combination-ranking";
import {
  runCombinationCandidate, runTripleCombinationCandidate, runHigherOrderCombinationCandidate,
} from "./combination-candidates";

export async function optimizeStrategyCombinations(
  bars: MarketBar[],
  settings: Omit<BacktestSettings, "interval"> & {
    interval: MarketInterval;
  },
  options: OptimizeStrategyCombinationsOptions = {},
): Promise<CombinationOptimizationResult> {
  const search = prepareCombinationSearch(bars, settings, options);
  const { singleFinalists, pairingFinalists } = await screenSingles(search);
  if (!options.signal?.aborted) {
    await screenPairs(search, pairingFinalists);
    await screenLargerGroups(search, pairingFinalists);
  }
  return materializeResults(search, singleFinalists);
}

type CombinationSearch = ReturnType<typeof prepareCombinationSearch>;

function prepareCombinationSearch(
  bars: MarketBar[],
  settings: BacktestSettings,
  options: OptimizeStrategyCombinationsOptions,
) {
  if (Reflect.get(options, "quickScreening")) {
    throw new Error("Quick screening has been removed. Reload and start a full screening run.");
  }
  settings = { ...settings, summaryOnly: true };
  settings = {
    ...settings,
    executionContext: createBacktestExecutionContext(bars, settings),
  };
  const grid = options.candidates
    ? [...options.candidates]
    : buildScreeningCandidates(
        ["long", "short"],
        options.excludedStrategyIds,
        settings.interval,
      );
  const profile = options.cycleParameterProfile;
  const candidates = profile === undefined ? grid : grid.filter(candidate => withinCycleParameterProfile(candidate, profile));
  const requestedEntryFilters = [
    ...new Map(
      (options.entryFilters ?? []).map((filter) => [
        entryFilterKey(filter),
        cloneMovingAverageSlopeFilter(filter)!,
      ]),
    ).values(),
  ];
  const baseEntryFilter =
    requestedEntryFilters.length > 0
      ? null
      : cloneMovingAverageSlopeFilter(settings.entryFilter);
  const baseEntryAllowed = resolveMovingAverageEntryAllowedSeries(
    bars,
    baseEntryFilter,
    requestedEntryFilters.length > 0
      ? undefined
      : options.entryFilterAllowedByKey?.get(entryFilterKey(baseEntryFilter)) ??
          settings.entryFilterAllowed,
  );
  const baseSettings: StrategyCombinationBacktestSettings = {
    ...settings,
    entryFilter: baseEntryFilter,
    entryFilterAllowed: baseEntryAllowed ?? undefined,
  };
  const objective = options.objective ?? "balanced";
  const allocationCandidates =
    options.allocationCandidates ?? TWO_STRATEGY_ALLOCATION_CANDIDATES;
  const referenceAllocation =
    allocationCandidates.find(
      (allocation) =>
        Math.abs(
          allocation.strategyAAllocation - DEFAULT_STRATEGY_A_ALLOCATION,
        ) <
          1e-10 &&
        Math.abs(
          allocation.strategyBAllocation - DEFAULT_STRATEGY_B_ALLOCATION,
        ) <
          1e-10 &&
        resolveTacticalAllocationMode(allocation.tacticalMode) ===
          DEFAULT_TACTICAL_ALLOCATION_MODE,
    ) ?? allocationCandidates[0];
  const remainingAllocations = referenceAllocation
    ? allocationCandidates.filter(
        (allocation) => !sameAllocation(allocation, referenceAllocation),
      )
    : [];
  const requestedMaxCombinationStrategies = options.maxCombinationStrategies ?? 6;
  const maxCombinationStrategies = Number.isFinite(requestedMaxCombinationStrategies)
    ? Math.min(6, Math.max(2, Math.floor(requestedMaxCombinationStrategies)))
    : 6;
  const includeTriples = (options.includeTriples ?? true) && maxCombinationStrategies >= 3;
  const tripleAllocationCandidates =
    options.tripleAllocationCandidates ??
    THREE_STRATEGY_ALLOCATION_CANDIDATES;
  const referenceTripleAllocation =
    tripleAllocationCandidates.find(
      (allocation) =>
        Math.abs(allocation.strategyAAllocation - 0.4) < 1e-10 &&
        Math.abs(allocation.strategyBAllocation - 0.3) < 1e-10 &&
        Math.abs(allocation.strategyCAllocation - 0.3) < 1e-10 &&
        resolveTacticalAllocationMode(allocation.tacticalMode) ===
          DEFAULT_TACTICAL_ALLOCATION_MODE,
    ) ?? tripleAllocationCandidates[0];
  const remainingTripleAllocations = referenceTripleAllocation
    ? tripleAllocationCandidates.filter(
        (allocation) =>
          !sameThreeStrategyAllocation(
            allocation,
            referenceTripleAllocation,
          ),
      )
      : [];
  const higherOrderAllocationCandidates = new Map<
    HigherOrderStrategyCount,
    readonly HigherOrderStrategyAllocation[]
  >([
    [4, options.quadrupleAllocationCandidates ?? FOUR_STRATEGY_ALLOCATION_CANDIDATES],
    [5, options.quintupleAllocationCandidates ?? FIVE_STRATEGY_ALLOCATION_CANDIDATES],
    [6, options.sextupleAllocationCandidates ?? SIX_STRATEGY_ALLOCATION_CANDIDATES],
  ]);
  const higherOrderReferenceAllocations = new Map<
    HigherOrderStrategyCount,
    HigherOrderStrategyAllocation | undefined
  >();
  const higherOrderRemainingAllocations = new Map<
    HigherOrderStrategyCount,
    readonly HigherOrderStrategyAllocation[]
  >();
  for (const [strategyCount, allocations] of higherOrderAllocationCandidates) {
    const desiredTenths =
      strategyCount === 4
        ? [4, 2, 2, 2]
        : strategyCount === 5
          ? [2, 2, 2, 2, 2]
          : [
              ...Array.from({ length: 10 - strategyCount }, () => 2),
              ...Array.from(
                { length: strategyCount - (10 - strategyCount) },
                () => 1,
              ),
            ];
    const reference =
      allocations.find((allocation) =>
        STRATEGY_SLOTS.slice(0, strategyCount).every(
          (slot, index) =>
            Math.abs(
              allocationForSlot(allocation, slot) - desiredTenths[index] / 10,
            ) < 1e-10,
        ),
      ) ?? allocations[0];
    higherOrderReferenceAllocations.set(strategyCount, reference);
    higherOrderRemainingAllocations.set(
      strategyCount,
      reference
        ? allocations.filter(
            (allocation) =>
              !sameHigherOrderAllocation(allocation, reference, strategyCount),
          )
        : [],
    );
  }
  const requestedPairFinalistLimit =
    options.maxPairFinalists ?? MAX_COMBINATION_PAIR_FINALISTS;
  const pairFinalistLimit = Number.isFinite(requestedPairFinalistLimit)
    ? Math.max(Math.floor(requestedPairFinalistLimit), 1)
    : MAX_COMBINATION_PAIR_FINALISTS;
  const requestedTripleParentPairLimit =
    options.maxTripleParentPairs ?? MAX_TRIPLE_PARENT_PAIRS;
  const tripleParentPairLimit = Number.isFinite(
    requestedTripleParentPairLimit,
  )
    ? Math.max(Math.floor(requestedTripleParentPairLimit), 1)
    : MAX_TRIPLE_PARENT_PAIRS;
  const requestedTripleFinalistLimit =
    options.maxTripleFinalists ?? MAX_TRIPLE_REFERENCE_FINALISTS;
  const tripleFinalistLimit = Number.isFinite(requestedTripleFinalistLimit)
    ? Math.max(Math.floor(requestedTripleFinalistLimit), 1)
    : MAX_TRIPLE_REFERENCE_FINALISTS;
  const quadrupleParentTripleLimit = Math.max(
    Math.floor(
      options.maxQuadrupleParentTriples ?? MAX_QUADRUPLE_PARENT_TRIPLES,
    ),
    1,
  );
  const quadrupleFinalistLimit = Math.max(
    Math.floor(
      options.maxQuadrupleFinalists ?? MAX_QUADRUPLE_REFERENCE_FINALISTS,
    ),
    1,
  );
  const quintupleParentQuadrupleLimit = Math.max(
    Math.floor(
      options.maxQuintupleParentQuadruples ??
        MAX_QUINTUPLE_PARENT_QUADRUPLES,
    ),
    1,
  );
  const quintupleFinalistLimit = Math.max(
    Math.floor(
      options.maxQuintupleFinalists ?? MAX_QUINTUPLE_REFERENCE_FINALISTS,
    ),
    1,
  );
  const higherOrderParentLimits = new Map<HigherOrderStrategyCount, number>([
    [4, quadrupleParentTripleLimit],
    [5, quintupleParentQuadrupleLimit],
    [6, MAX_QUINTUPLE_PARENT_QUADRUPLES],
  ]);
  const higherOrderFinalistLimits = new Map<HigherOrderStrategyCount, number>([
    [4, quadrupleFinalistLimit],
    [5, quintupleFinalistLimit],
    [6, MAX_QUINTUPLE_REFERENCE_FINALISTS],
  ]);
  const retainedSinglesPerStrategy = Math.max(
    Math.floor(
      options.retainedSinglesPerStrategy ??
        COMBINATION_FINALISTS_PER_STRATEGY,
    ),
    1,
  );
  const yieldEvery = Math.max(
    Math.floor(options.yieldEvery ?? DEFAULT_SCREENING_YIELD_EVERY),
    1,
  );
  const checkpointEvery = Number.isFinite(options.checkpointEvery)
    ? Math.max(Math.floor(options.checkpointEvery!), 1)
    : Number.POSITIVE_INFINITY;
  const resumeCheckpoint =
    options.resumeCheckpoint?.version === 1 &&
      options.resumeCheckpoint.resultModelVersion === SCREENING_RESULT_MODEL_VERSION &&
    OPTIMIZATION_STAGE_ORDER.includes(options.resumeCheckpoint.progress.stage)
      ? options.resumeCheckpoint
      : null;
  const finalistsByStrategy = new Map<StrategyId, StrategyFinalist[]>(
    resumeCheckpoint?.finalistsByStrategy ?? [],
  );
  const entryFilterCandidatesByStrategy = new Map<
    StrategyId,
    EntryFilterCandidate[]
  >(resumeCheckpoint?.entryFilterCandidatesByStrategy ?? []);

  const pairFinalists: StrategyPairFinalist[] =
    resumeCheckpoint?.pairFinalists.map((finalist) => ({
      ...finalist,
      settings: { ...finalist.settings, executionContext: settings.executionContext },
    })) ?? [];
  const tripleFinalists: StrategyTripleFinalist[] =
    resumeCheckpoint?.tripleFinalists.map((finalist) => ({
      ...finalist,
      settings: { ...finalist.settings, executionContext: settings.executionContext },
    })) ?? [];
  const higherOrderFinalists = new Map<
    HigherOrderStrategyCount,
    StrategyGroupFinalist[]
  >(
    resumeCheckpoint?.higherOrderFinalists.map(([count, finalists]) => [
      count,
      finalists.map((finalist) => ({
        ...finalist,
        settings: {
          ...finalist.settings,
          executionContext: settings.executionContext,
        },
      })),
    ]) ?? [],
  );
  const results: StrategyCombinationResult[] =
    resumeCheckpoint?.results ?? [];
  const pendingCombinationResults = new Map<
    string,
    StrategyCombinationResult
  >();
  const retainPendingCombinationResult = (
    result: StrategyCombinationResult,
  ) => {
    const key = combinationStrategySetKey(result);
    const pending = pendingCombinationResults.get(key);
    const retained = getCombinationResultIndex(results).byKey.get(key);
    const current = pending ?? retained;
    if (
      current &&
      compareScreeningResults(result, current, objective) >= 0
    ) {
      return;
    }
    pendingCombinationResults.set(key, result);
  };
  const flushPendingCombinationResults = () => {
    for (const result of pendingCombinationResults.values()) {
      retainCombinationResult(results, result, objective);
    }
    pendingCombinationResults.clear();
  };
  const strategyCandidateCount = candidates.length;
  const counters = {
    entryFilterCandidateCount: resumeCheckpoint?.entryFilterCandidateCount ?? 0,
    evaluatedCount: resumeCheckpoint?.progress.completed ?? 0,
    failedCount: resumeCheckpoint?.progress.failed ?? 0,
    totalCandidates: resumeCheckpoint?.progress.total ?? candidates.length,
  };

  const resumeStageIndex = resumeCheckpoint
    ? OPTIMIZATION_STAGE_ORDER.indexOf(resumeCheckpoint.progress.stage)
    : -1;
  // Committed pools already include completed work. Restore counters once
  // and seek within the active stage without re-enumerating prior stages.
  const stageCompleted = (stage: CombinationScreeningStage): number =>
    resumeCheckpoint?.progress.stage === stage
      ? resumeCheckpoint.progress.stageCompleted : 0;
  const stagePending = (stage: CombinationScreeningStage): boolean => {
    const index = OPTIMIZATION_STAGE_ORDER.indexOf(stage);
    return index > resumeStageIndex || (
      index === resumeStageIndex && resumeCheckpoint !== null &&
      resumeCheckpoint.progress.stageCompleted < resumeCheckpoint.progress.stageTotal
    );
  };
  const addStageCandidates = (stage: CombinationScreeningStage, count: number) => {
    if (OPTIMIZATION_STAGE_ORDER.indexOf(stage) > resumeStageIndex) counters.totalCandidates += count;
  };
  const originalOnProgress = options.onProgress;
  const reportProgress = (progress: CombinationScreeningProgress) => {
    const progressStageIndex = OPTIMIZATION_STAGE_ORDER.indexOf(progress.stage);
    const isReplayedCheckpoint = Boolean(
      resumeCheckpoint &&
        (progressStageIndex < resumeStageIndex ||
          (progressStageIndex === resumeStageIndex &&
            progress.stageCompleted <=
              resumeCheckpoint.progress.stageCompleted)),
    );
    if (isReplayedCheckpoint) return;
    originalOnProgress?.(progress);
    const isStageBoundary =
      progress.stageTotal > 0 &&
      progress.stageCompleted === progress.stageTotal;
    const isCheckpointBoundary =
      progress.stageCompleted > 0 &&
      progress.stageCompleted % checkpointEvery === 0;
    if (!isStageBoundary && !isCheckpointBoundary) return;
    flushPendingCombinationResults();
    const entryFilterStageIndex = OPTIMIZATION_STAGE_ORDER.indexOf("entryFilters");
    const allocationStageIndex = OPTIMIZATION_STAGE_ORDER.indexOf("allocations");
    const entryFiltersComplete =
      progressStageIndex > entryFilterStageIndex ||
      (progress.stage === "entryFilters" && isStageBoundary);
    const canDiscardOrderFills =
      progressStageIndex > allocationStageIndex ||
      (progress.stage === "allocations" && isStageBoundary);
    const compactedFinalists = new Map<StrategyFinalist, StrategyFinalist>();
    const checkpointFinalist = (finalist: StrategyFinalist) => {
      if (!canDiscardOrderFills) return finalist;
      const cached = compactedFinalists.get(finalist);
      if (cached) return cached;
      const compacted = { ...finalist, orderFills: new Map() };
      compactedFinalists.set(finalist, compacted);
      return compacted;
    };
    options.onCheckpoint?.({
      version: 1,
      resultModelVersion: SCREENING_RESULT_MODEL_VERSION,
      progress,
      entryFilterCandidateCount: counters.entryFilterCandidateCount,
      finalistsByStrategy: [...finalistsByStrategy].map(
        ([strategyId, finalists]) => [
          strategyId,
          finalists.map(checkpointFinalist),
        ],
      ),
      entryFilterCandidatesByStrategy: entryFiltersComplete
        ? []
        : [...entryFilterCandidatesByStrategy],
      pairFinalists: pairFinalists.map((finalist) => ({
        ...finalist,
        strategyA: checkpointFinalist(finalist.strategyA),
        strategyB: checkpointFinalist(finalist.strategyB),
        settings: { ...finalist.settings, executionContext: undefined },
      })),
      tripleFinalists: tripleFinalists.map((finalist) => ({
        ...finalist,
        strategyA: checkpointFinalist(finalist.strategyA),
        strategyB: checkpointFinalist(finalist.strategyB),
        strategyC: checkpointFinalist(finalist.strategyC),
        settings: { ...finalist.settings, executionContext: undefined },
      })),
      higherOrderFinalists: [...higherOrderFinalists].map(
        ([count, finalists]) => [
          count,
          finalists.map((finalist) => ({
            ...finalist,
            strategies: finalist.strategies.map(checkpointFinalist),
            settings: { ...finalist.settings, executionContext: undefined },
          })),
        ],
      ),
      results,
    });
  };

  return {
    candidates, requestedEntryFilters, baseEntryAllowed, baseSettings, objective,
    retainedSinglesPerStrategy, yieldEvery, finalistsByStrategy, entryFilterCandidatesByStrategy,
    strategyCandidateCount, counters, stageCompleted, stagePending, addStageCandidates,
    reportProgress, settings, bars, options, referenceAllocation, remainingAllocations,
    includeTriples, pairFinalistLimit, pairFinalists, retainPendingCombinationResult,
    maxCombinationStrategies, referenceTripleAllocation, remainingTripleAllocations,
    higherOrderReferenceAllocations, higherOrderRemainingAllocations, tripleParentPairLimit,
    tripleFinalistLimit, higherOrderParentLimits, higherOrderFinalistLimits, tripleFinalists,
    higherOrderFinalists, results, flushPendingCombinationResults,
  };
}

async function screenSingles(search: CombinationSearch) {
  const {
    candidates, requestedEntryFilters, baseEntryAllowed, baseSettings, objective,
    retainedSinglesPerStrategy, yieldEvery, finalistsByStrategy, entryFilterCandidatesByStrategy,
    strategyCandidateCount, counters, stageCompleted, stagePending, addStageCandidates,
    reportProgress, settings, bars, options,
  } = search;
  reportProgress({
    completed: 0,
    total: counters.totalCandidates,
    stageCompleted: 0,
    stageTotal: strategyCandidateCount,
    failed: 0,
    stage: "strategies",
    strategyAId: null,
    strategyBId: null,
  });
  await yieldForScreening();

  for (
    let candidateIndex = stagePending("strategies") ? stageCompleted("strategies") : candidates.length;
    candidateIndex < candidates.length; candidateIndex += 1
  ) {
    if (options.signal?.aborted) break;
    const candidate = candidates[candidateIndex];
    try {
      const selection = {
        strategyId: candidate.strategyId,
        parameters: candidate.parameters,
      };
      const strategy = getStrategy(candidate.strategyId);
      const rawOrders = strategy.buildOrders?.(
        bars,
        candidate.parameters,
      );
      const rawTarget = rawOrders
        ? null
        : strategy.buildTarget(bars, candidate.parameters);
      const execution = buildStrategyExecutionSeries(
        bars,
        selection,
        rawTarget,
        baseEntryAllowed,
        rawOrders,
      );
      const target = execution.target ?? [];
      const result = runBacktestFromTarget(
        bars,
        candidate.strategyId,
        candidate.parameters,
        target,
        baseSettings,
        execution.orders,
      );
      retainFinalist(
        finalistsByStrategy,
        {
          result,
          target: compactTarget(target),
          orderFills: compactOrderFills(execution.orderFills),
          screeningHorizon: summarizeStrategySignalHorizonForWindow(
            bars,
            target,
            settings,
          ),
        },
        objective,
        retainedSinglesPerStrategy,
      );
      if (
        requestedEntryFilters.length > 0 &&
        supportsScreeningMovingAverageSlopeFilter(strategy.id)
      ) {
        retainEntryFilterCandidate(
          entryFilterCandidatesByStrategy,
          {
            result,
            rawTarget,
            rawOrders,
          },
          objective,
        );
      }
    } catch {
      counters.failedCount += 1;
    }
    counters.evaluatedCount += 1;

    if (
      counters.evaluatedCount % yieldEvery === 0 ||
      counters.evaluatedCount === strategyCandidateCount
    ) {
  reportProgress({
        completed: counters.evaluatedCount,
        total: counters.totalCandidates,
        stageCompleted: counters.evaluatedCount,
        stageTotal: strategyCandidateCount,
        failed: counters.failedCount,
        stage: "strategies",
        strategyAId: candidate.strategyId,
        strategyBId: null,
      });
      await yieldForScreening();
    }
  }

  if (counters.entryFilterCandidateCount === 0) {
    counters.entryFilterCandidateCount =
      requestedEntryFilters.length *
      [...entryFilterCandidatesByStrategy.values()].reduce(
        (sum, candidatesForStrategy) =>
          sum + candidatesForStrategy.length,
        0,
      );
  }
  if (
    !options.signal?.aborted &&
    requestedEntryFilters.length > 0 &&
    stagePending("entryFilters")
  ) {
    addStageCandidates("entryFilters", counters.entryFilterCandidateCount);
  reportProgress({
      completed: counters.evaluatedCount,
      total: counters.totalCandidates,
      stageCompleted: 0,
      stageTotal: counters.entryFilterCandidateCount,
      failed: counters.failedCount,
      stage: "entryFilters",
      strategyAId: null,
      strategyBId: null,
    });
    await yieldForScreening();

    let evaluatedEntryFilterCount = stageCompleted("entryFilters");
    let skippedEntryFilterCount = evaluatedEntryFilterCount;
    entryFilterLoop: for (const entryFilter of requestedEntryFilters) {
      const cachedEntryAllowed = options.entryFilterAllowedByKey?.get(
        entryFilterKey(entryFilter),
      );
      const entryAllowed = cachedEntryAllowed
        ? [...cachedEntryAllowed]
        : buildMovingAverageEntryAllowedSeries(bars, entryFilter);
      const filterSettings: StrategyCombinationBacktestSettings = {
        ...settings,
        entryFilter,
        entryFilterAllowed: entryAllowed ?? undefined,
      };
      for (const [strategyId, candidatesForStrategy] of
        entryFilterCandidatesByStrategy) {
        const start = Math.min(skippedEntryFilterCount, candidatesForStrategy.length);
        skippedEntryFilterCount -= start;
        for (let candidateIndex = start; candidateIndex < candidatesForStrategy.length; candidateIndex += 1) {
          if (options.signal?.aborted) break entryFilterLoop;
          const candidate = candidatesForStrategy[candidateIndex];
          try {
            const selection = {
              strategyId,
              parameters: candidate.result.parameters,
            };
            const execution = buildStrategyExecutionSeries(
              bars,
              selection,
              candidate.rawTarget,
              entryAllowed,
              candidate.rawOrders,
            );
            const target = execution.target ?? [];
            const filteredResult = runBacktestFromTarget(
                  bars,
                  strategyId,
                  candidate.result.parameters,
                  target,
                  filterSettings,
                  execution.orders,
                );
            retainFinalist(
              finalistsByStrategy,
              {
                result: filteredResult,
                target: compactTarget(target),
                orderFills: compactOrderFills(execution.orderFills),
                screeningHorizon: summarizeStrategySignalHorizonForWindow(
                  bars,
                  target,
                  settings,
                ),
              },
              objective,
              retainedSinglesPerStrategy,
            );
          } catch {
            counters.failedCount += 1;
          }
          counters.evaluatedCount += 1;
          evaluatedEntryFilterCount += 1;

          if (
            counters.evaluatedCount % yieldEvery === 0 ||
            evaluatedEntryFilterCount === counters.entryFilterCandidateCount
          ) {
  reportProgress({
              completed: counters.evaluatedCount,
              total: counters.totalCandidates,
              stageCompleted: evaluatedEntryFilterCount,
              stageTotal: counters.entryFilterCandidateCount,
              failed: counters.failedCount,
              stage: "entryFilters",
              strategyAId: strategyId,
              strategyBId: null,
            });
            await yieldForScreening();
          }
        }
      }
    }
  }
  entryFilterCandidatesByStrategy.clear();

  const singleFinalists = STRATEGIES.map(
    (strategy) => finalistsByStrategy.get(strategy.id)?.[0],
  ).filter(
    (finalist): finalist is StrategyFinalist => Boolean(finalist),
  );
  const combinationStrategyIds = selectCombinationStrategyIds(
    singleFinalists.map((finalist) => finalist.result),
    objective,
  );
  const pairingFinalists = STRATEGIES.filter((strategy) =>
    combinationStrategyIds.has(strategy.id),
  ).flatMap((strategy) =>
    (finalistsByStrategy.get(strategy.id) ?? []).slice(
      0,
      COMBINATION_FINALISTS_PER_STRATEGY,
    ),
  );
  return { singleFinalists, pairingFinalists };
}

async function screenPairs(search: CombinationSearch, pairingFinalists: StrategyFinalist[]) {
  const {
    objective, referenceAllocation, remainingAllocations, includeTriples, pairFinalistLimit,
    yieldEvery, finalistsByStrategy, pairFinalists, retainPendingCombinationResult, counters,
    stageCompleted, stagePending, addStageCandidates, reportProgress, settings, bars, options,
  } = search;
  const pairSettings: StrategyCombinationBacktestSettings = {
    ...settings,
    entryFilter: null,
    entryFilterAllowed: undefined,
  };
  if (stagePending("pairs")) {
    const pairCount = referenceAllocation
      ? pairingFinalists.reduce(
          (count, strategyAFinalist, strategyAIndex) =>
            count +
            pairingFinalists
              .slice(strategyAIndex + 1)
              .filter(
                (strategyBFinalist) =>
                  strategyAFinalist.result.strategyId !==
                    strategyBFinalist.result.strategyId &&
                  !areStrategiesEquivalent(
                    strategyAFinalist.result.strategyId,
                    strategyBFinalist.result.strategyId,
                  ),
              ).length,
          0,
        )
      : 0;
    addStageCandidates("pairs", pairCount);

  reportProgress({
      completed: counters.evaluatedCount,
      total: counters.totalCandidates,
      stageCompleted: 0,
      stageTotal: pairCount,
      failed: counters.failedCount,
      stage: "pairs",
      strategyAId: null,
      strategyBId: null,
    });
    await yieldForScreening();
    let evaluatedPairCount = stageCompleted("pairs");
    let skippedPairCount = evaluatedPairCount;

    pairLoop: for (
      let strategyAIndex = 0;
      strategyAIndex < pairingFinalists.length;
      strategyAIndex += 1
    ) {
      const strategyAFinalist = pairingFinalists[strategyAIndex];
      const eligible = pairingFinalists.slice(strategyAIndex + 1).filter((finalist) =>
        strategyAFinalist.result.strategyId !== finalist.result.strategyId &&
        !areStrategiesEquivalent(strategyAFinalist.result.strategyId, finalist.result.strategyId),
      );
      const start = Math.min(skippedPairCount, eligible.length);
      skippedPairCount -= start;
      for (let strategyBIndex = start; strategyBIndex < eligible.length; strategyBIndex += 1) {
        const strategyBFinalist = eligible[strategyBIndex];
        const strategyAId = strategyAFinalist.result.strategyId;
        const strategyBId = strategyBFinalist.result.strategyId;
        if (strategyAId === strategyBId) continue;
        if (areStrategiesEquivalent(strategyAId, strategyBId)) continue;
        if (options.signal?.aborted || !referenceAllocation) break pairLoop;
        try {
          const referenceResult = runCombinationCandidate(
            bars,
            strategyAFinalist,
            strategyBFinalist,
            referenceAllocation,
            pairSettings,
          );
          retainPairFinalist(
            pairFinalists,
            {
              strategyA: strategyAFinalist,
              strategyB: strategyBFinalist,
              referenceResult,
              settings: pairSettings,
            },
            objective,
            pairFinalistLimit,
          );
        } catch {
          counters.failedCount += 1;
        }
        counters.evaluatedCount += 1;
        evaluatedPairCount += 1;

        if (
          counters.evaluatedCount % yieldEvery === 0 ||
          evaluatedPairCount === pairCount
        ) {
  reportProgress({
            completed: counters.evaluatedCount,
            total: counters.totalCandidates,
            stageCompleted: evaluatedPairCount,
            stageTotal: pairCount,
            failed: counters.failedCount,
            stage: "pairs",
            strategyAId,
            strategyBId,
          });
          await yieldForScreening();
        }
      }
    }

  }
  if (!options.signal?.aborted && stagePending("allocations")) {
    addStageCandidates("allocations", pairFinalists.length * remainingAllocations.length);
reportProgress({
      completed: counters.evaluatedCount,
      total: counters.totalCandidates,
      stageCompleted: 0,
      stageTotal:
        pairFinalists.length * remainingAllocations.length,
      failed: counters.failedCount,
      stage: "allocations",
      strategyAId: null,
      strategyBId: null,
    });
    await yieldForScreening();
    let evaluatedAllocationCount = stageCompleted("allocations");

    allocationLoop: for (
      let finalistIndex = remainingAllocations.length > 0
        ? Math.floor(evaluatedAllocationCount / remainingAllocations.length) : 0;
      finalistIndex < pairFinalists.length; finalistIndex += 1
    ) {
      const finalist = pairFinalists[finalistIndex];
      retainPendingCombinationResult(finalist.referenceResult);
      for (let allocationIndex = evaluatedAllocationCount % Math.max(remainingAllocations.length, 1);
        allocationIndex < remainingAllocations.length; allocationIndex += 1) {
        const allocation = remainingAllocations[allocationIndex];
        if (options.signal?.aborted) break allocationLoop;
        try {
          retainPendingCombinationResult(
            runCombinationCandidate(
              bars,
              finalist.strategyA,
              finalist.strategyB,
              allocation,
              finalist.settings,
            ),
          );
        } catch {
          counters.failedCount += 1;
        }
        counters.evaluatedCount += 1;
        evaluatedAllocationCount += 1;

        if (
          counters.evaluatedCount % yieldEvery === 0 ||
          counters.evaluatedCount === counters.totalCandidates
        ) {
reportProgress({
            completed: counters.evaluatedCount,
            total: counters.totalCandidates,
            stageCompleted: evaluatedAllocationCount,
            stageTotal:
              pairFinalists.length * remainingAllocations.length,
            failed: counters.failedCount,
            stage: "allocations",
            strategyAId: finalist.strategyA.result.strategyId,
            strategyBId: finalist.strategyB.result.strategyId,
          });
          await yieldForScreening();
        }
      }
    }
  }

  if (!options.signal?.aborted && includeTriples) {
    for (const finalists of finalistsByStrategy.values()) {
      for (const finalist of finalists) {
        finalist.orderFills = new Map();
      }
    }
  }

}

async function screenLargerGroups(search: CombinationSearch, pairingFinalists: StrategyFinalist[]) {
  const {
    objective, maxCombinationStrategies, includeTriples, referenceTripleAllocation,
    remainingTripleAllocations, higherOrderReferenceAllocations, higherOrderRemainingAllocations,
    tripleParentPairLimit, tripleFinalistLimit, higherOrderParentLimits,
    higherOrderFinalistLimits, yieldEvery, pairFinalists, tripleFinalists, higherOrderFinalists,
    retainPendingCombinationResult, counters, stageCompleted, stagePending, addStageCandidates,
    reportProgress, bars, options,
  } = search;
  if (
    !options.signal?.aborted &&
    includeTriples &&
    referenceTripleAllocation
  ) {
    if (stagePending("triples")) {
      const tripleParentPairs: StrategyPairFinalist[] = selectPrimaryDiverseCandidates(
        pairFinalists,
        (candidate) => candidate.referenceResult,
        objective,
        tripleParentPairLimit,
        MAX_MULTI_STRATEGY_FINALISTS_PER_PRIMARY,
      );
      const isEligibleThirdStrategy = (
        parent: StrategyPairFinalist,
        candidate: StrategyFinalist,
      ) => {
        const candidateId = candidate.result.strategyId;
        const strategyAId = parent.strategyA.result.strategyId;
        const strategyBId = parent.strategyB.result.strategyId;
        return (
          candidateId !== strategyAId &&
          candidateId !== strategyBId &&
          !areStrategiesEquivalent(candidateId, strategyAId) &&
          !areStrategiesEquivalent(candidateId, strategyBId)
        );
      };
      const tripleCount = tripleParentPairs.reduce(
        (count, parent) =>
          count +
          pairingFinalists.filter((candidate) =>
            isEligibleThirdStrategy(parent, candidate),
          ).length,
        0,
      );
      addStageCandidates("triples", tripleCount);
  reportProgress({
        completed: counters.evaluatedCount,
        total: counters.totalCandidates,
        stageCompleted: 0,
        stageTotal: tripleCount,
        failed: counters.failedCount,
        stage: "triples",
        strategyAId: null,
        strategyBId: null,
        strategyCId: null,
      });
      await yieldForScreening();
      let evaluatedTripleCount = stageCompleted("triples");
      let skippedTripleCount = evaluatedTripleCount;

      tripleLoop: for (const parent of tripleParentPairs) {
        const eligible = pairingFinalists.filter((candidate) => isEligibleThirdStrategy(parent, candidate));
        const start = Math.min(skippedTripleCount, eligible.length);
        skippedTripleCount -= start;
        for (let candidateIndex = start; candidateIndex < eligible.length; candidateIndex += 1) {
          const strategyCFinalist = eligible[candidateIndex];
          if (options.signal?.aborted) break tripleLoop;
          try {
            const referenceResult = runTripleCombinationCandidate(
              bars,
              parent.strategyA,
              parent.strategyB,
              strategyCFinalist,
              referenceTripleAllocation,
              parent.settings,
            );
            retainTripleFinalist(
              tripleFinalists,
              {
                strategyA: parent.strategyA,
                strategyB: parent.strategyB,
                strategyC: strategyCFinalist,
                referenceResult,
                settings: parent.settings,
              },
              objective,
              tripleFinalistLimit,
            );
          } catch {
            counters.failedCount += 1;
          }
          counters.evaluatedCount += 1;
          evaluatedTripleCount += 1;
          if (
            counters.evaluatedCount % yieldEvery === 0 ||
            evaluatedTripleCount === tripleCount
          ) {
  reportProgress({
              completed: counters.evaluatedCount,
              total: counters.totalCandidates,
              stageCompleted: evaluatedTripleCount,
              stageTotal: tripleCount,
              failed: counters.failedCount,
              stage: "triples",
              strategyAId: parent.strategyA.result.strategyId,
              strategyBId: parent.strategyB.result.strategyId,
              strategyCId: strategyCFinalist.result.strategyId,
            });
            await yieldForScreening();
          }
        }
      }

    }
    if (!options.signal?.aborted && stagePending("tripleAllocations")) {
      const tripleAllocationCount =
        tripleFinalists.length * remainingTripleAllocations.length;
      addStageCandidates("tripleAllocations", tripleAllocationCount);
reportProgress({
        completed: counters.evaluatedCount,
        total: counters.totalCandidates,
        stageCompleted: 0,
        stageTotal: tripleAllocationCount,
        failed: counters.failedCount,
        stage: "tripleAllocations",
        strategyAId: null,
        strategyBId: null,
        strategyCId: null,
      });
      await yieldForScreening();
      let evaluatedTripleAllocationCount = stageCompleted("tripleAllocations");

      tripleAllocationLoop: for (
        let finalistIndex = remainingTripleAllocations.length > 0
          ? Math.floor(evaluatedTripleAllocationCount / remainingTripleAllocations.length) : 0;
        finalistIndex < tripleFinalists.length; finalistIndex += 1
      ) {
        const finalist = tripleFinalists[finalistIndex];
        retainPendingCombinationResult(finalist.referenceResult);
        for (let allocationIndex = evaluatedTripleAllocationCount % Math.max(remainingTripleAllocations.length, 1);
          allocationIndex < remainingTripleAllocations.length; allocationIndex += 1) {
          const allocation = remainingTripleAllocations[allocationIndex];
          if (options.signal?.aborted) break tripleAllocationLoop;
          try {
            retainPendingCombinationResult(
              runTripleCombinationCandidate(
                bars,
                finalist.strategyA,
                finalist.strategyB,
                finalist.strategyC,
                allocation,
                finalist.settings,
              ),
            );
          } catch {
            counters.failedCount += 1;
          }
          counters.evaluatedCount += 1;
          evaluatedTripleAllocationCount += 1;
          if (
            counters.evaluatedCount % yieldEvery === 0 ||
            evaluatedTripleAllocationCount === tripleAllocationCount
          ) {
reportProgress({
              completed: counters.evaluatedCount,
              total: counters.totalCandidates,
              stageCompleted: evaluatedTripleAllocationCount,
              stageTotal: tripleAllocationCount,
              failed: counters.failedCount,
              stage: "tripleAllocations",
              strategyAId: finalist.strategyA.result.strategyId,
              strategyBId: finalist.strategyB.result.strategyId,
              strategyCId: finalist.strategyC.result.strategyId,
            });
            await yieldForScreening();
          }
        }
      }
    }

    const higherOrderStageNames: Record<
      Extract<HigherOrderStrategyCount, 4 | 5 | 6>,
      {
        discovery: CombinationScreeningStage;
        allocations: CombinationScreeningStage;
      }
    > = {
      4: { discovery: "quadruples", allocations: "quadrupleAllocations" },
      5: { discovery: "quintuples", allocations: "quintupleAllocations" },
      6: { discovery: "sextuples", allocations: "sextupleAllocations" },
    };
    const progressStrategyIds = (
      strategies: readonly StrategyFinalist[] = [],
    ): Pick<
      CombinationScreeningProgress,
      | "strategyAId"
      | "strategyBId"
      | "strategyCId"
      | "strategyDId"
      | "strategyEId"
      | "strategyFId"
    > => ({
      strategyAId: strategies[0]?.result.strategyId ?? null,
      strategyBId: strategies[1]?.result.strategyId ?? null,
      strategyCId: strategies[2]?.result.strategyId ?? null,
      strategyDId: strategies[3]?.result.strategyId ?? null,
      strategyEId: strategies[4]?.result.strategyId ?? null,
      strategyFId: strategies[5]?.result.strategyId ?? null,
    });
    const isEligibleNextStrategy = (
      parentStrategies: readonly StrategyFinalist[],
      candidate: StrategyFinalist,
    ) =>
      parentStrategies.every(
        (existing) =>
          existing.result.strategyId !== candidate.result.strategyId &&
          !areStrategiesEquivalent(
            existing.result.strategyId,
            candidate.result.strategyId,
          ),
      );
    let parentGroups: StrategyGroupFinalist[] = tripleFinalists.map(
      (parent) => ({
        strategies: [parent.strategyA, parent.strategyB, parent.strategyC],
        referenceResult: parent.referenceResult,
        settings: parent.settings,
      }),
    );

    higherOrderLoop: for (const strategyCount of [4, 5, 6] as const) {
      if (strategyCount > maxCombinationStrategies) break;
      if (options.signal?.aborted) break;
      const referenceAllocation =
        higherOrderReferenceAllocations.get(strategyCount);
      if (!referenceAllocation || parentGroups.length === 0) break;
      const stages = higherOrderStageNames[strategyCount];
      const parents = parentGroups.slice(
        0,
        higherOrderParentLimits.get(strategyCount),
      );
      const finalists = higherOrderFinalists.get(strategyCount) ?? [];
      higherOrderFinalists.set(strategyCount, finalists);
      if (stagePending(stages.discovery)) {
        const discoveryCount = parents.reduce(
          (count, parent) =>
            count +
            pairingFinalists.filter((candidate) =>
              isEligibleNextStrategy(parent.strategies, candidate),
            ).length,
          0,
        );
        addStageCandidates(stages.discovery, discoveryCount);
  reportProgress({
          completed: counters.evaluatedCount,
          total: counters.totalCandidates,
          stageCompleted: 0,
          stageTotal: discoveryCount,
          failed: counters.failedCount,
          stage: stages.discovery,
          ...progressStrategyIds(),
        });
        await yieldForScreening();
        let evaluatedDiscoveryCount = stageCompleted(stages.discovery);
        let skippedDiscoveryCount = evaluatedDiscoveryCount;

        for (const parent of parents) {
          const eligible = pairingFinalists.filter((candidate) => isEligibleNextStrategy(parent.strategies, candidate));
          const start = Math.min(skippedDiscoveryCount, eligible.length);
          skippedDiscoveryCount -= start;
          for (let candidateIndex = start; candidateIndex < eligible.length; candidateIndex += 1) {
            const candidate = eligible[candidateIndex];
            if (options.signal?.aborted) break higherOrderLoop;
            const strategies = [...parent.strategies, candidate];
            try {
              const referenceResult = runHigherOrderCombinationCandidate(
                bars,
                strategies,
                referenceAllocation,
                parent.settings,
              );
              retainStrategyGroupFinalist(
                finalists,
                { strategies, referenceResult, settings: parent.settings },
                objective,
                higherOrderFinalistLimits.get(strategyCount) ??
                  MAX_QUINTUPLE_REFERENCE_FINALISTS,
              );
            } catch {
              counters.failedCount += 1;
            }
            counters.evaluatedCount += 1;
            evaluatedDiscoveryCount += 1;
            if (
              counters.evaluatedCount % yieldEvery === 0 ||
              evaluatedDiscoveryCount === discoveryCount
            ) {
  reportProgress({
                completed: counters.evaluatedCount,
                total: counters.totalCandidates,
                stageCompleted: evaluatedDiscoveryCount,
                stageTotal: discoveryCount,
                failed: counters.failedCount,
                stage: stages.discovery,
                ...progressStrategyIds(strategies),
              });
              await yieldForScreening();
            }
          }
        }

      }
      if (options.signal?.aborted) break;
      if (stagePending(stages.allocations)) {
        const remainingAllocations =
          higherOrderRemainingAllocations.get(strategyCount) ?? [];
        const allocationCount = finalists.length * remainingAllocations.length;
        addStageCandidates(stages.allocations, allocationCount);
  reportProgress({
          completed: counters.evaluatedCount,
          total: counters.totalCandidates,
          stageCompleted: 0,
          stageTotal: allocationCount,
          failed: counters.failedCount,
          stage: stages.allocations,
          ...progressStrategyIds(),
        });
        await yieldForScreening();
        let evaluatedAllocationCount = stageCompleted(stages.allocations);

        for (
          let finalistIndex = remainingAllocations.length > 0
            ? Math.floor(evaluatedAllocationCount / remainingAllocations.length) : 0;
          finalistIndex < finalists.length; finalistIndex += 1
        ) {
          const finalist = finalists[finalistIndex];
          retainPendingCombinationResult(finalist.referenceResult);
          for (let allocationIndex = evaluatedAllocationCount % Math.max(remainingAllocations.length, 1);
            allocationIndex < remainingAllocations.length; allocationIndex += 1) {
            const allocation = remainingAllocations[allocationIndex];
            if (options.signal?.aborted) break higherOrderLoop;
            try {
              retainPendingCombinationResult(
                runHigherOrderCombinationCandidate(
                  bars,
                  finalist.strategies,
                  allocation,
                  finalist.settings,
                ),
              );
            } catch {
              counters.failedCount += 1;
            }
            counters.evaluatedCount += 1;
            evaluatedAllocationCount += 1;
            if (
              counters.evaluatedCount % yieldEvery === 0 ||
              evaluatedAllocationCount === allocationCount
            ) {
  reportProgress({
                completed: counters.evaluatedCount,
                total: counters.totalCandidates,
                stageCompleted: evaluatedAllocationCount,
                stageTotal: allocationCount,
                failed: counters.failedCount,
                stage: stages.allocations,
                ...progressStrategyIds(finalist.strategies),
              });
              await yieldForScreening();
            }
          }
        }
      }
      parentGroups = finalists;
    }
  }
}

function materializeResults(search: CombinationSearch, singleFinalists: StrategyFinalist[]) {
  const {
    objective, finalistsByStrategy, results, flushPendingCombinationResults, counters, settings,
    bars, options,
  } = search;
  flushPendingCombinationResults();
  const detailedSettings = { ...settings, summaryOnly: false };
  const materializedSingles = options.signal?.aborted
    ? singleFinalists.map((finalist) => compactBacktestResult(finalist.result))
    : singleFinalists.map((finalist) =>
        compactBacktestResult(
          runBacktest(
            bars,
            finalist.result.strategyId,
            finalist.result.parameters,
            {
              ...detailedSettings,
              entryFilter: finalist.result.entryFilter ?? null,
              entryFilterAllowed: undefined,
            },
          ),
        ),
      );
  const materializedResults = options.signal?.aborted
    ? results.map(compactCombinationResult)
    : results.map((result) =>
        compactCombinationResult(
          runStrategyCombinationBacktest(
            bars,
            result,
            {
              ...detailedSettings,
              entryFilter: null,
              entryFilterAllowed: undefined,
            },
            result.relativeLongStrategy,
          ),
        ),
      );

  return {
    singleResults: materializedSingles
      .sort((left, right) =>
        compareScreeningResults(left, right, objective),
      )
      .slice(0, MAX_SCREENING_RESULTS_PER_CATEGORY),
    singleCandidatePool: [...finalistsByStrategy.values()]
      .flat()
      .map((finalist) => finalist.result)
      .sort((left, right) =>
        compareScreeningResults(left, right, objective),
      ),
    results: materializedResults,
    evaluatedCount: counters.evaluatedCount,
    totalCandidates: counters.totalCandidates,
    failedCount: counters.failedCount,
    cancelled: Boolean(options.signal?.aborted),
  };
}
