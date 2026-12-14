import type { MarketBar } from "@/lib/market/types";
import {
  type AllocationIntrabarExecution, type AllocationSignalEvent, type BacktestSettings,
} from "./backtest";
import {
  type TacticalAllocationMode, DEFAULT_TACTICAL_ALLOCATION_MODE, type NumericTargetSeries,
  type StrategySlot, STRATEGY_SLOTS, MULTI_STRATEGY_VOLATILITY_SEVERE_RATIO,
  MULTI_STRATEGY_VOLATILITY_HIGH_RATIO, MULTI_STRATEGY_CORE_ALLOCATION,
  MULTI_STRATEGY_VOLATILITY_ELEVATED_RATIO, MULTI_STRATEGY_BALANCED_ALLOCATION,
  MULTI_STRATEGY_TACTICAL_FULL_SUPPORT, MULTI_STRATEGY_TACTICAL_BASE_SUPPORT,
  MULTI_STRATEGY_FULL_HOLD_SUPPORT, MULTI_STRATEGY_BASE_HOLD_SUPPORT,
} from "./combination-model";

export function normalizeAllocation(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(Math.max(value, 0), 1);
}

function assertAllocationPlanBounds(
  ...allocations: readonly number[]
) {
  if (
    allocations.some(
      (allocation) =>
        !Number.isFinite(allocation) || allocation < 0 || allocation > 1,
    ) ||
    allocations.reduce((sum, allocation) => sum + allocation, 0) > 1 + 1e-10
  ) {
    throw new Error(
      "Strategy allocations must be between zero and one and their sum cannot exceed one",
    );
  }
}

export function resolveTacticalAllocationMode(
  value: TacticalAllocationMode | null | undefined,
): TacticalAllocationMode {
  return value === "reduce-on-short-exit"
    ? value
    : DEFAULT_TACTICAL_ALLOCATION_MODE;
}

function assertAlignedTargets(
  targets: readonly (NumericTargetSeries | null)[],
) {
  const aligned = targets.filter(
    (target): target is readonly number[] => target !== null,
  );
  if (aligned.length === 0) {
    throw new Error("At least one strategy target is required");
  }
  if (aligned.some((target) => target.length !== aligned[0].length)) {
    throw new Error("Strategy targets must align");
  }
}

export function buildStrategyPlanAllocationTarget(
  strategyATarget: readonly number[] | null,
  strategyBTarget: readonly number[] | null,
  strategyAAllocation: number,
  strategyBAllocation: number,
  tacticalMode: TacticalAllocationMode = DEFAULT_TACTICAL_ALLOCATION_MODE,
): number[] {
  return buildStrategyPlanTimelineFromTargets(
    strategyATarget,
    strategyBTarget,
    strategyAAllocation,
    strategyBAllocation,
    undefined,
    undefined,
    tacticalMode,
  ).target;
}

function buildSingleStrategyTimeline(
  sourceTarget: NumericTargetSeries,
): StrategyPlanTimeline {
  let wasActive = false;
  const target: number[] = [];
  const signalEvents: AllocationSignalEvent[][] = [];
  const layerStates: StrategyLayerState[] = [];

  sourceTarget.forEach((state) => {
    const active = state > 0;
    const events: AllocationSignalEvent[] = [];
    if (!wasActive && active) events.push("long-entry");
    if (wasActive && !active) events.push("long-exit");
    target.push(active ? 1 : 0);
    signalEvents.push(events);
    layerStates.push({ gateActive: active, activeTacticalSlots: [] });
    wasActive = active;
  });

  return {
    target,
    signalEvents,
    relativeLongStrategy: null,
    layerStates,
  };
}

export interface StrategySignalHorizon {
  averageActiveBars: number;
  activeRunCount: number;
  transitionCount: number;
}

export function summarizeStrategySignalHorizon(
  sourceTarget: NumericTargetSeries,
): StrategySignalHorizon {
  let activeBars = 0;
  let activeRunCount = 0;
  let transitionCount = 0;
  let wasActive = false;

  sourceTarget.forEach((state, index) => {
    const active = state > 0;
    if (active) activeBars += 1;
    if (active && !wasActive) activeRunCount += 1;
    if (index > 0 && active !== wasActive) transitionCount += 1;
    wasActive = active;
  });

  return {
    averageActiveBars:
      activeRunCount > 0 ? activeBars / activeRunCount : 0,
    activeRunCount,
    transitionCount,
  };
}

