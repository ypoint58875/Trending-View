import { normalizeSmaPositionOverlay } from "./sma-position-overlay";
import type { MarketBar, MarketInterval, MarketLatestBarStatus } from "@/lib/market/types";
import {
  runAllocationBacktest, type AllocationIntrabarExecution, type AllocationSignalEvent,
  type AllocationTimelineReader, type AllocationTimelineState, type BacktestSettings,
} from "./backtest";
import { areStrategiesEquivalent, getStrategy } from "./strategies";
import { buildStrategyOrderTimeline, type StrategyOrderFill } from "./strategy-execution";
import type { StrategyOrderSeries } from "./strategy-orders";
import {
  applyMovingAverageSlopeEntryFilter, buildMovingAverageEntryAllowedSeries,
  cloneMovingAverageSlopeFilter, type MovingAverageSlopeFilter,
} from "./entry-filter";
import {
  type StrategySelection, type StrategyAllocationPlan, type StrategySlot,
  type NumericTargetSeries, type TacticalAllocationMode, STRATEGY_SLOTS,
  type StrategyCombination, DEFAULT_STRATEGY_A_ALLOCATION, DEFAULT_STRATEGY_B_ALLOCATION,
  type StrategyCombinationResult,
} from "./combination-model";
import {
  type StrategySignalHorizon, type StrategyPlanTimeline, STRATEGY_SLOT_ORDER,
  type StrategyLayerState, EMPTY_INTRABAR_EXECUTIONS, EMPTY_ALLOCATION_SIGNALS,
  buildMultiStrategyVolatilityRiskCaps, resolveCoreSatelliteTarget, allocationTransitionSignals,
  pushUniqueSignal, selectRoleTargetWindow, type StrategyRoleTargets,
  buildMultiStrategyPlanTimelineFromTargets, resolveTacticalAllocationMode, normalizeAllocation,
} from "./combination-timeline";

function buildSelectionTarget(
  bars: MarketBar[],
  selection: StrategySelection | null,
): number[] | null {
  if (!selection) return null;
  const strategy = getStrategy(selection.strategyId);
  return strategy.buildTarget(bars, selection.parameters);
}

interface StrategyExecutionSeries {
  target: number[] | null;
  orderFills: StrategyOrderFill[][];
  orders?: StrategyOrderSeries;
}

export function buildStrategyExecutionSeries(
  bars: MarketBar[],
  selection: StrategySelection | null,
  fallbackTarget: readonly number[] | null,
  entryAllowed: readonly boolean[] | null = null,
  cachedOrders?: StrategyOrderSeries,
): StrategyExecutionSeries {
  if (!selection) {
    return {
      target: null,
      orderFills: Array.from({ length: bars.length }, () => []),
    };
  }
  const strategy = getStrategy(selection.strategyId);
  const orders =
    cachedOrders ?? strategy.buildOrders?.(bars, selection.parameters);
  if (!orders) {
    if (!fallbackTarget) {
      throw new Error("A target strategy requires an aligned target");
    }
    return {
      target: applyMovingAverageSlopeEntryFilter(
        fallbackTarget,
        entryAllowed,
      ),
      orderFills: Array.from({ length: bars.length }, () => []),
    };
  }
  if (orders.length !== bars.length) {
    throw new Error("Strategy execution plan must align with market bars");
  }

  const execution = buildStrategyOrderTimeline(
    bars,
    orders,
    entryAllowed,
  );
  return {
    target: execution.target,
    orderFills: execution.fills,
    orders,
  };
}

function planEntryFilter(
  plan: StrategyAllocationPlan,
  slot: StrategySlot,
): MovingAverageSlopeFilter | null {
  const slotFilter = {
    strategyA: plan.strategyAEntryFilter,
    strategyB: plan.strategyBEntryFilter,
    strategyC: plan.strategyCEntryFilter,
    strategyD: plan.strategyDEntryFilter,
    strategyE: plan.strategyEEntryFilter,
    strategyF: plan.strategyFEntryFilter,
    strategyG: plan.strategyGEntryFilter,
    strategyH: plan.strategyHEntryFilter,
    strategyI: plan.strategyIEntryFilter,
  }[slot];
  return cloneMovingAverageSlopeFilter(slotFilter ?? plan.entryFilter);
}

function planSelection(
  plan: StrategyAllocationPlan,
  slot: StrategySlot,
): StrategySelection | null {
  return {
    strategyA: plan.strategyA,
    strategyB: plan.strategyB,
    strategyC: plan.strategyC ?? null,
    strategyD: plan.strategyD ?? null,
    strategyE: plan.strategyE ?? null,
    strategyF: plan.strategyF ?? null,
    strategyG: plan.strategyG ?? null,
    strategyH: plan.strategyH ?? null,
    strategyI: plan.strategyI ?? null,
  }[slot];
}

function planAllocation(plan: StrategyAllocationPlan, slot: StrategySlot): number {
  return {
    strategyA: plan.strategyAAllocation,
    strategyB: plan.strategyBAllocation,
    strategyC: plan.strategyCAllocation ?? 0,
    strategyD: plan.strategyDAllocation ?? 0,
    strategyE: plan.strategyEAllocation ?? 0,
    strategyF: plan.strategyFAllocation ?? 0,
    strategyG: plan.strategyGAllocation ?? 0,
    strategyH: plan.strategyHAllocation ?? 0,
    strategyI: plan.strategyIAllocation ?? 0,
  }[slot];
}

