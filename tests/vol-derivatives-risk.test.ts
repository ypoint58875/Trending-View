import assert from "node:assert/strict";
import test from "node:test";
import {
  getActiveSkewIgVersion,
  buildMoveVolStressMask,
  buildSkewIgCreditStressMask,
  buildVolDerivativesStressMask,
  buildVvixSpikeMask,
  setLiveSkewAndIgCreditObservations,
} from "../lib/analysis/vol-derivatives-risk";
import { buildV5OptContext } from "../lib/analysis/v5-opt-context";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  NO_REBOUND_POSITION_OVERLAY_OPTIONS,
  SKEW_IG_POSITION_OVERLAY_OPTIONS,
  SmaPositionOverlay,
} from "../lib/analysis/sma-position-overlay";
import type { MarketBar } from "../lib/market/types";

function makeBars(count: number, startYear = 2024, baseClose = 35000): MarketBar[] {
  let close = baseClose;
  return Array.from({ length: count }, (_, i) => {
    const timestamp = Date.UTC(startYear, 0, 2 + i + Math.floor(i / 5) * 2);
    const time = new Date(timestamp).toISOString().slice(0, 10);
    close = Number((close * 1.001).toFixed(2));
    return {
      time,
      timestamp,
      open: Number((close * 0.999).toFixed(2)),
      high: Number((close * 1.004).toFixed(2)),
      low: Number((close * 0.996).toFixed(2)),
      close,
      volume: 1000,
      amount: 0,
      amplitude: 0,
      change: 0,
      changePercent: 0,
      turnoverRate: 0,
    };
  });
}

test("VVIX/SMA60 >= 1.20 spike mask is strictly causal with permissive missing fallback", () => {
  const bars = makeBars(80, 2024);
  const dates = bars.map((b) => b.time);
  const vvix = dates.map((date, i) => ({ date, value: i >= 65 ? 125 : 90 }));
  const { mask } = buildVvixSpikeMask(dates, vvix);
  // Spike on dates[65] must NOT fire on index 65; fires on index 66
  assert.equal(mask[65], false);
  assert.equal(mask[66], true);
  assert.equal(buildVvixSpikeMask(dates, undefined).mask.every((v) => !v), true);
});

test("Plan B V5-Opt stress mask requires both VVIX/SMA60 >= 1.20 and VIX/VIX3M >= 1.00", () => {
  const bars = makeBars(80, 2024);
  const dates = bars.map((b) => b.time);
  const vvix = dates.map((date, i) => ({ date, value: i >= 65 ? 125 : 90 }));
  const vix3m = dates.map((date) => ({ date, value: 20 }));

  const vixCalm = dates.map(() => 18);
  assert.equal(buildVolDerivativesStressMask(dates, vixCalm, vvix, vix3m).mask[66], false);

  const vixInverted = dates.map(() => 22);
  const res = buildVolDerivativesStressMask(dates, vixInverted, vvix, vix3m);
  assert.equal(res.mask[65], false);
  assert.equal(res.mask[66], true);
});

test("V5-Opt blocks recovery increases with vol-derivatives-hold without blocking reductions", () => {
  const bars = makeBars(260, 2023, 28000);
  for (let i = 230; i < 236; i++) {
    const prev = bars[i - 1]!.close;
    bars[i]!.close = Number((prev * 0.96).toFixed(2));
    bars[i]!.open = Number((prev * 0.99).toFixed(2));
    bars[i]!.low = Number((bars[i]!.close * 0.99).toFixed(2));
    bars[i]!.high = prev;
  }
  for (let i = 236; i < bars.length; i++) {
    const prev = bars[i - 1]!.close;
    bars[i]!.close = Number((prev * 1.025).toFixed(2));
    bars[i]!.open = Number((prev * 1.005).toFixed(2));
    bars[i]!.low = prev;
    bars[i]!.high = Number((bars[i]!.close * 1.005).toFixed(2));
  }
  const vix = bars.map((b, i) => ({ date: b.time, value: i >= 230 ? 26 : 14 }));
  const credit = bars.map((b) => ({ date: b.time, value: 0.85 }));
  const vvix = bars.map((b, i) => ({ date: b.time, value: i >= 230 ? 130 : 85 }));
  const vix3m = bars.map((b) => ({ date: b.time, value: 20 }));

  const withoutVol = buildV5OptContext(bars, { vix, credit });
  const withVol = buildV5OptContext(bars, { vix, credit, vvix, vix3m });
  assert.equal(withVol.some((row) => row.reason === "vol-derivatives-hold"), true);
  for (let i = 1; i < withVol.length; i++) {
    if (withVol[i]!.reason === "vol-derivatives-hold") {
      assert.ok((withVol[i]!.target ?? 0) <= (withVol[i - 1]!.target ?? 100));
    }
  }
  assert.equal(withoutVol.some((row) => row.reason === "vol-derivatives-hold"), false);
});

