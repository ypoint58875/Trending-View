import type { MarketBar } from "@/lib/market/types";
import { runAllocationBacktest, type BacktestSettings } from "./backtest";
import { cloneMovingAverageSlopeFilter } from "./entry-filter";
import {
  type StrategyFinalist, type TwoStrategyAllocation, type StrategyCombinationBacktestSettings,
  type StrategyCombinationResult, type ThreeStrategyAllocation,
  type HigherOrderStrategyAllocation, STRATEGY_SLOTS, allocationForSlot,
} from "./combination-model";
import {
  resolveTacticalAllocationMode, selectRoleTargetWindow, buildStrategyPlanTimelineFromTargets,
  type StrategyRoleTargets, buildThreeStrategyPlanTimelineFromTargets,
  buildMultiStrategyVolatilityRiskCaps, buildMultiStrategyPlanTimelineFromTargets,
} from "./combination-timeline";
import {
  type StrategyExecutionLeg, createStreamingCombinationTimeline, buildPlanIntrabarExecutions,
  resolveCoreStrategyForWindow,
} from "./combination-execution";

export function runCombinationCandidate(
  bars: MarketBar[],
  strategyAFinalist: StrategyFinalist,
  strategyBFinalist: StrategyFinalist,
  allocation: TwoStrategyAllocation,
  settings: StrategyCombinationBacktestSettings,
): StrategyCombinationResult {
  const tacticalMode = resolveTacticalAllocationMode(allocation.tacticalMode);
  if (settings.summaryOnly) {
    const legs: StrategyExecutionLeg[] = [
      {
        slot: "strategyA",
        allocation: allocation.strategyAAllocation,
        execution: strategyAFinalist,
      },
      {
        slot: "strategyB",
        allocation: allocation.strategyBAllocation,
        execution: strategyBFinalist,
      },
    ];
    const stream = createStreamingCombinationTimeline(
      bars,
      legs,
      settings,
      tacticalMode,
    );
    return {
      ...runAllocationBacktest(bars, stream.reader, settings),
      strategyAId: strategyAFinalist.result.strategyId,
      strategyAParameters: strategyAFinalist.result.parameters,
      strategyBId: strategyBFinalist.result.strategyId,
      strategyBParameters: strategyBFinalist.result.parameters,
      strategyAAllocation: allocation.strategyAAllocation,
      strategyBAllocation: allocation.strategyBAllocation,
      tacticalMode,
      relativeLongStrategy: stream.relativeLongStrategy,
      strategyAEntryFilter: cloneMovingAverageSlopeFilter(
        strategyAFinalist.result.entryFilter,
      ),
      strategyBEntryFilter: cloneMovingAverageSlopeFilter(
        strategyBFinalist.result.entryFilter,
      ),
    };
  }
  const roleTargets = {
    strategyA: selectRoleTargetWindow(
      bars,
      strategyAFinalist.target,
      settings,
    ),
    strategyB: selectRoleTargetWindow(
      bars,
      strategyBFinalist.target,
      settings,
    ),
  };
  const timeline = buildStrategyPlanTimelineFromTargets(
    strategyAFinalist.target,
    strategyBFinalist.target,
    allocation.strategyAAllocation,
    allocation.strategyBAllocation,
    roleTargets,
    undefined,
    tacticalMode,
  );
  const performance = runAllocationBacktest(
    bars,
    timeline.target,
    settings,
    timeline.signalEvents,
    buildPlanIntrabarExecutions(
      timeline,
      [
        {
          slot: "strategyA",
          allocation: allocation.strategyAAllocation,
          execution: {
            target: strategyAFinalist.target,
            orderFills: strategyAFinalist.orderFills,
          },
        },
        {
          slot: "strategyB",
          allocation: allocation.strategyBAllocation,
          execution: {
            target: strategyBFinalist.target,
            orderFills: strategyBFinalist.orderFills,
          },
        },
      ],
      tacticalMode,
    ),
  );
  if (!timeline.relativeLongStrategy) {
    throw new Error("A strategy pair requires a relative long strategy");
  }
  return {
    ...performance,
    strategyAId: strategyAFinalist.result.strategyId,
    strategyAParameters: strategyAFinalist.result.parameters,
    strategyBId: strategyBFinalist.result.strategyId,
    strategyBParameters: strategyBFinalist.result.parameters,
    strategyAAllocation: allocation.strategyAAllocation,
    strategyBAllocation: allocation.strategyBAllocation,
    tacticalMode,
    relativeLongStrategy: timeline.relativeLongStrategy,
    strategyAEntryFilter: cloneMovingAverageSlopeFilter(
      strategyAFinalist.result.entryFilter,
    ),
    strategyBEntryFilter: cloneMovingAverageSlopeFilter(
      strategyBFinalist.result.entryFilter,
    ),
  };
}