export interface StrategyExecutionLeg {
  slot: StrategySlot;
  allocation: number;
  execution: {
    target: NumericTargetSeries | null;
    orderFills:
      | readonly (readonly StrategyOrderFill[])[]
      | ReadonlyMap<number, readonly StrategyOrderFill[]>;
    screeningHorizon?: StrategySignalHorizon;
  };
}

function orderFillsAt(
  collection: StrategyExecutionLeg["execution"]["orderFills"],
  index: number,
): readonly StrategyOrderFill[] {
  return Array.isArray(collection)
    ? (collection[index] ?? [])
    : ((collection as ReadonlyMap<number, readonly StrategyOrderFill[]>).get(index) ?? []);
}

export function compactOrderFills(
  collection: readonly (readonly StrategyOrderFill[])[],
): ReadonlyMap<number, readonly StrategyOrderFill[]> {
  const compact = new Map<number, readonly StrategyOrderFill[]>();
  collection.forEach((fills, index) => {
    if (fills.length > 0) compact.set(index, fills);
  });
  return compact;
}

export function compactTarget(target: readonly number[]): Uint8Array {
  return Uint8Array.from(target, (value) => (value > 0 ? 1 : 0));
}

export function buildPlanIntrabarExecutions(
  timeline: StrategyPlanTimeline,
  legs: readonly StrategyExecutionLeg[],
  tacticalMode: TacticalAllocationMode,
): AllocationIntrabarExecution[][] {
  if (legs.length === 1) {
    const selectedFills = legs[0].execution.orderFills;
    return Array.from({ length: timeline.target.length }, (_, index) =>
      orderFillsAt(selectedFills, index).map((fill) => ({
        targetAllocation: fill.action === "buy" ? 1 : 0,
        fillPrice: fill.fillPrice,
        signals: [fill.action === "buy" ? "long-entry" : "long-exit"],
      })),
    );
  }
  if (legs.length >= 3) {
    return Array.from({ length: timeline.target.length }, () => []);
  }

  const coreSlot = timeline.relativeLongStrategy;
  const coreLeg = legs.find((leg) => leg.slot === coreSlot);
  if (!coreSlot || !coreLeg) {
    throw new Error("A multi-strategy plan requires a core strategy");
  }
  const tacticalLegs = legs.filter((leg) => leg.slot !== coreSlot);
  const allocationForState = (
    gateActive: boolean,
    activeTacticalSlots: ReadonlySet<StrategySlot>,
  ) =>
    gateActive
      ? coreLeg.allocation +
        tacticalLegs.reduce(
          (sum, leg) =>
            sum + (activeTacticalSlots.has(leg.slot) ? leg.allocation : 0),
          0,
        )
      : 0;

  return timeline.target.map((_, index) => {
    const previousState = index > 0 ? timeline.layerStates?.[index - 1] : null;
    let gateActive = previousState?.gateActive ?? false;
    const activeTacticalSlots = new Set(
      previousState?.activeTacticalSlots ?? [],
    );
    let currentAllocation = allocationForState(
      gateActive,
      activeTacticalSlots,
    );
    const executions: AllocationIntrabarExecution[] = [];

    const orderedFills = legs
      .flatMap((leg) =>
        orderFillsAt(leg.execution.orderFills, index).map((fill) => ({
          fill,
          leg,
        })),
      )
      .sort((left, right) => {
      if (left.fill.action !== right.fill.action) {
        return left.fill.action === "buy" ? -1 : 1;
      }
      const priceDifference =
        left.fill.action === "buy"
          ? left.fill.fillPrice - right.fill.fillPrice
          : right.fill.fillPrice - left.fill.fillPrice;
      if (Math.abs(priceDifference) > 1e-10) return priceDifference;
      if (left.leg.slot === coreSlot && right.leg.slot !== coreSlot) return -1;
      if (right.leg.slot === coreSlot && left.leg.slot !== coreSlot) return 1;
      return (
        STRATEGY_SLOT_ORDER.indexOf(left.leg.slot) -
        STRATEGY_SLOT_ORDER.indexOf(right.leg.slot)
      );
    });
    orderedFills.forEach(({ fill, leg }) => {
      const signals: AllocationSignalEvent[] = [];
      if (leg.slot === coreSlot) {
        if (fill.action === "buy" && !gateActive) {
          gateActive = true;
          activeTacticalSlots.clear();
          if (tacticalMode === "reduce-on-short-exit") {
            tacticalLegs.forEach((candidate) =>
              activeTacticalSlots.add(candidate.slot),
            );
          }
          signals.push("long-entry");
        } else if (fill.action === "sell" && gateActive) {
          signals.push("long-exit");
          if (activeTacticalSlots.size > 0) signals.push("short-exit");
          gateActive = false;
          activeTacticalSlots.clear();
        }
      } else if (
        gateActive &&
        fill.action === "buy" &&
        !activeTacticalSlots.has(leg.slot)
      ) {
        activeTacticalSlots.add(leg.slot);
        signals.push("short-entry");
      } else if (
        gateActive &&
        fill.action === "sell" &&
        activeTacticalSlots.has(leg.slot)
      ) {
        activeTacticalSlots.delete(leg.slot);
        signals.push("short-exit");
      }
      const targetAllocation = allocationForState(
        gateActive,
        activeTacticalSlots,
      );
      if (Math.abs(targetAllocation - currentAllocation) > 1e-10) {
        executions.push({
          targetAllocation,
          fillPrice: fill.fillPrice,
          signals,
        });
        currentAllocation = targetAllocation;
      }
    });
    return executions;
  });
}

