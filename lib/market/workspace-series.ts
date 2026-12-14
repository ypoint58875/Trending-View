import { readCanonicalMarketSeriesEntry } from "./canonical-cache";
import { resolveCanonicalMarketProfile, canonicalMarketInstrumentKey, canonicalSeriesNeedsFullHistoryReplacement } from "./canonical";
import { refreshShortcutMarketInstrument } from "./shortcut-refresh";
import { ACTIVE_MARKET_REFRESH_INTERVAL_MS, resolveMarketAutoRefreshPolicy } from "./session";
import { DAILY_HISTORY_LIMIT } from "./history";
import { missingPublishedVolumeRepairKey } from "./quality";
import type { MarketInstrument, MarketSeries } from "./types";

export const WORKSPACE_DEFAULT_INSTRUMENT: MarketInstrument = {
  secid: "^N225", code: "N225", name: "Nikkei 225", exchange: "JPX", assetType: "index", provider: "yahoo",
};

function latestExpectedClosedDate(exchange: MarketInstrument["exchange"], now: Date): string {
  const timeZone = exchange === "JPX" ? "Asia/Tokyo" : "Asia/Shanghai";
  const closeMinute = exchange === "JPX" ? 15 * 60 + 30 : 15 * 60;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
      weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(now).map((part) => [part.type, part.value]),
  );
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const cursor = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  const weekday = cursor.getUTCDay();
  if (weekday === 0) cursor.setUTCDate(cursor.getUTCDate() - 2);
  else if (weekday === 6) cursor.setUTCDate(cursor.getUTCDate() - 1);
  else if (minute < closeMinute) {
    cursor.setUTCDate(cursor.getUTCDate() - (weekday === 1 ? 3 : 1));
  }
  return cursor.toISOString().slice(0, 10);
}

/** True when shared daily data was fetched recently or already holds the latest closed session. */
export function isWorkspaceSeriesFresh(series: MarketSeries | null, now = new Date()): boolean {
  if (!series?.bars.length || series.interval !== "1d") return false;
  if (canonicalSeriesNeedsFullHistoryReplacement(resolveCanonicalMarketProfile(series.instrument), series)) return false;
  if (missingPublishedVolumeRepairKey(series.bars, undefined, series.latestBarStatus === "complete")) return false;
  const fetchedAtMs = Date.parse(series.fetchedAt);
  const ageMs = now.getTime() - fetchedAtMs;
  const policy = resolveMarketAutoRefreshPolicy(series.instrument, now);
  if (Number.isFinite(ageMs) && ageMs >= 0 && ageMs < Math.min(policy.minimumIntervalMs, ACTIVE_MARKET_REFRESH_INTERVAL_MS)) {
    return true;
  }
  if (!policy.enabled && series.latestBarStatus === "complete") {
    const lastBarTime = series.bars.at(-1)!.time;
    const expectedDate = latestExpectedClosedDate(series.instrument.exchange, now);
    if (lastBarTime >= expectedDate) return true;
  }
  return false;
}

export function preferWorkspaceSeries(current: MarketSeries | null, incoming: MarketSeries): MarketSeries {
  if (incoming.interval !== "1d" || incoming.bars.length > DAILY_HISTORY_LIMIT || !incoming.bars.length)
    throw new Error("Invalid shared workspace daily series");
  if (!current || canonicalMarketInstrumentKey(current.instrument) !== canonicalMarketInstrumentKey(incoming.instrument)) return incoming;
  const oldEnd = current.bars.at(-1)!.time, newEnd = incoming.bars.at(-1)!.time;
  if (newEnd < oldEnd || newEnd === oldEnd && incoming.bars.length < current.bars.length) return current;
  if (newEnd === oldEnd && incoming.bars.length === current.bars.length && incoming.fetchedAt <= current.fetchedAt &&
      !(incoming.latestBarStatus === "complete" && current.latestBarStatus !== "complete")) return current;
  return incoming;
}

/** All pages use the existing canonical source, cache, backup and overlap policy. */
export async function loadWorkspaceMarketSeries(
  instrument: MarketInstrument, signal: AbortSignal, refresh = true, requiredDates: readonly string[] = [],
): Promise<MarketSeries> {
  if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
  const profile = resolveCanonicalMarketProfile(instrument);
  if (!refresh) {
    const cached = await readCanonicalMarketSeriesEntry(profile.primary.instrument, "1d");
    if (cached?.series.bars.length && !canonicalSeriesNeedsFullHistoryReplacement(profile, cached.series))
      return cached.series;
  }
  const result = await refreshShortcutMarketInstrument(profile.primary.instrument, { signal, requiredDates });
  if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
  if (!result?.canonicalSeries.bars.length) throw new Error("UPSTREAM_UNAVAILABLE");
  return result.canonicalSeries;
}
