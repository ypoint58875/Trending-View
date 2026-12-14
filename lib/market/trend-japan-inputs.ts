import { CHECK_SESSIONS, fillMissing, missingDates } from "./trend-freshness";
import seed from "../../data/processed/trend-japan.json";
import type { TrendAuxiliary } from "../analysis/trend-panels";
import snapshot from "../../data/processed/trend-auxiliary.json";
import { sql } from "drizzle-orm";
import { trendRiskCache } from "@/db/schema";

const mof =
  "https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/";
export const sources: Record<string, string> = {
  vi: "https://indexes.nikkei.co.jp/nkave/historical/nikkei_stock_average_vi_daily_en.csv",
  history: mof + "historical/jgbcme_all.csv",
  current: mof + "jgbcme.csv",
  ...Object.fromEntries(
    seed.members.map((code) => [
      code,
      "https://query1.finance.yahoo.com/v8/finance/chart/" +
        code +
        ".T?range=2y&interval=1d",
    ]),
  ),
};

export async function download(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    signal,
    headers: { "User-Agent": "Mozilla/5.0" },
    cache: "no-store",
  });
  if (!response.ok || !response.body)
    throw new Error("Japan feed HTTP " + response.status);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0,
    text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 2_000_000) throw new Error("Japan feed exceeds 2 MB");
      text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
  } finally {
    await reader.cancel();
  }
}

type Japan = Pick<TrendAuxiliary, "breadth" | "rates" | "vi">;
type Count = { n50: number; n200: number; up50: number; up200: number };
type Loader = (key: string) => Promise<string>;

export function japanCutoff(now: Date) {
  // Tokyo 16:00 allows a margin after the closing auction.
  const day = new Date(now.getTime() - 7 * 3600000);
  if (day.getUTCDay() === 0) day.setUTCDate(day.getUTCDate() - 2);
  if (day.getUTCDay() === 6) day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

export function parseJapanCsv(text: string, cutoff: string) {
  const rates: Japan["rates"] = [],
    vi: Japan["vi"] = [];
  const lines = text.replaceAll('"', "").split(/\r?\n/);
  const isVI = lines[0].startsWith("Date of Data,Close,");
  if (!isVI && !lines[1]?.startsWith("Date,1Y,2Y,3Y,4Y,5Y,6Y,7Y,8Y,9Y,10Y,"))
    throw new Error("Unexpected Japan CSV header");
  for (const line of lines) {
    const fields = line.split(",");
    if (!/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(fields[0])) continue;
    const date = fields[0]
      .split("/")
      .map((x) => x.padStart(2, "0"))
      .join("-");
    if (date > cutoff || date < "2026-10-30") continue;
    if (isVI && Number(fields[1]) > 0 && Number.isFinite(Number(fields[1])))
      vi.push({ date, value: Number(fields[1]) });
    if (
      !isVI &&
      [fields[2], fields[10]].every(
        (x) => x?.trim() && Number.isFinite(Number(x)),
      )
    )
      rates.push({
        date,
        yield2: Number(fields[2]),
        yield10: Number(fields[10]),
      });
  }
  return { rates, vi };
}

function countMember(
  counts: Map<string, Count>,
  code: string,
  text: string,
  from: string,
  cutoff: string,
) {
  const result = JSON.parse(text).chart.result[0];
  const times: number[] = result.timestamp;
  const values: number[] = result.indicators.adjclose[0].adjclose;
  if (
    result.meta.symbol !== code + ".T" ||
    times.length > 600 ||
    times.length !== values.length
  )
    throw new Error("Invalid JPX price history");
  const prices: number[] = [];
  let last = "";
  for (let i = 0; i < times.length; i++) {
    const date = new Date(times[i] * 1000).toISOString().slice(0, 10);
    const price = values[i];
    if (date <= last || date > cutoff || !Number.isFinite(price) || price <= 0)
      continue;
    last = date;
    prices.push(price);
    if (date < from || prices.length < 50) continue;
    const row = counts.get(date) ?? { n50: 0, n200: 0, up50: 0, up200: 0 };
    const above = (n: number) =>
      Number(price * n > prices.slice(-n).reduce((a, b) => a + b, 0));
    row.n50++;
    row.up50 += above(50);
    if (prices.length >= 200) {
      row.n200++;
      row.up200 += above(200);
    }
    counts.set(date, row);
  }
}

export function mergeJapan(base: Japan, extra: Japan): Japan {
  return {
    rates: fillMissing(base.rates, extra.rates, snapshot.rates.at(-1)!.date),
    vi: fillMissing(base.vi, extra.vi, snapshot.vi.at(-1)!.date),
    breadth: fillMissing(
      base.breadth,
      extra.breadth,
      snapshot.breadth.at(-1)!.date,
    ),
  };
}

export const baseline = mergeJapan(snapshot, seed);

export async function refreshJapan(
  previous: Japan,
  cutoff: string,
  load: Loader,
  sessions = "",
) {
  const counts = new Map<string, Count>();
  const from = snapshot.breadth.at(-1)!.date;
  // Hints can request a recheck, never supply observations.
  const hints = sessions
    .slice(0, CHECK_SESSIONS * 11)
    .split(",")
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date));
  const recent = [
    ...new Set([
      ...previous.vi.slice(-CHECK_SESSIONS).map((row) => row.date),
      ...hints,
    ]),
  ]
    .filter((date) => date > from && date <= cutoff)
    .sort()
    .slice(-CHECK_SESSIONS);
  const needsBreadth =
    previous.breadth.at(-1)!.date < cutoff ||
    missingDates(previous.breadth, recent).length > 0;
  const queue = needsBreadth ? [...seed.members] : [];
  if (queue.length && new Set(queue).size !== 225)
    throw new Error("Invalid Nikkei basket");
  let failures = 0;
  async function worker() {
    while (queue.length) {
      const code = queue.shift()!;
      try {
        countMember(counts, code, await load(code), from, cutoff);
      } catch {
        failures++;
      }
    }
  }
  async function csv(key: string) {
    try {
      return parseJapanCsv(await load(key), cutoff);
    } catch (error) {
      console.warn("Japan CSV unavailable", key, String(error));
      return { rates: [], vi: [] };
    }
  }
  const [vi, history, current] = await Promise.all([
    csv("vi"),
    previous.rates.at(-1)!.date.slice(0, 7) < cutoff.slice(0, 7) ||
    missingDates(previous.rates, recent).some(
      (date) => date.slice(0, 7) < cutoff.slice(0, 7),
    )
      ? csv("history")
      : { rates: [] },
    csv("current"),
    ...Array.from({ length: 4 }, worker),
  ]);
  if (failures) console.warn("Unavailable JPX constituents", failures);
  const breadth: Japan["breadth"] = [];
  const present = new Set(previous.breadth.map((row) => row.date));
  const round = (n: number) => Number(n.toFixed(10));
  for (const [date, row] of [...counts.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    if (date <= from || present.has(date)) continue;
    // Stop at the first incomplete session so the next refresh retries it.
    if (row.n50 < 203 || row.n200 < 203) {
      if (date > previous.breadth.at(-1)!.date) break;
      continue;
    }
    const above200 = (100 * row.up200) / row.n200;

    breadth.push({
      date,
      above50: round((100 * row.up50) / row.n50),
      above200: round(above200),
      above200YoY: null,
      coverage50: round(row.n50 / 225),
      coverage200: round(row.n200 / 225),
    });
  }
  const needsHistory =
    previous.rates.at(-1)!.date.slice(0, 7) < cutoff.slice(0, 7);
  const rates =
    needsHistory && !history.rates.length
      ? []
      : [...history.rates, ...current.rates];
  const merged = mergeJapan(previous, { breadth, vi: vi.vi, rates });
  // Inserting a missing session shifts the 252-session comparison.
  if (breadth.length)
    merged.breadth = merged.breadth.map((row, i, all) => {
      if (row.date < breadth[0].date) return row;
      const prior = all[i - 252]?.above200;
      return {
        ...row,
        above200YoY:
          prior == null || row.above200 == null
            ? null
            : round(row.above200 - prior),
      };
    });
  return merged;
}