export function resolveCoreStrategyForWindow(
  bars: readonly MarketBar[],
  legs: readonly StrategyExecutionLeg[],
  settings: Pick<BacktestSettings, "startTime" | "endTime">,
): StrategySlot {
  const summaries = legs.map((leg) => {
    if (leg.execution.screeningHorizon) {
      return { slot: leg.slot, ...leg.execution.screeningHorizon };
    }
    let activeBars = 0;
    let activeRunCount = 0;
    let transitionCount = 0;
    let wasActive = false;
    let hasPrevious = false;
    for (let index = 0; index < bars.length; index += 1) {
      const time = bars[index]!.time;
      if (settings.startTime && time < settings.startTime) continue;
      if (settings.endTime && time > settings.endTime) continue;
      const active = (leg.execution.target?.[index] ?? 0) > 0;
      if (active) activeBars += 1;
      if (active && !wasActive) activeRunCount += 1;
      if (hasPrevious && active !== wasActive) transitionCount += 1;
      wasActive = active;
      hasPrevious = true;
    }
    return {
      slot: leg.slot,
      averageActiveBars:
        activeRunCount > 0 ? activeBars / activeRunCount : 0,
      transitionCount,
    };
  });
  return summaries.sort((left, right) => {
    const averageDifference =
      right.averageActiveBars - left.averageActiveBars;
    if (Math.abs(averageDifference) > 1e-10) return averageDifference;
    if (left.transitionCount !== right.transitionCount) {
      return left.transitionCount - right.transitionCount;
    }
    return (
      STRATEGY_SLOT_ORDER.indexOf(left.slot) -
      STRATEGY_SLOT_ORDER.indexOf(right.slot)
    );
  })[0]!.slot;
}

export function summarizeStrategySignalHorizonForWindow(
  bars: readonly MarketBar[],
  target: readonly number[],
  settings: Pick<BacktestSettings, "startTime" | "endTime">,
): StrategySignalHorizon {
  let activeBars = 0;
  let activeRunCount = 0;
  let transitionCount = 0;
  let wasActive = false;
  let hasPrevious = false;
  for (let index = 0; index < bars.length; index += 1) {
    const time = bars[index]!.time;
    if (settings.startTime && time < settings.startTime) continue;
    if (settings.endTime && time > settings.endTime) continue;
    const active = (target[index] ?? 0) > 0;
    if (active) activeBars += 1;
    if (active && !wasActive) activeRunCount += 1;
    if (hasPrevious && active !== wasActive) transitionCount += 1;
    wasActive = active;
    hasPrevious = true;
  }
  return {
    averageActiveBars:
      activeRunCount > 0 ? activeBars / activeRunCount : 0,
    activeRunCount,
    transitionCount,
  };
}

function streamIntrabarExecutionsAtIndex(
  index: number,
  previousState: StrategyLayerState | null,
  legs: readonly StrategyExecutionLeg[],
  coreSlot: StrategySlot,
  tacticalMode: TacticalAllocationMode,
): readonly AllocationIntrabarExecution[] {
  if (legs.length >= 3) return EMPTY_INTRABAR_EXECUTIONS;
  const coreLeg = legs.find((leg) => leg.slot === coreSlot);
  if (!coreLeg) throw new Error("A strategy pair requires a core strategy");
  const tacticalLegs = legs.filter((leg) => leg.slot !== coreSlot);
  let gateActive = previousState?.gateActive ?? false;
  const activeTacticalSlots = new Set(
    previousState?.activeTacticalSlots ?? [],
  );
  const allocationForState = () =>
    gateActive
      ? coreLeg.allocation +
        tacticalLegs.reduce(
          (sum, leg) =>
            sum + (activeTacticalSlots.has(leg.slot) ? leg.allocation : 0),
          0,
        )
      : 0;
  let currentAllocation = allocationForState();
  const executions: AllocationIntrabarExecution[] = [];
  const orderedFills = legs
    .flatMap((leg) =>
      orderFillsAt(leg.execution.orderFills, index).map((fill) => ({ fill, leg })),
    )
    .sort((left, right) => {
      if (left.fill.action !== right.fill.action) {
        return left.fill.action === "buy" ? -1 : 1;
      }
      const priceDifference =
        left.fill.action === "buy"
          ? left.fill.fillPrice - right.fill.fillPrice
          : right.fill.fillPrice - left.fill.fillPrice;
      if (Math.abs(priceDifference) > 1e-10) return priceDifference;
      if (left.leg.slot === coreSlot && right.leg.slot !== coreSlot) return -1;
      if (right.leg.slot === coreSlot && left.leg.slot !== coreSlot) return 1;
      return (
        STRATEGY_SLOT_ORDER.indexOf(left.leg.slot) -
        STRATEGY_SLOT_ORDER.indexOf(right.leg.slot)
      );
    });
  for (const { fill, leg } of orderedFills) {
    const signals: AllocationSignalEvent[] = [];
    if (leg.slot === coreSlot) {
      if (fill.action === "buy" && !gateActive) {
        gateActive = true;
        activeTacticalSlots.clear();
        if (tacticalMode === "reduce-on-short-exit") {
          tacticalLegs.forEach((candidate) =>
            activeTacticalSlots.add(candidate.slot),
          );
        }
        signals.push("long-entry");
      } else if (fill.action === "sell" && gateActive) {
        signals.push("long-exit");
        if (activeTacticalSlots.size > 0) signals.push("short-exit");
        gateActive = false;
        activeTacticalSlots.clear();
      }
    } else if (
      gateActive &&
      fill.action === "buy" &&
      !activeTacticalSlots.has(leg.slot)
    ) {
      activeTacticalSlots.add(leg.slot);
      signals.push("short-entry");
    } else if (
      gateActive &&
      fill.action === "sell" &&
      activeTacticalSlots.has(leg.slot)
    ) {
      activeTacticalSlots.delete(leg.slot);
      signals.push("short-exit");
    }
    const targetAllocation = allocationForState();
    if (Math.abs(targetAllocation - currentAllocation) > 1e-10) {
      executions.push({
        targetAllocation,
        fillPrice: fill.fillPrice,
        signals,
      });
      currentAllocation = targetAllocation;
    }
  }
  return executions;
}

