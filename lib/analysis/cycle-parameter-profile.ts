import type { ScreeningCandidate, ScreeningObjective } from "./screening";

export const NIKKEI_TEN_SESSION_PROFILE = "nikkei-10-wide-tails-v1";
export const CYCLE_PARAMETER_CALIBRATION_END = "2026-11-19";
export type CycleParameterProfile = typeof NIKKEI_TEN_SESSION_PROFILE;

/** The published ten-session account supplies the calibration history. */
export function cycleParameterProfile(
  nikkei: boolean, endTime: string, windows: readonly number[],
  objective: ScreeningObjective, maximumStrategies: number,
): CycleParameterProfile | undefined {
  return nikkei && endTime > CYCLE_PARAMETER_CALIBRATION_END && windows.includes(10) &&
    objective === "totalReturn" && maximumStrategies === 6 ? NIKKEI_TEN_SESSION_PROFILE : undefined;
}

/** Preserve the original candidate order, including tie precedence. */
export function withinCycleParameterProfile(candidate: ScreeningCandidate, profile: CycleParameterProfile): boolean {
  if (profile !== NIKKEI_TEN_SESSION_PROFILE) throw new Error("Unsupported cycle parameter profile");
  switch (candidate.strategyId) {
    case "tv-consecutive-up-down":
      return candidate.parameters.upBars <= 9 && candidate.parameters.downBars <= 9;
    case "tv-bollinger-directed":
      return candidate.parameters.period <= 47;
    case "mfi-reversal":
      return candidate.parameters.period <= 24;
    case "tv-pivot-extension":
      return candidate.parameters.leftBars <= 19;
    default:
      return true;
  }
}
