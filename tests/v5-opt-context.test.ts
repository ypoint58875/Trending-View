import assert from "node:assert/strict";
import test from "node:test";
import { init } from "echarts";
import { buildV5OptContext, buildV5OptReferenceContext } from "../lib/analysis/v5-opt-context";
import { isInsideSma200RiskBand } from "../lib/analysis/sma200-risk";
import { buildContextBandSeries, buildV5OptChartAreas, V5_OPT_AREA_COLORS } from "../lib/analysis/context-chart";
import type { MarketBar } from "../lib/market/types";

function bars(count: number, closeAt = (_index: number) => 100): MarketBar[] {
  return Array.from({ length: count }, (_, i) => {
    const timestamp = Date.UTC(2020, 0, 6 + i + Math.floor(i / 5) * 2);
    const close = closeAt(i);
    return { time: new Date(timestamp).toISOString().slice(0, 10), timestamp, open: close,
      high: close + 1, low: close - 1, close, volume: 0, amount: 0,
      amplitude: 0, change: 0, changePercent: 0, turnoverRate: 0 };
  });
}

test("VIX recovery waits for a close above SMA20 and applies at the next open", () => {
  const history = bars(246, i => i === 240 ? 85 : i === 241 ? 97 : i >= 242 ? 102 : 100);
  const vix = history.map(({time}, i) => ({date: time, value: i < 239 ? 20 : i === 239 ? 32 : 24}));
  const credit = history.map(({time}, i) => ({date: time, value: i < 239 ? 1 : .5}));
  const signals = buildV5OptReferenceContext(history, { vix, credit });
  assert.equal(signals[240].reason, "atr-shock");
  assert.equal(signals[240].target, 0);
  assert.equal(signals[240].effective, 100);
  assert.equal(signals[241].vix, 24);
  assert.equal(signals[241].target, 0);
  assert.equal(signals[241].effective, 0);
  assert.equal(signals[242].reason, "vix-recovery");
  assert.equal(signals[242].target, 100);
  assert.equal(signals[242].effective, 0);
  assert.equal(signals[243].effective, 100);
  const areas = buildV5OptChartAreas(signals, history.slice(241).map(bar => bar.time));
  assert.equal(areas[0].color, V5_OPT_AREA_COLORS[0]);
  assert.equal(areas[1].firstIndex, 2);
  assert.equal(areas[1].color, V5_OPT_AREA_COLORS[100]);
  const targetAreas = buildV5OptChartAreas(signals, history.slice(241).map(bar => bar.time), "target");
  assert.equal(targetAreas[1].firstIndex, 1);
  assert.equal(targetAreas[1].color, V5_OPT_AREA_COLORS[100]);
});

test("five-session warning hold and projected 40% band use strictly prior VIX", () => {
  const history = bars(248, i => i >= 245 ? 100.5 : i >= 240 ? 99 : 100);
  const vix = history.map(({time}, i) => ({date: time, value: i === 240 ? 25 : 19}));
  const credit = history.map(({time}, i) => ({date: time, value: i === 244 ? .5 : 1}));
  const signals = buildV5OptReferenceContext(history, { vix, credit });
  assert.equal(signals[240].target, 100);
  assert.equal(signals[241].reason, "vix-spike");
  assert.equal(signals[241].target, 40);
  assert.equal(signals[242].effective, 40);
  assert.equal(signals[245].target, 40);
  assert.equal(signals[246].target, 100);
  const areas = buildV5OptChartAreas(signals, history.slice(241).map(bar => bar.time));
  assert.equal(areas[1].color, V5_OPT_AREA_COLORS[40]);
  const limited = buildV5OptContext(history, { vix, credit });
  assert.equal(limited[240].target, 100);
  assert.equal(limited[241].target, 40);
  assert.equal(limited[246].target, 40);
  assert.equal(limited[246].reason, "sma200-hold");
});

test("a first green day at the right edge covers its full band after zoom", () => {
  const dates = bars(4).map(bar => bar.time);
  const areas = buildV5OptChartAreas(dates.map((time, i) => ({
    time, effective: i === 3 ? 100 : 0, target: 100, reason: null, changedAt: null, vix: null, credit: null,
  })), dates);
  assert.deepEqual(areas[1], { firstIndex: 3, lastIndex: 3, color: V5_OPT_AREA_COLORS[100] });
  const chart = init(null, undefined, { renderer: "svg", ssr: true, width: 400, height: 160 });
  try {
    chart.setOption({
      animation: false,
      grid: { left: 40, right: 40, top: 20, bottom: 20 },
      xAxis: { type: "category", data: dates, boundaryGap: true, show: false },
      yAxis: { show: false },
      dataZoom: [{ type: "inside", startValue: 2, endValue: 3, filterMode: "filter" }],
      series: [{ type: "line", data: [1, 2, 3, 4] }, ...buildContextBandSeries(areas)],
    });
    const svg = chart.renderToSVGString();
    assert.match(svg, /d="M40 20l160 0l0 120l-160 0Z" fill="rgb\(239,83,80\)"/);
    assert.match(svg, /d="M200 20l160 0l0 120l-160 0Z" fill="rgb\(34,197,94\)"/);
  } finally {
    chart.dispose();
  }
});