export function createStreamingCombinationTimeline(
  bars: readonly MarketBar[],
  legs: readonly StrategyExecutionLeg[],
  settings: Pick<BacktestSettings, "startTime" | "endTime">,
  tacticalMode: TacticalAllocationMode,
  initialTargetAllocation = 0,
): {
  reader: AllocationTimelineReader;
  relativeLongStrategy: StrategySlot;
} {
  const relativeLongStrategy = resolveCoreStrategyForWindow(
    bars,
    legs,
    settings,
  );
  const coreLeg = legs.find((leg) => leg.slot === relativeLongStrategy)!;
  const tacticalLegs = legs.filter(
    (leg) => leg.slot !== relativeLongStrategy,
  );
  let lastIndex = -1;
  let lastState: AllocationTimelineState = {
    targetAllocation: 0,
    signals: EMPTY_ALLOCATION_SIGNALS,
    intrabarExecutions: EMPTY_INTRABAR_EXECUTIONS,
  };
  const reusableCoreSatelliteStates: [
    AllocationTimelineState,
    AllocationTimelineState,
  ] = [
    {
      targetAllocation: 0,
      signals: EMPTY_ALLOCATION_SIGNALS,
      intrabarExecutions: EMPTY_INTRABAR_EXECUTIONS,
    },
    {
      targetAllocation: 0,
      signals: EMPTY_ALLOCATION_SIGNALS,
      intrabarExecutions: EMPTY_INTRABAR_EXECUTIONS,
    },
  ];
  let previousLayerState: StrategyLayerState | null = null;
  let coreWasActive = false;
  const previousTacticalSignals = new Map<StrategySlot, boolean>();
  const activeTacticalSlots = new Set<StrategySlot>();
  let coreSatelliteTarget = initialTargetAllocation;
  const tacticalWeight = tacticalLegs.reduce(
    (sum, leg) => sum + leg.allocation,
    0,
  );
  const volatilityRiskCaps = buildMultiStrategyVolatilityRiskCaps(bars);

  const advance = (index: number): AllocationTimelineState => {
    if (legs.length >= 3) {
      let activeTacticalWeight = 0;
      for (const leg of tacticalLegs) {
        if ((leg.execution.target?.[index] ?? 0) <= 0) continue;
        activeTacticalWeight += leg.allocation;
      }
      const nextTarget = resolveCoreSatelliteTarget(
        coreSatelliteTarget,
        (coreLeg.execution.target?.[index] ?? 0) > 0,
        tacticalWeight > 0 ? activeTacticalWeight / tacticalWeight : 0,
        volatilityRiskCaps[index] ?? 1,
      );
      const signals = allocationTransitionSignals(
        coreSatelliteTarget,
        nextTarget,
      );
      coreSatelliteTarget = nextTarget;
      // The backtest only retains the previous state. Alternating two mutable
      // records removes one short-lived object allocation per bar and candidate.
      const state = reusableCoreSatelliteStates[index & 1];
      state.targetAllocation = nextTarget;
      state.signals = signals;
      state.intrabarExecutions = EMPTY_INTRABAR_EXECUTIONS;
      return state;
    }

    const intrabarExecutions = streamIntrabarExecutionsAtIndex(
      index,
      previousLayerState,
      legs,
      relativeLongStrategy,
      tacticalMode,
    );
    const signals: AllocationSignalEvent[] = [];
    let targetAllocation = 0;
    let nextLayerState: StrategyLayerState;
    {
      const coreActive = (coreLeg.execution.target?.[index] ?? 0) > 0;
      if (!coreActive) {
        if (coreWasActive) {
          signals.push("long-exit");
          if (activeTacticalSlots.size > 0) signals.push("short-exit");
        }
        activeTacticalSlots.clear();
      } else if (!coreWasActive) {
        signals.push("long-entry");
        activeTacticalSlots.clear();
        if (tacticalMode === "reduce-on-short-exit") {
          tacticalLegs.forEach((leg) => activeTacticalSlots.add(leg.slot));
        }
      } else {
        tacticalLegs.forEach((leg) => {
          const signalActive = (leg.execution.target?.[index] ?? 0) > 0;
          const signalWasActive =
            previousTacticalSignals.get(leg.slot) ?? false;
          const layerActive = activeTacticalSlots.has(leg.slot);
          const shouldExit =
            layerActive &&
            (tacticalMode === "reduce-on-short-exit"
              ? signalWasActive && !signalActive
              : !signalActive);
          if (shouldExit) {
            activeTacticalSlots.delete(leg.slot);
            pushUniqueSignal(signals, "short-exit");
          } else if (!layerActive && !signalWasActive && signalActive) {
            activeTacticalSlots.add(leg.slot);
            pushUniqueSignal(signals, "short-entry");
          }
        });
      }
      targetAllocation = coreActive
        ? coreLeg.allocation +
          tacticalLegs.reduce(
            (sum, leg) =>
              sum + (activeTacticalSlots.has(leg.slot) ? leg.allocation : 0),
            0,
          )
        : 0;
      nextLayerState = {
        gateActive: coreActive,
        activeTacticalSlots: STRATEGY_SLOT_ORDER.filter((slot) =>
          activeTacticalSlots.has(slot),
        ),
      };
      coreWasActive = coreActive;
      tacticalLegs.forEach((leg) => {
        previousTacticalSignals.set(
          leg.slot,
          (leg.execution.target?.[index] ?? 0) > 0,
        );
      });
    }
    previousLayerState = nextLayerState;
    return { targetAllocation, signals, intrabarExecutions };
  };

  return {
    relativeLongStrategy,
    reader: {
      length: bars.length,
      stateAt(index: number) {
        if (index < lastIndex) {
          throw new Error("Streaming timeline indexes must be monotonic");
        }
        // A forced zero erases older allocation hysteresis. Replay at least
        // one later transition to preserve the requested state's signals too.
        // An inactive core closes the two-leg gate and clears the tactical
        // layer. The next close stays flat or opens a fresh gate. Intrabar
        // orders on the requested bar still run from its predecessor state.
        if (lastIndex === -1) {
          for (let resetIndex = index - 1; resetIndex >= 0; resetIndex -= 1) {
            if (
              (coreLeg.execution.target?.[resetIndex] ?? 0) <= 0 ||
              (legs.length >= 3 && volatilityRiskCaps[resetIndex] === 0)
            ) {
              lastIndex = resetIndex;
              coreSatelliteTarget = 0;
              break;
            }
          }
        }
        while (lastIndex < index) {
          lastIndex += 1;
          lastState = advance(lastIndex);
        }
        return lastState;
      },
    },
  };
}

