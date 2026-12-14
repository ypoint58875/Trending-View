import { type BacktestResult } from "./backtest";
import { compareScreeningResults, type ScreeningObjective } from "./screening";
import { type StrategyId } from "./strategies";
import { type MovingAverageSlopeFilter } from "./entry-filter";
import {
  type StrategyFinalist, type EntryFilterCandidate,
  SCREENING_ENTRY_FILTER_FINALISTS_PER_STRATEGY, type StrategyCombinationResult,
  MAX_MULTI_STRATEGY_RESULTS_PER_PRIMARY, MAX_COMBINATION_RESULTS, type StrategyPairFinalist,
  type TwoStrategyAllocation, type ThreeStrategyAllocation, type HigherOrderStrategyAllocation,
  type HigherOrderStrategyCount, STRATEGY_SLOTS, allocationForSlot, type StrategyTripleFinalist,
  MAX_MULTI_STRATEGY_FINALISTS_PER_PRIMARY, type StrategyGroupFinalist,
} from "./combination-model";
import { resolveTacticalAllocationMode } from "./combination-timeline";

export function retainFinalist(
  finalistsByStrategy: Map<StrategyId, StrategyFinalist[]>,
  finalist: StrategyFinalist,
  objective: ScreeningObjective,
  limit: number,
) {
  const result = finalist.result;
  const finalists = finalistsByStrategy.get(result.strategyId) ?? [];
  finalists.push(finalist);
  finalists.sort((left, right) =>
    compareScreeningResults(left.result, right.result, objective),
  );
  finalistsByStrategy.set(
    result.strategyId,
    finalists.slice(0, limit),
  );
}

export function compactBacktestResult(result: BacktestResult): BacktestResult {
  return {
    ...result,
    equity: [],
    trades: [],
  };
}

export function retainEntryFilterCandidate(
  candidatesByStrategy: Map<StrategyId, EntryFilterCandidate[]>,
  candidate: EntryFilterCandidate,
  objective: ScreeningObjective,
) {
  const strategyId = candidate.result.strategyId;
  const candidates = candidatesByStrategy.get(strategyId) ?? [];
  candidates.push({
    ...candidate,
    result: compactBacktestResult(candidate.result),
  });
  candidates.sort((left, right) =>
    compareScreeningResults(left.result, right.result, objective),
  );
  candidatesByStrategy.set(
    strategyId,
    candidates.slice(0, SCREENING_ENTRY_FILTER_FINALISTS_PER_STRATEGY),
  );
}

export function retainCombinationResult(
  results: StrategyCombinationResult[],
  result: StrategyCombinationResult,
  objective: ScreeningObjective,
  perPrimaryLimit = MAX_MULTI_STRATEGY_RESULTS_PER_PRIMARY,
) {
  const index = getCombinationResultIndex(results);
  const resultKey = combinationStrategySetKey(result);
  const existing = index.byKey.get(resultKey);
  if (
    existing &&
    compareScreeningResults(result, existing, objective) >= 0
  ) {
    return;
  }
  if (existing) {
    const existingIndex = results.indexOf(existing);
    if (existingIndex >= 0) results.splice(existingIndex, 1);
    index.byKey.delete(resultKey);
  }
  insertSorted(results, result, (left, right) =>
    compareScreeningResults(left, right, objective),
  );
  index.byKey.set(resultKey, result);

  const resultStrategyCount = combinationStrategyCount(result);
  if (resultStrategyCount >= 3) {
    let primaryCount = 0;
    for (const candidate of results) {
      if (
        combinationStrategyCount(candidate) === resultStrategyCount &&
        candidate.strategyAId === result.strategyAId
      ) {
        primaryCount += 1;
      }
    }
    if (primaryCount > perPrimaryLimit) {
      removeWorstCombinationResult(
        results,
        index,
        (candidate) =>
          combinationStrategyCount(candidate) === resultStrategyCount &&
          candidate.strategyAId === result.strategyAId,
      );
    }
  }

  let categoryCount = 0;
  for (const candidate of results) {
    if (combinationStrategyCount(candidate) === resultStrategyCount) {
      categoryCount += 1;
    }
  }
  if (categoryCount > MAX_COMBINATION_RESULTS) {
    removeWorstCombinationResult(
      results,
      index,
      (candidate) =>
        combinationStrategyCount(candidate) === resultStrategyCount,
    );
  }
}

