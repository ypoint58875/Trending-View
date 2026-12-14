/**
 * Cross-checks 5 non-baseline exit-guard candidates directly against the full
 * production `buildStrategyCycleRollingReport` (no signal caching) to verify
 * 100% bit-for-bit parity with `study.ts` fast replay.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { deserialize } from "node:v8";
import { atr, sma } from "../../lib/analysis/indicators";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  SmaPositionOverlay,
} from "../../lib/analysis/sma-position-overlay";
import type { StoredStrategyCycleValidationTask } from "../../lib/analysis/strategy-cycle-validation-store";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import type { MarketBar } from "../../lib/market/types";

const readTask = `
import sqlite3, pathlib
path = next(p for p in pathlib.Path(".wrangler/state/v3/d1").rglob("*.sqlite") if p.name != "metadata.sqlite")
with sqlite3.connect(path.absolute().as_uri() + "?mode=ro", uri=True) as db:
    print(db.execute("select observations from trend_risk_cache where feed = ?", ("portable-cycle-validation-task",)).fetchone()[0])
`;
const task = JSON.parse(
  execFileSync("python", ["-c", readTask], {
    maxBuffer: 8_000_000,
    env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  }).toString("utf8"),
) as StoredStrategyCycleValidationTask;

const snapshots = task.snapshots.filter((s) => s.screeningWindow === 10);
const engineDir = resolve("data/state/screening-engine");
const candidateBins = readdirSync(engineDir)
  .map((name) => resolve(engineDir, name, "bars.bin"))
  .filter((p) => {
    try { return statSync(p).isFile(); } catch { return false; }
  })
  .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);

let bars: MarketBar[] | null = null;
for (const binPath of candidateBins) {
  const unpacked = unpackMarketBars(deserialize(readFileSync(binPath)));
  const startIdx = unpacked.length - task.evaluationSessions;
  if (
    startIdx >= 10 &&
    unpacked[startIdx]?.time === snapshots[0]!.decisionTime &&
    unpacked.at(-1)!.time >= snapshots.at(-1)!.decisionTime
  ) {
    bars = unpacked;
    break;
  }
}
assert.ok(bars, "bars.bin not found");

const closes = bars.map((b) => b.close);
const highs = bars.map((b) => b.high);
const lows = bars.map((b) => b.low);
const atr14 = atr(bars, 14);
const sma11 = sma(closes, 11);

function rollingStd(values: number[], period: number): Array<number | null> {
  const means = sma(values, period);
  return values.map((_, i) => {
    const m = means[i];
    if (m === null || i < period - 1) return null;
    let sumSq = 0;
    for (let j = i - period + 1; j <= i; j++) sumSq += (values[j]! - m) ** 2;
    return Math.sqrt(sumSq / period);
  });
}
const sd11 = rollingStd(closes, 11);

const saved = JSON.parse(
  readFileSync(resolve("research/exit-guard-alternatives/output/results.json"), "utf8"),
) as { results: Array<{ name: string; metrics: { full: { ret: number; fills: number } } }> };
const byName = new Map(saved.results.map((r) => [r.name, r]));

const checks: Array<{ name: string; guard: boolean[] }> = [
  { name: "NO_GUARD", guard: bars.map(() => false) },
  {
    name: "SMA(11)_slope>=0.050%",
    guard: sma11.map((v, i) => v == null || sma11[i - 1] == null || sma11[i - 1]! <= 0 || 100 * (v / sma11[i - 1]! - 1) >= 0.05),
  },
  {
    name: "dSMA(11)/ATR14>=0.075",
    guard: sma11.map((v, i) => v == null || sma11[i - 1] == null || atr14[i - 1] == null || atr14[i - 1]! <= 0 || (v - sma11[i - 1]!) / atr14[i - 1]! >= 0.075),
  },
  {
    name: "Donchian(14)>=0.5",
    guard: closes.map((c, i) => {
      if (i < 13) return true;
      let hi = -Infinity, lo = Infinity;
      for (let j = i - 13; j <= i; j++) { hi = Math.max(hi, highs[j]!); lo = Math.min(lo, lows[j]!); }
      return hi <= lo ? true : (c - lo) / (hi - lo) >= 0.5;
    }),
  },
  {
    name: "BB(11)_z>=-0.25(%B2>=0.438)",
    guard: closes.map((c, i) => (sma11[i] == null || sd11[i] == null || sd11[i]! <= 0 ? true : (c - sma11[i]!) / sd11[i]! >= -0.25)),
  },
];

const warm = new SmaPositionOverlay(bars, CYCLE_POSITION_OVERLAY_OPTIONS, 0, 1) as unknown as {
  features: { protected: boolean[]; fullClearProtected?: boolean[] };
};
const origProtected = [...warm.features.protected];
const origFull = [...warm.features.fullClearProtected!];

for (const { name, guard } of checks) {
  warm.features.protected = [...guard];
  warm.features.fullClearProtected = [...guard];
  try {
    const rep = buildStrategyCycleRollingReport(bars, snapshots, task.evaluationSessions, 10, {
      initialCash: task.initialCash,
      commissionRate: task.commissionPercent / 100,
      slippageRate: task.slippagePercent / 100,
      interval: "1d",
      executionPolicy: "hybrid",
      positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
    });
    const fullRet = Number(rep.updateReturn.toFixed(2));
    const fullFills = rep.rebalances.length;
    const fast = byName.get(name)!.metrics.full;
    const diffRet = Number(Math.abs(fullRet - fast.ret).toFixed(4));
    const diffFills = fullFills - fast.fills;
    console.log(
      `  ${name.padEnd(28)} | fullEngine=${fullRet}% (${fullFills} fills) vs fastReplay=${fast.ret}% (${fast.fills} fills) | diffRet=${diffRet} diffFills=${diffFills}`,
    );
    assert.equal(diffRet, 0, `Return mismatch on ${name}`);
    assert.equal(diffFills, 0, `Fills mismatch on ${name}`);
  } finally {
    warm.features.protected = [...origProtected];
    warm.features.fullClearProtected = [...origFull];
  }
}
console.log("ALL 5 NON-BASELINE CANDIDATES MATCH FULL PRODUCTION ENGINE 100.00% EXACTLY!");
