import assert from "node:assert/strict";
import test from "node:test";
import { mergeNikkeiMissingBars, nikkeiNeedsMissingBarProbe, NikkeiCycleVerificationError,
  nikkeiCycleReviewAnchor, supplementNikkeiMissingBars, verifyNikkeiCycleOhlc } from "../lib/market/nikkei-freshness";
import { shouldScreenStrategyCycleAtIndex } from "../lib/analysis/strategy-cycle-validation";
import type { MarketSeries } from "../lib/market/types";
import { mergeCanonicalMarketSeries } from "../lib/market/series";
import { resolveCanonicalMarketProfile } from "../lib/market/canonical";

const saturday = new Date("2026-10-24T01:00:00Z");
function series(dates: string[], source: "yahoo" | "nikkei" = "yahoo"): MarketSeries {
  return {
    instrument: { secid: source === "yahoo" ? "^N225" : "N225", code: "N225", name: "Nikkei 225", provider: source, exchange: "JPX", assetType: "index" },
    source, interval: "1d", priceAdjustment: source === "yahoo" ? "corporate-action-adjusted" : "raw",
    previousClose: 100, fetchedAt: "2026-10-24T00:00:00Z", latestBarStatus: "complete",
    bars: dates.map((time) => ({ time, timestamp: Date.parse(`${time}T00:00:00Z`),
      open: 100, close: 101, high: 102, low: 99, volume: source === "yahoo" ? 1000 : 0,
      amount: 0, amplitude: 0, changePercent: 1, change: 1, turnoverRate: 0,
    })),
  };
}

test("the first disputed Nikkei quote across accounts extends verification beyond 32 sessions", () => {
  const now = new Date("2026-12-13T00:00:00Z");
  const dates = Array.from({ length: 53 }, (_, i) => new Date(Date.UTC(2026, 9, 20 + i)))
    .filter(d => d.getUTCDay() % 6 !== 0).map(d => d.toISOString().slice(0, 10));
  const primary = series(dates);
  const saved = series(dates);
  const official = series(dates, "nikkei");
  const end = dates.at(-1)!;
  saved.bars[0]!.volume = 0;
  saved.bars[0]!.open += 0.001;
  assert.equal(nikkeiCycleReviewAnchor(primary, [{ series: saved }], end), end);
  const later = structuredClone(saved);
  later.bars[5]!.low -= 1;
  for (const bar of [primary.bars[1]!, saved.bars[1]!, official.bars[1]!]) {
    Object.assign(bar, { open: 64600, low: 64500, high: 64700, close: 64621.24 });
  }
  primary.bars[1]!.close = 64670.71;
  const accounts = [{ series: later }, { series: saved }];
  later.bars[1] = { ...primary.bars[1]! };
  assert.equal(nikkeiCycleReviewAnchor(primary, [accounts[0]!], end), dates[5]);
  const anchor = nikkeiCycleReviewAnchor(primary, accounts, end);
  assert.equal(anchor, "2026-10-21");
  assert.equal(nikkeiCycleReviewAnchor(primary, accounts, dates[0]), dates[0]);
  assert.equal(verifyNikkeiCycleOhlc(primary, official, end, now).verifiedDates.has(anchor!), false);
  const checked = verifyNikkeiCycleOhlc(primary, official, anchor, now);
  assert.equal(checked.series.bars[1]!.close, 64621.24);
  assert.equal(primary.bars[1]!.close, 64670.71);
  assert.throws(() => verifyNikkeiCycleOhlc(primary, { ...official, bars: official.bars.slice(2) }, anchor, now),
    error => error instanceof NikkeiCycleVerificationError && error.date === anchor);
});

test("official Nikkei close repairs the November 12 screening date and preserves provider volume", () => {
  const dates = ["2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13"];
  const primary = series(dates);
  const official = series(dates, "nikkei");
  const quotes = [
    { open: 59372.28, high: 60743.97, low: 59268.43, close: 60459.58 },
    { open: 60525.30, high: 61390.79, low: 60318.08, close: 61248.59 },
    { open: 61475.11, high: 61788.44, low: 60643.79, close: 60819.36 },
    { open: 60400, high: 60500, low: 60000, close: 60100 },
  ];
  official.bars = official.bars.map((bar, index) => ({ ...bar, ...quotes[index]! }));
  primary.bars = primary.bars.map((bar, index) => ({ ...bar, ...quotes[index]! }));
  primary.bars[0]!.close = Math.fround(60459.58);
  primary.bars[2]!.close = 61751.78125;
  primary.bars[2]!.low = 61060.8984375;
  assert.equal(shouldScreenStrategyCycleAtIndex(primary.bars, 2), false);
  const now = new Date("2026-11-13T07:00:00Z");
  const verified = verifyNikkeiCycleOhlc(primary, official, undefined, now);
  assert.deepEqual([...verified.verifiedDates], dates);
  assert.equal(verified.series.bars[0], primary.bars[0]);
  assert.equal(verified.series.bars[2]!.close, 60819.36);
  assert.equal(verified.series.bars[2]!.volume, 1000);
  assert.equal(verified.series.bars[2]!.ohlcSource?.provider, "nikkei");
  assert.ok(Math.abs(verified.series.bars[3]!.change - (60100 - 60819.36)) < 1e-8);
  assert.equal(shouldScreenStrategyCycleAtIndex(verified.series.bars, 2), true);
  assert.equal(verifyNikkeiCycleOhlc(verified.series, official, undefined, now).series.bars[2], verified.series.bars[2]);
});