export function compactCombinationResult(
  result: StrategyCombinationResult,
): StrategyCombinationResult {
  return { ...result, equity: [], rebalances: [] };
}

interface CombinationResultIndex {
  byKey: Map<string, StrategyCombinationResult>;
}

const combinationResultIndexes = new WeakMap<
  StrategyCombinationResult[],
  CombinationResultIndex
>();

export function getCombinationResultIndex(
  results: StrategyCombinationResult[],
): CombinationResultIndex {
  let index = combinationResultIndexes.get(results);
  if (index) return index;
  index = {
    byKey: new Map(
      results.map((result) => [combinationStrategySetKey(result), result]),
    ),
  };
  combinationResultIndexes.set(results, index);
  return index;
}

function removeWorstCombinationResult(
  results: StrategyCombinationResult[],
  index: CombinationResultIndex,
  matches: (candidate: StrategyCombinationResult) => boolean,
): void {
  for (let candidateIndex = results.length - 1; candidateIndex >= 0; candidateIndex -= 1) {
    const candidate = results[candidateIndex]!;
    if (!matches(candidate)) continue;
    results.splice(candidateIndex, 1);
    index.byKey.delete(combinationStrategySetKey(candidate));
    return;
  }
}

export function combinationStrategySetKey(
  result: Pick<
    StrategyCombinationResult,
    | "strategyAId"
    | "strategyBId"
    | "strategyCId"
    | "strategyDId"
    | "strategyEId"
    | "strategyFId"
    | "strategyGId"
    | "strategyHId"
    | "strategyIId"
  >,
): string {
  return combinationStrategyIds(result).sort().join("|");
}

function combinationStrategyCount(
  result: Pick<
    StrategyCombinationResult,
    | "strategyAId"
    | "strategyBId"
    | "strategyCId"
    | "strategyDId"
    | "strategyEId"
    | "strategyFId"
    | "strategyGId"
    | "strategyHId"
    | "strategyIId"
  >,
): number {
  return 2 +
    Number(Boolean(result.strategyCId)) +
    Number(Boolean(result.strategyDId)) +
    Number(Boolean(result.strategyEId)) +
    Number(Boolean(result.strategyFId)) +
    Number(Boolean(result.strategyGId)) +
    Number(Boolean(result.strategyHId)) +
    Number(Boolean(result.strategyIId));
}

function combinationStrategyIds(
  result: Pick<
    StrategyCombinationResult,
    | "strategyAId"
    | "strategyBId"
    | "strategyCId"
    | "strategyDId"
    | "strategyEId"
    | "strategyFId"
    | "strategyGId"
    | "strategyHId"
    | "strategyIId"
  >,
): StrategyId[] {
  return [
    result.strategyAId,
    result.strategyBId,
    result.strategyCId,
    result.strategyDId,
    result.strategyEId,
    result.strategyFId,
    result.strategyGId,
    result.strategyHId,
    result.strategyIId,
  ].filter((strategyId): strategyId is StrategyId => Boolean(strategyId));
}

export function selectPrimaryDiverseCandidates<T>(
  candidates: readonly T[],
  resultOf: (candidate: T) => StrategyCombinationResult,
  objective: ScreeningObjective,
  limit: number,
  perPrimaryLimit: number,
): T[] {
  const primaryCounts = new Map<StrategyId, number>();
  const selected: T[] = [];
  const sorted = [...candidates].sort((left, right) =>
    compareScreeningResults(resultOf(left), resultOf(right), objective),
  );
  for (const candidate of sorted) {
    const primaryStrategyId = resultOf(candidate).strategyAId;
    const primaryCount = primaryCounts.get(primaryStrategyId) ?? 0;
    if (primaryCount >= perPrimaryLimit) continue;
    selected.push(candidate);
    primaryCounts.set(primaryStrategyId, primaryCount + 1);
    if (selected.length >= limit) break;
  }
  return selected;
}