test("Cycle Validation v18 temporarily parks allocation at 0 on SKEW >= 145 AND LQD/IEF < SMA63 and auto-resumes when cleared", () => {
  const bars = makeBars(90, 2024, 35000);
  const skew = bars.map((b, i) => ({ date: b.time, value: i === 70 ? 150 : 130 }));
  const igCredit = bars.map((b, i) => ({ date: b.time, value: i >= 70 ? 0.95 : 1.15 }));
  const { mask } = buildSkewIgCreditStressMask(bars.map((b) => b.time), skew, igCredit);
  assert.equal(mask[70], false);
  assert.equal(mask[71], true);
  assert.equal(mask[72], false);

  setLiveSkewAndIgCreditObservations(skew, igCredit);

  const v18Holding = new SmaPositionOverlay(bars, CYCLE_POSITION_OVERLAY_OPTIONS, 1);
  const v17Holding = new SmaPositionOverlay(bars, NO_REBOUND_POSITION_OVERLAY_OPTIONS, 1);

  assert.equal(v18Holding.ruleChecksAt(71).find(([k]) => k === "skew-ig-stress")?.[1], false);
  assert.equal(v18Holding.close(71, false), 0);
  assert.equal(v18Holding.riskExitReasonAt(71), "skew-ig-exit");
  assert.equal(v17Holding.close(71, false), 1);

  // When SKEW clears on index 72, v18 auto-resumes without mutating inner v17 state
  assert.equal(v18Holding.close(72, false), 1);

  // VVIX/SMA60 >= 1.20 OR branch also triggers when LQD/IEF < SMA63 even if SKEW < 145
  const calmSkew = bars.map((b) => ({ date: b.time, value: 130 }));
  const spikeVvix = bars.map((b, i) => ({ date: b.time, value: i === 75 ? 125 : 90 }));
  const { mask: vvixIgMask } = buildSkewIgCreditStressMask(
    bars.map((b) => b.time),
    calmSkew,
    igCredit,
    spikeVvix,
  );
  assert.equal(vvixIgMask[75], false);
  assert.equal(vvixIgMask[76], true);
  assert.equal(vvixIgMask[77], false);

  // Neither SKEW nor VVIX triggers if LQD/IEF >= SMA63
  const strongIg = bars.map((b) => ({ date: b.time, value: 1.15 }));
  assert.equal(
    buildSkewIgCreditStressMask(bars.map((b) => b.time), skew, strongIg, spikeVvix).mask.every((v) => !v),
    true,
  );
});