export function runTripleCombinationCandidate(
  bars: MarketBar[],
  strategyAFinalist: StrategyFinalist,
  strategyBFinalist: StrategyFinalist,
  strategyCFinalist: StrategyFinalist,
  allocation: ThreeStrategyAllocation,
  settings: StrategyCombinationBacktestSettings,
): StrategyCombinationResult {
  const tacticalMode = resolveTacticalAllocationMode(
    allocation.tacticalMode,
  );
  if (settings.summaryOnly) {
    const legs: StrategyExecutionLeg[] = [
      { slot: "strategyA", allocation: allocation.strategyAAllocation, execution: strategyAFinalist },
      { slot: "strategyB", allocation: allocation.strategyBAllocation, execution: strategyBFinalist },
      { slot: "strategyC", allocation: allocation.strategyCAllocation, execution: strategyCFinalist },
    ];
    const stream = createStreamingCombinationTimeline(
      bars,
      legs,
      settings,
      tacticalMode,
    );
    return {
      ...runAllocationBacktest(bars, stream.reader, settings),
      strategyAId: strategyAFinalist.result.strategyId,
      strategyAParameters: strategyAFinalist.result.parameters,
      strategyBId: strategyBFinalist.result.strategyId,
      strategyBParameters: strategyBFinalist.result.parameters,
      strategyCId: strategyCFinalist.result.strategyId,
      strategyCParameters: strategyCFinalist.result.parameters,
      strategyAAllocation: allocation.strategyAAllocation,
      strategyBAllocation: allocation.strategyBAllocation,
      strategyCAllocation: allocation.strategyCAllocation,
      tacticalMode,
      relativeLongStrategy: stream.relativeLongStrategy,
      strategyAEntryFilter: cloneMovingAverageSlopeFilter(strategyAFinalist.result.entryFilter),
      strategyBEntryFilter: cloneMovingAverageSlopeFilter(strategyBFinalist.result.entryFilter),
      strategyCEntryFilter: cloneMovingAverageSlopeFilter(strategyCFinalist.result.entryFilter),
    };
  }
  const roleTargets: StrategyRoleTargets = {
    strategyA: selectRoleTargetWindow(
      bars,
      strategyAFinalist.target,
      settings,
    ),
    strategyB: selectRoleTargetWindow(
      bars,
      strategyBFinalist.target,
      settings,
    ),
    strategyC: selectRoleTargetWindow(
      bars,
      strategyCFinalist.target,
      settings,
    ),
  };
  const timeline = buildThreeStrategyPlanTimelineFromTargets(
    strategyAFinalist.target,
    strategyBFinalist.target,
    strategyCFinalist.target,
    allocation.strategyAAllocation,
    allocation.strategyBAllocation,
    allocation.strategyCAllocation,
    roleTargets,
    undefined,
    tacticalMode,
    buildMultiStrategyVolatilityRiskCaps(bars),
  );
  const performance = runAllocationBacktest(
    bars,
    timeline.target,
    settings,
    timeline.signalEvents,
    buildPlanIntrabarExecutions(
      timeline,
      [
        {
          slot: "strategyA",
          allocation: allocation.strategyAAllocation,
          execution: strategyAFinalist,
        },
        {
          slot: "strategyB",
          allocation: allocation.strategyBAllocation,
          execution: strategyBFinalist,
        },
        {
          slot: "strategyC",
          allocation: allocation.strategyCAllocation,
          execution: strategyCFinalist,
        },
      ],
      tacticalMode,
    ),
  );
  if (!timeline.relativeLongStrategy) {
    throw new Error("A strategy group requires a core strategy");
  }
  return {
    ...performance,
    strategyAId: strategyAFinalist.result.strategyId,
    strategyAParameters: strategyAFinalist.result.parameters,
    strategyBId: strategyBFinalist.result.strategyId,
    strategyBParameters: strategyBFinalist.result.parameters,
    strategyCId: strategyCFinalist.result.strategyId,
    strategyCParameters: strategyCFinalist.result.parameters,
    strategyAAllocation: allocation.strategyAAllocation,
    strategyBAllocation: allocation.strategyBAllocation,
    strategyCAllocation: allocation.strategyCAllocation,
    tacticalMode,
    relativeLongStrategy: timeline.relativeLongStrategy,
    strategyAEntryFilter: cloneMovingAverageSlopeFilter(
      strategyAFinalist.result.entryFilter,
    ),
    strategyBEntryFilter: cloneMovingAverageSlopeFilter(
      strategyBFinalist.result.entryFilter,
    ),
    strategyCEntryFilter: cloneMovingAverageSlopeFilter(
      strategyCFinalist.result.entryFilter,
    ),
  };
}

