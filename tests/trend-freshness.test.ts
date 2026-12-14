import test from "node:test";
import assert from "node:assert/strict";
import {
  auxiliaryGaps,
  fillMissing,
  usRefreshDate,
} from "../lib/market/trend-freshness";
import { baseline, refreshJapan } from "../lib/market/trend-japan-inputs";
import snapshot from "../data/processed/trend-auxiliary.json";

test("New York weekday close includes DST, weekend and pre-close boundaries", () => {
  assert.equal(usRefreshDate(new Date("2026-12-14T21:29Z")), "2026-12-11");
  assert.equal(usRefreshDate(new Date("2026-12-14T21:30Z")), "2026-12-14");
  assert.equal(usRefreshDate(new Date("2026-07-07T20:30Z")), "2026-07-07");
});

test("an interior missing session is visible even when all ten feeds end together", async () => {
  const bars = baseline.breadth
    .filter((r) => r.date <= "2026-12-11")
    .slice(-20)
    .map((r) => ({ time: r.date }));
  const rows = ["2026-12-09", "2026-12-10", "2026-12-11"].map((date) => ({
    date,
    value: 12,
  }));
  const data = {
    ...baseline,
    metadata: snapshot.metadata,
    vix: rows,
    credit: rows,
    vvix: rows,
    vix3m: rows,
    move: rows,
    skew: rows,
    igCredit: rows,
  };
  const now = new Date("2026-12-14T04:00Z");
  assert.deepEqual(auxiliaryGaps(data, bars, now), []);
  data.move = rows.filter((r) => r.date !== "2026-12-10");
  data.rates = data.rates.filter((r) => r.date !== "2026-12-10");
  assert.deepEqual(
    auxiliaryGaps(data, bars, now).map((g) => g.key),
    ["rates", "move"],
  );
  const repaired = await refreshJapan(data, "2026-12-11", async (key) =>
    key === "vi"
      ? "Date of Data,Close,Open"
      : "Interest Rate\nDate,1Y,2Y,3Y,4Y,5Y,6Y,7Y,8Y,9Y,10Y,15Y\n2026/12/10,0,1.823,0,0,0,0,0,0,0,2.681,0",
  );
  assert.deepEqual(repaired.rates, baseline.rates);
  assert.deepEqual(
    fillMissing(
      data.move,
      [
        ...rows,
        { date: "2026-12-08", value: 9 },
        { date: "2026-12-11", value: 2 },
      ],
      "2026-12-08",
    ),
    rows,
  );
});

test("only confirmed peer sessions trigger US interior repair", () => {
  const now = new Date("2026-12-14T02:00Z");
  const rows = [{ date: "2026-12-11", value: 1 }];
  const data = {
    ...baseline,
    metadata: snapshot.metadata,
    vix: [{ date: "2026-12-10", value: 5 }, ...rows],
    credit: rows,
    vvix: rows,
    vix3m: rows,
    move: rows,
    skew: rows,
    igCredit: rows,
  };
  assert.deepEqual(auxiliaryGaps(data, [], now), []);
  assert.equal(
    auxiliaryGaps(data, [], new Date("2026-12-14T22:00Z")).length,
    7,
  );
});

test("a Nikkei session hint repairs a shared outage without inserting hinted prices", async () => {
  const date = "2026-12-08";
  const broken = {
    vi: baseline.vi.filter((row) => row.date !== date),
    breadth: baseline.breadth.filter((row) => row.date !== date),
    rates: baseline.rates.filter((row) => row.date !== date),
  };
  const timestamp = Array.from(
    { length: 200 },
    (_, i) => Date.parse(date) / 1000 - (199 - i) * 86400,
  );
  const repaired = await refreshJapan(
    broken,
    "2026-12-11",
    async (key) => {
      if (key === "vi") return 'Date of Data,Close,Open\n"2026/12/08","35",0';
      if (key === "current" || key === "history")
        return "Interest Rate\nDate,1Y,2Y,3Y,4Y,5Y,6Y,7Y,8Y,9Y,10Y,15Y\n2026/12/8,0,1,0,0,0,0,0,0,0,2,0";
      return JSON.stringify({
        chart: {
          result: [
            {
              timestamp,
              meta: { symbol: key + ".T" },
              indicators: {
                adjclose: [{ adjclose: timestamp.map((_, i) => i + 1) }],
              },
            },
          ],
        },
      });
    },
    "2026-12-08,2099-12-31",
  );
  assert.equal(repaired.breadth.find((r) => r.date === date)?.above200, 100);
  assert.equal(repaired.rates.find((r) => r.date === date)?.yield2, 1);
  assert.equal(repaired.vi.find((r) => r.date === date)?.value, 35);
  assert.equal(repaired.breadth.at(-1)?.date, baseline.breadth.at(-1)?.date);
});
