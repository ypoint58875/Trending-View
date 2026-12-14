import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { deserialize } from "node:v8";
import { build } from "esbuild";
import { buildScreeningCandidates } from "../../lib/analysis/screening.ts";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars.ts";

// Bundle two isolated copies of the same kernel with identical compiler options.
const corePath = resolve("lib/analysis/strategy-combinations.ts");
const prototype = await readFile(corePath, "utf8");
const guard = "if (lastIndex === -1) {";
const cap = "(legs.length >= 3 && volatilityRiskCaps[resetIndex] === 0)";
assert.equal(prototype.split(guard).length, 2);
assert.equal(prototype.split(cap).length, 2);
// The close of a core-inactive bar clears the pair's gate and tactical layer.
// The next close either stays flat or opens a new gate independently of older
// tactical edges. An inactive core is required for pairs; a risk cap is insufficient.
const original = prototype.replace(guard, "if (lastIndex === -1 && legs.length >= 3) {")
  .replace(cap, "volatilityRiskCaps[resetIndex] === 0");
async function kernel(source) {
  const { outputFiles } = await build({ stdin: { contents: source, loader: "ts", resolveDir: dirname(corePath) },
    bundle: true, platform: "node", format: "esm", target: "node24", write: false });
  return import("data:text/javascript;base64," + Buffer.from(outputFiles[0].contents).toString("base64"));
}
const baseline = await kernel(original);
const trial = await kernel(prototype);
const bars = unpackMarketBars(deserialize(await readFile(process.argv[2])));
assert.ok(bars.length >= 500 && bars.length <= 10_000);
const byStrategy = new Map();
for (const candidate of buildScreeningCandidates()) {
  if (!byStrategy.has(candidate.strategyId)) byStrategy.set(candidate.strategyId, []);
  byStrategy.get(candidate.strategyId).push(candidate);
}
const families = ["sma-cross", "bollinger-reversion", "tv-channel-breakout", "tv-pivot-reversal", "tv-greedy", "tv-stochastic-slow"];
const candidates = families.flatMap(id => {
  const group = byStrategy.get(id);
  return Array.from({ length: 8 }, (_, n) => group[Math.floor(n * (group.length - 1) / 7)]);
});
for (const [sessions, order] of [[10, [baseline, trial]], [128, [trial, baseline]]]) {
  const settings = { interval: "1d", startTime: bars.at(-sessions).time, endTime: bars.at(-1).time,
    initialCash: 100_000, commissionRate: 0.0003, slippageRate: 0.0002, executionPolicy: "hybrid" };
  const measurements = new Map();
  for (const version of order) {
    const started = performance.now();
    const result = await version.optimizeStrategyCombinations(bars, settings, {
      candidates, maxCombinationStrategies: 2, objective: "totalReturn", yieldEvery: 2_048,
    });
    const seconds = (performance.now() - started) / 1_000;
    assert.equal(result.failedCount, 0);
    assert.equal(result.cancelled, false);
    const hash = createHash("sha256").update(JSON.stringify(result)).digest("hex");
    measurements.set(version, { seconds, evaluated: result.evaluatedCount, hash });
  }
  assert.equal(measurements.get(baseline).hash, measurements.get(trial).hash);
  console.log(JSON.stringify({ bars: bars.length, sessions, baseline: measurements.get(baseline), trial: measurements.get(trial) }));
}
