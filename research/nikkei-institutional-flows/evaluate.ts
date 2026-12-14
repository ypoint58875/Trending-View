/** Replay institutional-flow filters over the saved layered Cycle Validation account. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { cycleResearch, metrics, simulateCycleTargets } from "../rsi-price-speed/study-cycle";

interface CftcObservation { date: string; netPctOfOi: number }
interface JapanObservation { date: string; net: number; gross: number }
interface Observation { date: string; value: number }
interface KnownObservation extends Observation { available: number; stress: boolean }

const DAY_MS = 86_400_000;
const BASIS_FILE = "research/acutis-macro-signals/data/raw/yahoo_usdjpy.csv";
const ROOT = resolve("research/nikkei-institutional-flows");
const source = JSON.parse(readFileSync(resolve(ROOT, "data/flows.json"), "utf8")) as {
  sources: unknown[];
  cftcYen: CftcObservation[];
  mofInwardEquity: JapanObservation[];
};
const usdJpyBytes = readFileSync(BASIS_FILE);
const fxRows: Observation[] = usdJpyBytes.toString("utf8").trim().split(/\r?\n/).slice(1).map((line) => {
  const [date, , close] = line.split(",");
  return { date: date!, value: Number(close) };
}).filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date) && Number.isFinite(row.value) && row.value > 0);
assert.ok(fxRows.length > 6000 && fxRows.every((row, index) => !index || row.date > fxRows[index - 1]!.date));
const usdJpy = fxRows.slice(5).map((row, index) => ({
  date: row.date, value: row.value / fxRows[index]!.value - 1,
}));

const delayedCotReports = [
  ["2018-12-24", "2019-02-26"],
  ["2023-01-31", "2023-03-14"],
  ["2025-09-30", "2025-12-23"],
] as const;
const cot = source.cftcYen.filter((row) =>
  !delayedCotReports.some(([first, last]) => row.date >= first && row.date <= last))
  .map((row) => ({ date: row.date, value: row.netPctOfOi }));
const japan = source.mofInwardEquity.slice(3).map((row, index) => {
  const month = source.mofInwardEquity.slice(index, index + 4);
  const gross = month.reduce((sum, week) => sum + week.gross, 0);
  assert.ok(gross > 0);
  return {
    date: row.date,
    value: month.reduce((sum, week) => sum + week.net, 0) / gross,
  };
});

function alignRisk(series: KnownObservation[], maxStaleDays: number): boolean[] {
  let current = -1;
  return cycleResearch.days.map(({ time }) => {
    const session = Date.parse(time);
    while (current + 1 < series.length && series[current + 1]!.available <= session) current += 1;
    const row = series[current];
    if (!row || session - row.available > maxStaleDays * DAY_MS) return false;
    assert.ok(Date.parse(row.date) < session);
    return row.stress;
  });
}

function delayedWeekly(series: Observation[], lagDays: number, percentile?: number): KnownObservation[] {
  return series.map((row, index) => {
    const trailing = percentile === undefined || index < 52 ? []
      : series.slice(index - 52, index).map(({ value }) => value).sort((left, right) => left - right);
    const limit = percentile === undefined ? 0 : trailing[Math.floor(52 * percentile)] ?? -Infinity;
    return { ...row, available: Date.parse(row.date) + lagDays * DAY_MS, stress: row.value < Math.min(0, limit) };
  });
}

function run(cotLag: number, japanLag: number, yenThreshold = 0.0125) {
  const yenAppreciation = alignRisk(usdJpy.map((row) => ({
    ...row, available: Date.parse(row.date) + DAY_MS, stress: row.value <= -yenThreshold,
  })), 4);
  const yenShort = alignRisk(delayedWeekly(cot, cotLag, 0.20), 12);
  const japanFlow = alignRisk(delayedWeekly(japan, japanLag, 0.20), 14);
  const japanNegative = alignRisk(delayedWeekly(japan, japanLag), 14);
  const yenUnwind = yenShort.map((flag, i) => flag && yenAppreciation[i]);
  const models = [
    ["USDJPY spot shock only", yenAppreciation],
    ["CFTC yen short crowding only", yenShort],
    ["CFTC short crowding and yen appreciation", yenUnwind],
    ["MoF inward equity selling, worst fifth", japanFlow],
    ["MoF inward equity selling, any negative 4-week flow", japanNegative],
    ["CFTC yen unwind or MoF worst-fifth selling", yenUnwind.map((flag, i) => flag || japanFlow[i])],
  ] as const;
  return {
    cotLag, japanLag, yenThreshold,
    overlap: {
      yenAppreciation: yenAppreciation.filter(Boolean).length, yenShort: yenShort.filter(Boolean).length,
      yenUnwind: yenUnwind.filter(Boolean).length, foreignSelling: japanFlow.filter(Boolean).length,
      unwindAndForeignSelling: yenUnwind.filter((flag, i) => flag && japanFlow[i]).length,
    },
    outcomes: models.flatMap(([name, mask]) => (["block-increases", "cap-half"] as const).map((mode) => {
      const simulate = (costScale: number) => simulateCycleTargets((day, previous, i) => {
        if (!mask[i]) return day.target;
        return mode === "block-increases" ? Math.min(day.target, previous) : Math.min(day.target, 0.5);
      }, costScale);
      const points = simulate(1);
      const episodes = points.filter((point, i) => point.overridden && !points[i - 1]?.overridden).length;
      const overrideDates = points.flatMap((point, index) => point.overridden ? [cycleResearch.days[index]!.time] : []);
      return { name, mode, activeSessions: mask.filter(Boolean).length, episodes, overrideDates,
        actualCosts: metrics(points), stressCosts: metrics(simulate(4)) };
    })),
  };
}

const result = {
  account: cycleResearch.settings, accountSources: cycleResearch.source,
  sources: [...source.sources, {
    source: "existing Yahoo USDJPY snapshot", file: BASIS_FILE,
    sha256: createHash("sha256").update(usdJpyBytes).digest("hex"),
    firstDate: fxRows[0]?.date, lastDate: fxRows.at(-1)?.date,
  }],
  rules: { delayedCotReports, yenFiveSessionThreshold: -0.0125, trailingWeeklyPercentileWindow: 52,
    historicalVintages: "Current historical snapshots; publication lags are conservative proxies." },
  baseline: cycleResearch.baseline, baselineStressedCosts: cycleResearch.baselineStressedCosts,
  scenarios: [run(8, 14), run(15, 21)],
  yenThresholdSensitivity: [0.01, 0.015].flatMap((threshold) => [[8, 14] as const, [15, 21] as const].map(([cotLag, japanLag]) => {
    const { outcomes, ...scenario } = run(cotLag, japanLag, threshold);
    return { ...scenario, outcomes: outcomes.filter((row) => row.mode === "block-increases" &&
      (row.name === "USDJPY spot shock only" || row.name === "CFTC short crowding and yen appreciation")) };
  })),
};
const dir = resolve(ROOT, "output");
mkdirSync(dir, { recursive: true });
const path = resolve(dir, "cycle-flow-audit.json");
writeFileSync(path + ".tmp", JSON.stringify(result, null, 2));
renameSync(path + ".tmp", path);
for (const scenario of result.scenarios) {
  console.log(JSON.stringify({ cotLag: scenario.cotLag, japanLag: scenario.japanLag, overlap: scenario.overlap }));
  for (const row of scenario.outcomes) {
    console.log([row.name, row.mode, row.episodes, ...["full", "2018-2021", "2022-2026", "last-500", "last-250", "last-128"]
      .map((window) => row.actualCosts[window]!.returnPct.toFixed(2)),
      row.actualCosts.full!.maxDrawdownPct.toFixed(2), row.stressCosts.full!.returnPct.toFixed(2)].join(" | "));
  }
}
