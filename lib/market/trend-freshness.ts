import type { TrendAuxiliary } from "../analysis/trend-panels";
import { DAILY_HISTORY_LIMIT } from "./history";

export const CHECK_SESSIONS = 20;
export const japanKeys = ["breadth", "vi", "rates"] as const;
export const usKeys = [
  "vix",
  "credit",
  "vvix",
  "vix3m",
  "skew",
  "igCredit",
  "move",
] as const;
const ny = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/New_York",
  dateStyle: "short",
  timeStyle: "short",
});

// A weekday is a refresh hint only. Holidays never create synthetic prices.
export function usRefreshDate(now: Date) {
  const [date, time] = ny.format(now).split(" ");
  const day = new Date(date + "T00:00:00Z");
  if (time < "16:30") day.setUTCDate(day.getUTCDate() - 1);
  while ([0, 6].includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

export function missingDates(
  rows: readonly { date: string }[],
  expected: readonly string[],
) {
  const present = new Set(rows.slice(-CHECK_SESSIONS * 2).map((r) => r.date));
  return expected.slice(-CHECK_SESSIONS).filter((d) => !present.has(d));
}

export function auxiliaryGaps(
  data: TrendAuxiliary,
  bars: readonly { time: string }[],
  now: Date,
) {
  const jp = bars.slice(-CHECK_SESSIONS).map((b) => b.time);
  const us = recentUsSessions(data);
  const target = usRefreshDate(now);
  if (target > (us.at(-1) ?? "")) us.push(target);
  return [...japanKeys, ...usKeys].flatMap((key) => {
    const expected =
      key === "vi" || key === "rates" || key === "breadth" ? jp : us;
    const missing = missingDates(data[key] ?? [], expected);
    return missing.length
      ? [{ key, date: missing[0], count: missing.length }]
      : [];
  });
}

// Preserve confirmed prices. Insert only genuinely absent dates after the immutable snapshot.
export function fillMissing<T extends { date: string }>(
  history: T[],
  incoming: T[],
  boundary: string,
) {
  const rows = new Map(history.map((row) => [row.date, row]));
  for (const row of incoming)
    if (row.date > boundary && !rows.has(row.date)) rows.set(row.date, row);
  return [...rows.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-DAILY_HISTORY_LIMIT);
}

export function recentUsSessions(data: Partial<TrendAuxiliary>) {
  const votes = new Map<string, number>();
  for (const key of usKeys)
    for (const { date } of data[key]?.slice(-CHECK_SESSIONS) ?? []) {
      votes.set(date, (votes.get(date) ?? 0) + 1);
    }
  return [...votes]
    .filter(([, n]) => n >= 4)
    .map(([date]) => date)
    .sort();
}
