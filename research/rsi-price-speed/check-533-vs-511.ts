import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "../../lib/analysis/sma-position-overlay";
import { parseNikkei225DailyCsv } from "../../lib/market/nikkei";
import { verifyNikkeiCycleOhlc } from "../../lib/market/nikkei-freshness";
import type { MarketBar } from "../../lib/market/types";

const r = JSON.parse(readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"))[0];
const realBars: MarketBar[] = r.series.bars;
const startIdx = realBars.findIndex((b) => b.time === r.startTime);
const decIdxs: number[] = r.snapshots.map((s: { decisionIndex: number }) => s.decisionIndex);

const repReal = buildStrategyCycleRollingReport(realBars, r.snapshots, realBars.length - startIdx, r.screeningWindow, {
  ...r.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
}, decIdxs);

const readTask = `
import sqlite3, pathlib
path = next(p for p in pathlib.Path(".wrangler/state/v3/d1").rglob("*.sqlite") if p.name != "metadata.sqlite")
with sqlite3.connect(path.absolute().as_uri() + "?mode=ro", uri=True) as db:
    print(db.execute("select observations from trend_risk_cache where feed = ?", ("portable-cycle-validation-task",)).fetchone()[0])
`;
const task = JSON.parse(execFileSync("python", ["-c", readTask], { maxBuffer: 8_000_000 }).toString("utf8"));
const binBars = unpackMarketBars(deserialize(readFileSync("data/state/screening-engine/batch-49b053c9e11dbebf1c4e086b/bars.bin")));
const officialAccess = JSON.parse(readFileSync("research/rsi-price-speed/data/official-nikkei-daily.json", "utf8"));
const officialBars = parseNikkei225DailyCsv(readFileSync("research/rsi-price-speed/data/official-nikkei-daily.csv", "utf8"));
const confirmed = verifyNikkeiCycleOhlc(
  { ...r.series, bars: binBars },
  { ...r.series, source: "nikkei", bars: officialBars, fetchedAt: officialAccess.accessedAt },
  undefined,
  new Date(officialAccess.accessedAt),
);
const snaps = task.snapshots.filter((s: { screeningWindow: number }) => s.screeningWindow === 10);

const repBinRaw = buildStrategyCycleRollingReport(binBars, snaps, task.evaluationSessions, 10, {
  initialCash: task.initialCash, commissionRate: task.commissionPercent / 100, slippageRate: task.slippagePercent / 100,
  interval: "1d", executionPolicy: "hybrid", positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
});
const repBinConfirmed = buildStrategyCycleRollingReport(confirmed.series.bars, snaps, task.evaluationSessions, 10, {
  initialCash: task.initialCash, commissionRate: task.commissionPercent / 100, slippageRate: task.slippagePercent / 100,
  interval: "1d", executionPolicy: "hybrid", positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
});

console.log("1. real_10d_account (current v18):", {
  ret: repReal.updateReturn.toFixed(2), start: repReal.evaluationStartTime, end: repReal.evaluationEndTime,
  bars: realBars.length, lastBar: realBars.at(-1)?.time, snaps: r.snapshots.length,
});
console.log("2. task + binBars (raw)          :", {
  ret: repBinRaw.updateReturn.toFixed(2), start: repBinRaw.evaluationStartTime, end: repBinRaw.evaluationEndTime,
  bars: binBars.length, lastBar: binBars.at(-1)?.time, snaps: snaps.length,
});
console.log("3. task + binBars (official)     :", {
  ret: repBinConfirmed.updateReturn.toFixed(2), verifiedDates: confirmed.verifiedDates.size,
});

const binByTime = new Map(binBars.map((b) => [b.time, b]));
const confByTime = new Map(confirmed.series.bars.map((b) => [b.time, b]));
let diffRaw = 0, diffConf = 0;
const diffs: unknown[] = [];
for (const b of realBars) {
  const b2 = binByTime.get(b.time);
  const b3 = confByTime.get(b.time);
  if (b2 && (Math.abs(b.close - b2.close) > 1e-4 || Math.abs(b.high - b2.high) > 1e-4 || Math.abs(b.low - b2.low) > 1e-4 || Math.abs(b.open - b2.open) > 1e-4)) {
    diffRaw++;
    diffs.push({ time: b.time, real: b, bin: b2 });
  }
  if (b3 && (Math.abs(b.close - b3.close) > 1e-4 || Math.abs(b.high - b3.high) > 1e-4 || Math.abs(b.low - b3.low) > 1e-4 || Math.abs(b.open - b3.open) > 1e-4)) {
    diffConf++;
  }
}
console.log("OHLC diffs vs real_10d_account:", { diffRaw, diffConf, realLast: realBars.at(-1), binLast: binBars.at(-1), first5Diffs: diffs.slice(0, 5), last5Diffs: diffs.slice(-5) });

const realSnapByTime = new Map(r.snapshots.map((s: { decisionIndex: number; winnerStrategyId: string }) => [realBars[s.decisionIndex]?.time, s.winnerStrategyId]));
let snapDiff = 0;
const snapDiffSamples: unknown[] = [];
for (const s of snaps) {
  const t = binBars[s.decisionIndex]?.time;
  const wReal = realSnapByTime.get(t);
  if (wReal && wReal !== s.winnerStrategyId) {
    snapDiff++;
    if (snapDiffSamples.length < 10) snapDiffSamples.push({ time: t, real: wReal, task: s.winnerStrategyId });
  }
}
console.log("Snapshot winner diffs on overlapping dates:", { snapDiff, snapDiffSamples });

// Check where dayDiagnostics first diverge between repReal and repBinRaw
const d1 = repReal.dayDiagnostics ?? [];
const d2 = repBinRaw.dayDiagnostics ?? [];
const d2ByTime = new Map(d2.map((d) => [d.time, d]));
const targetDiffs: unknown[] = [];
for (const x of d1) {
  const y = d2ByTime.get(x.time);
  if (y && Math.abs(x.target - y.target) > 1e-9) {
    targetDiffs.push({ time: x.time, realTarget: x.target, binTarget: y.target, realExit: x.exit, binExit: y.exit });
  }
}
console.log("Day target diffs between real_10d_account and task+binBars:", { count: targetDiffs.length, first10: targetDiffs.slice(0, 10), last10: targetDiffs.slice(-10) });

console.log("\n=== 2026-11-18 .. 2026-12-02 COMPARISON ===");
for (const x of d2.filter((d) => d.time >= "2026-11-18")) {
  const y = d1.find((d) => d.time === x.time);
  const bReal = realBars.find((b) => b.time === x.time);
  const bBin = binBars.find((b) => b.time === x.time);
  console.log(x.time, {
    realBar: bReal ? { o: bReal.open, h: bReal.high, l: bReal.low, c: bReal.close } : null,
    binBar: bBin ? { o: bBin.open, h: bBin.high, l: bBin.low, c: bBin.close } : null,
    realTarget: y?.target ?? null,
    binTarget: x.target,
    realExit: y?.exit ?? null,
    binExit: x.exit ?? null,
    realEntry: y?.entry ?? null,
    binEntry: x.entry ?? null,
  });
}
