import assert from "node:assert/strict";
import test from "node:test";
import {
  baseline,
  japanCutoff,
  parseJapanCsv,
  refreshJapan,
} from "../lib/market/trend-japan-inputs";
import snapshot from "../data/processed/trend-auxiliary.json";
import seed from "../data/processed/trend-japan.json";

test("Tokyo cutoff excludes provisional and weekend sessions", () => {
  assert.equal(japanCutoff(new Date("2026-12-14T06:59Z")), "2026-12-11");
  assert.equal(japanCutoff(new Date("2026-12-14T07:00Z")), "2026-12-14");
});
const header = "Interest Rate\nDate,1Y,2Y,3Y,4Y,5Y,6Y,7Y,8Y,9Y,10Y,15Y\n";
test("MOF needs both yields and accepts negative rates", () => {
  const csv =
    header +
    "2026/12/1,0,-0.1,0,0,0,0,0,0,0,2,0\n2026/12/2,0,,0,0,0,0,0,0,0,2,0";
  assert.deepEqual(parseJapanCsv(csv, "2026-12-11").rates, [
    { date: "2026-12-01", yield2: -0.1, yield10: 2 },
  ]);
});
test("Japan supplement retains the historical boundary and covers the reported gap", () => {
  for (const key of ["vi", "rates", "breadth"] as const) {
    assert.deepEqual(
      baseline[key].slice(0, snapshot[key].length),
      snapshot[key],
    );
    assert.ok(baseline[key].some((r) => r.date === "2026-12-11"));
    assert.ok(
      baseline[key].every((r, i) => !i || r.date > baseline[key][i - 1].date),
    );
  }
  assert.equal(
    seed.breadth.find((r) => r.date === "2026-12-11")?.coverage200,
    1,
  );
});
test("225-member refresh retries interrupted coverage without duplicating dates", async () => {
  let available = 202;
  const timestamp = Array.from(
    { length: 201 },
    (_, i) => Date.parse("2026-11-02") / 1000 + (i - 199 - (i < 199 ? 2 : 0)) * 86400,
  );
  const load = async (key: string) => {
    if (key === "vi") return 'Date of Data,Close,Open\n"2026/11/10","35",0';
    if (key === "history" || key === "current")
      return header + "2026/11/2,0,1,0,0,0,0,0,0,0,2,0";
    if (seed.members.indexOf(key) >= available) throw new Error("interrupted");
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
  };
  const partial = await refreshJapan(snapshot, "2026-11-10", load);
  assert.equal(partial.breadth.at(-1)?.date, "2026-10-30");
  assert.equal(partial.vi.at(-1)?.date, "2026-11-10");
  available = 225;
  const recovered = await refreshJapan(
    JSON.parse(JSON.stringify(partial)),
    "2026-11-10",
    load,
  );
  assert.equal(recovered.breadth.length, snapshot.breadth.length + 2);
  assert.equal(recovered.breadth.at(-1)?.above200, 100);
  assert.deepEqual(
    await refreshJapan(recovered, "2026-11-10", load),
    recovered,
  );
});

