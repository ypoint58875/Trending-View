import { missingDates, recentUsSessions, fillMissing, usKeys } from "./trend-freshness";
import { sql } from "drizzle-orm";
import { trendRiskCache } from "@/db/schema";
import type { TrendAuxiliary } from "../analysis/trend-panels";
import { DAILY_HISTORY_LIMIT } from "./history";
import { createLocalMarketRelayRequest } from "./local-relay";
import type { MarketInstrument, MarketSeries } from "./types";
import { fetchYahooSeries } from "./yahoo";

export type RiskInputs = Pick<TrendAuxiliary, "vix" | "credit"> & {
  vvix: Observation[];
  vix3m: Observation[];
  skew: Observation[];
  igCredit: Observation[];
  move: Observation[];
};
type Observation = TrendAuxiliary["vix"][number];
type FeedName = keyof RiskInputs;

const CBOE_VIX_URL = "https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX_History.csv";
const CBOE_VVIX_URL = "https://cdn.cboe.com/api/global/us_indices/daily_prices/VVIX_History.csv";
const CBOE_VIX3M_URL = "https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX3M_History.csv";
const CBOE_SKEW_URL = "https://cdn.cboe.com/api/global/us_indices/daily_prices/SKEW_History.csv";
const feeds: readonly FeedName[] = usKeys;
const VERIFIED_SUPPLEMENT_SEED: Pick<RiskInputs, "vix" | "credit"> = {
  vix: [
    { date: "2026-11-06", value: 25.64 },
    { date: "2026-11-09", value: 19.92 },
    { date: "2026-11-10", value: 19.46 },
    { date: "2026-11-11", value: 17.49 },
    { date: "2026-11-12", value: 18.7 },
    { date: "2026-11-13", value: 19.3 },
    { date: "2026-11-16", value: 22.91 },
    { date: "2026-11-17", value: 25.46 },
    { date: "2026-11-18", value: 24.56 },
    { date: "2026-11-19", value: 28.44 },
    { date: "2026-11-20", value: 35.89 },
  ],
  credit: [
    { date: "2026-11-16", value: 0.8482927461538641 },
    { date: "2026-11-17", value: 0.8450636087815486 },
    { date: "2026-11-18", value: 0.8473742569036475 },
    { date: "2026-11-19", value: 0.8407780793290868 },
    { date: "2026-11-20", value: 0.831355622481016 },
  ],
};
const newYorkClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/New_York",
  dateStyle: "short",
  timeStyle: "short",
});
let inputs: RiskInputs | undefined;
let hydratedPromise: Promise<RiskInputs> | undefined;
let pending: Promise<RiskInputs> | undefined;
let pendingStartedAt = 0;
const PENDING_REFRESH_TIMEOUT_MS = 25_000;

function appendObservations(history: Observation[], incoming: Observation[], boundary = history.at(-1)?.date ?? "") {
  return fillMissing(history, incoming.filter(row => /^\d{4}-\d{2}-\d{2}$/.test(row.date)
    && Number.isFinite(row.value) && row.value > 0), boundary);
}

function isCompletedUsSession(date: string, now: Date): boolean {
  const [today, time] = newYorkClock.format(now).split(" ");
  return date < today || (date === today && time >= "16:30");
}

function deadlineFetch(timeoutMs: number): typeof fetch {
  const deadline = AbortSignal.timeout(timeoutMs);
  return (resource, options) => fetch(resource, {
    ...options,
    signal: options?.signal ? AbortSignal.any([deadline, options.signal]) : deadline,
  });
}