function insertSorted<T>(
  values: T[],
  value: T,
  compare: (left: T, right: T) => number,
): void {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (compare(value, values[middle]!) < 0) high = middle;
    else low = middle + 1;
  }
  values.splice(low, 0, value);
}

interface DiverseFinalistIndex<T> {
  byKey: Map<string, T>;
  primaryCounts: Map<StrategyId, number>;
}

const diverseFinalistIndexes = new WeakMap<
  object,
  DiverseFinalistIndex<unknown>
>();

function getDiverseFinalistIndex<T>(
  finalists: T[],
  resultOf: (candidate: T) => StrategyCombinationResult,
): DiverseFinalistIndex<T> {
  const cached = diverseFinalistIndexes.get(finalists) as
    | DiverseFinalistIndex<T>
    | undefined;
  if (cached) return cached;
  const index: DiverseFinalistIndex<T> = {
    byKey: new Map(),
    primaryCounts: new Map(),
  };
  for (const finalist of finalists) {
    const result = resultOf(finalist);
    index.byKey.set(combinationStrategySetKey(result), finalist);
    index.primaryCounts.set(
      result.strategyAId,
      (index.primaryCounts.get(result.strategyAId) ?? 0) + 1,
    );
  }
  diverseFinalistIndexes.set(
    finalists,
    index as DiverseFinalistIndex<unknown>,
  );
  return index;
}

function retainPrimaryDiverseFinalist<T>(
  finalists: T[],
  finalist: T,
  resultOf: (candidate: T) => StrategyCombinationResult,
  objective: ScreeningObjective,
  limit: number,
  perPrimaryLimit: number,
): void {
  const index = getDiverseFinalistIndex(finalists, resultOf);
  const result = resultOf(finalist);
  const key = combinationStrategySetKey(result);
  const existing = index.byKey.get(key);
  if (
    existing &&
    compareScreeningResults(result, resultOf(existing), objective) >= 0
  ) {
    return;
  }
  if (existing) {
    const existingIndex = finalists.indexOf(existing);
    if (existingIndex >= 0) finalists.splice(existingIndex, 1);
    const existingPrimary = resultOf(existing).strategyAId;
    index.primaryCounts.set(
      existingPrimary,
      (index.primaryCounts.get(existingPrimary) ?? 1) - 1,
    );
  }

  insertSorted(finalists, finalist, (left, right) =>
    compareScreeningResults(resultOf(left), resultOf(right), objective),
  );
  index.byKey.set(key, finalist);
  const primary = result.strategyAId;
  const primaryCount = (index.primaryCounts.get(primary) ?? 0) + 1;
  index.primaryCounts.set(primary, primaryCount);

  if (primaryCount > perPrimaryLimit) {
    for (let candidateIndex = finalists.length - 1; candidateIndex >= 0; candidateIndex -= 1) {
      const candidate = finalists[candidateIndex]!;
      if (resultOf(candidate).strategyAId !== primary) continue;
      finalists.splice(candidateIndex, 1);
      index.byKey.delete(combinationStrategySetKey(resultOf(candidate)));
      index.primaryCounts.set(primary, primaryCount - 1);
      break;
    }
  }

  if (finalists.length > limit) {
    const removed = finalists.pop()!;
    const removedResult = resultOf(removed);
    const removedPrimary = removedResult.strategyAId;
    index.byKey.delete(combinationStrategySetKey(removedResult));
    index.primaryCounts.set(
      removedPrimary,
      (index.primaryCounts.get(removedPrimary) ?? 1) - 1,
    );
  }
}

const pairFinalistIndexes = new WeakMap<
  StrategyPairFinalist[],
  Map<string, StrategyPairFinalist>
