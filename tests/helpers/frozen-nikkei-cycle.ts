import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import type { BacktestSettings } from "../../lib/analysis/backtest";
import type { StrategyCycleRecentSignal, StrategyCycleSelectionSnapshot } from "../../lib/analysis/strategy-cycle-validation";
import type { MarketBar } from "../../lib/market/types";

const fixture = new URL("../fixtures/nikkei-cycle-2026-10-26.json.gz", import.meta.url);
const expectedDigest = "31b721145f0a449ff7635fbcef29a0dd3332293b6812e4dc0432fb15b28fbb9b";

interface FrozenCycle {
  bars: MarketBar[];
  settings: BacktestSettings;
  snapshots: StrategyCycleSelectionSnapshot[];
  rows: { index: number; signals: StrategyCycleRecentSignal[] }[];
}

// Keep the archived decisions and their independent signal ledger together.
export function loadFrozenNikkeiCycle() {
  assert.ok(statSync(fixture).size <= 1024 ** 2, "Oversized Nikkei cycle fixture");
  const data = gunzipSync(readFileSync(fixture), { maxOutputLength: 4 * 1024 ** 2 });
  assert.equal(createHash("sha256").update(data).digest("hex"), expectedDigest,
    "Nikkei cycle fixture changed. Restore the pinned snapshot documented in docs/DATA_SOURCES.md");
  const { bars, settings, snapshots, rows } = JSON.parse(data.toString("utf8")) as FrozenCycle;
  assert.equal(bars.length, 6566);
  assert.equal(bars.at(-2000)?.time, settings.startTime);
  assert.equal(bars.at(-1)?.time, settings.endTime);
  assert.equal(snapshots.length, 1293);
  assert.deepEqual(rows.map(row => row.index), snapshots.map(snapshot => snapshot.decisionIndex));
  const decisions = new Map(rows.map(row => [row.index, row.signals]));
  assert.equal(decisions.size, snapshots.length);
  return { bars, settings, snapshots, decisions };
}