function screeningExecutionWindow(
  bars: readonly MarketBar[],
  settings: Pick<BacktestSettings, "startTime" | "endTime">,
): { start: number; endExclusive: number } {
  const startTime = settings.startTime;
  const selectedStart = startTime
    ? bars.findIndex((bar) => bar.time >= startTime)
    : 0;
  const normalizedSelectedStart = selectedStart < 0 ? 0 : selectedStart;
  let endExclusive = bars.length;
  if (settings.endTime) {
    const firstAfterEnd = bars.findIndex((bar) => bar.time > settings.endTime!);
    if (firstAfterEnd >= 0) endExclusive = firstAfterEnd;
  }
  return {
    start: Math.max(normalizedSelectedStart - 1, 0),
    endExclusive,
  };
}

function buildHigherOrderStrategyFields(
  finalists: readonly StrategyFinalist[],
  allocation: HigherOrderStrategyAllocation,
  cloneEntryFilters: boolean,
): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  for (let index = 0; index < finalists.length; index += 1) {
    const finalist = finalists[index]!;
    const slot = STRATEGY_SLOTS[index];
    fields[`${slot}Id`] = finalist.result.strategyId;
    fields[`${slot}Parameters`] = finalist.result.parameters;
    fields[`${slot}Allocation`] = allocationForSlot(allocation, slot);
    fields[`${slot}EntryFilter`] = cloneEntryFilters
      ? cloneMovingAverageSlopeFilter(finalist.result.entryFilter)
      : finalist.result.entryFilter;
  }
  return fields;
}

export function runHigherOrderCombinationCandidate(
  bars: MarketBar[],
  finalists: readonly StrategyFinalist[],
  allocation: HigherOrderStrategyAllocation,
  settings: StrategyCombinationBacktestSettings,
): StrategyCombinationResult {
  if (finalists.length < 4 || finalists.length > STRATEGY_SLOTS.length) {
    throw new Error("Higher-order screening requires four to nine strategies");
  }
  const tacticalMode = resolveTacticalAllocationMode(allocation.tacticalMode);
  const fullLegs = finalists.map((finalist, index) => {
    const slot = STRATEGY_SLOTS[index];
    return {
      slot,
      allocation: allocationForSlot(allocation, slot),
      execution: finalist,
    };
  });
  if (settings.summaryOnly) {
    const stream = createStreamingCombinationTimeline(
      bars,
      fullLegs,
      settings,
      tacticalMode,
    );
    const strategyFields = buildHigherOrderStrategyFields(
      finalists,
      allocation,
      false,
    );
    return {
      ...runAllocationBacktest(bars, stream.reader, settings),
      ...strategyFields,
      tacticalMode,
      relativeLongStrategy: stream.relativeLongStrategy,
    } as StrategyCombinationResult;
  }
  const executionWindow = screeningExecutionWindow(bars, settings);
  const relativeLongStrategy = resolveCoreStrategyForWindow(
    bars,
    fullLegs,
    settings,
  );
  const executionBars = bars.slice(
    executionWindow.start,
    executionWindow.endExclusive,
  );
  const fullTimeline = buildMultiStrategyPlanTimelineFromTargets(
    fullLegs.map((leg) => ({
      slot: leg.slot,
      target: leg.execution.target,
      allocation: leg.allocation,
    })),
    undefined,
    relativeLongStrategy,
    tacticalMode,
    buildMultiStrategyVolatilityRiskCaps(bars),
  );
  if (!fullTimeline.relativeLongStrategy) {
    throw new Error("A strategy group requires a core strategy");
  }
  const target = fullTimeline.target.slice(
    executionWindow.start,
    executionWindow.endExclusive,
  );
  const signalEvents = fullTimeline.signalEvents.slice(
    executionWindow.start,
    executionWindow.endExclusive,
  );
  const performance = runAllocationBacktest(
    executionBars,
    target,
    settings,
    signalEvents,
    Array.from({ length: target.length }, () => []),
  );
  const strategyFields = buildHigherOrderStrategyFields(
    finalists,
    allocation,
    true,
  );
  return {
    ...performance,
    ...strategyFields,
    tacticalMode,
    relativeLongStrategy: fullTimeline.relativeLongStrategy,
  } as StrategyCombinationResult;
}