>();

export function retainPairFinalist(
  finalists: StrategyPairFinalist[],
  finalist: StrategyPairFinalist,
  objective: ScreeningObjective,
  limit: number,
) {
  let index = pairFinalistIndexes.get(finalists);
  if (!index) {
    index = new Map(
      finalists.map((existing) => [
        `${existing.strategyA.result.strategyId}:${existing.strategyB.result.strategyId}`,
        existing,
      ]),
    );
    pairFinalistIndexes.set(finalists, index);
  }
  const key = `${finalist.strategyA.result.strategyId}:${finalist.strategyB.result.strategyId}`;
  const existing = index.get(key);
  if (
    existing &&
    compareScreeningResults(
      finalist.referenceResult,
      existing.referenceResult,
      objective,
    ) >= 0
  ) {
    return;
  }
  if (existing) {
    const existingIndex = finalists.indexOf(existing);
    if (existingIndex >= 0) finalists.splice(existingIndex, 1);
  }
  insertSorted(finalists, finalist, (left, right) =>
    compareScreeningResults(
      left.referenceResult,
      right.referenceResult,
      objective,
    )
  );
  index.set(key, finalist);
  if (finalists.length > limit) {
    const removed = finalists.pop()!;
    index.delete(
      `${removed.strategyA.result.strategyId}:${removed.strategyB.result.strategyId}`,
    );
  }
}

export function sameAllocation(
  left: TwoStrategyAllocation,
  right: TwoStrategyAllocation,
): boolean {
  return (
    Math.abs(left.strategyAAllocation - right.strategyAAllocation) < 1e-10 &&
    Math.abs(left.strategyBAllocation - right.strategyBAllocation) < 1e-10 &&
    resolveTacticalAllocationMode(left.tacticalMode) ===
      resolveTacticalAllocationMode(right.tacticalMode)
  );
}

export function sameThreeStrategyAllocation(
  left: ThreeStrategyAllocation,
  right: ThreeStrategyAllocation,
): boolean {
  return (
    sameAllocation(left, right) &&
    Math.abs(left.strategyCAllocation - right.strategyCAllocation) < 1e-10
  );
}

export function sameHigherOrderAllocation(
  left: HigherOrderStrategyAllocation,
  right: HigherOrderStrategyAllocation,
  strategyCount: HigherOrderStrategyCount,
): boolean {
  return (
    STRATEGY_SLOTS.slice(0, strategyCount).every(
      (slot) =>
        Math.abs(allocationForSlot(left, slot) - allocationForSlot(right, slot)) <
        1e-10,
    ) &&
    resolveTacticalAllocationMode(left.tacticalMode) ===
      resolveTacticalAllocationMode(right.tacticalMode)
  );
}

export function retainTripleFinalist(
  finalists: StrategyTripleFinalist[],
  finalist: StrategyTripleFinalist,
  objective: ScreeningObjective,
  limit: number,
  perPrimaryLimit = MAX_MULTI_STRATEGY_FINALISTS_PER_PRIMARY,
) {
  retainPrimaryDiverseFinalist(
    finalists,
    finalist,
    (candidate) => candidate.referenceResult,
    objective,
    limit,
    perPrimaryLimit,
  );
}

export function retainStrategyGroupFinalist(
  finalists: StrategyGroupFinalist[],
  finalist: StrategyGroupFinalist,
  objective: ScreeningObjective,
  limit: number,
  perPrimaryLimit = MAX_MULTI_STRATEGY_FINALISTS_PER_PRIMARY,
) {
  retainPrimaryDiverseFinalist(
    finalists,
    finalist,
    (candidate) => candidate.referenceResult,
    objective,
    limit,
    perPrimaryLimit,
  );
}

export function entryFilterKey(
  filter: MovingAverageSlopeFilter | null | undefined,
): string {
  return filter
    ? `${filter.movingAverageType}:${filter.period}:${filter.minimumSlopePercent}`
    : "none";
}
