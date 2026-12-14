import assert from "node:assert/strict";
import test from "node:test";
import { init } from "echarts";
import { buildV5OptContext, buildV5OptReferenceContext } from "../lib/analysis/v5-opt-context";
import { isInsideSma200RiskBand } from "../lib/analysis/sma200-risk";
import { buildContextBandSeries, buildV5OptChartAreas, V5_OPT_AREA_COLORS } from "../lib/analysis/context-chart";
import type { MarketBar } from "../lib/market/types";

function bars(count: number, closeAt: (index: number) => number = () => 100): MarketBar[] {
  return Array.from({ length: count }, (_, i) => {
    const timestamp = Date.UTC(2020, 0, 6 + i + Math.floor(i / 5) * 2);
    const close = closeAt(i);
    return { time: new Date(timestamp).toISOString().slice(0, 10), timestamp, open: close,
      high: close + 1, low: close - 1, close, volume: 0, amount: 0,
      amplitude: 0, change: 0, changePercent: 0, turnoverRate: 0 };
  });
}

test("overheated weekly recovery waits without resetting its timer or overriding VIX recovery", () => {
  const history = bars(255, i => i < 240 ? 100 + i * 0.25 : i === 240 ? 150 : 170 + (i - 241) * 0.5);
  const vix = history.map(({ time }) => ({ date: time, value: 25 }));
  const input = { vix, credit: [] };
  const archived = buildV5OptReferenceContext(history, input);
  const live = buildV5OptContext(history, input);
  assert.equal(archived[245].reason, "normal-recovery");
  assert.equal(archived[245].target, 100);
  assert.equal(live[240].reason, "atr-shock");
  assert.equal(live[245].reason, "weekly-heat-hold");
  assert.equal(live[246].changedAt, history[240].time);
  assert.equal(live[246].target, 0);
  assert.equal(live[247].target, 100);
  assert.equal(live[247].effective, 0);
  assert.equal(live[248].effective, 100);
  const recovery = buildV5OptContext(history, { ...input,
    vix: vix.map((row, i) => i === 243 ? { ...row, value: 32 } : row) });
  assert.equal(recovery[245].reason, "vix-recovery");
  assert.equal(recovery[245].target, 100);
  assert.deepEqual(buildV5OptContext(history.slice(0, 246), input), live.slice(0, 246));
});

function deepRecovery() {
  const history = bars(250, i => i < 240 ? 100 : [85, 101, 98, 95, 92, 96][i-240] ?? 110);
  const input = {
    vix: history.map(({time}, i) => ({date: time, value: i === 239 ? 32 : i === 240 ? 24 : 20})),
    credit: history.map(({time}, i) => ({date: time, value: i < 239 ? 1 : 0.6})),
    skew: history.map(({time}, i) => ({date: time, value: i === 243 ? 145 : 130})),
    igCredit: history.map(({time}, i) => ({date: time, value: i === 243 ? 0.8 : 1})),
  };
  return { history, input };
}

test("a joint deferral keeps the published ceiling through a return to the neutral band", () => {
  const { history, input } = deepRecovery();
  const live = buildV5OptContext(history, input);
  assert.equal(live[244].reason, "joint-risk-hold");
  assert.equal(live[244].target, 0);
  assert.equal(live[245].reason, "sma200-hold");
  assert.equal(live[245].target, 0);
  assert.equal(live[245].changedAt, history[240].time);
  assert.equal(live[246].target, 100);
  assert.equal(live[246].effective, 0);
  assert.equal(live[247].effective, 100);
  assert.deepEqual(buildV5OptContext(history.slice(0,245), input), live.slice(0,245));
  const noJoint = buildV5OptContext(history, { ...input, skew: [] });
  assert.equal(noJoint[244].target, 100);
  assert.equal(noJoint[244].jointDataMissing, true);
  const sameDay = buildV5OptContext(history, { ...input,
    skew: input.skew.map((row, i) => ({...row, value:i === 244 ? 155 : 130})) });
  assert.equal(sameDay[244].target, 100);
  const vvixOnly = buildV5OptContext(history, { ...input, skew: [],
    vvix: history.map(({time}, i) => ({date:time, value:i === 243 ? 140 : 90})) });
  assert.equal(vvixOnly[244].reason, "joint-risk-hold");
  assert.equal(vvixOnly[244].jointDataMissing, false);

  // A warning after a veto must never buy 40% from a flat published account.
  const warning = bars(250, i => i >= 246 ? 93 : history[i].close);
  input.vix[245].value = 27;
  assert.equal(buildV5OptReferenceContext(warning, input)[246].target, 40);
  const deferred = buildV5OptContext(warning, input);
  assert.equal(deferred[244].reason, "joint-risk-hold");
  assert.equal(deferred[246].target, 0);
  assert.equal(deferred[246].effective, 0);
  assert.equal(deferred[246].changedAt, history[240].time);

  // Solve today's close using the other 199 observations of the SMA.
  const sum = history.slice(45, 244).reduce((total, bar) => total + bar.close, 0);
  const atBias = (ratio: number) => bars(250, i => i === 244 ? ratio * sum / (200 - ratio) : history[i].close);
  assert.equal(buildV5OptContext(atBias(0.94), input)[244].reason, "sma200-hold");
  assert.equal(buildV5OptContext(atBias(0.93999), input)[244].reason, "joint-risk-hold");
});

