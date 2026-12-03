"use client";

import { memo, useCallback, useMemo, useState } from "react";
import type {
  EChartsOption,
  GridComponentOption,
  LegendComponentOption,
  SeriesOption,
  XAxisComponentOption,
  YAxisComponentOption,
} from "echarts";
import type { MarketBar, MarketInterval, MarketSeries } from "@/lib/market/types";
import type { BacktestTrade } from "@/lib/analysis/backtest";
import type { StrategyCycleDayDiagnostic } from "@/lib/analysis/strategy-cycle-validation";
import {
  buildTradeMarkers,
  type TradeMarker,
  type TradeMarkers,
} from "@/lib/analysis/trade-markers";
import {
  buildStrategyPriceLines,
  type StrategyPriceLine,
  type StrategyPriceLineRole,
} from "@/lib/analysis/strategy-visuals";
import type {
  StrategyId,
  StrategyParameters,
} from "@/lib/analysis/strategies";
import {
  adx,
  atr,
  bollingerBands,
  cci,
  cmf,
  dema,
  ema,
  ichimoku,
  kdj,
  macd,
  mfi,
  obv,
  roc,
  rsi,
  rsi10PriceSpeedRatio,
  sma,
  stochasticRsi,
  supportResistanceBreaks,
  supertrend,
  type NumericSeries,
  vwap,
  williamsR,
  wma,
} from "@/lib/analysis/indicators";
import {
  adaptiveRegressionBreakout,
  anchoredVwap,
  autoAtrTrendTracker,
  aroon,
  choppinessIndex,
  donchianChannels,
  fractionalEmaKalman,
  halfTrend,
  keltnerChannels,
  nadarayaWatsonTrend,
  qqeMod,
  rsiDivergenceEngine,
  squeezeMomentum,
  schaffTrendCycle,
  sessionVolumeProfile,
  supportResistanceSignals,
  trendlineBreaks,
  trix,
  waveTrend,
} from "@/lib/analysis/community/indicators";
import {
  getDefaultIndicatorParameters,
  getIndicator,
  type IndicatorConfiguration,
  type IndicatorId,
  type IndicatorParameters,
} from "@/lib/analysis/indicator-registry";
import { defaultPriceDataZoomWindow, EChart, type DataZoomWindow } from "./EChart";
import { buildContextQuantiles, completedContextSeries, CONTEXT_PERIODS, CONTEXT_QUANTILES } from "@/lib/analysis/market-context";
import { buildRawWeeklyContext, smoothWeeklyContext, WEEKLY_CONTEXT_PERIODS } from "@/lib/analysis/weekly-market-context";
import { buildContextBandSeries } from "@/lib/analysis/context-chart";
import { useNikkeiCloseTargetChart } from "./WorkspaceMarketProvider";
import { useWorkspaceSwitchPreferences } from "./useWorkspaceSwitchPreferences";
import { setContextRegionsPreference } from "@/lib/analysis/workspace-switch-preferences";
import { zhCN } from "../i18n/zh-CN";

export type { IndicatorId } from "@/lib/analysis/indicator-registry";

export interface ChartIndicatorConfiguration extends IndicatorConfiguration {
  contextPeriod?: 20 | 60 | 200;
}

export interface StrategyLineLabels {
  prefix: string;
  roles: Record<StrategyPriceLineRole, string>;
  actionRoles?: Partial<Record<"entry" | "exit", string>>;
}

export interface ChartStrategyConfiguration {
  id: StrategyId;
  parameters: StrategyParameters;
  lineLabels: StrategyLineLabels;
}

interface PriceChartProps {
  bars: MarketBar[];
  latestBarStatus?: MarketSeries["latestBarStatus"];
  contextSeries?: MarketSeries;
  interval: Extract<MarketInterval, "1d" | "1m">;
  trades?: BacktestTrade[];
  tradeMarkers?: TradeMarkers;
  dayDiagnostics?: readonly StrategyCycleDayDiagnostic[];
  dataKey: string;
  focusRange?: { startTime: string; endTime: string } | null;
  chartType: "candlestick" | "line";
  visibleIndicators?: readonly ChartIndicatorConfiguration[];
  indicator?: IndicatorId;
  indicatorParameters?: IndicatorParameters;
  strategyId?: StrategyId;
  strategyParameters?: StrategyParameters;
  strategyLineLabels?: StrategyLineLabels;
  strategyConfigurations?: readonly ChartStrategyConfiguration[];
  ariaLabel: string;
  labels: {
    price: string;
    close: string;
    volume: string;
    openPosition: string;
    carryPosition: string;
    closePosition: string;
    earlyStop?: string;
    atrShock?: string;
    shortBuy: string;
    shortSell: string;
    increasePosition?: string;
    reducePosition?: string;
    rangeExit: string;
    series: Record<string, string>;
  };
}

const colors = {
  up: "#22c55e",
  down: "#ef5350",
  supportLevel: "#233dee",
  line: "#dfe8e4",
  cyan: "#22d3ee",
  amber: "#fbbf24",
  violet: "#a78bfa",
  muted: "#64748b",
  tradeBuy: "#38bdf8",
  tradeBuyText: "#e0f2fe",
  tradeSell: "#fb923c",
  tradeSellText: "#ffedd5",
  tradeLabelBackground: "rgba(7, 15, 22, 0.82)",
  rangeExit: "#94a3b8",
};

const strategyRoleColors: Record<StrategyPriceLineRole, string> = {
  entry: "#22c55e",
  exit: "#ef5350",
  fast: "#22d3ee",
  slow: "#fbbf24",
  middle: "#a78bfa",
  upper: "#38bdf8",
  lower: "#fb923c",
  trend: "#34d399",
  conversion: "#06b6d4",
  base: "#f59e0b",
  "span-a": "#2dd4bf",
  "span-b": "#f472b6",
  reference: "#94a3b8",
};

function lineSeries(
  name: string,
  data: NumericSeries | number[],
  color: string,
  xAxisIndex = 0,
  yAxisIndex = 0,
): SeriesOption {
  return {
    name,
    type: "line",
    data,
    xAxisIndex,
    yAxisIndex,
    showSymbol: false,
    connectNulls: false,
    smooth: false,
    lineStyle: { width: 1.5, color },
    itemStyle: { color },
    emphasis: { disabled: true },
    tooltip: { valueFormatter: formatPriceChartTooltipValue },
  };
}

function breakLineAtValueChanges(data: NumericSeries): NumericSeries {
  return data.map((value, index) => {
    const previousValue = data[index - 1];
    return value !== null && previousValue !== null && value !== previousValue
      ? null
      : value;
  });
}