export function resolveRelativeLongStrategy(
  strategyATarget: readonly number[],
  strategyBTarget: readonly number[],
): StrategySlot {
  return resolveCoreStrategy([
    { slot: "strategyA", target: strategyATarget, allocation: 0 },
    { slot: "strategyB", target: strategyBTarget, allocation: 0 },
  ]);
}

interface StrategyTargetLeg {
  slot: StrategySlot;
  target: NumericTargetSeries;
  allocation: number;
}

export interface StrategyLayerState {
  gateActive: boolean;
  activeTacticalSlots: StrategySlot[];
}

interface CoreSatelliteState {
  targetAllocation: number;
}

export const STRATEGY_SLOT_ORDER = STRATEGY_SLOTS;
export const EMPTY_ALLOCATION_SIGNALS: readonly AllocationSignalEvent[] = [];
const LONG_ENTRY_SIGNALS: readonly AllocationSignalEvent[] = ["long-entry"];
const LONG_EXIT_SIGNALS: readonly AllocationSignalEvent[] = ["long-exit"];
const TACTICAL_ENTRY_SIGNALS: readonly AllocationSignalEvent[] = ["short-entry"];
const TACTICAL_EXIT_SIGNALS: readonly AllocationSignalEvent[] = ["short-exit"];
export const EMPTY_INTRABAR_EXECUTIONS: readonly AllocationIntrabarExecution[] = [];

const volatilityRiskCapCache = new WeakMap<object, Float64Array>();

export function buildMultiStrategyVolatilityRiskCaps(
  bars: readonly MarketBar[],
): Float64Array {
  const cached = volatilityRiskCapCache.get(bars);
  if (cached) return cached;
  const caps = new Float64Array(bars.length);
  let fastRange = 0;
  let slowRange = 0;
  let currentCap = 1;
  let recoveryCandidate = 1;
  let recoveryCount = 0;
  for (let index = 0; index < bars.length; index += 1) {
    const bar = bars[index]!;
    const previousClose = index > 0 ? bars[index - 1]!.close : bar.open;
    const trueRange = Math.max(
      bar.high - bar.low,
      Math.abs(bar.high - previousClose),
      Math.abs(bar.low - previousClose),
    );
    const rangePercent = trueRange / Math.max(Math.abs(previousClose), 1e-10);
    fastRange = index === 0
      ? rangePercent
      : fastRange + (rangePercent - fastRange) / 3;
    slowRange = index === 0
      ? rangePercent
      : slowRange + (rangePercent - slowRange) / 10.5;
    const ratio = slowRange > 1e-12 ? fastRange / slowRange : 1;
    const rawCap = index < 19
      ? 1
      : ratio >= MULTI_STRATEGY_VOLATILITY_SEVERE_RATIO
        ? 0
        : ratio >= MULTI_STRATEGY_VOLATILITY_HIGH_RATIO
          ? MULTI_STRATEGY_CORE_ALLOCATION
          : ratio >= MULTI_STRATEGY_VOLATILITY_ELEVATED_RATIO
            ? MULTI_STRATEGY_BALANCED_ALLOCATION
            : 1;
    if (rawCap < currentCap) {
      currentCap = rawCap;
      recoveryCandidate = rawCap;
      recoveryCount = 0;
    } else if (rawCap > currentCap) {
      if (rawCap === recoveryCandidate) recoveryCount += 1;
      else {
        recoveryCandidate = rawCap;
        recoveryCount = 1;
      }
      if (recoveryCount >= 2) {
        currentCap = rawCap;
        recoveryCount = 0;
      }
    } else {
      recoveryCandidate = rawCap;
      recoveryCount = 0;
    }
    caps[index] = currentCap;
  }
  volatilityRiskCapCache.set(bars, caps);
  return caps;
}