test("cycle verification blocks missing official closes and primary gaps", () => {
  const dates = ["2026-10-21", "2026-10-22", "2026-10-23"];
  const primary = series(dates);
  const official = series(dates, "nikkei");
  assert.throws(() => verifyNikkeiCycleOhlc(primary, { ...official, bars: official.bars.slice(0, 2) }, undefined, saturday),
    (error) => error instanceof NikkeiCycleVerificationError && error.date === dates[2]);
  assert.throws(() => verifyNikkeiCycleOhlc({ ...primary, bars: [primary.bars[0]!, primary.bars[2]!] }, official, undefined, saturday),
    (error) => error instanceof NikkeiCycleVerificationError && error.date === dates[1]);
  assert.throws(() => verifyNikkeiCycleOhlc({ ...primary, bars: primary.bars.slice(0, 2) }, official, undefined, saturday),
    (error) => error instanceof NikkeiCycleVerificationError && error.date === dates[2]);
  assert.throws(() => verifyNikkeiCycleOhlc(primary, { ...official, latestBarStatus: "in-progress" },
    undefined, new Date("2026-10-23T07:00:00Z")),
    (error) => error instanceof NikkeiCycleVerificationError && error.date === dates[2]);
});

test("cycle uses a fresh post-close Yahoo bar only for the current China date", () => {
  const dates = ["2026-12-02", "2026-12-03"];
  const primary = series(dates);
  const official = series(dates.slice(0, 1), "nikkei");
  const yahoo = series(dates.slice(1));
  yahoo.bars[0]!.close = 102;
  yahoo.fetchedAt = "2026-12-03T06:31:00Z";
  const now = new Date(yahoo.fetchedAt);
  const verified = verifyNikkeiCycleOhlc(primary, official, undefined, now, yahoo);
  assert.deepEqual([...verified.verifiedDates], [dates[0]]);
  assert.equal(verified.series.bars[1]!.close, 102);
  assert.deepEqual(verified.series.bars[1]!.ohlcSource, { provider: "yahoo", fetchedAt: yahoo.fetchedAt });

  const pendingYahoo = (error: unknown) => error instanceof NikkeiCycleVerificationError && error.source === "yahoo-today";
  for (const invalid of [
    { ...yahoo, fetchedAt: "2026-12-03T06:30:59Z" },
    { ...yahoo, latestBarStatus: "in-progress" as const },
    { ...yahoo, bars: official.bars },
  ]) {
    assert.throws(() => verifyNikkeiCycleOhlc(primary, official, undefined, now, invalid), pendingYahoo);
  }
  assert.throws(() => verifyNikkeiCycleOhlc(primary, { ...official, bars: [] }, undefined, now, yahoo),
    (error: unknown) => error instanceof NikkeiCycleVerificationError && error.date === dates[0]);

  const tomorrow = new Date("2026-12-04T02:00:00Z");
  const updatedOfficial = series(dates, "nikkei");
  updatedOfficial.bars[1]!.close = 100;
  const reconciled = verifyNikkeiCycleOhlc(verified.series, updatedOfficial, undefined, tomorrow);
  assert.deepEqual([...reconciled.verifiedDates], dates);
  assert.equal(reconciled.series.bars[1]!.close, 100);
});

test("supplements missing Nikkei dates without switching primary, changing existing bars, or duplicating fills", () => {
  const primary = series(["2026-10-20", "2026-10-22"]);
  const official = series(["2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23"], "nikkei");
  const repaired = mergeNikkeiMissingBars(primary, official, saturday);
  assert.equal(repaired.source, "yahoo");
  assert.equal(repaired.instrument, primary.instrument);
  assert.equal(repaired.priceAdjustment, primary.priceAdjustment);
  assert.deepEqual(repaired.bars.map((bar) => bar.time), official.bars.map((bar) => bar.time));
  for (const bar of primary.bars) assert.equal(repaired.bars.find((item) => item.time === bar.time), bar);
  assert.deepEqual(repaired.bars.at(-1)!.ohlcSource, { provider: "nikkei", fetchedAt: official.fetchedAt });
  assert.equal(mergeNikkeiMissingBars(repaired, official, saturday), repaired);
});