test("SMA200 band preserves downsizing, blocks a new entry and releases it next open outside the band", () => {
  const history = bars(246, i => i === 240 ? 85 : i === 241 ? 97 : i >= 244 ? 108 : i >= 242 ? 102 : 100);
  const vix = history.map(({time}, i) => ({date: time, value: i < 239 ? 20 : i === 239 ? 32 : 24}));
  const credit = history.map(({time}, i) => ({date: time, value: i < 239 ? 1 : .5}));
  const signals = buildV5OptContext(history, { vix, credit });
  assert.equal(signals[240].reason, "atr-shock");
  assert.equal(signals[240].target, 0);
  assert.equal(signals[240].effective, 100);
  assert.equal(signals[242].reason, "sma200-hold");
  assert.equal(signals[242].target, 0);
  assert.equal(signals[243].changedAt, history[240].time);
  assert.equal(signals[244].target, 100);
  assert.equal(signals[244].effective, 0);
  assert.equal(signals[244].changedAt, history[244].time);
  assert.equal(signals[245].effective, 100);
  assert.equal(isInsideSma200RiskBand(100 * (1.06 - 1)), true);
  assert.equal(isInsideSma200RiskBand(-6), true);
  assert.equal(isInsideSma200RiskBand(-6.01), false);
  assert.equal(isInsideSma200RiskBand(6.01), false);
  assert.equal(isInsideSma200RiskBand(null), false);
});

test("a stale observation cannot count as VIX retreat or low volatility", () => {
  const history = bars(250, i => i === 244 ? 85 : i >= 245 ? 101 : 100);
  const vix = [{date: history[239].time, value: 35}];
  const credit = history.map(({time}, i) => ({date: time, value: i < 239 ? 1 : .5}));
  const signals = buildV5OptContext(history, { vix, credit });
  assert.equal(signals[244].target, 0);
  assert.equal(signals[245].vix, null);
  assert.equal(signals[245].target, 0);
  assert.equal(signals[245].reason, "atr-shock");
});

test("stale VIX below SMA20 blocks normal-recovery and severe branch no longer forces 0%", () => {
  const rising = bars(260, i => i < 240 ? 100 + i * 0.25 : i === 240 ? 130 : 145);
  const staleVix = [{ date: rising[235].time, value: 30 }];
  const signals = buildV5OptReferenceContext(rising, { vix: staleVix, credit: [] });
  assert.equal(signals[240].reason, "atr-shock");
  assert.equal(signals[240].target, 0);
  for (let i = 241; i <= 255; i++) {
    assert.equal(signals[i].vix, null);
    assert.equal(signals[i].target, 0);
  }

  const gradualDrop = bars(260, i => i < 220 ? 100 + i * 0.1 : 122 - (i - 220) * 0.6);
  const highVix = gradualDrop.map(({ time }, i) => ({ date: time, value: i >= 225 ? 28 : 16 }));
  const gradualSignals = buildV5OptReferenceContext(gradualDrop, { vix: highVix, credit: [] });
  assert.equal(gradualSignals.some((item) => item.reason === "severe"), false);
});

test("reloading after interruption reproduces the causal prefix and respects history limits", () => {
  const history = bars(10_000, i => 100 + 12 * Math.sin(i / 20));
  const vix = history.map(({time}, i) => ({date: time, value: 25 + 10 * Math.sin(i / 30)}));
  const start = process.memoryUsage().heapUsed;
  const full = buildV5OptContext(history, { vix, credit: [] });
  assert.equal(full.length, 10_000);
  assert.equal(buildV5OptContext(history, { vix, credit: [] }), full);
  assert.ok(process.memoryUsage().heapUsed - start < 128 * 1024 ** 2);
  const prefix = buildV5OptContext(structuredClone(history.slice(0, 411)), { vix, credit: [] });
  assert.deepEqual(prefix, full.slice(0, prefix.length));
  assert.throws(() => buildV5OptContext(bars(10_001), { vix, credit: [] }), /limit/);
});

test("breaking below BIAS200 -6% while reference is at 40% warning never triggers a 0% -> 40% increase", () => {
  const closesByIndex: Record<number, number> = {
    240: 85, // atr-shock -> 0%
    241: 101, // vix-recovery -> ref 100%, BIAS200 inside [-6%, +6%] -> pub 0% (sma200-hold)
    242: 99,
    243: 97.5,
    244: 96,
    245: 94.5,
    246: 93, // 5 sessions after 241 (wait=5), below SMA20, BIAS200 < -6%, step < 2*ATR18 (no atr-shock)
  };
  const history = bars(248, i => closesByIndex[i] ?? 100);
  const vix = history.map(({ time }, i) => ({
    date: time,
    value: i < 239 ? 20 : i === 239 ? 32 : i === 240 ? 24 : i === 245 ? 27 : 20,
  }));
  const credit = history.map(({ time }) => ({ date: time, value: 1 }));
  const ref = buildV5OptReferenceContext(history, { vix, credit });
  const pub = buildV5OptContext(history, { vix, credit });
  assert.equal(ref[240].target, 0);
  assert.equal(ref[241].target, 100);
  assert.equal(pub[241].target, 0);
  assert.equal(pub[241].reason, "sma200-hold");
  assert.equal(ref[246].target, 40);
  assert.equal(ref[246].reason, "vix-spike");
  assert.equal(pub[246].target, 0);
  assert.equal(pub[246].reason, "sma200-hold");
});