async function fetchCboeCsv(
  url: string,
  expectedHeader: string,
  valueColumn: number,
  now: Date,
): Promise<Observation[]> {
  const relayRequest = createLocalMarketRelayRequest(new URL(url), {
    Accept: "text/csv,text/plain;q=0.9,*/*;q=0.8",
    "User-Agent": "QuantScope/1.0 market-research-dashboard",
  });
  let response: Response;
  if (relayRequest) {
    try {
      response = await fetch(relayRequest, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    } catch {
      response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    }
  } else {
    response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
  }
  if (!response.ok) throw new Error(`Cboe request returned ${response.status} for ${url}`);
  const [header, ...lines] = (await response.text()).trim().split(/\r?\n/);
  if (header?.trim() !== expectedHeader) throw new Error(`Unexpected Cboe CSV header: ${header}`);
  return lines.flatMap(line => {
    const parts = line.split(",");
    const [month, day, year] = (parts[0] ?? "").trim().split("/");
    const value = Number(parts[valueColumn]);
    if (!year || !month || !day || !Number.isFinite(value) || value <= 0) return [];
    const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    return isCompletedUsSession(date, now) ? [{ date, value }] : [];
  });
}

async function fetchYahooIndexCloses(symbol: string, sinceDate: string | undefined, now: Date): Promise<Observation[]> {
  const instrument: MarketInstrument = {
    secid: symbol, code: symbol.replace(/^\^/, ""), name: symbol, exchange: "OTHER",
    assetType: "index", provider: "yahoo",
  };
  const series = await fetchYahooSeries(instrument, "1d", DAILY_HISTORY_LIMIT, deadlineFetch(10_000), "no-store", sinceDate);
  const completed = series.latestBarStatus === "complete" ? series.bars : series.bars.slice(0, -1);
  return completed.flatMap(bar =>
    Number.isFinite(bar.close) && bar.close > 0 && isCompletedUsSession(bar.time, now)
      ? [{ date: bar.time, value: bar.close }]
      : [],
  );
}

/** Try ordered upstream sources for a risk feed; advance immediately if primary fails or yields no new rows. */
async function fetchWithFailover(
  feed: FeedName,
  latestStoredDate: string,
  sources: Array<{ name: string; run: () => Promise<Observation[]> }>,
): Promise<Observation[]> {
  for (const source of sources) {
    try {
      const rows = await source.run();
      if (rows.some(row => row.date > latestStoredDate)) {
        return rows;
      }
      // If the primary succeeded with valid observations up to latestStoredDate, keep checking backups
      // in case a backup has a fresher completed session; otherwise return empty gracefully.
    } catch (error) {
      console.warn(`Trend risk ${feed} source (${source.name}) failed`, error);
    }
  }
  return [];
}

function fetchVix(latestStoredDate: string, now: Date): Promise<Observation[]> {
  return fetchWithFailover("vix", latestStoredDate, [
    { name: "cboe-csv", run: () => fetchCboeCsv(CBOE_VIX_URL, "DATE,OPEN,HIGH,LOW,CLOSE", 4, now) },
    { name: "yahoo-^VIX", run: () => fetchYahooIndexCloses("^VIX", latestStoredDate || undefined, now) },
  ]);
}

function fetchVvix(latestStoredDate: string, now: Date): Promise<Observation[]> {
  return fetchWithFailover("vvix", latestStoredDate, [
    { name: "cboe-csv", run: () => fetchCboeCsv(CBOE_VVIX_URL, "DATE,VVIX", 1, now) },
    { name: "yahoo-^VVIX", run: () => fetchYahooIndexCloses("^VVIX", latestStoredDate || undefined, now) },
  ]);
}

function fetchVix3m(latestStoredDate: string, now: Date): Promise<Observation[]> {
  return fetchWithFailover("vix3m", latestStoredDate, [
    { name: "cboe-csv", run: () => fetchCboeCsv(CBOE_VIX3M_URL, "DATE,OPEN,HIGH,LOW,CLOSE", 4, now) },
    { name: "yahoo-^VIX3M", run: () => fetchYahooIndexCloses("^VIX3M", latestStoredDate || undefined, now) },
  ]);
}

function fetchSkew(latestStoredDate: string, now: Date): Promise<Observation[]> {
  return fetchWithFailover("skew", latestStoredDate, [
    { name: "yahoo-^SKEW", run: () => fetchYahooIndexCloses("^SKEW", latestStoredDate || undefined, now) },
    { name: "cboe-csv", run: () => fetchCboeCsv(CBOE_SKEW_URL, "DATE,SKEW", 1, now) },
  ]);
}

function fetchMove(latestStoredDate: string, now: Date): Promise<Observation[]> {
  return fetchWithFailover("move", latestStoredDate, [
    { name: "yahoo-^MOVE", run: () => fetchYahooIndexCloses("^MOVE", latestStoredDate || undefined, now) },
  ]);
}

function adjustedCloses(series: MarketSeries) {
  if (series.priceAdjustment !== "corporate-action-adjusted") {
    throw new Error("Yahoo credit input lacks adjusted daily closes");
  }
  return series.latestBarStatus === "complete" ? series.bars : series.bars.slice(0, -1);
}

async function fetchCreditPair(
  numeratorSymbol: string,
  denominatorSymbol: string,
  anchor: Observation,
): Promise<Observation[]> {
  const fetchBeforeDeadline = deadlineFetch(12_000);
  const load = (symbol: string) => {
    const instrument: MarketInstrument = {
      secid: symbol, code: symbol, name: symbol, exchange: "NYSE_ARCA",
      assetType: "etf", provider: "yahoo",
    };
    return fetchYahooSeries(instrument, "1d", DAILY_HISTORY_LIMIT, fetchBeforeDeadline, "no-store", anchor.date);
  };
  const [num, den] = await Promise.all([load(numeratorSymbol), load(denominatorSymbol)]);
  const denByDate = new Map(adjustedCloses(den).map(bar => [bar.time, bar.close]));
  const ratios = adjustedCloses(num).flatMap(bar => {
    const denominator = denByDate.get(bar.time);
    return denominator && denominator > 0 ? [{ date: bar.time, value: bar.close / denominator }] : [];
  });
  // Yahoo rebases adjusted prices. Use the overlap to continue the stored ratio scale.
  const overlap = ratios.find(row => row.date === anchor.date)?.value;
  if (!overlap || !Number.isFinite(overlap)) {
    throw new Error(`Yahoo credit input (${numeratorSymbol}/${denominatorSymbol}) has no anchor overlap`);
  }
  return ratios.map(row => ({ date: row.date, value: row.value * anchor.value / overlap }));
}

function fetchCredit(anchor: Observation): Promise<Observation[]> {
  return fetchWithFailover("credit", anchor.date, [
    { name: "yahoo-HYG/IEF", run: () => fetchCreditPair("HYG", "IEF", anchor) },
    { name: "yahoo-JNK/IEF", run: () => fetchCreditPair("JNK", "IEF", anchor) },
  ]);
}

function fetchIgCredit(anchor: Observation): Promise<Observation[]> {
  return fetchWithFailover("igCredit", anchor.date, [
    { name: "yahoo-LQD/IEF", run: () => fetchCreditPair("LQD", "IEF", anchor) },
    { name: "yahoo-VCIT/IEF", run: () => fetchCreditPair("VCIT", "IEF", anchor) },
  ]);
}

function seedRiskInputs(snapshot: RiskInputs): RiskInputs {
  return {
    vix: appendObservations(snapshot.vix, VERIFIED_SUPPLEMENT_SEED.vix),
    credit: appendObservations(snapshot.credit, VERIFIED_SUPPLEMENT_SEED.credit),
    vvix: [...snapshot.vvix],
    vix3m: [...snapshot.vix3m],
    skew: [...snapshot.skew],
    igCredit: [...snapshot.igCredit],
    move: [...snapshot.move],
  };
}

async function openRiskCacheDb() {
  return import("@/db").then(({ getDb }) => getDb()).catch(() => null);
}

async function hydrateLocalRiskInputs(snapshot: RiskInputs): Promise<RiskInputs> {
  if (inputs) return inputs;
  const seeded = seedRiskInputs(snapshot);
  const baseline = (feed: FeedName) => JSON.stringify(snapshot[feed].at(-1));
  const database = await openRiskCacheDb();
  if (database) {
    try {
      const stored = await database.select().from(trendRiskCache);
      for (const feed of feeds) {
        const latest = stored.find(row => row.feed === feed && row.baseline === baseline(feed));
        if (latest) seeded[feed] = appendObservations(seeded[feed], JSON.parse(latest.observations));
      }
    } catch (error) {
      console.warn("Trend risk cache read failed", error);
    }
  }
  inputs = seeded;
  return seeded;
}

async function refreshRiskInputs(snapshot: RiskInputs): Promise<RiskInputs> {
  const previous = await hydrateLocalRiskInputs(snapshot);
  const baseline = (feed: FeedName) => JSON.stringify(snapshot[feed].at(-1));
  const database = await openRiskCacheDb();
  const now = new Date();
  // Re-request an overlap so a later successful session cannot hide an earlier outage.
  const expected = recentUsSessions(previous);
  const overlap = (feed: FeedName) => {
    const rows = previous[feed];
    const gap = missingDates(rows,expected)[0];
    return (gap && rows.findLast(row=>row.date<gap)) || rows.at(-1);
  };
  const anchor = overlap("credit");
  const igAnchor = overlap("igCredit");
  const results = await Promise.allSettled([
    fetchVix(overlap("vix")?.date ?? "", now),
    anchor ? fetchCredit(anchor) : Promise.resolve([]),
    fetchVvix(overlap("vvix")?.date ?? "", now),
    fetchVix3m(overlap("vix3m")?.date ?? "", now),
    fetchSkew(overlap("skew")?.date ?? "", now),
    igAnchor ? fetchIgCredit(igAnchor) : Promise.resolve([]),
    fetchMove(overlap("move")?.date ?? "", now),
  ]);
  const [vix, credit, vvix, vix3m, skew, igCredit, move] = results.map(result => {
    if (result.status === "fulfilled") return result.value;
    console.warn("Trend risk source refresh failed", result.reason);
    return [];
  });
  const updated: RiskInputs = {
    vix: appendObservations(previous.vix, vix, snapshot.vix.at(-1)?.date),
    credit: appendObservations(previous.credit, credit, snapshot.credit.at(-1)?.date),
    vvix: appendObservations(previous.vvix, vvix, snapshot.vvix.at(-1)?.date),
    vix3m: appendObservations(previous.vix3m, vix3m, snapshot.vix3m.at(-1)?.date),
    skew: appendObservations(previous.skew, skew, snapshot.skew.at(-1)?.date),
    igCredit: appendObservations(previous.igCredit, igCredit, snapshot.igCredit.at(-1)?.date),
    move: appendObservations(previous.move, move, snapshot.move.at(-1)?.date),
  };
  inputs = updated;
  if (database) for (const feed of feeds) {
    const observations = updated[feed].filter(row => row.date > (snapshot[feed].at(-1)?.date ?? ""));
    if (!observations.length) continue;
    const row = {
      feed, baseline: baseline(feed), lastDate: observations.at(-1)!.date,
      observations: JSON.stringify(observations), updatedAt: new Date().toISOString(),
    };
    try {
      await database.insert(trendRiskCache).values(row).onConflictDoUpdate({
        target: trendRiskCache.feed,
        set: row,
        setWhere: sql`${trendRiskCache.lastDate} < ${row.lastDate} OR
          (${trendRiskCache.lastDate} = ${row.lastDate} AND
            (${trendRiskCache.baseline} != ${row.baseline} OR json_array_length(${trendRiskCache.observations}) < ${observations.length}))`,
      });
    } catch (error) {
      console.warn("Trend risk cache write failed", error);
    }
  }
  return updated;
}

function startUpstreamRefresh(snapshot: RiskInputs): Promise<RiskInputs> {
  if (pending && Date.now() - pendingStartedAt < PENDING_REFRESH_TIMEOUT_MS) return pending;
  pendingStartedAt = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = Promise.race([
    refreshRiskInputs(snapshot),
    new Promise<RiskInputs>((resolve) => {
      timer = setTimeout(() => {
        console.warn("Trend risk upstream refresh timed out; returning cached inputs");
        resolve(inputs ?? seedRiskInputs(snapshot));
      }, PENDING_REFRESH_TIMEOUT_MS);
    }),
  ])
    .then(updated => {
      inputs = updated;
      return updated;
    })
    .finally(() => {
      if (timer !== undefined) clearTimeout(timer);
      if (pending === run) {
        pending = undefined;
        pendingStartedAt = 0;
      }
    });
  pending = run;
  return run;
}

export async function loadTrendRiskInputs(snapshot: RiskInputs, force: boolean): Promise<RiskInputs> {
  if (force) {
    return startUpstreamRefresh(snapshot);
  }
  if (!inputs) {
    hydratedPromise ??= hydrateLocalRiskInputs(snapshot).finally(() => {
      hydratedPromise = undefined;
    });
    await hydratedPromise;
  }
  // Never spawn an un-awaited background fetch inside a Worker request; Workerd
  // cancels detached I/O after returning the response, leaving `pending` wedged.
  // Clients explicitly request `?refresh=1` when feeds are stale or missing.
  return inputs ?? seedRiskInputs(snapshot);
}
