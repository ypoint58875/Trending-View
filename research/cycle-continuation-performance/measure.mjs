import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Session } from "node:inspector/promises";
import { totalmem } from "node:os";
import { basename, dirname, join } from "node:path";
import { deserialize } from "node:v8";
import { screeningCheckpointInterval } from "../../lib/analysis/screening-memory-policy.ts";
import { NIKKEI_TEN_SESSION_PROFILE } from "../../lib/analysis/cycle-parameter-profile.ts";
import { selectBestShortcutScreeningResult } from "../../lib/analysis/shortcut-batch-screening.ts";
import { screeningResultPlan } from "../../lib/analysis/screening-plan.ts";
import { runScreeningWithValidation } from "../../lib/analysis/screening-validation.ts";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars.ts";
import { hashMarketBars } from "../../lib/analysis/screening-worker-client.ts";
import { SCREENING_RESULT_MODEL_VERSION } from "../../lib/analysis/strategy-combinations.ts";
import { buildStrategyCycleRollingSchedule } from "../../lib/analysis/strategy-cycle-validation.ts";
import { cycleTaskHistoryDigest, cycleTaskRecentPrefixDigests } from "../../lib/analysis/strategy-cycle-validation-store.ts";

// Run from the project root. Only the saved request and packed bars are read.
const requestPath = process.argv[2];
if (!requestPath) throw new Error("Pass a saved cycle request.json");
const request = JSON.parse(await readFile(requestPath, "utf8"));
assert.ok(request.checkpoint.key.startsWith("screening:cycle:"));
const signature = JSON.parse(request.checkpoint.signature);
const packed = deserialize(await readFile(request.sharedBarsPath
  ? join(dirname(dirname(requestPath)), basename(dirname(request.sharedBarsPath)), "bars.bin")
  : join(dirname(requestPath), "bars.bin")));
const bars = unpackMarketBars(packed, request.barCount);
assert.equal(bars.length, signature.barCount);
assert.ok(bars.length <= 10_000);
assert.equal(hashMarketBars(bars), signature.barsHash);
assert.equal(bars.at(-1).time, request.settings.endTime);

const prepStart = performance.now();
await Promise.all([cycleTaskHistoryDigest(bars), cycleTaskRecentPrefixDigests(bars)]);
const schedule = buildStrategyCycleRollingSchedule(bars, 2_000, request.config.periods[0].sessions);
console.log(JSON.stringify({ date: request.settings.endTime, bars: bars.length, model: SCREENING_RESULT_MODEL_VERSION,
  historicalModel: signature.resultModelVersion, barsHash: signature.barsHash, scheduleDecisions: schedule?.optimizationUnits,
  digestAndScheduleMs: performance.now() - prepStart }));

const profile = new Session();
profile.connect();
await profile.post("Profiler.enable");
await profile.post("Profiler.setSamplingInterval", { interval: 5_000 });
await profile.post("Profiler.start");
const start = performance.now();
let lastBoundary = start;
let checkpoints = 0;
let peakRss = 0;
const outcome = await runScreeningWithValidation(bars, request.settings, request.config, {
  ...request.options,
  cycleParameterProfile: process.argv.includes("--pruned") ? NIKKEI_TEN_SESSION_PROFILE : undefined,
  yieldEvery: bars.length > 7_500 ? 1_024 : 2_048,
  checkpointEvery: screeningCheckpointInterval(bars.length, totalmem()),
  onCheckpoint() { checkpoints++; },
  onProgress(p) {
    peakRss = Math.max(peakRss, process.memoryUsage.rss());
    if (peakRss > 2 * 1024 ** 3) throw new Error("Study exceeded the 2 GiB RSS limit");
    if (p.stageTotal > 0 && p.stageCompleted === p.stageTotal) {
      const now = performance.now();
      console.log(JSON.stringify({ stage: p.stage, candidates: p.stageTotal, seconds: (now - lastBoundary) / 1_000 }));
      lastBoundary = now;
    }
  },
});
const seconds = (performance.now() - start) / 1_000;
const { profile: samples } = await profile.post("Profiler.stop");
profile.disconnect();
const top = samples.nodes.filter(n => n.hitCount > 0).sort((a, b) => b.hitCount - a.hitCount).slice(0, 20);
const best = selectBestShortcutScreeningResult(outcome.singleResults, outcome.results, request.options.objective);
console.log(JSON.stringify({ seconds, checkpoints, peakRssMiB: peakRss / 1024 ** 2,
  winner: screeningResultPlan(best.result),
  candidates: outcome.evaluatedCount, failed: outcome.failedCount, cancelled: outcome.cancelled,
  resultSha256: createHash("sha256").update(JSON.stringify(outcome)).digest("hex"),
  samples: samples.samples.length, topFrames: top.map(n => [n.callFrame.functionName, basename(n.callFrame.url), n.hitCount]) }));
