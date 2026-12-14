import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  SKEW_IG_POSITION_OVERLAY_OPTIONS,
} from "../../lib/analysis/sma-position-overlay";

const readTask = `
import sqlite3, pathlib
p = next(x for x in pathlib.Path(".wrangler/state/v3/d1").rglob("*.sqlite") if x.name != "metadata.sqlite")
with sqlite3.connect(p.absolute().as_uri() + "?mode=ro", uri=True) as db:
    print(db.execute("select observations from trend_risk_cache where feed = ?", ("portable-cycle-validation-task",)).fetchone()[0])
`;
const task = JSON.parse(execFileSync("python", ["-c", readTask], { maxBuffer: 8_000_000 }).toString("utf8"));
const bars = unpackMarketBars(deserialize(readFileSync("data/state/screening-engine/batch-49b053c9e11dbebf1c4e086b/bars.bin")));
const snaps = task.snapshots.filter((s: { screeningWindow: number }) => s.screeningWindow === 10);
const opts = {
  initialCash: task.initialCash,
  commissionRate: task.commissionPercent / 100,
  slippageRate: task.slippagePercent / 100,
  interval: "1d" as const,
  executionPolicy: "hybrid" as const,
};
const r18 = buildStrategyCycleRollingReport(bars, snaps, task.evaluationSessions, 10, {
  ...opts,
  positionOverlay: SKEW_IG_POSITION_OVERLAY_OPTIONS,
});
const r19 = buildStrategyCycleRollingReport(bars, snaps, task.evaluationSessions, 10, {
  ...opts,
  positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
});
console.log("v18 archived:", { ret: r18.updateReturn.toFixed(2), fills: r18.rebalances.length });
console.log("v19 live    :", { ret: r19.updateReturn.toFixed(2), fills: r19.rebalances.length });