test("Cycle Validation v18 disables counterproductive atr-shock while keeping v17 atr-shock intact", () => {
  const bars = makeBars(60, 2024, 35000);
  // Create a sharp >2*ATR14 single-day drop at index 40 (past early-stop window)
  const prevClose = bars[39]!.close;
  bars[40] = {
    ...bars[40]!,
    open: prevClose,
    high: prevClose,
    low: Number((prevClose * 0.94).toFixed(2)),
    close: Number((prevClose * 0.95).toFixed(2)),
  };
  const calmSkew = bars.map((b) => ({ date: b.time, value: 125 }));
  const strongIg = bars.map((b) => ({ date: b.time, value: 1.15 }));
  setLiveSkewAndIgCreditObservations(calmSkew, strongIg);

  const v17 = new SmaPositionOverlay(bars, NO_REBOUND_POSITION_OVERLAY_OPTIONS, 1);
  const v18 = new SmaPositionOverlay(bars, CYCLE_POSITION_OVERLAY_OPTIONS, 1);

  assert.equal(v17.close(40, false), 0);
  assert.equal(v17.riskExitReasonAt(40), "atr-shock");

  assert.equal(v18.close(40, false), 1);
  assert.equal(v18.riskExitReasonAt(40), undefined);
  assert.equal(v18.ruleChecksAt(40).some(([k]) => k === "atr-shock"), false);
  assert.equal(v18.ruleChecksAt(40).some(([k]) => k === "stop-loss"), true);
});

test("Cycle Validation v19 defers fresh ordinary cuts by 1 day without mutating inner state, while hard stops and macro pauses execute immediately", () => {
  // Build declining bars so SMA11 slope is negative and ordinary reductions are unguarded
  const bars = makeBars(90, 2024, 40000).map((b, i) => {
    const close = Number((40000 - i * 120).toFixed(2));
    return { ...b, open: close + 20, high: close + 60, low: close - 60, close };
  });
  const calmSkew = bars.map((b) => ({ date: b.time, value: 125 }));
  const strongIg = bars.map((b) => ({ date: b.time, value: 1.15 }));
  setLiveSkewAndIgCreditObservations(calmSkew, strongIg);

  const v18 = new SmaPositionOverlay(bars, SKEW_IG_POSITION_OVERLAY_OPTIONS, 1);
  const v19 = new SmaPositionOverlay(bars, CYCLE_POSITION_OVERLAY_OPTIONS, 1);

  // Day 30: fresh ordinary full clear -> v18 exits to 0, v19 holds 1 for 1 trading day
  v18.request("reduce", 0, 30);
  v19.request("reduce", 0, 30);
  assert.equal(v18.close(30, true, false, true), 0);
  assert.equal(v19.close(30, true, false, true), 1);
  // Inner state of v19 is already flat (0), decoupled from executed exposure (1)
  assert.equal(v19.allocation, 0);

  // Checkpoint/restore preserves the decoupled buffer state across incremental updates
  const saved = v19.checkpoint();
  const restored = new SmaPositionOverlay(bars, CYCLE_POSITION_OVERLAY_OPTIONS, 0);
  restored.restore(saved);

  // Day 31: still flat -> v19 executes the reduction to 0 (strict max 1-day buffer)
  assert.equal(restored.close(31, false), 0);
  assert.equal(v19.close(31, false), 0);

  // Macro stress bypasses the 1-day deferral and exits immediately on the same day (past IG SMA63 warm-up)
  const macroBars = makeBars(92, 2024, 35000);
  const spikeSkew = macroBars.map((b, i) => ({ date: b.time, value: i === 70 ? 150 : 125 }));
  const weakIg = macroBars.map((b, i) => ({ date: b.time, value: i >= 70 ? 0.95 : 1.15 }));
  setLiveSkewAndIgCreditObservations(spikeSkew, weakIg);
  const v19Macro = new SmaPositionOverlay(macroBars, CYCLE_POSITION_OVERLAY_OPTIONS, 1);
  assert.equal(v19Macro.close(71, false), 0);
  assert.equal(v19Macro.riskExitReasonAt(71), "skew-ig-exit");
});