const compactFormatter = new Intl.NumberFormat("zh-CN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const tooltipNumberFormatter = new Intl.NumberFormat("zh-CN", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const intradayChartTimeFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatPriceChartTime(
  bar: Pick<MarketBar, "time" | "timestamp">,
  interval: Extract<MarketInterval, "1d" | "1m">,
): string {
  if (interval === "1d" || !Number.isFinite(bar.timestamp)) return bar.time;
  const parts = intradayChartTimeFormatter.formatToParts(
    new Date(bar.timestamp),
  );
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  if (
    !values.year ||
    !values.month ||
    !values.day ||
    !values.hour ||
    !values.minute
  ) {
    return bar.time;
  }
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}`;
}

export function formatPriceChartTooltipValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map(formatPriceChartTooltipValue).join(" / ");
  }
  if (value === null || value === undefined || value === "") return "—";
  const numericValue = Number(value);
  return Number.isFinite(numericValue)
    ? tooltipNumberFormatter.format(numericValue)
    : "—";
}

const RSI10_PRICE_SPEED_SERIES_ID = "rsi10-price-speed";

interface PriceTooltipItem {
  axisValue?: string;
  seriesId?: string;
  seriesName?: string;
  seriesType?: string;
  value?: unknown;
}

function candleRuleSummary(day: StrategyCycleDayDiagnostic) {
  const copy = zhCN.chart.candleTooltip;
  const checks = new Map(day.checks);
  const matched: string[] = [];
  const blocked: string[] = [];
  const note = (name: string, reasons: string[]) => {
    matched.push(name);
    if (reasons.length) blocked.push(`${name}：${reasons.join("、")}`);
  };
  const epsilon = 1e-10;
  if (day.before <= epsilon) {
    const waiting = checks.get("wait") === false;
    const wmaBlocked = checks.get("wma-entry") === false;
    if (day.signal === "increase") {
      note(copy.strategyBuy, day.target > epsilon ? [] : [
        ...(waiting ? [copy.blockers.wait] : []),
        ...(wmaBlocked ? [copy.blockers.wma] : []),
        ...(checks.get("sma200-first-entry") === false ? [copy.blockers.weakFirstEntry] : []),
        ...(checks.get("skew-ig-stress") === false ? [copy.blockers.skewIgStress] : []),
      ]);
    }
    for (const key of ["engulf", "ema-turn", "rebound", "recovery", "shape-e"] as const) {
      if (!checks.get(key) && day.entry !== key) continue;
      if (day.entry === key) {
        note(copy.entry[key], []);
        continue;
      }
      const reasons = [];
      if (waiting && (key !== "engulf" || !checks.get("engulf-wait"))) reasons.push(copy.blockers.wait);
      if (wmaBlocked && (key === "ema-turn" || key === "rebound" || key === "shape-e")) reasons.push(copy.blockers.wma);
      if (checks.get("no-pending") === false && (key === "engulf" || key === "rebound" || key === "shape-e")) {
        reasons.push(copy.blockers.pending);
      }
      if (day.signal !== "none" && (key !== "engulf" || day.signal !== "reduce")) reasons.push(copy.blockers.original);
      if (!reasons.length && day.entry) reasons.push(copy.blockers.otherEntry);
      note(copy.entry[key], reasons);
    }
    return { matched, blocked, label: copy.entryMatches };
  }

  if (day.exit === "early-stop" || checks.get("stop-window") && checks.get("stop-loss")) {
    note(zhCN.positionOverlay.earlyStop, []);
  }
  if (day.exit === "atr-shock" || checks.get("atr-shock")) note(zhCN.positionOverlay.atrShock, []);
  const ordinary = (name: string, target: number, veto?: string) => {
    const reasons = [];
    if (!day.exit && day.target > target + epsilon) {
      if (veto) reasons.push(veto);
      else {
        if (checks.get("hold-clear") === false) reasons.push(copy.blockers.hold);
        if (target <= epsilon) {
          if (checks.get("slope-clear") === false) reasons.push(copy.blockers.clearSlope);
          if (checks.get("range-clear") === false) reasons.push(copy.blockers.range);
        } else if (checks.get("slope-reduce") === false) reasons.push(copy.blockers.reduceSlope);
      }
    }
    note(name, reasons);
  };
  const strategyExit = day.signal === "reduce" && day.signalTarget !== undefined && day.signalTarget < day.before - epsilon;
  if (strategyExit) {
    const target = day.signalTarget!;
    ordinary(target <= epsilon ? copy.strategyClear : copy.strategyReduce, target);
  }
  const shapeExit = checks.get("shape-exit") === true;
  if (shapeExit) ordinary(copy.checks["shape-exit"], 0, day.signal === "increase" ? copy.blockers.original : undefined);
  const pending = day.pendingBefore ?? (!strategyExit && !shapeExit ? day.pending : null);
  if (pending !== null && pending < day.before - epsilon &&
    !(strategyExit && day.signalTarget === pending) && !(shapeExit && pending <= epsilon)) {
    ordinary(pending <= epsilon ? copy.pendingClear : copy.pendingReduce, pending,
      day.signal === "increase" ? copy.blockers.canceled : undefined);
  }
  return { matched, blocked, label: copy.exitMatches };
}

export function formatCandleTooltip(
  date: string, bar: Pick<MarketBar, "open" | "close">, items: readonly PriceTooltipItem[],
  labels: Pick<PriceChartProps["labels"], "close" | "volume">, day?: StrategyCycleDayDiagnostic,
  hasDiagnostics = false,
): string {
  const copy = zhCN.chart.candleTooltip;
  const escape = (value: string) => value.replace(/[&<>"']/g, character =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
  const row = (label: string, value: string) => `<div><strong>${escape(label)}</strong> ${escape(value)}</div>`;
  const rows = [`<div><strong>${escape(date)}</strong></div>`,
    row(copy.open, formatPriceChartTooltipValue(bar.open)), row(labels.close, formatPriceChartTooltipValue(bar.close))];
  for (const item of items) {
    if (!item.seriesName || item.seriesName === labels.volume || item.seriesName === labels.close ||
      item.seriesType === "candlestick" || item.seriesType === "scatter" || item.value == null) continue;
    if (item.seriesId === RSI10_PRICE_SPEED_SERIES_ID && typeof item.value === "number" && Number.isFinite(item.value)) {
      const value = item.value;
      const speed = copy.rsi10PriceSpeed;
      const direction = value > 0 ? speed.rising : speed.falling;
      const magnitude = Math.abs(value);
      const leader = magnitude > 1 ? speed.rsiLeads : magnitude < 1 ? speed.priceLeads : speed.equal;
      rows.push(row(item.seriesName, `${value > 0 ? "+" : ""}${value.toFixed(2)} · ${direction} · ${leader}`));
      continue;
    }
    rows.push(row(item.seriesName, formatPriceChartTooltipValue(item.value)));
  }
  if (day) {
    const percent = (allocation: number) => `${Math.round(allocation * 100)}%`;
    const reason = day.exit === "early-stop" ? zhCN.positionOverlay.earlyStop : day.exit === "atr-shock"
      ? zhCN.positionOverlay.atrShock : day.entry ? copy.entry[day.entry] : "";
    const allocation = day.before === day.target ? percent(day.target) : `${percent(day.before)} → ${percent(day.target)}`;
    rows.push(
      row(copy.screen, day.winner === undefined ? copy.skipped : `${copy.screened} · ${day.winner}`),
    );
    if (day.winner !== undefined || day.signal !== "none") {
      rows.push(row(copy.signal, `${copy.signals[day.signal]}${day.signalTarget === undefined ? "" : ` · ${percent(day.signalTarget)}`}`));
    }
    rows.push(row(copy.outcome, reason ? `${allocation} · ${reason}` : allocation));
    if (day.before > 1e-10 && day.pending !== null) rows.push(row(copy.pending, percent(day.pending)));
    const rules = candleRuleSummary(day);
    if (rules.matched.length) rows.push(row(rules.label, rules.matched.join("、")));
    if (rules.blocked.length) rows.push(row(copy.blocked, rules.blocked.join("；")));
  } else if (hasDiagnostics) rows.push(row(copy.screen, copy.noDiagnostic));
  return rows.join("");
}

function formatVolumeTooltipValue(value: unknown): string {
  const numericValue = Number(value);
  return Number.isFinite(numericValue)
    ? compactFormatter.format(numericValue)
    : "—";
}

interface TradeMarkerLabels {
  openPosition: string;
  carryPosition: string;
  closePosition: string;
  earlyStop?: string;
  atrShock?: string;
  rangeExit: string;
  shortBuy: string;
  shortSell: string;
  increasePosition?: string;
  reducePosition?: string;
}

function allocationMarkerLabel(
  marker: TradeMarker,
  labels: TradeMarkerLabels,
  fallback: string,
): string {
  if (marker.riskExitReason) {
    return (marker.riskExitReason === "early-stop" ? labels.earlyStop : labels.atrShock) ?? labels.closePosition;
  }
  const actionLabels = {
    open: labels.openPosition,
    carry: labels.carryPosition,
    "short-buy": labels.shortBuy,
    "short-sell": labels.shortSell,
    increase: labels.increasePosition ?? labels.shortBuy,
    reduce: labels.reducePosition ?? labels.shortSell,
    close: labels.closePosition,
  } as const;
  return marker.action ? actionLabels[marker.action] : fallback;
}

export function buildTradeMarkerSeries(
  trades: BacktestTrade[],
  labels: TradeMarkerLabels,
): SeriesOption[] {
  const tradeMarkers = buildTradeMarkers(trades);
  return buildTradeMarkerSeriesFromMarkers(tradeMarkers, labels);
}

export function buildTradeMarkerSeriesFromMarkers(
  tradeMarkers: TradeMarkers,
  labels: TradeMarkerLabels,
  bars: readonly MarketBar[] = [],
  interval: Extract<MarketInterval, "1d" | "1m"> = "1d",
): SeriesOption[] {
  const barByTime = new Map(bars.map((bar) => [bar.time, bar]));
  return [
    {
      name: labels.openPosition,
      type: "scatter",
      data: tradeMarkers.buys.map((marker) => {
        const label = allocationMarkerLabel(
          marker,
          labels,
          labels.openPosition,
        );
        const bar = barByTime.get(marker.time);
        const markerTime = bar
          ? formatPriceChartTime(bar, interval)
          : marker.time;
        return {
          name: label,
          value: [markerTime, bar?.low ?? marker.price],
          tradePrice: marker.price,
          label: { formatter: label },
        };
      }),
      symbol: "triangle",
      symbolSize: 14,
      symbolOffset: [0, 16],
      silent: true,
      clip: false,
      tooltip: { show: false },
      itemStyle: {
        color: colors.tradeBuy,
        borderColor: colors.tradeBuyText,
        borderWidth: 1.5,
      },
      label: {
        show: true,
        formatter: "{b}",
        position: "bottom",
        distance: 3,
        color: colors.tradeBuyText,
        backgroundColor: colors.tradeLabelBackground,
        borderRadius: 3,
        padding: [2, 4],
        fontSize: 10,
        fontWeight: 700,
      },
      z: 20,
    },
    {
      name: labels.closePosition,
      type: "scatter",
      data: tradeMarkers.sells.map((marker) => {
        const label = allocationMarkerLabel(
          marker,
          labels,
          labels.closePosition,
        );
        const bar = barByTime.get(marker.time);
        const markerTime = bar
          ? formatPriceChartTime(bar, interval)
          : marker.time;
        return {
          name: label,
          value: [markerTime, bar?.high ?? marker.price],
          tradePrice: marker.price,
          label: { formatter: label },
        };
      }),
      symbol: "triangle",
      symbolRotate: 180,
      symbolSize: 14,
      symbolOffset: [0, -16],
      silent: true,
      clip: false,
      tooltip: { show: false },
      itemStyle: {
        color: colors.tradeSell,
        borderColor: colors.tradeSellText,
        borderWidth: 1.5,
      },
      label: {
        show: true,
        formatter: "{b}",
        position: "top",
        distance: 3,
        color: colors.tradeSellText,
        backgroundColor: colors.tradeLabelBackground,
        borderRadius: 3,
        padding: [2, 4],
        fontSize: 10,
        fontWeight: 700,
      },
      z: 20,
    },
    {
      name: labels.rangeExit,
      type: "scatter",
      data: tradeMarkers.rangeExits.map((marker) => {
        const bar = barByTime.get(marker.time);
        const markerTime = bar
          ? formatPriceChartTime(bar, interval)
          : marker.time;
        return {
          value: [markerTime, bar?.high ?? marker.price],
          tradePrice: marker.price,
        };
      }),
      symbol: "diamond",
      symbolSize: 10,
      symbolOffset: [0, -14],
      silent: true,
      clip: false,
      tooltip: { show: false },
      itemStyle: {
        color: colors.rangeExit,
        borderColor: "#e2e8f0",
        borderWidth: 1,
      },
      label: {
        show: true,
        formatter: labels.rangeExit,
        position: "top",
        distance: 3,
        color: colors.rangeExit,
        fontSize: 10,
        fontWeight: 650,
      },
      z: 19,
    },
  ];
}

export function buildIndicatorSeries(
  bars: MarketBar[],
  indicator: IndicatorId,
  inputParameters: IndicatorParameters,
  labels: Record<string, string>,
  xAxisIndex: number,
  yAxisIndex: number,
  bollingerVisible = false,
  contextPeriod?: 20 | 60 | 200,
  includeLatestBar = true,
): SeriesOption[] {
  const parameters = {
    ...getDefaultIndicatorParameters(indicator),
    ...inputParameters,
  };
  const closes = bars.map((bar) => bar.close);
  if (indicator === "biasContext" || indicator === "smaSlopeContext") {
    const curves = buildRawWeeklyContext(bars);
    const values = indicator === "biasContext" ? curves.bias : curves.slope;
    const palette = [colors.cyan, colors.amber, colors.violet];
    return values.flatMap((data, index) => {
      if (contextPeriod !== undefined && CONTEXT_PERIODS[index] !== contextPeriod) return [];
      const axisOffset = contextPeriod === undefined ? index : 0;
      const name = `${labels[indicator] ?? indicator} ${WEEKLY_CONTEXT_PERIODS[index]}${zhCN.marketContext.weekUnit}`;
      const unit = indicator === "biasContext" ? "%" : zhCN.marketContext.slopeUnit;
      const rawLine = lineSeries(`${name} ${zhCN.marketContext.raw} (${unit})`, data, colors.muted, xAxisIndex + axisOffset, yAxisIndex + axisOffset);
      const smoothLine = lineSeries(`${name} ${zhCN.marketContext.smooth} (${unit})`, smoothWeeklyContext(data), palette[index], xAxisIndex + axisOffset, yAxisIndex + axisOffset);
      const lines = [rawLine, smoothLine];
      if (indicator === "biasContext") {
        const quantiles = buildContextQuantiles(bars.map((bar) => bar.time), data);
        quantiles.forEach((quantile, slot) => {
          const color = slot === 0 || slot === 3 ? "#e78383" : "#bfa26a";
          lines.push({ ...lineSeries(`${name} P${Math.round(CONTEXT_QUANTILES[slot] * 100)}`, quantile, color, xAxisIndex + axisOffset, yAxisIndex + axisOffset),
            lineStyle: { width: 1, color, type: slot === 0 || slot === 3 ? "dashed" : "dotted" } });
        });
      }
      return lines.map((line) => ({ ...line, tooltip: { valueFormatter: (value: unknown) => value == null ? "—" : Number(value).toFixed(3) } }));
    });
  }
  const indicatorLine = (
    name: string,
    data: NumericSeries | number[],
    color: string,
  ): SeriesOption => {
    const series = lineSeries(name, data, color, xAxisIndex, yAxisIndex);
    return (indicator === "sma" || indicator === "ema" || indicator === "wma") && bollingerVisible
      ? { ...series, lineStyle: { width: 2, color, type: "dashed" } }
      : series;
  };
  const indicatorWithQuantiles = (
    name: string,
    data: NumericSeries,
    color: string,
  ): SeriesOption[] => {
    const lines: SeriesOption[] = [indicatorLine(name, data, color)];
    if (
      bars.length >= 253 &&
      bars.length <= 10_000 &&
      bars.every((bar, index) => /^\d{4}-\d{2}-\d{2}$/.test(bar.time) && (index === 0 || bar.time > bars[index - 1]!.time))
    ) {
      const quantiles = buildContextQuantiles(bars.map((bar) => bar.time), data);
      const masked = quantiles.map((series) =>
        series.map((value, index) => (data[index] === null ? null : value)),
      );
      if (masked.some((series) => series.some((value) => value !== null))) {
        masked.forEach((quantile, slot) => {
          const qColor = slot === 0 || slot === 3 ? "#e78383" : "#bfa26a";
          lines.push({
            ...lineSeries(`${name} P${Math.round(CONTEXT_QUANTILES[slot] * 100)}`, quantile, qColor, xAxisIndex, yAxisIndex),
            lineStyle: { width: 1, color: qColor, type: slot === 0 || slot === 3 ? "dashed" : "dotted" },
          });
        });
      }
    }
    return lines;
  };
  const configuredName = (
    name: string,
    ...values: number[]
  ) => `${name} (${values.join("/")})`;
  const markerSeries = (
    name: string,
    data: NumericSeries,
    color: string,
    symbolRotate: number,
    symbolOffset: [number, number],
  ): SeriesOption => ({
    name,
    type: "scatter",
    data,
    xAxisIndex,
    yAxisIndex,
    symbol: "triangle",
    symbolRotate,
    symbolSize: 10,
    symbolOffset,
    silent: true,
    itemStyle: { color },
    tooltip: { valueFormatter: formatPriceChartTooltipValue },
    z: 12,
  });
  const movingAveragePair = (
    name: string,
    fastName: string,
    slowName: string,
    calculate: (period: number) => NumericSeries,
    slowColor: string,
    fastColor = colors.cyan,
  ) => {
    const fastData = calculate(parameters.fast);
    if (parameters.fast === parameters.slow) {
      return [
        indicatorLine(
          configuredName(name, parameters.fast),
          fastData,
          fastColor,
        ),
      ];
    }
    return [
      indicatorLine(
        configuredName(fastName, parameters.fast),
        fastData,
        fastColor,
      ),
      indicatorLine(
        configuredName(slowName, parameters.slow),
        calculate(parameters.slow),
        slowColor,
      ),
    ];
  };

  if (indicator === "sma") {
    return movingAveragePair(
      labels.sma,
      labels.smaFast,
      labels.smaSlow,
      (period) => sma(closes, period),
      "#FDD835",
      "#00BCD4",
    );
  }
  if (indicator === "ema") {
    return movingAveragePair(
      labels.ema,
      labels.emaFast,
      labels.emaSlow,
      (period) => ema(closes, period),
      colors.violet,
    );
  }
  if (indicator === "wma") {
    return movingAveragePair(
      labels.wma,
      labels.wmaFast,
      labels.wmaSlow,
      (period) => wma(closes, period),
      colors.amber,
    );
  }
  if (indicator === "dema") {
    return movingAveragePair(
      labels.dema,
      labels.demaFast,
      labels.demaSlow,
      (period) => dema(closes, period),
      colors.violet,
    );
  }
  if (indicator === "bollinger") {
    const bands = bollingerBands(
      closes,
      parameters.period,
      parameters.width,
    );
    const configuredLabels = {
      middle: configuredName(
        labels.bollMiddle,
        parameters.period,
        parameters.width,
      ),
      upper: configuredName(
        labels.bollUpper,
        parameters.period,
        parameters.width,
      ),
      lower: configuredName(
        labels.bollLower,
        parameters.period,
        parameters.width,
      ),
    };
    return [
      indicatorLine(configuredLabels.middle, bands.middle, "#FF9800"),
      indicatorLine(configuredLabels.upper, bands.upper, "#2196F3"),
      indicatorLine(configuredLabels.lower, bands.lower, "#2196F3"),
    ];
  }
  if (indicator === "vwap") {
    return [indicatorLine(labels.vwap, vwap(bars), colors.amber)];
  }
  if (indicator === "supertrend") {
    const values = supertrend(
      bars,
      parameters.period,
      parameters.multiplier,
    );
    return [
      indicatorLine(
        configuredName(
          labels.supertrend,
          parameters.period,
          parameters.multiplier,
        ),
        values.trend,
        colors.up,
      ),
    ];
  }
  if (indicator === "ichimoku") {
    const values = ichimoku(
      bars,
      parameters.conversionPeriod,
      parameters.basePeriod,
      parameters.spanPeriod,
    );
    const ichimokuName = (name: string) =>
      configuredName(
        name,
        parameters.conversionPeriod,
        parameters.basePeriod,
        parameters.spanPeriod,
      );
    return [
      indicatorLine(
        ichimokuName(labels.ichimokuConversion),
        values.conversion,
        colors.cyan,
      ),
      indicatorLine(
        ichimokuName(labels.ichimokuBase),
        values.base,
        colors.amber,
      ),
      indicatorLine(
        ichimokuName(labels.ichimokuSpanA),
        values.spanA,
        colors.up,
      ),
      indicatorLine(
        ichimokuName(labels.ichimokuSpanB),
        values.spanB,
        colors.down,
      ),
    ];
  }
  if (indicator === "supportResistanceBreaks") {
    const values = supportResistanceBreaks(
      bars,
      parameters.leftBars,
      parameters.rightBars,
      parameters.volumeThreshold,
    );
    const pivotName = (name: string) =>
      configuredName(
        name,
        parameters.leftBars,
        parameters.rightBars,
        parameters.volumeThreshold,
      );
    // Backpaint levels for visual context only; signals retain causal dates.
    const displayOffset = Math.max(1, Math.floor(parameters.rightBars ?? 15));
    const displayLevels = (levels: NumericSeries): NumericSeries => {
      const segments = breakLineAtValueChanges(levels);
      return segments.map((_, index) => segments[index + displayOffset] ?? null);
    };
    return [
      indicatorLine(
        pivotName(labels.supportLevel),
        displayLevels(values.support),
        colors.up,
      ),
      indicatorLine(
        pivotName(labels.resistanceLevel),
        displayLevels(values.resistance),
        colors.down,
      ),
      markerSeries(
        pivotName(labels.bullishBreak),
        values.bullishBreaks,
        colors.up,
        0,
        [0, 8],
      ),
      markerSeries(
        pivotName(labels.bearishBreak),
        values.bearishBreaks,
        colors.down,
        180,
        [0, -8],
      ),
      markerSeries(
        pivotName(labels.bullishWick),
        values.bullishWicks,
        colors.cyan,
        0,
        [0, 8],
      ),
      markerSeries(
        pivotName(labels.bearishWick),
        values.bearishWicks,
        "#7f1d1d",
        180,
        [0, -8],
      ),
    ];
  }
  if (indicator === "adaptiveRegressionBreakout") {
    const values = adaptiveRegressionBreakout(
      bars,
      parameters.regressionPeriod,
      parameters.deviationMultiplier,
      parameters.squeezeLookback,
      parameters.squeezeThreshold,
    );
    const name = (label: string) =>
      configuredName(
        label,
        parameters.regressionPeriod,
        parameters.deviationMultiplier,
      );
    return [
      indicatorLine(name(labels.adaptiveRegression), values.basis, colors.amber),
      indicatorLine(name(labels.adaptiveRegressionUpper), values.upper, colors.cyan),
      indicatorLine(name(labels.adaptiveRegressionLower), values.lower, colors.violet),
      markerSeries(labels.adaptiveBullishBreak, values.bullishBreaks, colors.up, 0, [0, 8]),
      markerSeries(labels.adaptiveBearishBreak, values.bearishBreaks, colors.down, 180, [0, -8]),
    ];
  }
  if (indicator === "autoAtrTrendTracker") {
    const values = autoAtrTrendTracker(
      bars,
      parameters.atrPeriod,
      parameters.spikeMultiplier,
      parameters.trailingMultiplier,
    );
    return [
      indicatorLine(
        configuredName(labels.autoAtrTrail, parameters.atrPeriod, parameters.spikeMultiplier, parameters.trailingMultiplier),
        values.trailingStop,
        colors.amber,
      ),
      markerSeries(labels.autoAtrBullishSpike, values.bullishSpikes, colors.up, 0, [0, 8]),
      markerSeries(labels.autoAtrBearishSpike, values.bearishSpikes, colors.down, 180, [0, -8]),
    ];
  }
  if (indicator === "fractionalEmaKalman") {
    const values = fractionalEmaKalman(
      bars,
      parameters.factor,
      parameters.secondFactor,
      parameters.rPeriod,
      parameters.baseQ,
      parameters.fastQ,
      parameters.gateMultiplier,
    );
    return [
      indicatorLine(labels.kalmanBaseline, values.baseline, colors.violet),
      indicatorLine(labels.kalmanFast, values.fast, colors.cyan),
    ];
  }
  if (indicator === "nadarayaWatsonTrend") {
    const values = nadarayaWatsonTrend(
      closes,
      parameters.lookback,
      parameters.bandwidth,
      parameters.bandwidthMultiplier,
      parameters.bandMultiplier,
    );
    return [
      indicatorLine(labels.nadarayaWatsonTrend, values.trend, colors.up),
      indicatorLine(labels.nadarayaWatsonUpper, values.upper, colors.cyan),
      indicatorLine(labels.nadarayaWatsonLower, values.lower, colors.violet),
    ];
  }
  if (indicator === "rsiDivergenceEngine") {
    const values = rsiDivergenceEngine(
      bars,
      parameters.period,
      parameters.leftBars,
      parameters.rightBars,
    );
    return [
      indicatorLine(configuredName(labels.rsiDivergence, parameters.period), values.value, colors.violet),
      markerSeries(labels.rsiBullishDivergence, values.bullish, colors.up, 0, [0, 6]),
      markerSeries(labels.rsiBearishDivergence, values.bearish, colors.down, 180, [0, -6]),
    ];
  }
  if (indicator === "squeezeMomentum") {
    const values = squeezeMomentum(
      bars,
      parameters.bbPeriod,
      parameters.bbMultiplier,
      parameters.kcPeriod,
      parameters.kcMultiplier,
    );
    return [
      {
        name: labels.squeezeMomentum,
        type: "bar",
        data: values.momentum.map((value, index) => ({
          value,
          itemStyle: {
            color: value !== null && value >= 0
              ? value >= (values.momentum[index - 1] ?? value) ? colors.up : "#15803d"
              : value !== null && value < (values.momentum[index - 1] ?? value) ? colors.down : "#991b1b",
          },
        })),
        xAxisIndex,
        yAxisIndex,
        barMaxWidth: 5,
        tooltip: { valueFormatter: formatPriceChartTooltipValue },
      },
    ];
  }
  if (indicator === "supportResistanceSignals") {
    const values = supportResistanceSignals(
      bars,
      parameters.detectionPeriod,
      parameters.margin,
    );
    return [
      indicatorLine(labels.communitySupport, breakLineAtValueChanges(values.support), colors.supportLevel),
      indicatorLine(labels.communitySupportZone, breakLineAtValueChanges(values.supportZoneUpper), colors.cyan),
      indicatorLine(labels.communityResistance, breakLineAtValueChanges(values.resistance), colors.down),
      indicatorLine(labels.communityResistanceZone, breakLineAtValueChanges(values.resistanceZoneLower), colors.violet),
      markerSeries(labels.communityBullishBreak, values.bullishBreaks, colors.up, 0, [0, 8]),
      markerSeries(labels.communityBearishBreak, values.bearishBreaks, colors.down, 180, [0, -8]),
    ];
  }
  if (indicator === "trendlineBreaks") {
    const values = trendlineBreaks(
      bars,
      parameters.swingPeriod,
      parameters.slopeMultiplier,
    );
    return [
      indicatorLine(labels.trendlineUpper, values.upper, colors.cyan),
      indicatorLine(labels.trendlineLower, values.lower, colors.down),
      markerSeries(labels.trendlineBullishBreak, values.bullishBreaks, colors.up, 0, [0, 8]),
      markerSeries(labels.trendlineBearishBreak, values.bearishBreaks, colors.down, 180, [0, -8]),
    ];
  }
  if (indicator === "waveTrend") {
    const values = waveTrend(
      bars,
      parameters.channelPeriod,
      parameters.averagePeriod,
    );
    return [
      indicatorLine(labels.waveTrendOne, values.wt1, colors.up),
      indicatorLine(labels.waveTrendTwo, values.wt2, colors.down),
      indicatorLine(labels.waveTrendDifference, values.difference, colors.cyan),
    ];
  }
  if (indicator === "keltnerChannels") {
    const values = keltnerChannels(
      bars,
      parameters.period,
      parameters.multiplier,
    );
    const name = (label: string) =>
      configuredName(label, parameters.period, parameters.multiplier);
    return [
      indicatorLine(name(labels.keltnerMiddle), values.basis, colors.amber),
      indicatorLine(name(labels.keltnerUpper), values.upper, colors.down),
      indicatorLine(name(labels.keltnerLower), values.lower, colors.up),
    ];
  }
  if (indicator === "donchianChannels") {
    const values = donchianChannels(bars, parameters.period);
    const name = (label: string) => configuredName(label, parameters.period);
    return [
      indicatorLine(name(labels.donchianMiddle), values.middle, colors.amber),
      indicatorLine(name(labels.donchianUpper), values.upper, colors.down),
      indicatorLine(name(labels.donchianLower), values.lower, colors.up),
    ];
  }
  if (indicator === "choppinessIndex") {
    return [
      indicatorLine(
        configuredName(labels.choppinessIndex, parameters.period),
        choppinessIndex(bars, parameters.period),
        colors.violet,
      ),
    ];
  }
  if (indicator === "aroon") {
    const values = aroon(bars, parameters.period);
    return [
      indicatorLine(
        configuredName(labels.aroonUp, parameters.period),
        values.up,
        colors.up,
      ),
      indicatorLine(
        configuredName(labels.aroonDown, parameters.period),
        values.down,
        colors.down,
      ),
    ];
  }
  if (indicator === "trix") {
    const values = trix(bars, parameters.period, parameters.signalPeriod);
    const name = (label: string) =>
      configuredName(label, parameters.period, parameters.signalPeriod);
    return [
      indicatorLine(name(labels.trix), values.value, colors.cyan),
      indicatorLine(name(labels.trixSignal), values.signal, colors.down),
    ];
  }
  if (indicator === "halfTrend") {
    const values = halfTrend(bars, parameters.amplitude, parameters.channelDeviation);
    return [
      indicatorLine(labels.halfTrend, values.line, colors.cyan),
      indicatorLine(labels.halfTrendAtrHigh, values.atrHigh, colors.muted),
      indicatorLine(labels.halfTrendAtrLow, values.atrLow, colors.muted),
      markerSeries(labels.halfTrendBullish, values.bullishTurns, colors.up, 0, [0, 8]),
      markerSeries(labels.halfTrendBearish, values.bearishTurns, colors.down, 180, [0, -8]),
    ];
  }
  if (indicator === "qqeMod") {
    const values = qqeMod(
      bars,
      parameters.rsiPeriod,
      parameters.smoothingPeriod,
      parameters.primaryMultiplier,
      parameters.secondaryMultiplier,
      parameters.bollingerPeriod,
      parameters.bollingerMultiplier,
    );
    return [
      indicatorLine(labels.qqePrimary, values.primary, colors.cyan),
      indicatorLine(labels.qqeSecondary, values.secondary, colors.violet),
      indicatorLine(labels.qqeUpper, values.upper, colors.up),
      indicatorLine(labels.qqeLower, values.lower, colors.down),
    ];
  }
  if (indicator === "schaffTrendCycle") {
    const values = schaffTrendCycle(
      bars,
      parameters.cyclePeriod,
      parameters.fastPeriod,
      parameters.slowPeriod,
      parameters.smoothingFactor,
    );
    return [indicatorLine(labels.schaffTrendCycle, values.value, colors.amber)];
  }
  if (indicator === "sessionVolumeProfile") {
    const values = sessionVolumeProfile(bars, parameters.rows, parameters.valueAreaPercent);
    const maximumVolume = Math.max(...values.bins.map((bin) => bin.volume), 1);
    return [
      indicatorLine(labels.volumeProfilePoc, values.poc, colors.amber),
      indicatorLine(labels.volumeProfileVah, values.vah, colors.up),
      indicatorLine(labels.volumeProfileVal, values.val, colors.down),
      {
        name: labels.sessionVolumeProfile,
        type: "scatter",
        data: values.bins.map((bin) => ({
          value: [Math.max(0, bars.length - 1), bin.price, bin.volume],
          symbolSize: [Math.max(3, (bin.volume / maximumVolume) * 70), 5],
          itemStyle: {
            color: bin.isPointOfControl
              ? "rgba(251,191,36,.85)"
              : bin.inValueArea
                ? "rgba(34,211,238,.48)"
                : "rgba(100,116,139,.32)",
          },
        })),
        symbol: "rect",
        symbolOffset: [-35, 0],
        xAxisIndex,
        yAxisIndex,
        emphasis: { disabled: true },
      } as SeriesOption,
    ];
  }
  if (indicator === "anchoredVwap") {
    return [
      indicatorLine(
        labels.anchoredVwap,
        anchoredVwap(bars, parameters.anchorTimestamp),
        colors.violet,
      ),
    ];
  }
  if (indicator === "rsi") {
    return indicatorWithQuantiles(
      configuredName(labels.rsi, parameters.period),
      rsi(closes, parameters.period),
      colors.violet,
    );
  }
  if (indicator === "rsi10PriceSpeed") {
    const values = rsi10PriceSpeedRatio(includeLatestBar ? closes : closes.slice(0, -1), parameters.speedWindow);
    if (!includeLatestBar && closes.length) values.push(null);
    return [{
      id: RSI10_PRICE_SPEED_SERIES_ID,
      name: configuredName(labels.rsi10PriceSpeed, parameters.speedWindow),
      type: "bar",
      data: values.map((value) => value == null ? null : ({
        value,
        itemStyle: { color: value >= 0 ? colors.up : colors.down, opacity: Math.abs(value) > 1 ? 0.8 : 0.45 },
      })),
      xAxisIndex,
      yAxisIndex,
      barMaxWidth: 6,
      markLine: {
        silent: true,
        symbol: "none",
        label: { show: true, position: "insideEnd" },
        lineStyle: { color: colors.muted, type: "dashed" },
        data: [{ yAxis: -1 }, { yAxis: 1 }],
      },
    }];
  }
  if (indicator === "macd") {
    const values = macd(
      closes,
      parameters.fast,
      parameters.slow,
      parameters.signal,
    );
    const macdName = (name: string) =>
      configuredName(
        name,
        parameters.fast,
        parameters.slow,
        parameters.signal,
      );
    return [
      indicatorLine(macdName(labels.macdLine), values.line, colors.cyan),
      indicatorLine(
        macdName(labels.macdSignal),
        values.signal,
        colors.amber,
      ),
      {
        name: macdName(labels.macdHistogram),
        type: "bar",
        data: values.histogram.map((value) => ({
          value,
          itemStyle: {
            color:
              (value ?? 0) >= 0
                ? "rgba(34,197,94,.62)"
                : "rgba(239,83,80,.62)",
          },
        })),
        xAxisIndex,
        yAxisIndex,
        barMaxWidth: 5,
        tooltip: { valueFormatter: formatPriceChartTooltipValue },
      },
    ];
  }
  if (indicator === "kdj") {
    const values = kdj(
      bars,
      parameters.period,
      parameters.smoothK,
      parameters.smoothD,
    );
    const kdjName = (name: string) =>
      configuredName(
        name,
        parameters.period,
        parameters.smoothK,
        parameters.smoothD,
      );
    return [
      indicatorLine(
        kdjName(labels.kdjK),
        values.k,
        colors.cyan,
      ),
      indicatorLine(
        kdjName(labels.kdjD),
        values.d,
        colors.amber,
      ),
      indicatorLine(
        kdjName(labels.kdjJ),
        values.j,
        colors.violet,
      ),
    ];
  }
  if (indicator === "stochasticRsi") {
    const values = stochasticRsi(
      closes,
      parameters.rsiPeriod,
      parameters.stochasticPeriod,
      parameters.smoothPeriod,
    );
    const stochasticRsiName = (name: string) =>
      configuredName(
        name,
        parameters.rsiPeriod,
        parameters.stochasticPeriod,
        parameters.smoothPeriod,
      );
    return [
      indicatorLine(
        stochasticRsiName(labels.stochRsiK),
        values.k,
        colors.cyan,
      ),
      indicatorLine(
        stochasticRsiName(labels.stochRsiD),
        values.d,
        colors.amber,
      ),
    ];
  }
  if (indicator === "cci") {
    return indicatorWithQuantiles(
      configuredName(labels.cci, parameters.period),
      cci(bars, parameters.period),
      colors.violet,
    );
  }
  if (indicator === "williamsR") {
    return indicatorWithQuantiles(
      configuredName(labels.williamsR, parameters.period),
      williamsR(bars, parameters.period),
      colors.cyan,
    );
  }
  if (indicator === "adx") {
    const values = adx(bars, parameters.period);
    return [
      indicatorLine(
        configuredName(labels.adx, parameters.period),
        values.adx,
        colors.violet,
      ),
      indicatorLine(
        configuredName(labels.plusDi, parameters.period),
        values.plusDi,
        colors.up,
      ),
      indicatorLine(
        configuredName(labels.minusDi, parameters.period),
        values.minusDi,
        colors.down,
      ),
    ];
  }
  if (indicator === "roc") {
    return indicatorWithQuantiles(
      configuredName(labels.roc, parameters.period),
      roc(closes, parameters.period),
      colors.amber,
    );
  }
  if (indicator === "mfi") {
    return indicatorWithQuantiles(
      configuredName(labels.mfi, parameters.period),
      mfi(bars, parameters.period),
      colors.violet,
    );
  }
  if (indicator === "cmf") {
    return indicatorWithQuantiles(
      configuredName(labels.cmf, parameters.period),
      cmf(bars, parameters.period),
      colors.cyan,
    );
  }
  if (indicator === "atr") {
    return indicatorWithQuantiles(
      configuredName(labels.atr, parameters.period),
      atr(bars, parameters.period),
      colors.amber,
    );
  }
  if (indicator === "obv") {
    return [indicatorLine(labels.obv, obv(bars), colors.cyan)];
  }
  return [];
}

export function buildStrategyLineSeries(
  lines: StrategyPriceLine[],
  labels: StrategyLineLabels,
): SeriesOption[] {
  return lines
    .filter((line) =>
      line.data.some(
        (value) => value !== null && Number.isFinite(value),
      ),
    )
    .map((line) => {
      const color = strategyRoleColors[line.role];
      const actionRole =
        line.role === "entry" || line.role === "exit"
          ? labels.actionRoles?.[line.role]
          : undefined;
      return {
        id: line.id,
        name:
          actionRole ?? `${labels.prefix} · ${labels.roles[line.role]}`,
        type: "line",
        data: line.data,
        xAxisIndex: 0,
        yAxisIndex: 0,
        showSymbol: false,
        connectNulls: false,
        smooth: false,
        lineStyle: {
          width: 1.5,
          type: "dashed",
          color,
        },
        itemStyle: { color },
        emphasis: { disabled: true },
        tooltip: { valueFormatter: formatPriceChartTooltipValue },
        silent: true,
        z: 8,
      };
    });
}

const baseChartHeight = 596;
const paneChartHeight = 150;
const legendTop = 4;
const priceGridTop = 54;

export function buildPriceChartLegend(series: SeriesOption[] = []): LegendComponentOption {
  return {
    type: "scroll",
    top: legendTop,
    left: 8,
    right: 8,
    textStyle: { color: "#8ea099", fontSize: 10 },
    itemWidth: 28,
    itemHeight: 10,
    symbolKeepAspect: true,
    ...(series.length ? { data: series.map((item) => {
      if (item.type !== "scatter") return { name: String(item.name ?? "") };
      const icon = item.symbol === "triangle"
        ? item.symbolRotate === 180
          ? "path://M0,0 L10,0 L5,10 Z"
          : "path://M5,0 L10,10 L0,10 Z"
        : item.symbol === "diamond" ? "path://M5,0 L10,5 L5,10 L0,5 Z" : undefined;
      return { name: String(item.name ?? ""), ...(icon ? { icon, symbolKeepAspect: true } : {}) };
    }) } : {}),
    pageIconColor: "#22c55e",
    pageIconInactiveColor: "#42534d",
    pageTextStyle: { color: "#8ea099", fontSize: 10 },
    selectedMode: false,
  };
}

export function buildPriceChartLegends(series: SeriesOption[], grids: GridComponentOption[]): LegendComponentOption[] {
  const axisIndex = (item: SeriesOption) => "xAxisIndex" in item ? item.xAxisIndex ?? 0 : 0;
  return [
    buildPriceChartLegend(series.filter((item) => Number(axisIndex(item)) < 2)),
    ...grids.slice(2).map((grid, index) => ({
      ...buildPriceChartLegend(series.filter((item) => axisIndex(item) === index + 2)),
      top: Number(grid.top) - 24,
      right: 62,
    })),
  ];
}

export function buildPriceChartLayout(
  times: string[],
  paneCount: number,
  priceAxisPrecision: 0 | 2 = 0,
) {
  const normalizedPaneCount = Math.max(0, Math.floor(paneCount));
  const grids: GridComponentOption[] = [
    { left: 12, right: 62, top: priceGridTop, height: 335 },
    { left: 12, right: 62, top: 399, height: 90 },
  ];

  for (let index = 0; index < normalizedPaneCount; index += 1) {
    grids.push({
      left: 12,
      right: 62,
      top: 516 + index * paneChartHeight,
      height: 123,
    });
  }

  const finalAxisIndex = grids.length - 1;
  const xAxes: XAxisComponentOption[] = grids.map((_, gridIndex) => ({
    type: "category",
    gridIndex,
    data: times,
    boundaryGap: true,
    axisLine: { lineStyle: { color: "#26332f" } },
    axisTick: { show: false },
    axisLabel: {
      show: gridIndex === finalAxisIndex,
      color: "#6f807a",
      fontSize: 10,
      hideOverlap: true,
    },
    splitLine: { show: false },
    ...(gridIndex === 0
      ? {
          min: "dataMin" as const,
          max: "dataMax" as const,
        }
      : {}),
  }));
  const yAxes: YAxisComponentOption[] = grids.map((_, gridIndex) => {
    if (gridIndex === 1) {
      return {
        scale: true,
        gridIndex,
        position: "right",
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: "#6f807a",
          fontSize: 10,
          formatter: (value: number) => compactFormatter.format(value),
        },
        splitLine: { show: false },
      };
    }
    return {
      scale: true,
      gridIndex,
      position: "right",
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: "#8ea099",
        fontSize: 10,
        ...(gridIndex === 0
          ? {
              formatter: (value: number) =>
                formatPriceAxisValue(value, priceAxisPrecision),
            }
          : {}),
      },
      ...(gridIndex === 0
        ? {
            axisPointer: {
              label: {
                formatter: ({ value }: { value: unknown }) =>
                  formatPriceChartTooltipValue(value),
              },
            },
          }
        : {}),
      splitLine: {
        lineStyle: { color: "#1b2723", type: "dashed" },
      },
    };
  });

  return {
    height: baseChartHeight + normalizedPaneCount * paneChartHeight,
    grids,
    xAxes,
    yAxes,
    xAxisIndexes: grids.map((_, index) => index),
  };
}

export function buildPriceDataZoom(
  barsLength: number,
  xAxisIndexes: number[],
  interval: Extract<MarketInterval, "1d" | "1m"> = "1d",
  initialWindow: DataZoomWindow = defaultPriceDataZoomWindow(barsLength),
): EChartsOption["dataZoom"] {
  const { start, end } = initialWindow;
  const intradayDensityLimit =
    interval === "1m" ? { minValueSpan: 120 } : {};

  return [
    {
      id: "price-zoom-inside",
      type: "inside",
      xAxisIndex: xAxisIndexes,
      start,
      end,
      zoomLock: false,
      zoomOnMouseWheel: true,
      moveOnMouseMove: false,
      moveOnMouseWheel: false,
      preventDefaultMouseMove: true,
      throttle: 16,
      ...intradayDensityLimit,
    },
    {
      id: "price-zoom-slider",
      type: "slider",
      xAxisIndex: xAxisIndexes,
      start,
      end,
      bottom: 2,
      height: 22,
      borderColor: "#263a32",
      borderRadius: 5,
      backgroundColor: "#101916",
      fillerColor: "rgba(34,197,94,.2)",
      handleSize: "125%",
      handleStyle: {
        color: "#22c55e",
        borderColor: "#d9ffe5",
        borderWidth: 1,
      },
      emphasis: {
        handleStyle: {
          color: "#34d870",
          borderColor: "#ffffff",
        },
      },
      textStyle: { color: "#6f807a" },
      showDetail: false,
      showDataShadow: true,
      brushSelect: false,
      realtime: true,
      zoomLock: false,
      ...intradayDensityLimit,
    },
  ];
}

export { defaultPriceDataZoomWindow };

export function priceDataZoomWindowForTimeRange(
  bars: readonly MarketBar[],
  startTime: string,
  endTime: string,
): DataZoomWindow {
  if (bars.length === 0 || !startTime || !endTime || startTime > endTime) {
    return defaultPriceDataZoomWindow(bars.length);
  }
  const startIndex = bars.findIndex((bar) => bar.time >= startTime);
  let endIndex = -1;
  for (let index = bars.length - 1; index >= 0; index -= 1) {
    if (bars[index].time <= endTime) {
      endIndex = index;
      break;
    }
  }
  if (startIndex < 0 || endIndex < startIndex) {
    return defaultPriceDataZoomWindow(bars.length);
  }
  if (endIndex === bars.length - 1) {
    return defaultPriceDataZoomWindow(bars.length, bars.length - startIndex);
  }
  return {
    start: (startIndex / bars.length) * 100,
    end: Math.min(100, ((endIndex + 1) / bars.length) * 100),
  };
}

export interface PriceAxisRange {
  minimum: number;
  maximum: number;
  precision: 0 | 2;
}

const priceAxisFormatters = {
  0: new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 }),
  2: new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 }),
} as const;

export function formatPriceAxisValue(value: number, precision: 0 | 2): string {
  return priceAxisFormatters[precision].format(value);
}

export function buildVisiblePriceAxisRange(
  bars: readonly MarketBar[],
  window: DataZoomWindow,
  overlayValues: readonly (readonly unknown[])[] = [],
): PriceAxisRange | null {
  if (bars.length === 0) return null;
  const startPercent = Math.min(Math.max(window.start, 0), 100);
  const endPercent = Math.min(Math.max(window.end, startPercent), 100);
  const startIndex = Math.min(
    bars.length - 1,
    Math.max(0, Math.floor((startPercent / 100) * bars.length)),
  );
  const endIndex = Math.min(
    bars.length - 1,
    Math.max(
      startIndex,
      Math.ceil((endPercent / 100) * bars.length) - 1,
    ),
  );
  let minimum = Number.POSITIVE_INFINITY;
  let maximum = Number.NEGATIVE_INFINITY;
  for (let index = startIndex; index <= endIndex; index += 1) {
    minimum = Math.min(minimum, bars[index].low);
    maximum = Math.max(maximum, bars[index].high);
    for (const values of overlayValues) {
      const value = values[index];
      if (typeof value === "number" && Number.isFinite(value)) {
        minimum = Math.min(minimum, value);
        maximum = Math.max(maximum, value);
      }
    }
  }
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum)) return null;
  const span = maximum - minimum;
  const precision: 0 | 2 = maximum <= 20 ? 2 : 0;
  const padding =
    span > 0
      ? span * 0.04
      : Math.max(Math.abs(maximum) * 0.01, precision === 2 ? 0.01 : 1);
  const scale = precision === 2 ? 100 : 1;
  return {
    minimum: Math.floor((minimum - padding) * scale) / scale,
    maximum: Math.ceil((maximum + padding) * scale) / scale,
    precision,
  };
}

const PRICE_CHART_PAN_ZOOM_IDS = [
  "price-zoom-inside",
  "price-zoom-slider",
] as const;

export const PriceChart = memo(function PriceChart({
  bars,
  latestBarStatus,
  contextSeries,
  interval,
  trades = [],
  tradeMarkers,
  dayDiagnostics,
  dataKey,
  focusRange,
  chartType,
  visibleIndicators,
  indicator,
  indicatorParameters,
  strategyId,
  strategyParameters,
  strategyLineLabels,
  strategyConfigurations,
  ariaLabel,
  labels,
}: PriceChartProps) {
  const showContextRegions = useWorkspaceSwitchPreferences().contextRegions;
  const contextBars = useMemo(() => contextSeries ? completedContextSeries(contextSeries).bars : undefined, [contextSeries]);
  const { areas: contextAreas } = useNikkeiCloseTargetChart(bars, contextBars, { useSharedHistory: false });
  const zoomDataKey = `${dataKey}:${
    focusRange?.startTime ?? "latest"
  }:${focusRange?.endTime ?? "latest"}`;
  const defaultZoomWindow = useMemo(
    () =>
      focusRange
        ? priceDataZoomWindowForTimeRange(
            bars,
            focusRange.startTime,
            focusRange.endTime,
          )
        : defaultPriceDataZoomWindow(bars.length),
    [bars, focusRange],
  );
  const [zoomState, setZoomState] = useState<{
    dataKey: string;
    window: DataZoomWindow;
  }>(() => ({ dataKey: zoomDataKey, window: defaultZoomWindow }));
  const activeZoomWindow =
    zoomState.dataKey === zoomDataKey ? zoomState.window : defaultZoomWindow;
  const handleDataZoomChange = useCallback(
    (window: DataZoomWindow) => {
      setZoomState((current) =>
        current.dataKey === zoomDataKey &&
        Math.abs(current.window.start - window.start) < 1e-6 &&
        Math.abs(current.window.end - window.end) < 1e-6
          ? current
          : { dataKey: zoomDataKey, window },
      );
    },
    [zoomDataKey],
  );
  const chartIndicators = useMemo<readonly ChartIndicatorConfiguration[]>(
    () => visibleIndicators ?? (indicator ? [{ id: indicator, parameters: indicatorParameters ?? {} }] : []),
    [indicator, indicatorParameters, visibleIndicators],
  );

  const baseChart = useMemo(() => {
    const times = bars.map((bar) => formatPriceChartTime(bar, interval));
    const closes = bars.map((bar) => bar.close);
    const paneCounts = chartIndicators.map(({ id, contextPeriod }) => {
      const definition = getIndicator(id);
      return definition.placement === "pane" ? contextPeriod ? 1 : definition.paneCount ?? 1 : 0;
    });
    const paneCount = paneCounts.reduce((sum, count) => sum + count, 0);
    const bollingerVisible = chartIndicators.some(({ id }) => id === "bollinger");
    const indicatorSeries = chartIndicators.flatMap((configuredIndicator, index) => {
      const overlay = getIndicator(configuredIndicator.id).placement === "overlay";
      const targetAxisIndex = overlay ? 0 : 2 + paneCounts.slice(0, index).reduce((sum, count) => sum + count, 0);
      return buildIndicatorSeries(
        bars,
        configuredIndicator.id,
        configuredIndicator.parameters,
        labels.series,
        targetAxisIndex,
        targetAxisIndex,
        bollingerVisible,
        configuredIndicator.contextPeriod,
        latestBarStatus === undefined || latestBarStatus === "complete",
      );
    });
    const overlayLineData = indicatorSeries.flatMap((seriesItem) =>
      seriesItem.type === "line" && seriesItem.yAxisIndex === 0 && Array.isArray(seriesItem.data)
        ? [seriesItem.data]
        : [],
    );
    const speedRatioSeries = indicatorSeries.find((series) => series.type === "bar" && series.id === RSI10_PRICE_SPEED_SERIES_ID);
    const baseSeries: SeriesOption[] = [];

    if (chartType === "candlestick") {
      baseSeries.push({
        name: labels.price,
        type: "candlestick",
        data: bars.map((bar) => [bar.open, bar.close, bar.low, bar.high]),
        itemStyle: {
          color: colors.up,
          color0: colors.down,
          borderColor: colors.up,
          borderColor0: colors.down,
        },
        emphasis: { disabled: true },
        tooltip: { valueFormatter: formatPriceChartTooltipValue },
      });
    } else {
      baseSeries.push({
        ...lineSeries(labels.close, closes, colors.line),
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(34,197,94,.23)" },
              { offset: 1, color: "rgba(34,197,94,0)" },
            ],
          },
        },
      } as SeriesOption);
    }

    baseSeries.push(
      ...buildTradeMarkerSeriesFromMarkers(
        tradeMarkers ?? buildTradeMarkers(trades),
        labels,
        bars,
        interval,
      ),
    );

    baseSeries.push({
      name: labels.volume,
      type: "bar",
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: bars.map((bar) => ({
        value: bar.volume,
        itemStyle: {
          color:
            bar.close >= bar.open
              ? "rgba(34,197,94,.55)"
              : "rgba(239,83,80,.52)",
        },
      })),
      barMaxWidth: 8,
      emphasis: { disabled: true },
      tooltip: { valueFormatter: formatVolumeTooltipValue },
    });

    baseSeries.push(...indicatorSeries);

    const configuredStrategies =
      strategyConfigurations ??
      (strategyId && strategyLineLabels
        ? [
            {
              id: strategyId,
              parameters: strategyParameters ?? {},
              lineLabels: strategyLineLabels,
            },
          ]
        : []);
    for (const configuredStrategy of configuredStrategies) {
      baseSeries.push(
        ...buildStrategyLineSeries(
          buildStrategyPriceLines(
            bars,
            configuredStrategy.id,
            configuredStrategy.parameters,
          ),
          configuredStrategy.lineLabels,
        ),
      );
    }

    const barByAxisTime = new Map(times.map((time, index) => [time, bars[index]!]));
    const diagnosticsByTime = new Map(dayDiagnostics?.map(day => [day.time, day]));
    return {
      times,
      paneCount,
      overlayLineData,
      baseSeries,
      barByAxisTime,
      speedRatioAxis: speedRatioSeries?.type === "bar" ? speedRatioSeries.yAxisIndex : undefined,
      diagnosticsByTime,
    };
  }, [
    bars,
    interval,
    latestBarStatus,
    chartIndicators,
    chartType,
    labels,
    strategyId,
    strategyConfigurations,
    strategyLineLabels,
    strategyParameters,
    tradeMarkers,
    dayDiagnostics,
    trades,
  ]);

  const chart = useMemo(() => {
    const priceAxisRange = buildVisiblePriceAxisRange(
      bars,
      activeZoomWindow,
      baseChart.overlayLineData,
    );
    const layout = buildPriceChartLayout(
      baseChart.times,
      baseChart.paneCount,
      priceAxisRange?.precision ?? 0,
    );
    if (priceAxisRange) {
      layout.yAxes[0] = {
        ...layout.yAxes[0],
        min: priceAxisRange.minimum,
        max: priceAxisRange.maximum,
      };
    }
    if (baseChart.speedRatioAxis !== undefined) {
      const axis = baseChart.speedRatioAxis;
      layout.yAxes[axis] = {
        ...layout.yAxes[axis],
        min: ({ min }) => Math.min(Number.isFinite(min) ? min : 0, -1.2),
        max: ({ max }) => Math.max(Number.isFinite(max) ? max : 0, 1.2),
      };
    }
    const option: EChartsOption = {
      animation: false,
      backgroundColor: "transparent",
      legend: buildPriceChartLegends(baseChart.baseSeries, layout.grids),
      axisPointer: {
        link: [{ xAxisIndex: "all" }],
        label: { backgroundColor: "#26332f" },
      },
      tooltip: {
        trigger: "axis",
        confine: true,
        formatter: (params) => {
          const items: PriceTooltipItem[] = Array.isArray(params) ? params : [params];
          const axisTime = items[0]?.axisValue;
          const bar = axisTime === undefined ? undefined : baseChart.barByAxisTime.get(String(axisTime));
          return bar ? formatCandleTooltip(String(axisTime), bar, items, labels, baseChart.diagnosticsByTime.get(bar.time), !!dayDiagnostics) : "";
        },
        axisPointer: { type: "cross" },
        backgroundColor: "rgba(11,17,15,.96)",
        borderColor: "#33443e",
        textStyle: { color: "#dfe8e4", fontSize: 11 },
        extraCssText: "box-shadow:0 14px 38px rgba(0,0,0,.35);max-width:380px;white-space:normal;",
      },
      grid: layout.grids,
      xAxis: layout.xAxes,
      yAxis: layout.yAxes,
      dataZoom: buildPriceDataZoom(
        bars.length,
        layout.xAxisIndexes,
        interval,
        activeZoomWindow,
      ),
      series: [...baseChart.baseSeries, ...buildContextBandSeries(showContextRegions ? contextAreas : [])],
    };
    return { option, height: layout.height };
  }, [
    bars,
    baseChart,
    contextAreas,
    showContextRegions,
    interval,
    activeZoomWindow,
    labels,
    dayDiagnostics,
  ]);

  return (
    <div className="price-chart-with-tabs">
    {contextSeries && <button type="button" role="switch" aria-checked={showContextRegions}
      title={zhCN.marketContext.targetRegionTiming}
      className="chart-context-toggle" onClick={() => setContextRegionsPreference(!showContextRegions)}>
      <span className="chart-context-switch-track" aria-hidden="true" />{zhCN.marketContext.regionsToggle}
    </button>}
    <EChart
      option={chart.option}
      className="price-chart"
      height={chart.height}
      ariaLabel={ariaLabel}
      preserveDataZoom
      dataZoomResetKey={zoomDataKey}
      onDataZoomChange={handleDataZoomChange}
      horizontalPanDataZoomIds={PRICE_CHART_PAN_ZOOM_IDS}
    />
    </div>
  );
});