test("joint stress neither reduces a held target nor prevents an ATR exit", () => {
  const { input } = deepRecovery();
  // A gradual, narrow-range decline isolates the joint gate from elevated ATR.
  const history = bars(250, i => i < 233 ? 100 : i <= 244 ? 100 - 0.65 * (i-232) : 70)
    .map(bar => ({ ...bar, high: bar.close + 0.35, low: bar.close - 0.35 }));
  const signals = buildV5OptContext(history, { ...input,
    vix: [], skew: input.skew.map(row => ({ ...row, value: 150 })),
    igCredit: input.igCredit.map((row,i) => ({ ...row, value: i>=243 ? 0.8 : 1 })) });
  assert.equal(signals[244].target, 100);
  assert.equal(signals[245].reason, "atr-shock");
  assert.equal(signals[245].target, 0);
  assert.equal(signals[245].effective, 100);
});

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

test("realized volatility cuts to 10% until an allowed recovery, with distinct close and open bands", () => {
  const history = bars(252, i => i === 240 ? 103 : i === 241 ? 99.5 : i >= 248 ? 110 : i >= 243 ? 103 : 100);
  const vix = history.map(({ time }, i) => ({ date: time, value: i === 241 ? 32 : i === 242 ? 24 : 19 }));
  const input = { vix, credit: [] };
  const archived = buildV5OptReferenceContext(history, input);
  const live = buildV5OptContext(history, input);
  assert.equal(archived[241].target, 40);
  assert.equal(live[241].reason, "realized-volatility");
  assert.equal(live[241].effective, 100);
  assert.equal(live[241].target, 10);
  assert.equal(live[242].effective, 10);
  assert.equal(archived[243].target, 100);
  assert.equal(live[243].reason, "sma200-hold");
  assert.equal(live[247].target, 10);
  assert.equal(live[247].changedAt, history[241].time);
  assert.equal(live[248].target, 100);
  assert.equal(live[248].effective, 10);
  assert.equal(live[249].effective, 100);
  assert.deepEqual(buildV5OptContext(history.slice(0, 242), input), live.slice(0, 242));
  const dates = history.slice(240).map(bar => bar.time);
  const color = V5_OPT_AREA_COLORS[10];
  assert.equal(new Set(Object.values(V5_OPT_AREA_COLORS)).size, 4);
  assert.deepEqual(buildV5OptChartAreas(live, dates, "target")[1], { firstIndex: 1, lastIndex: 7, color });
  assert.deepEqual(buildV5OptChartAreas(live, dates)[1], { firstIndex: 2, lastIndex: 8, color });

  // A simultaneous prior VIX spike wins. The same warning cannot be resized retroactively.
  const spike = buildV5OptContext(history, { ...input,
    vix: vix.map((row, i) => i === 240 ? { ...row, value: 30 } : row) });
  assert.equal(spike[241].reason, "vix-spike");
  assert.equal(spike[241].target, 40);
  assert.equal(spike[247].target, 40);
});

test("a realized warning cannot open from flat or prevent a subsequent ATR exit", () => {
  const history = bars(250, i => [85, 101, 98, 101, 98, 97, 93, 93][i - 240] ?? 100);
  const vix = history.map(({ time }, i) => ({ date: time, value: i === 239 ? 32 : i === 240 ? 24 : 20 }));
  const input = { vix, credit: [] };
  const live = buildV5OptContext(history, input);
  assert.equal(buildV5OptReferenceContext(history, input)[246].reason, "realized-volatility");
  assert.equal(live[246].target, 0);
  assert.equal(live[246].changedAt, history[240].time);

  const shock = bars(250, i => i === 240 ? 103 : i === 241 ? 99.5 : i >= 245 ? 80 : 100);
  const exit = buildV5OptContext(shock, { vix: [], credit: [] });
  assert.equal(exit[241].target, 10);
  assert.equal(exit[245].effective, 10);
  assert.equal(exit[245].reason, "atr-shock");
  assert.equal(exit[245].target, 0);
  assert.equal(exit[246].effective, 0);
});

test("a gradual elevated downtrend retains the 40% warning", () => {
  const history = bars(255, i => i < 210 ? 100 : 100 - (i - 210) * 0.5);
  const vix = history.map(({ time }) => ({ date: time, value: 23 }));
  const signal = buildV5OptContext(history, { vix, credit: [] }).find(row => row.reason === "elevated");
  assert.equal(signal?.target, 40);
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