export function resolveCoreSatelliteTarget(
  previousTarget: number,
  coreActive: boolean,
  tacticalSupport: number,
  volatilityRiskCap: number,
): number {
  if (!coreActive) return 0;
  let desiredTarget: number;
  if (tacticalSupport >= MULTI_STRATEGY_TACTICAL_FULL_SUPPORT - 1e-10) {
    desiredTarget = 1;
  } else if (
    tacticalSupport <= MULTI_STRATEGY_TACTICAL_BASE_SUPPORT + 1e-10
  ) {
    desiredTarget = MULTI_STRATEGY_CORE_ALLOCATION;
  } else if (
    previousTarget >= 1 - 1e-10 &&
    tacticalSupport > MULTI_STRATEGY_FULL_HOLD_SUPPORT + 1e-10
  ) {
    desiredTarget = 1;
  } else if (
    previousTarget > 0 &&
    previousTarget <= MULTI_STRATEGY_CORE_ALLOCATION + 1e-10 &&
    tacticalSupport < MULTI_STRATEGY_BASE_HOLD_SUPPORT - 1e-10
  ) {
    desiredTarget = MULTI_STRATEGY_CORE_ALLOCATION;
  } else {
    desiredTarget = MULTI_STRATEGY_BALANCED_ALLOCATION;
  }
  return Math.min(desiredTarget, volatilityRiskCap);
}

export function allocationTransitionSignals(
  previousTarget: number,
  nextTarget: number,
): readonly AllocationSignalEvent[] {
  if (previousTarget <= 0 && nextTarget > 0) return LONG_ENTRY_SIGNALS;
  if (previousTarget > 0 && nextTarget <= 0) return LONG_EXIT_SIGNALS;
  if (nextTarget > previousTarget + 1e-10) return TACTICAL_ENTRY_SIGNALS;
  if (nextTarget < previousTarget - 1e-10) return TACTICAL_EXIT_SIGNALS;
  return EMPTY_ALLOCATION_SIGNALS;
}

function resolveCoreStrategy(legs: readonly StrategyTargetLeg[]): StrategySlot {
  return [...legs]
    .map((leg) => ({
      ...leg,
      horizon: summarizeStrategySignalHorizon(leg.target),
    }))
    .sort((left, right) => {
      const averageDifference =
        right.horizon.averageActiveBars - left.horizon.averageActiveBars;
      if (Math.abs(averageDifference) > 1e-10) return averageDifference;
      if (left.horizon.transitionCount !== right.horizon.transitionCount) {
        return left.horizon.transitionCount - right.horizon.transitionCount;
      }
      return (
        STRATEGY_SLOT_ORDER.indexOf(left.slot) -
        STRATEGY_SLOT_ORDER.indexOf(right.slot)
      );
    })[0]!.slot;
}

export function pushUniqueSignal(
  events: AllocationSignalEvent[],
  event: AllocationSignalEvent,
) {
  if (!events.includes(event)) events.push(event);
}

function buildHierarchicalStrategyTimeline(
  legs: readonly StrategyTargetLeg[],
  coreStrategy: StrategySlot,
  tacticalMode: TacticalAllocationMode,
): StrategyPlanTimeline {
  const coreLeg = legs.find((leg) => leg.slot === coreStrategy);
  if (!coreLeg) throw new Error("The core strategy must be selected");
  const tacticalLegs = legs.filter((leg) => leg.slot !== coreStrategy);
  let coreWasActive = false;
  const previousTacticalSignals = new Map<StrategySlot, boolean>();
  const activeTacticalSlots = new Set<StrategySlot>();
  const target: number[] = [];
  const signalEvents: AllocationSignalEvent[][] = [];
  const layerStates: StrategyLayerState[] = [];

  coreLeg.target.forEach((coreState, index) => {
    const coreActive = coreState > 0;
    const events: AllocationSignalEvent[] = [];

    if (!coreActive) {
      if (coreWasActive) {
        events.push("long-exit");
        if (activeTacticalSlots.size > 0) events.push("short-exit");
      }
      activeTacticalSlots.clear();
      target.push(0);
    } else if (!coreWasActive) {
      events.push("long-entry");
      activeTacticalSlots.clear();
      if (tacticalMode === "reduce-on-short-exit") {
        tacticalLegs.forEach((leg) => activeTacticalSlots.add(leg.slot));
      }
      target.push(
        coreLeg.allocation +
          tacticalLegs.reduce(
            (sum, leg) =>
              sum + (activeTacticalSlots.has(leg.slot) ? leg.allocation : 0),
            0,
          ),
      );
    } else {
      tacticalLegs.forEach((leg) => {
        const signalActive = (leg.target[index] ?? 0) > 0;
        const signalWasActive = previousTacticalSignals.get(leg.slot) ?? false;
        const layerActive = activeTacticalSlots.has(leg.slot);
        const shouldExit =
          layerActive &&
          (tacticalMode === "reduce-on-short-exit"
            ? signalWasActive && !signalActive
            : !signalActive);
        if (shouldExit) {
          activeTacticalSlots.delete(leg.slot);
          pushUniqueSignal(events, "short-exit");
        } else if (!layerActive && !signalWasActive && signalActive) {
          activeTacticalSlots.add(leg.slot);
          pushUniqueSignal(events, "short-entry");
        }
      });
      target.push(
        coreLeg.allocation +
          tacticalLegs.reduce(
            (sum, leg) =>
              sum + (activeTacticalSlots.has(leg.slot) ? leg.allocation : 0),
            0,
          ),
      );
    }

    signalEvents.push(events);
    layerStates.push({
      gateActive: coreActive,
      activeTacticalSlots: STRATEGY_SLOT_ORDER.filter((slot) =>
        activeTacticalSlots.has(slot),
      ),
    });
    coreWasActive = coreActive;
    tacticalLegs.forEach((leg) => {
      previousTacticalSignals.set(leg.slot, (leg.target[index] ?? 0) > 0);
    });
  });

  return {
    target,
    signalEvents,
    relativeLongStrategy: coreStrategy,
    layerStates,
  };
}