let cached: Japan | undefined;
let active: Promise<Japan> | undefined;

async function load(force: boolean, sessions: string): Promise<Japan> {
  const db = await import("@/db")
    .then(({ getDb }) => getDb())
    .catch(() => null);
  const feed = "japan";
  const identity = snapshot.metadata.identity + ":" + seed.members.join(",");
  let previous = cached ?? baseline;
  if (!cached && db) {
    try {
      const [row] = await db
        .select()
        .from(trendRiskCache)
        .where(sql`${trendRiskCache.feed} = ${feed}`);
      if (row?.baseline === identity)
        previous = mergeJapan(previous, JSON.parse(row.observations));
    } catch (error) {
      console.warn("Japan cache read failed", error);
    }
  }
  if (!force) return (cached ??= previous);
  const deadline = AbortSignal.timeout(60000);
  const updated = await refreshJapan(
    previous,
    japanCutoff(new Date()),
    (key) => {
      deadline.throwIfAborted();
      return download(
        sources[key],
        AbortSignal.any([deadline, AbortSignal.timeout(12000)]),
      );
    },
    sessions,
  );
  cached = updated;
  const keys = ["breadth", "vi", "rates"] as const;
  if (
    db &&
    keys.some(
      (k) =>
        cached![k].length > previous[k].length ||
        cached![k].at(-1)!.date > previous[k].at(-1)!.date,
    )
  ) {
    const tails = Object.fromEntries(
      keys.map((k) => [
        k,
        cached![k].filter((r) => r.date > baseline[k].at(-1)!.date),
      ]),
    );
    const row = {
      feed,
      baseline: identity,
      lastDate: keys
        .map((k) => cached![k].at(-1)!.date)
        .sort()
        .at(-1)!,
      observations: JSON.stringify(tails),
      updatedAt: new Date().toISOString(),
    };
    try {
      await db
        .insert(trendRiskCache)
        .values(row)
        .onConflictDoUpdate({ target: trendRiskCache.feed, set: row });
    } catch (error) {
      console.warn("Japan cache write failed", error);
    }
  }
  return cached;
}

export function loadJapanInputs(force: boolean, sessions = "") {
  if (!force) return cached ?? load(false, "");
  return (active ??= load(true, sessions).finally(() => {
    active = undefined;
  }));
}