export function buildStrategyPlanTarget(
  bars: MarketBar[],
  plan: StrategyAllocationPlan,
  roleWindow?: Pick<BacktestSettings, "startTime" | "endTime">,
): number[] {
  return buildStrategyPlanTimeline(bars, plan, roleWindow).target;
}

export function buildStrategyPlanTimeline(
  bars: MarketBar[],
  plan: StrategyAllocationPlan,
  roleWindow?: Pick<BacktestSettings, "startTime" | "endTime">,
  fixedRelativeLongStrategy?: StrategySlot,
): StrategyPlanTimeline {
  const requested = STRATEGY_SLOTS.map((slot) => ({
    slot,
    selection: planSelection(plan, slot),
    allocation: planAllocation(plan, slot),
  })).filter(
    (
      item,
    ): item is {
      slot: StrategySlot;
      selection: StrategySelection;
      allocation: number;
    } => item.selection !== null,
  );
  requested.forEach((left, leftIndex) => {
    requested.slice(leftIndex + 1).forEach((right) => {
      if (
        areStrategiesEquivalent(
          left.selection.strategyId,
          right.selection.strategyId,
        )
      ) {
        throw new Error("Selected strategies must not be equivalent");
      }
    });
  });
  const executionLegs: StrategyExecutionLeg[] = requested.map((item) => {
    const entryAllowed = buildMovingAverageEntryAllowedSeries(
      bars,
      planEntryFilter(plan, item.slot),
    );
    return {
      slot: item.slot,
      allocation: item.allocation,
      execution: buildStrategyExecutionSeries(
        bars,
        item.selection,
        buildSelectionTarget(bars, item.selection),
        entryAllowed,
      ),
    };
  });
  const roleTargets =
    roleWindow && executionLegs.length > 1
      ? (Object.fromEntries(
          executionLegs.map((leg) => [
            leg.slot,
            selectRoleTargetWindow(
              bars,
              leg.execution.target ?? [],
              roleWindow,
            ),
          ]),
        ) as unknown as StrategyRoleTargets)
      : undefined;
  const timeline = buildMultiStrategyPlanTimelineFromTargets(
    executionLegs.map((leg) => ({
      slot: leg.slot,
      target: leg.execution.target ?? [],
      allocation: leg.allocation,
    })),
    roleTargets,
    fixedRelativeLongStrategy,
    resolveTacticalAllocationMode(plan.tacticalMode),
    executionLegs.length >= 3
      ? buildMultiStrategyVolatilityRiskCaps(bars)
      : undefined,
  );
  const intrabarExecutions = buildPlanIntrabarExecutions(
    timeline,
    executionLegs,
    resolveTacticalAllocationMode(plan.tacticalMode),
  );
  return {
    ...timeline,
    intrabarExecutions,
  };
}

export interface LiveAllocationGuidance {
  action: "increase" | "reduce" | "hold" | "wait";
  previousAllocation: number;
  targetAllocation: number;
  strategyCount: number;
  activeStrategyCount: number;
  activeWeight: number;
  entrySupportCount: number;
  exitSupportCount: number;
  coreStrategy: StrategySlot | null;
  coreActive: boolean;
  tacticalStrategyCount: number;
  activeTacticalStrategyCount: number;
  tacticalSupport: number;
  volatilityRiskCap: number;
}