function buildCoreSatelliteStrategyTimeline(
  legs: readonly StrategyTargetLeg[],
  coreStrategy: StrategySlot,
  volatilityRiskCaps?: ArrayLike<number>,
  initialTargetAllocation = 0,
): StrategyPlanTimeline {
  if (volatilityRiskCaps && volatilityRiskCaps.length !== legs[0].target.length) {
    throw new Error("Volatility risk caps must align with strategy targets");
  }
  const coreLeg = legs.find((leg) => leg.slot === coreStrategy);
  if (!coreLeg) throw new Error("A core-satellite plan requires a core strategy");
  const tacticalLegs = legs.filter((leg) => leg.slot !== coreStrategy);
  const tacticalWeight = tacticalLegs.reduce(
    (sum, leg) => sum + leg.allocation,
    0,
  );
  if (tacticalWeight <= 0) {
    throw new Error("A core-satellite plan requires tactical strategy weight");
  }
  const state: CoreSatelliteState = {
    targetAllocation: initialTargetAllocation,
  };
  const target: number[] = [];
  const signalEvents: AllocationSignalEvent[][] = [];
  const layerStates: StrategyLayerState[] = [];

  legs[0].target.forEach((_, index) => {
    let activeTacticalWeight = 0;
    const activeTacticalSlots: StrategySlot[] = [];
    for (const leg of tacticalLegs) {
      if ((leg.target[index] ?? 0) <= 0) continue;
      activeTacticalWeight += leg.allocation;
      activeTacticalSlots.push(leg.slot);
    }
    const nextTarget = resolveCoreSatelliteTarget(
      state.targetAllocation,
      (coreLeg.target[index] ?? 0) > 0,
      activeTacticalWeight / tacticalWeight,
      volatilityRiskCaps?.[index] ?? 1,
    );
    signalEvents.push([
      ...allocationTransitionSignals(state.targetAllocation, nextTarget),
    ]);
    target.push(nextTarget);
    layerStates.push({
      gateActive: (coreLeg.target[index] ?? 0) > 0,
      activeTacticalSlots,
    });
    state.targetAllocation = nextTarget;
  });

  return {
    target,
    signalEvents,
    relativeLongStrategy: coreStrategy,
    layerStates,
  };
}

export interface StrategyPlanTimeline {
  target: number[];
  signalEvents: AllocationSignalEvent[][];
  relativeLongStrategy: StrategySlot | null;
  intrabarExecutions?: AllocationIntrabarExecution[][];
  layerStates?: StrategyLayerState[];
}

export type StrategyRoleTargets = Partial<Record<StrategySlot, NumericTargetSeries>> & {
  strategyA: NumericTargetSeries;
  strategyB: NumericTargetSeries;
};

