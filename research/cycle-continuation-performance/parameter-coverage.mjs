import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { buildScreeningCandidates } from "../../lib/analysis/screening.ts";
import { getStrategiesForInterval } from "../../lib/analysis/strategies.ts";
import { STRATEGY_SLOTS } from "../../lib/analysis/strategy-combinations.ts";
import { NIKKEI_TEN_SESSION_PROFILE, withinCycleParameterProfile } from "../../lib/analysis/cycle-parameter-profile.ts";

export const trainingEnd = "2023-12-31";
const key = p => JSON.stringify(Object.entries(p).sort(([a], [b]) => a.localeCompare(b, "en")));
function legs(snapshot) {
  return STRATEGY_SLOTS.map(slot => snapshot.plan[slot]).filter(Boolean);
}

function observed(rows) {
  const byStrategy = new Map();
  for (const row of rows) {
    const selections = legs(row);
    assert.ok(selections.length > 0);
    assert.equal(new Set(selections.map(s => s.strategyId)).size, selections.length);
    for (const { strategyId, parameters } of selections) {
      let stats = byStrategy.get(strategyId);
      if (!stats) {
        stats = { dates: 0, tuples: new Set(), axes: new Map() };
        byStrategy.set(strategyId, stats);
      }
      stats.dates++;
      stats.tuples.add(key(parameters));
      for (const [name, value] of Object.entries(parameters)) {
        if (!stats.axes.has(name)) stats.axes.set(name, new Set());
        stats.axes.get(name).add(value);
      }
    }
  }
  return byStrategy;
}

export async function readAccount(file) {
  const accounts = JSON.parse(await readFile(file, "utf8"));
  const matches = accounts.filter(a => a.key === "index:N225:1d:10");
  assert.equal(matches.length, 1);
  const account = matches[0];
  assert.equal(account.decisions, account.snapshots.length);
  assert.ok(account.snapshots.every((s, i, rows) => s.window === account.window &&
    s.date >= account.start && s.date <= account.end && (!i || rows[i-1].date < s.date)));
  return account;
}

// A strategy without training wins retains its full domain in both practical policies.
export function filtersFor(rows) {
  const history = observed(rows);
  return {
    seenTuple: ({ strategyId, parameters }) => !history.has(strategyId) || history.get(strategyId).tuples.has(key(parameters)),
    seenValues: ({ strategyId, parameters }) => !history.has(strategyId) ||
      Object.entries(parameters).every(([name, value]) => history.get(strategyId).axes.get(name)?.has(value)),
  };
}

function paddedBounds(grid, daily, rows) {
  const history = observed(rows);
  const bounds = {};
  for (const strategy of daily) {
    const wins = history.get(strategy.id);
    if (!wins || wins.dates < 30) continue;
    const candidates = grid.filter(c => c.strategyId === strategy.id);
    for (const [name, used] of wins.axes) {
      const values = [...new Set(candidates.map(c => c.parameters[name]))].sort((a, b) => a - b);
      const seen = [...used, strategy.defaultParameters[name]];
      const margin = Math.max(2, Math.ceil((values.length - 1) * 0.25));
      const lo = values[Math.max(0, values.findIndex(v => v >= Math.min(...seen)) - margin)];
      const hi = values[Math.min(values.length - 1, values.findLastIndex(v => v <= Math.max(...seen)) + margin)];
      if (lo > values[0] || hi < values.at(-1)) (bounds[strategy.id] ??= {})[name] = [lo, hi];
    }
  }
  return bounds;
}

function inside(bounds, candidate) {
  return Object.entries(bounds[candidate.strategyId] ?? {}).every(([name, [min, max]]) =>
    candidate.parameters[name] >= min && candidate.parameters[name] <= max);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [file, reportFile] = process.argv.slice(2);
  const account = await readAccount(file);
  const rows = account.snapshots;
  const training = rows.filter(r => r.date <= trainingEnd);
  const validation = rows.filter(r => r.date > trainingEnd);
  assert.ok(training.length && validation.length);
  const all = observed(rows);
  const train = observed(training);
  const candidates = buildScreeningCandidates();
  const daily = getStrategiesForInterval("1d");
  const summaries = daily.map(({ id, indicatorId }) => {
    const grid = candidates.filter(c => c.strategyId === id);
    const present = all.get(id);
    const axes = Object.fromEntries(Object.keys(grid[0].parameters).map(name => {
      const domain = [...new Set(grid.map(c => c.parameters[name]))].sort((a, b) => a-b);
      const used = present?.axes.get(name);
      return [name, { used: domain.filter(v => used?.has(v)), unused: domain.filter(v => !used?.has(v)) }];
    }));
    const usedTuples = grid.filter(c => present?.tuples.has(key(c.parameters))).length;
    return { strategy: id, indicator: indicatorId, candidateTuples: grid.length, confirmedDays: present?.dates ?? 0,
      priorDays: train.get(id)?.dates ?? 0, usedTuples, unusedTuples: grid.length - usedTuples,
      outsideGridTuples: (present?.tuples.size ?? 0) - usedTuples, axes };
  });
  const policies = Object.entries(filtersFor(training)).map(([name, accept]) => {
    const missing = validation.filter(s => !legs(s).every(accept));
    return { name, candidatesKept: candidates.filter(accept).length, missingWinnerDays: missing.length,
      firstMissing: missing[0]?.date, holdoutDays: validation.length };
  });
  const earlyBounds = paddedBounds(candidates, daily, training);
  const frozenBounds = paddedBounds(candidates, daily, rows);
  const accepted = c => withinCycleParameterProfile(c, NIKKEI_TEN_SESSION_PROFILE);
  assert.ok(candidates.every(c => accepted(c) === inside(frozenBounds, c)), "Frozen production domain differs from this account");
  assert.ok(rows.every(s => legs(s).every(accepted)), "A published winner is outside the profile");
  const unconditionalMisses = validation.filter(s => !legs(s).every(c => inside(earlyBounds, c)));
  const result = { account: account.key, start: account.start, end: account.end, revision: account.revision,
    snapshotSha256: createHash("sha256").update(JSON.stringify(rows)).digest("hex"),
    dates: rows.length, legs: rows.reduce((n, s) => n + legs(s).length, 0), candidates: candidates.length,
    activeStrategies: daily.length, registeredIndicators: new Set(daily.map(s => s.indicatorId)).size,
    unusedIndicators: [...new Set(daily.map(s => s.indicatorId))].filter(id => !summaries.some(s => s.indicator === id && s.confirmedDays)),
    unusedStrategies: summaries.filter(s => !s.confirmedDays).map(s => s.strategy),
    archivedStrategyIds: [...all.keys()].filter(id => !daily.some(s => s.id === id)),
    usedGridTuples: summaries.reduce((n, s) => n + s.usedTuples, 0),
    trainingEnd, trainingDays: training.length, holdoutStart: validation[0].date,
    firstWinsInHoldout: summaries.filter(s => s.confirmedDays && !s.priorDays).map(s => s.strategy),
    policies, earlyBounds, earlyPaddedMisses: unconditionalMisses.map(s => s.date),
    frozenBounds, retainedCandidates: candidates.filter(accepted).length, summaries };
  await writeFile(reportFile, JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ ...result, summaries: undefined }));
}
