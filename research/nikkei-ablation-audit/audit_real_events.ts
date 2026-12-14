import { readFileSync } from "node:fs";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import { CYCLE_POSITION_OVERLAY_OPTIONS, NO_REBOUND_POSITION_OVERLAY_OPTIONS } from "../../lib/analysis/sma-position-overlay";

const profile = JSON.parse(readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"))[0];
const bars = profile.series.bars;
const sIdx = bars.findIndex((b: { time: string }) => b.time === profile.startTime);
const decIdxs = profile.snapshots.map((s: { decisionIndex: number }) => s.decisionIndex);

const r17 = buildStrategyCycleRollingReport(
  bars, profile.snapshots, bars.length - sIdx, profile.screeningWindow,
  { ...profile.settings, positionOverlay: NO_REBOUND_POSITION_OVERLAY_OPTIONS }, decIdxs,
);
const r18 = buildStrategyCycleRollingReport(
  bars, profile.snapshots, bars.length - sIdx, profile.screeningWindow,
  { ...profile.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS }, decIdxs,
);

const entries: Record<string, string[]> = {};
const exits: Record<string, string[]> = {};
for (const d of r17.dayDiagnostics ?? []) {
  if (d.entry) (entries[d.entry] ??= []).push(d.time);
  if (d.exit) (exits[d.exit] ??= []).push(d.time);
}
console.log("v17 (+447.76%) entries:", Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, { count: v.length, dates: v }])));
console.log("v17 (+447.76%) exits:", Object.fromEntries(Object.entries(exits).map(([k, v]) => [k, { count: v.length, dates: v }])));

const diffs = [];
for (let i = 0; i < (r17.dayDiagnostics?.length ?? 0); i++) {
  const a = r17.dayDiagnostics![i]!;
  const b = r18.dayDiagnostics![i]!;
  if (Math.abs(a.target - b.target) > 1e-6) {
    diffs.push({ time: a.time, v17: a.target, v18: b.target, sig: a.signal, entry17: a.entry });
  }
}
console.log("v17 vs v18 diff days:", diffs.length, diffs.slice(0, 20));
