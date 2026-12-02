import assert from "node:assert/strict";
import test from "node:test";
import {
  parseCycleValidationPreferences,
  resolveCycleEvaluationSessions,
} from "../lib/analysis/cycle-validation-preferences";

const preferences = {
  screeningWindow: 10,
  screeningWindowMaximum: 11,
  screeningWindowStep: 3,
  history: { sessions: 3, endTime: "2026-11-19" },
};
const bars = ["2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-24"]
  .map((time) => ({ time }));

test("restores the exact configured endpoints and step even for a single generated window", () => {
  assert.deepEqual(parseCycleValidationPreferences(JSON.stringify(preferences)), preferences);
  assert.equal(parseCycleValidationPreferences("{"), null);
  assert.equal(parseCycleValidationPreferences(JSON.stringify({ ...preferences, screeningWindowStep: 0 })), null);
  assert.equal(parseCycleValidationPreferences(JSON.stringify({ ...preferences, history: { sessions: 3 } })), null);
});

test("reloads the same history baseline and counts only newly completed sessions once", () => {
  assert.equal(resolveCycleEvaluationSessions(preferences.history, bars.slice(0, 3)), 3);
  const restored = parseCycleValidationPreferences(JSON.stringify(preferences))!;
  assert.equal(resolveCycleEvaluationSessions(restored.history, bars), 5);
  assert.equal(resolveCycleEvaluationSessions(restored.history, bars), 5);
  assert.equal(resolveCycleEvaluationSessions({ sessions: 5, endTime: "2026-11-24" }, bars), 5);
  assert.equal(resolveCycleEvaluationSessions({ sessions: 3, endTime: "2026-11-20" }, bars), 4);
});

test("keeps the base count without a verified anchor and caps it to available history", () => {
  assert.equal(resolveCycleEvaluationSessions(preferences.history, []), 3);
  assert.equal(resolveCycleEvaluationSessions(preferences.history, bars.slice(3)), 2);
  assert.equal(resolveCycleEvaluationSessions({ ...preferences.history, endTime: null }, bars), 3);
  assert.equal(resolveCycleEvaluationSessions({ ...preferences.history, endTime: "2026-11-16" }, bars), 3);
});