export function buildLiveAllocationGuidance(
  bars: MarketBar[],
  plan: StrategyAllocationPlan,
  roleWindow?: Pick<BacktestSettings, "startTime" | "endTime">,
  latestBarStatus: MarketLatestBarStatus = "complete",
): LiveAllocationGuidance | null {
  if (
    bars.length === 0 ||
    STRATEGY_SLOTS.every((slot) => !planSelection(plan, slot))
  ) {
    return null;
  }
  const buildLiveTarget = (
    selection: StrategySelection | null,
    entryAllowed: readonly boolean[] | null,
  ) => {
    const execution = buildStrategyExecutionSeries(
      bars,
      selection,
      buildSelectionTarget(bars, selection),
      entryAllowed,
    );
    if (
      latestBarStatus !== "complete" &&
      !execution.orders &&
      execution.target &&
      execution.target.length > 1
    ) {
      execution.target[execution.target.length - 1] =
        execution.target[execution.target.length - 2] ?? 0;
    }
    return execution.target;
  };
  const liveLegs = STRATEGY_SLOTS.map((slot) => ({
    slot,
    selection: planSelection(plan, slot),
    allocation: planAllocation(plan, slot),
  }))
    .filter(
      (
        item,
      ): item is {
        slot: StrategySlot;
        selection: StrategySelection;
        allocation: number;
      } => item.selection !== null,
    )
    .map((item) => {
      const entryAllowed = buildMovingAverageEntryAllowedSeries(
        bars,
        planEntryFilter(plan, item.slot),
      );
      if (entryAllowed && latestBarStatus !== "complete") {
        entryAllowed[entryAllowed.length - 1] = false;
      }
      return {
        ...item,
        target: buildLiveTarget(item.selection, entryAllowed),
      };
    });
  const roleTargets =
    roleWindow && liveLegs.length > 1
      ? (Object.fromEntries(
          liveLegs.map((leg) => [
            leg.slot,
            selectRoleTargetWindow(bars, leg.target ?? [], roleWindow),
          ]),
        ) as unknown as StrategyRoleTargets)
      : undefined;
  const timeline = buildMultiStrategyPlanTimelineFromTargets(
    liveLegs.map((leg) => ({
      slot: leg.slot,
      target: leg.target ?? [],
      allocation: leg.allocation,
    })),
    roleTargets,
    undefined,
    resolveTacticalAllocationMode(plan.tacticalMode),
    liveLegs.length >= 3 ? buildMultiStrategyVolatilityRiskCaps(bars) : undefined,
  );
  const target = timeline.target;
  let targetAllocation = target.at(-1) ?? 0;
  let previousAllocation = target.at(-2) ?? 0;
  if (normalizeSmaPositionOverlay(plan.positionOverlay)) {
    const completed = latestBarStatus === "complete" ? bars : bars.slice(0, -1);
    if (completed.length >= 3) {
      const actual = buildStrategyPlanTimeline(completed, plan, roleWindow);
      const result = runAllocationBacktest(completed, actual.target, {
        ...roleWindow, initialCash: 100000, commissionRate: 0, slippageRate: 0, interval: "1d",
        executionPolicy: "hybrid", summaryOnly: true, positionOverlay: plan.positionOverlay,
      }, actual.signalEvents, actual.intrabarExecutions);
      targetAllocation = result.latestTargetAllocation ?? 0;
      previousAllocation = result.executedAllocation ?? 0;
    }
  }
  const action =
    targetAllocation > previousAllocation
      ? "increase"
      : targetAllocation < previousAllocation
        ? "reduce"
        : targetAllocation > 0
          ? "hold"
          : "wait";
  const totalWeight = liveLegs.reduce((sum, leg) => sum + leg.allocation, 0);
  const activeLegs = liveLegs.filter((leg) => (leg.target?.at(-1) ?? 0) > 0);
  const usesCoreSatellite = liveLegs.length >= 3;
  const coreStrategy = usesCoreSatellite ? timeline.relativeLongStrategy : null;
  const coreLeg = liveLegs.find((leg) => leg.slot === coreStrategy);
  const tacticalLegs = usesCoreSatellite
    ? liveLegs.filter((leg) => leg.slot !== coreStrategy)
    : [];
  const activeTacticalLegs = tacticalLegs.filter(
    (leg) => (leg.target?.at(-1) ?? 0) > 0,
  );
  const tacticalWeight = tacticalLegs.reduce(
    (sum, leg) => sum + leg.allocation,
    0,
  );
  return {
    action,
    previousAllocation,
    targetAllocation,
    strategyCount: liveLegs.length,
    activeStrategyCount: activeLegs.length,
    activeWeight:
      totalWeight > 0
        ? activeLegs.reduce((sum, leg) => sum + leg.allocation, 0) / totalWeight
        : 0,
    entrySupportCount: Math.floor(liveLegs.length / 2) + 1,
    exitSupportCount: Math.ceil(liveLegs.length / 2),
    coreStrategy,
    coreActive: (coreLeg?.target?.at(-1) ?? 0) > 0,
    tacticalStrategyCount: tacticalLegs.length,
    activeTacticalStrategyCount: activeTacticalLegs.length,
    tacticalSupport:
      tacticalWeight > 0
        ? activeTacticalLegs.reduce((sum, leg) => sum + leg.allocation, 0) /
          tacticalWeight
        : 0,
    volatilityRiskCap:
      liveLegs.length >= 3
        ? (buildMultiStrategyVolatilityRiskCaps(bars).at(-1) ?? 1)
        : 1,
  };
}