test("requires matching OHLC overlap and Nikkei identity before supplementing", () => {
  const primary = series(["2026-10-21", "2026-10-22"]);
  const official = series(["2026-10-21", "2026-10-22", "2026-10-23"], "nikkei");
  const wrongScale = { ...official, bars: official.bars.map((bar) => ({
    ...bar, open: bar.open * 2, high: bar.high * 2, low: bar.low * 2, close: bar.close * 2,
  })) };
  assert.equal(mergeNikkeiMissingBars(primary, wrongScale, saturday), primary);
  const mismatch = { ...official, instrument: { ...official.instrument, code: "SOX", secid: "SOX" } };
  assert.equal(mergeNikkeiMissingBars(primary, mismatch, saturday), primary);
  assert.equal(mergeNikkeiMissingBars(primary, { ...official, source: "yahoo" }, saturday), primary);
  assert.equal(mergeNikkeiMissingBars(primary, { ...official, bars: official.bars.slice(1) }, saturday), primary);
});

test("weekdays only trigger probes; holidays, weekends and unfinished bars are never fabricated", async () => {
  const primary = series(["2026-10-21", "2026-10-22"]);
  assert.equal(nikkeiNeedsMissingBarProbe(primary, new Date("2026-10-23T06:29:59Z")), false);
  assert.equal(nikkeiNeedsMissingBarProbe(primary, new Date("2026-10-23T06:30:00Z")), true);
  const official = series(["2026-10-21", "2026-10-22", "2026-10-23"], "nikkei");
  assert.equal(mergeNikkeiMissingBars(primary, official, new Date("2026-10-23T06:29:59Z")), primary);
  assert.equal(mergeNikkeiMissingBars(primary, { ...official, latestBarStatus: "unknown" }, new Date("2026-10-23T06:31:00Z")), primary);
  const repaired = mergeNikkeiMissingBars(primary, official, saturday);
  assert.equal(nikkeiNeedsMissingBarProbe(repaired, saturday), false);
  let probes = 0;
  assert.equal(await supplementNikkeiMissingBars(repaired, async () => { probes += 1; return official; }, saturday), repaired);
  assert.equal(probes, 0);
  const holiday = series(["2026-10-09", "2026-10-13"]);
  assert.equal(nikkeiNeedsMissingBarProbe(holiday, new Date("2026-10-13T07:00:00Z")), true);
  assert.equal(mergeNikkeiMissingBars(holiday, { ...holiday, source: "nikkei" }, new Date("2026-10-13T07:00:00Z")), holiday);
});

test("recent internal gaps are probed and current-day existing prices remain locked", () => {
  const primary = series(["2026-10-20", "2026-10-22", "2026-10-23"]);
  assert.equal(nikkeiNeedsMissingBarProbe(primary, saturday), true);
  const official = series(["2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23"], "nikkei");
  official.bars.at(-1)!.close += 0.0001;
  const repaired = mergeNikkeiMissingBars(primary, official, saturday);
  assert.equal(repaired.bars.at(-1), primary.bars.at(-1));
  assert.equal(repaired.bars.length, 4);
  assert.equal(nikkeiNeedsMissingBarProbe(repaired, saturday), false);
});

test("supplement errors retain primary data while cancellation propagates", async () => {
  const primary = series(["2026-10-21", "2026-10-22"]);
  assert.equal(await supplementNikkeiMissingBars(primary, async () => { throw new Error("Network unavailable"); }, saturday), primary);
  await assert.rejects(() => supplementNikkeiMissingBars(primary, async () => {
    throw new DOMException("Cancelled", "AbortError");
  }, saturday), { name: "AbortError" });
});

test("primary catch-up enriches volume while retaining locked official OHLC and provenance", () => {
  const primary = series(["2026-10-21", "2026-10-22"]);
  const official = series(["2026-10-21", "2026-10-22", "2026-10-23"], "nikkei");
  const repaired = mergeNikkeiMissingBars(primary, official, saturday);
  const caughtUp = series(["2026-10-21", "2026-10-22", "2026-10-23"]);
  caughtUp.bars.at(-1)!.close += 0.0001;
  const merged = mergeCanonicalMarketSeries(repaired, caughtUp, 10_000, resolveCanonicalMarketProfile(primary.instrument));
  assert.equal(merged.source, "yahoo");
  assert.equal(merged.bars.length, 3);
  assert.equal(merged.bars.at(-1)!.close, 101);
  assert.equal(merged.bars.at(-1)!.volume, 1000);
  assert.deepEqual(merged.bars.at(-1)!.ohlcSource, repaired.bars.at(-1)!.ohlcSource);
  assert.deepEqual(JSON.parse(JSON.stringify(merged)).bars.at(-1).ohlcSource, repaired.bars.at(-1)!.ohlcSource);
});
