import type { MarketBar } from "../market/types";
import { MAX_CYCLE_SCREENING_WINDOW, MIN_CYCLE_SCREENING_WINDOW } from "./strategy-cycle-validation";

export const CYCLE_VALIDATION_PREFERENCES_KEY = "quantscope.cycle-validation-preferences.v1";

export interface CycleEvaluationHistory {
  sessions: number;
  endTime: string | null;
}

export interface CycleValidationPreferences {
  screeningWindow: number;
  screeningWindowMaximum: number;
  screeningWindowStep: number;
  history: CycleEvaluationHistory;
}

export function parseCycleValidationPreferences(raw: string | null): CycleValidationPreferences | null {
  if (!raw || raw.length > 512) return null;
  try {
    const saved = JSON.parse(raw) as CycleValidationPreferences | null;
    if (!saved) return null;
    const { screeningWindow, screeningWindowMaximum, screeningWindowStep, history } = saved;
    if (
      !Number.isInteger(screeningWindow) || screeningWindow < MIN_CYCLE_SCREENING_WINDOW ||
      !Number.isInteger(screeningWindowMaximum) || screeningWindowMaximum < screeningWindow ||
      screeningWindowMaximum > MAX_CYCLE_SCREENING_WINDOW ||
      !Number.isInteger(screeningWindowStep) || screeningWindowStep < 1 ||
      screeningWindowStep > MAX_CYCLE_SCREENING_WINDOW - MIN_CYCLE_SCREENING_WINDOW ||
      !history || !Number.isSafeInteger(history.sessions) || history.sessions < 1 ||
      (history.endTime !== null && (typeof history.endTime !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(history.endTime)))
    ) return null;
    return { screeningWindow, screeningWindowMaximum, screeningWindowStep,
      history: { sessions: history.sessions, endTime: history.endTime } };
  } catch {
    return null;
  }
}

export function resolveCycleEvaluationSessions(
  history: CycleEvaluationHistory,
  completedBars: readonly Pick<MarketBar, "time">[],
): number {
  if (!completedBars.length) return history.sessions;
  const endIndex = history.endTime === null ? -1 : completedBars.findIndex((bar) => bar.time === history.endTime);
  const newSessions = endIndex < 0 ? 0 : completedBars.length - endIndex - 1;
  return Math.min(completedBars.length, history.sessions + newSessions);
}
