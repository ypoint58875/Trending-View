import assert from "node:assert/strict";
import test from "node:test";
import { createSavedBacktestLoader, readSavedBacktests, type SavedBacktestSnapshot } from "../lib/analysis/saved-backtests-client";

const empty = { savedBacktests: [], savedBacktestFolders: [] };

test("workspace loads coalesce, forced refresh wins and a write invalidates an older response", async () => {
  const pending: Array<(snapshot: SavedBacktestSnapshot) => void> = [];
  const loader = createSavedBacktestLoader(() => new Promise(resolve => pending.push(resolve)));
  const events: string[] = [];
  const load = (label: string, force = false) =>
    loader.load(() => events.push(label), () => events.push("error"), force);
  const first = load("first");
  assert.equal(load("second"), first);
  const latest = load("latest", true);
  pending[1](empty);
  await latest;
  pending[0](empty);
  await first;
  const stale = load("stale");
  loader.cancel();
  pending[2](empty);
  await stale;
  assert.deepEqual(events, ["latest"]);
});

test("invalid and oversized snapshots fail without replacing saved state, then retry succeeds", async () => {
  const signal = new AbortController().signal;
  for (const data of [{}, { ...empty, savedBacktests: Array(201) }, { ...empty, savedBacktestFolders: Array(101) }]) {
    await assert.rejects(readSavedBacktests(signal, async () => Response.json(data)), /INVALID/);
  }
  let calls = 0;
  const loader = createSavedBacktestLoader(async () => {
    if (!calls++) throw new Error("interrupted");
    return empty;
  });
  const events: string[] = [];
  for (let i = 0; i < 2; i++) await loader.load(() => events.push("ready"), () => events.push("error"));
  assert.deepEqual(events, ["error", "ready"]);
});