export function buildStrategyCombinationTarget(
  bars: MarketBar[],
  combination: StrategyCombination,
): number[] {
  return buildStrategyPlanTarget(bars, {
    strategyA: {
      strategyId: combination.strategyAId,
      parameters: combination.strategyAParameters,
    },
    strategyB: {
      strategyId: combination.strategyBId,
      parameters: combination.strategyBParameters,
    },
    strategyC:
      combination.strategyCId && combination.strategyCParameters
        ? {
            strategyId: combination.strategyCId,
            parameters: combination.strategyCParameters,
          }
        : null,
    strategyD:
      combination.strategyDId && combination.strategyDParameters
        ? {
            strategyId: combination.strategyDId,
            parameters: combination.strategyDParameters,
          }
        : null,
    strategyE:
      combination.strategyEId && combination.strategyEParameters
        ? {
            strategyId: combination.strategyEId,
            parameters: combination.strategyEParameters,
          }
        : null,
    strategyF:
      combination.strategyFId && combination.strategyFParameters
        ? { strategyId: combination.strategyFId, parameters: combination.strategyFParameters }
        : null,
    strategyG:
      combination.strategyGId && combination.strategyGParameters
        ? { strategyId: combination.strategyGId, parameters: combination.strategyGParameters }
        : null,
    strategyH:
      combination.strategyHId && combination.strategyHParameters
        ? { strategyId: combination.strategyHId, parameters: combination.strategyHParameters }
        : null,
    strategyI:
      combination.strategyIId && combination.strategyIParameters
        ? { strategyId: combination.strategyIId, parameters: combination.strategyIParameters }
        : null,
    strategyAAllocation: normalizeAllocation(
      combination.strategyAAllocation,
      DEFAULT_STRATEGY_A_ALLOCATION,
    ),
    strategyBAllocation: normalizeAllocation(
      combination.strategyBAllocation,
      DEFAULT_STRATEGY_B_ALLOCATION,
    ),
    strategyCAllocation: normalizeAllocation(
      combination.strategyCAllocation ?? 0,
      0,
    ),
    strategyDAllocation: normalizeAllocation(
      combination.strategyDAllocation ?? 0,
      0,
    ),
    strategyEAllocation: normalizeAllocation(
      combination.strategyEAllocation ?? 0,
      0,
    ),
    strategyFAllocation: normalizeAllocation(combination.strategyFAllocation ?? 0, 0),
    strategyGAllocation: normalizeAllocation(combination.strategyGAllocation ?? 0, 0),
    strategyHAllocation: normalizeAllocation(combination.strategyHAllocation ?? 0, 0),
    strategyIAllocation: normalizeAllocation(combination.strategyIAllocation ?? 0, 0),
    tacticalMode: resolveTacticalAllocationMode(combination.tacticalMode),
    strategyAEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyAEntryFilter ?? combination.entryFilter,
    ),
    strategyBEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyBEntryFilter ?? combination.entryFilter,
    ),
    strategyCEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyCEntryFilter ?? combination.entryFilter,
    ),
    strategyDEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyDEntryFilter ?? combination.entryFilter,
    ),
    strategyEEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyEEntryFilter ?? combination.entryFilter,
    ),
    strategyFEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyFEntryFilter ?? combination.entryFilter,
    ),
    strategyGEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyGEntryFilter ?? combination.entryFilter,
    ),
    strategyHEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyHEntryFilter ?? combination.entryFilter,
    ),
    strategyIEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyIEntryFilter ?? combination.entryFilter,
    ),
  });
}