test("MOVE/SMA60 >= 1.20 stress mask is strictly causal with permissive missing fallback and blocks V5-Opt increases", () => {
  const bars = makeBars(260, 2023, 28000);
  const dates = bars.map((b) => b.time);
  const moveSpike = dates.map((date, i) => ({ date, value: i >= 230 ? 140 : 95 }));
  const { mask } = buildMoveVolStressMask(dates, moveSpike);
  // Spike on dates[230] must NOT fire on index 230; fires on index 231
  assert.equal(mask[230], false);
  assert.equal(mask[231], true);
  assert.equal(buildMoveVolStressMask(dates, undefined).mask.every((v) => !v), true);

  for (let i = 230; i < 236; i++) {
    const prev = bars[i - 1]!.close;
    bars[i]!.close = Number((prev * 0.96).toFixed(2));
    bars[i]!.open = Number((prev * 0.99).toFixed(2));
    bars[i]!.low = Number((bars[i]!.close * 0.99).toFixed(2));
    bars[i]!.high = prev;
  }
  for (let i = 236; i < bars.length; i++) {
    const prev = bars[i - 1]!.close;
    bars[i]!.close = Number((prev * 1.025).toFixed(2));
    bars[i]!.open = Number((prev * 1.005).toFixed(2));
    bars[i]!.low = prev;
    bars[i]!.high = Number((bars[i]!.close * 1.005).toFixed(2));
  }
  const vix = bars.map((b, i) => ({ date: b.time, value: i >= 230 ? 26 : 14 }));
  const credit = bars.map((b) => ({ date: b.time, value: 0.85 }));

  const withoutMove = buildV5OptContext(bars, { vix, credit });
  const withMove = buildV5OptContext(bars, { vix, credit, move: moveSpike });
  assert.equal(withMove.some((row) => row.reason === "move-vol-hold"), true);
  for (let i = 1; i < withMove.length; i++) {
    if (withMove[i]!.reason === "move-vol-hold") {
      assert.ok((withMove[i]!.target ?? 0) <= (withMove[i - 1]!.target ?? 100));
    }
  }
  assert.equal(withoutMove.some((row) => row.reason === "move-vol-hold"), false);
});

test("V5 cache tracks historical SKEW and investment grade credit revisions and bounds", () => {
  const bars = makeBars(260, 2023);
  const skew = bars.map(({ time }) => ({ date: time, value: 130 }));
  const igCredit = bars.map(({ time }) => ({ date: time, value: 1 }));
  const feeds = { vix: [], credit: [], skew, igCredit };
  const initial = buildV5OptContext(bars, feeds);
  assert.equal(buildV5OptContext(bars, structuredClone(feeds)), initial);
  skew[215].value = 145;
  const revised = buildV5OptContext(bars, feeds);
  assert.notEqual(revised, initial);
  igCredit[215].value = 0.9;
  assert.notEqual(buildV5OptContext(bars, feeds), revised);
  assert.throws(() => buildV5OptContext(bars, { ...feeds, skew: Array(10001).fill(skew[0]) }), /limit/);
});

test("same-date corrections invalidate both live cycle features and trend replay", () => {
  const bars = makeBars(260, 2023);
  const skew = bars.map(({ time }) => ({ date: time, value: 130 }));
  const ig = bars.map(({ time }, index) => ({ date: time, value: index < 70 ? 1.1 : 0.9 }));
  const vvix = bars.map(({ time }) => ({ date: time, value: 90 }));
  const holding = () => new SmaPositionOverlay(bars, CYCLE_POSITION_OVERLAY_OPTIONS, 1);
  setLiveSkewAndIgCreditObservations(skew, ig, vvix);
  const version = getActiveSkewIgVersion();
  assert.equal(holding().close(71, false), 1);
  skew[70].value = 150;
  setLiveSkewAndIgCreditObservations(skew, ig, vvix);
  assert.equal(getActiveSkewIgVersion(), version + 1);
  assert.equal(holding().close(71, false), 0);
  setLiveSkewAndIgCreditObservations(skew, ig, vvix);
  assert.equal(getActiveSkewIgVersion(), version + 1);
  const auxiliary = { vix: bars.map(({ time }) => ({ date: time, value: 19 })), credit: ig };
  const first = buildV5OptContext(bars, auxiliary);
  assert.equal(buildV5OptContext(bars, auxiliary), first);
  auxiliary.vix[239].value = 36;
  assert.equal(buildV5OptContext(bars, auxiliary)[240].vix, 36);
  assert.equal(first[240].vix, 19);
  assert.throws(() => setLiveSkewAndIgCreditObservations(Array(10001).fill(skew[0]), ig), /limit/);
});