export function selectRoleTargetWindow(
  bars: readonly MarketBar[],
  target: NumericTargetSeries,
  roleWindow?: Pick<BacktestSettings, "startTime" | "endTime">,
): number[] {
  if (!roleWindow?.startTime && !roleWindow?.endTime) return [...target];
  return Array.from(target).filter((_, index) => {
    const time = bars[index].time;
    return (
      (!roleWindow.startTime || time >= roleWindow.startTime) &&
      (!roleWindow.endTime || time <= roleWindow.endTime)
    );
  });
}

export function buildStrategyPlanTimelineFromTargets(
  strategyATarget: NumericTargetSeries | null,
  strategyBTarget: NumericTargetSeries | null,
  strategyAAllocation: number,
  strategyBAllocation: number,
  roleTargets?: StrategyRoleTargets,
  fixedRelativeLongStrategy?: StrategySlot,
  tacticalMode: TacticalAllocationMode = DEFAULT_TACTICAL_ALLOCATION_MODE,
): StrategyPlanTimeline {
  return buildMultiStrategyPlanTimelineFromTargets(
    [
      strategyATarget
        ? {
            slot: "strategyA",
            target: strategyATarget,
            allocation: strategyAAllocation,
          }
        : null,
      strategyBTarget
        ? {
            slot: "strategyB",
            target: strategyBTarget,
            allocation: strategyBAllocation,
          }
        : null,
    ],
    roleTargets,
    fixedRelativeLongStrategy,
    tacticalMode,
  );
}

export function buildMultiStrategyPlanTimelineFromTargets(
  requestedLegs: readonly (StrategyTargetLeg | null)[],
  roleTargets: StrategyRoleTargets | undefined,
  fixedCoreStrategy: StrategySlot | undefined,
  tacticalMode: TacticalAllocationMode,
  volatilityRiskCaps?: ArrayLike<number>,
  initialTargetAllocation = 0,
): StrategyPlanTimeline {
  const legs = requestedLegs.filter(
    (leg): leg is StrategyTargetLeg => leg !== null,
  );
  assertAlignedTargets(legs.map((leg) => leg.target));
  assertAllocationPlanBounds(
    ...STRATEGY_SLOTS.map(
      (slot) => legs.find((leg) => leg.slot === slot)?.allocation ?? 0,
    ),
  );
  if (legs.length === 1) return buildSingleStrategyTimeline(legs[0].target);

  const roleLegs = legs.map((leg) => ({
    ...leg,
    target: roleTargets?.[leg.slot] ?? leg.target,
  }));
  const coreStrategy = fixedCoreStrategy ?? resolveCoreStrategy(roleLegs);
  if (!legs.some((leg) => leg.slot === coreStrategy)) {
    throw new Error("The fixed core strategy must be selected");
  }
  if (legs.length >= 3) {
    return buildCoreSatelliteStrategyTimeline(
      legs,
      coreStrategy,
      volatilityRiskCaps,
      initialTargetAllocation,
    );
  }
  return buildHierarchicalStrategyTimeline(
    legs,
    coreStrategy,
    tacticalMode,
  );
}

export function buildThreeStrategyPlanTimelineFromTargets(
  strategyATarget: NumericTargetSeries,
  strategyBTarget: NumericTargetSeries,
  strategyCTarget: NumericTargetSeries,
  strategyAAllocation: number,
  strategyBAllocation: number,
  strategyCAllocation: number,
  roleTargets?: StrategyRoleTargets,
  fixedCoreStrategy?: StrategySlot,
  tacticalMode: TacticalAllocationMode = DEFAULT_TACTICAL_ALLOCATION_MODE,
  volatilityRiskCaps?: ArrayLike<number>,
): StrategyPlanTimeline {
  return buildMultiStrategyPlanTimelineFromTargets(
    [
      {
        slot: "strategyA",
        target: strategyATarget,
        allocation: strategyAAllocation,
      },
      {
        slot: "strategyB",
        target: strategyBTarget,
        allocation: strategyBAllocation,
      },
      {
        slot: "strategyC",
        target: strategyCTarget,
        allocation: strategyCAllocation,
      },
    ],
    roleTargets,
    fixedCoreStrategy,
    tacticalMode,
    volatilityRiskCaps,
  );
}
