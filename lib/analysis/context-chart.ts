import type { ContextObservation } from "./context-replay";
import type { V5OptAllocation, V5OptObservation } from "./v5-opt-context";
import { DAILY_HISTORY_LIMIT } from "@/lib/market/history";
import type { CustomSeriesOption } from "echarts";

export const CONTEXT_AREA_COLORS = {
  up: "rgba(34,197,94,.20)",
  down: "rgba(239,83,80,.22)",
  warmup: "rgba(145,162,155,.06)",
} as const;

export interface ContextChartArea {
  firstIndex: number;
  lastIndex: number;
  color: string;
}

/** Project full-history retained states onto a visible date slice without replaying its warmup. */
export function buildContextChartAreas(
  observations: readonly ContextObservation[],
  visibleDates: readonly string[],
): ContextChartArea[] {
  return projectAreas(observations, visibleDates, row => CONTEXT_AREA_COLORS[row.confirmed ?? "warmup"]);
}

export const V5_OPT_AREA_COLORS: Record<V5OptAllocation, string> = {
  100: CONTEXT_AREA_COLORS.up, 40: "rgba(234,179,8,.20)",
  10: "rgba(249,115,22,.24)", 0: CONTEXT_AREA_COLORS.down,
};

export function buildV5OptChartAreas(
  observations: readonly V5OptObservation[], visibleDates: readonly string[],
  allocation: "effective" | "target" = "effective",
): ContextChartArea[] {
  return projectAreas(observations, visibleDates, row => {
    const value = row[allocation];
    return value === null ? undefined : V5_OPT_AREA_COLORS[value];
  });
}

function projectAreas<T extends { time: string }>(
  observations: readonly T[], visibleDates: readonly string[], color: (row: T) => string | undefined,
): ContextChartArea[] {
  if (observations.length > DAILY_HISTORY_LIMIT || visibleDates.length > DAILY_HISTORY_LIMIT)
    throw new Error("Context chart history exceeds limit");
  for (let index = 1; index < observations.length; index++)
    if (observations[index].time <= observations[index - 1].time) throw new Error("Unordered context history");
  for (let index = 1; index < visibleDates.length; index++)
    if (visibleDates[index] <= visibleDates[index - 1]) throw new Error("Unordered context chart dates");
  const byDate = new Map(observations.map(row => [row.time, color(row)]));
  const values = visibleDates.map(date => byDate.get(date));
  const result: ContextChartArea[] = [];
  for (let start = 0; start < values.length;) {
    let end = start + 1;
    while (end < values.length && values[end] === values[start]) end++;
    const fill = values[start];
    if (fill !== undefined) result.push({ firstIndex: start, lastIndex: end - 1, color: fill });
    start = end;
  }
  return result;
}

/** Each interval covers its complete candle bands, including a one-session final interval. */
export function buildContextBandSeries(areas: readonly ContextChartArea[]): CustomSeriesOption[] {
  if (!areas.length) return [];
  return [{
    id: "market-context-bands",
    type: "custom",
    coordinateSystem: "cartesian2d",
    silent: true,
    z: 0,
    tooltip: { show: false },
    // Keep intervals that straddle the zoom window without affecting axis extents.
    encode: { x: -1, y: -1, tooltip: [] },
    data: areas.map(({ firstIndex, lastIndex }) => [firstIndex, lastIndex]),
    renderItem(params, api) {
      if (!api.size) return;
      const area = areas[params.dataIndex];
      const grid = params.coordSys as typeof params.coordSys & {
        x: number; y: number; width: number; height: number;
      };
      const size = api.size([1, 0]);
      const halfBand = (Array.isArray(size) ? size[0] : size) / 2;
      const left = Math.max(grid.x, api.coord([area.firstIndex, 0])[0] - halfBand);
      const right = Math.min(grid.x + grid.width, api.coord([area.lastIndex, 0])[0] + halfBand);
      if (!(right > left)) return;
      return {
        type: "rect",
        shape: { x: left, y: grid.y, width: right - left, height: grid.height },
        style: { fill: area.color },
      };
    },
  }];
}