export function runStrategyCombinationBacktest(
  bars: MarketBar[],
  combination: StrategyCombination,
  settings: Omit<BacktestSettings, "interval"> & {
    interval: MarketInterval;
  },
  fixedRelativeLongStrategy?: StrategySlot,
): StrategyCombinationResult {
  const plan: StrategyAllocationPlan = {
    strategyA: {
      strategyId: combination.strategyAId,
      parameters: { ...combination.strategyAParameters },
    },
    strategyB: {
      strategyId: combination.strategyBId,
      parameters: { ...combination.strategyBParameters },
    },
    strategyC:
      combination.strategyCId && combination.strategyCParameters
        ? {
            strategyId: combination.strategyCId,
            parameters: { ...combination.strategyCParameters },
          }
        : null,
    strategyD:
      combination.strategyDId && combination.strategyDParameters
        ? {
            strategyId: combination.strategyDId,
            parameters: { ...combination.strategyDParameters },
          }
        : null,
    strategyE:
      combination.strategyEId && combination.strategyEParameters
        ? {
            strategyId: combination.strategyEId,
            parameters: { ...combination.strategyEParameters },
          }
        : null,
    strategyF:
      combination.strategyFId && combination.strategyFParameters
        ? { strategyId: combination.strategyFId, parameters: { ...combination.strategyFParameters } }
        : null,
    strategyG:
      combination.strategyGId && combination.strategyGParameters
        ? { strategyId: combination.strategyGId, parameters: { ...combination.strategyGParameters } }
        : null,
    strategyH:
      combination.strategyHId && combination.strategyHParameters
        ? { strategyId: combination.strategyHId, parameters: { ...combination.strategyHParameters } }
        : null,
    strategyI:
      combination.strategyIId && combination.strategyIParameters
        ? { strategyId: combination.strategyIId, parameters: { ...combination.strategyIParameters } }
        : null,
    strategyAAllocation: combination.strategyAAllocation,
    strategyBAllocation: combination.strategyBAllocation,
    strategyCAllocation: combination.strategyCAllocation ?? 0,
    strategyDAllocation: combination.strategyDAllocation ?? 0,
    strategyEAllocation: combination.strategyEAllocation ?? 0,
    strategyFAllocation: combination.strategyFAllocation ?? 0,
    strategyGAllocation: combination.strategyGAllocation ?? 0,
    strategyHAllocation: combination.strategyHAllocation ?? 0,
    strategyIAllocation: combination.strategyIAllocation ?? 0,
    tacticalMode: resolveTacticalAllocationMode(combination.tacticalMode),
    strategyAEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyAEntryFilter ??
        combination.entryFilter ??
        settings.entryFilter,
    ),
    strategyBEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyBEntryFilter ??
        combination.entryFilter ??
        settings.entryFilter,
    ),
    strategyCEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyCEntryFilter ??
        combination.entryFilter ??
        settings.entryFilter,
    ),
    strategyDEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyDEntryFilter ??
        combination.entryFilter ??
        settings.entryFilter,
    ),
    strategyEEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyEEntryFilter ??
        combination.entryFilter ??
        settings.entryFilter,
    ),
    strategyFEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyFEntryFilter ?? combination.entryFilter ?? settings.entryFilter,
    ),
    strategyGEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyGEntryFilter ?? combination.entryFilter ?? settings.entryFilter,
    ),
    strategyHEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyHEntryFilter ?? combination.entryFilter ?? settings.entryFilter,
    ),
    strategyIEntryFilter: cloneMovingAverageSlopeFilter(
      combination.strategyIEntryFilter ?? combination.entryFilter ?? settings.entryFilter,
    ),
  };
  const timeline = buildStrategyPlanTimeline(
    bars,
    plan,
    fixedRelativeLongStrategy ? undefined : settings,
    fixedRelativeLongStrategy,
  );
  if (!timeline.relativeLongStrategy) {
    throw new Error("A strategy group requires a core strategy");
  }
  return {
    ...runAllocationBacktest(
      bars,
      timeline.target,
      settings,
      timeline.signalEvents,
      timeline.intrabarExecutions,
    ),
    strategyAId: combination.strategyAId,
    strategyAParameters: { ...combination.strategyAParameters },
    strategyBId: combination.strategyBId,
    strategyBParameters: { ...combination.strategyBParameters },
    ...(combination.strategyCId && combination.strategyCParameters
      ? {
          strategyCId: combination.strategyCId,
          strategyCParameters: { ...combination.strategyCParameters },
        }
      : {}),
    ...(combination.strategyDId && combination.strategyDParameters
      ? {
          strategyDId: combination.strategyDId,
          strategyDParameters: { ...combination.strategyDParameters },
        }
      : {}),
    ...(combination.strategyEId && combination.strategyEParameters
      ? {
          strategyEId: combination.strategyEId,
          strategyEParameters: { ...combination.strategyEParameters },
        }
      : {}),
    ...(combination.strategyFId && combination.strategyFParameters
      ? { strategyFId: combination.strategyFId, strategyFParameters: { ...combination.strategyFParameters } }
      : {}),
    ...(combination.strategyGId && combination.strategyGParameters
      ? { strategyGId: combination.strategyGId, strategyGParameters: { ...combination.strategyGParameters } }
      : {}),
    ...(combination.strategyHId && combination.strategyHParameters
      ? { strategyHId: combination.strategyHId, strategyHParameters: { ...combination.strategyHParameters } }
      : {}),
    ...(combination.strategyIId && combination.strategyIParameters
      ? { strategyIId: combination.strategyIId, strategyIParameters: { ...combination.strategyIParameters } }
      : {}),
    strategyAAllocation: combination.strategyAAllocation,
    strategyBAllocation: combination.strategyBAllocation,
    ...(combination.strategyCId
      ? { strategyCAllocation: combination.strategyCAllocation ?? 0 }
      : {}),
    ...(combination.strategyDId
      ? { strategyDAllocation: combination.strategyDAllocation ?? 0 }
      : {}),
    ...(combination.strategyEId
      ? { strategyEAllocation: combination.strategyEAllocation ?? 0 }
      : {}),
    ...(combination.strategyFId
      ? { strategyFAllocation: combination.strategyFAllocation ?? 0 }
      : {}),
    ...(combination.strategyGId
      ? { strategyGAllocation: combination.strategyGAllocation ?? 0 }
      : {}),
    ...(combination.strategyHId
      ? { strategyHAllocation: combination.strategyHAllocation ?? 0 }
      : {}),
    ...(combination.strategyIId
      ? { strategyIAllocation: combination.strategyIAllocation ?? 0 }
      : {}),
    tacticalMode: resolveTacticalAllocationMode(combination.tacticalMode),
    relativeLongStrategy: timeline.relativeLongStrategy,
    strategyAEntryFilter: cloneMovingAverageSlopeFilter(
      plan.strategyAEntryFilter,
    ),
    strategyBEntryFilter: cloneMovingAverageSlopeFilter(
      plan.strategyBEntryFilter,
    ),
    ...(combination.strategyCId
      ? {
          strategyCEntryFilter: cloneMovingAverageSlopeFilter(
            plan.strategyCEntryFilter,
          ),
        }
      : {}),
    ...(combination.strategyDId
      ? {
          strategyDEntryFilter: cloneMovingAverageSlopeFilter(
            plan.strategyDEntryFilter,
          ),
        }
      : {}),
    ...(combination.strategyEId
      ? {
          strategyEEntryFilter: cloneMovingAverageSlopeFilter(
            plan.strategyEEntryFilter,
          ),
        }
      : {}),
    ...(combination.strategyFId
      ? { strategyFEntryFilter: cloneMovingAverageSlopeFilter(plan.strategyFEntryFilter) }
      : {}),
    ...(combination.strategyGId
      ? { strategyGEntryFilter: cloneMovingAverageSlopeFilter(plan.strategyGEntryFilter) }
      : {}),
    ...(combination.strategyHId
      ? { strategyHEntryFilter: cloneMovingAverageSlopeFilter(plan.strategyHEntryFilter) }
      : {}),
    ...(combination.strategyIId
      ? { strategyIEntryFilter: cloneMovingAverageSlopeFilter(plan.strategyIEntryFilter) }
      : {}),
  };
}
