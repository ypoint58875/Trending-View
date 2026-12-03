"use client";

import { memo, useMemo } from "react";
import type { EChartsOption } from "echarts";
import type { AllocationRebalance } from "@/lib/analysis/backtest";
import type { MarketBar } from "@/lib/market/types";
import { defaultPriceDataZoomWindow, EChart } from "./EChart";
import { buildContextBandSeries, type ContextChartArea } from "@/lib/analysis/context-chart";
import { useNikkeiCloseTargetChart } from "./WorkspaceMarketProvider";

export interface StrategyCycleRollingChartLabels {
  price: string;
  establish: string;
  increase: string;
  reduce: string;
  clear: string;
  earlyStop?: string;
  atrShock?: string;
  targetAllocation: string;
  fillPrice: string;
}

type RebalancePoint = {
  value: [string, number];
  rebalance: AllocationRebalance;
  symbolRotate: number;
  symbolOffset: [number, number];
};

export function buildStrategyCycleRollingChartOption(
  bars: readonly MarketBar[],
  rebalances: readonly AllocationRebalance[],
  labels: StrategyCycleRollingChartLabels,
  contextAreas: ContextChartArea[] = [],
): EChartsOption {
  const initialZoom = defaultPriceDataZoomWindow(bars.length);
  const barByTime = new Map(bars.map((bar) => [bar.time, bar]));
  const establishPoints: RebalancePoint[] = [];
  const increasePoints: RebalancePoint[] = [];
  const reducePoints: RebalancePoint[] = [];
  const clearPoints: RebalancePoint[] = [];
  for (const rebalance of rebalances) {
    const bar = barByTime.get(rebalance.time);
    if (!bar || rebalance.targetAllocation === rebalance.fromAllocation) continue;
    const increasing = rebalance.targetAllocation > rebalance.fromAllocation;
    const points = increasing
      ? rebalance.fromAllocation === 0
        ? establishPoints
        : increasePoints
      : rebalance.targetAllocation === 0
        ? clearPoints
        : reducePoints;
    points.push({
      value: [rebalance.time, increasing ? bar.low : bar.high],
      rebalance,
      symbolRotate: increasing ? 0 : 180,
      symbolOffset: increasing ? [0, 14] : [0, -14],
    });
  }
  const markerSeries = (
    name: string,
    points: RebalancePoint[],
    color: string,
  ) => ({
    name,
    type: "scatter" as const,
    data: points,
    symbol: "triangle",
    symbolSize: 12,
    clip: false,
    itemStyle: { color, borderColor: "#07100d", borderWidth: 1 },
    tooltip: {
      trigger: "item" as const,
      formatter: (params: unknown) => {
        const index = Number((params as { dataIndex?: number }).dataIndex ?? -1);
        const trade = points[index]?.rebalance;
        const riskLabel = trade?.riskExitReason === "early-stop" ? labels.earlyStop
          : trade?.riskExitReason === "atr-shock" ? labels.atrShock : undefined;
        return trade
          ? `<strong>${riskLabel ?? name}</strong><br/>${trade.time}<br/>${labels.targetAllocation}: ${Math.round(trade.targetAllocation * 100)}%<br/>${labels.fillPrice}: ${trade.fillPrice.toFixed(2)}`
          : name;
      },
    },
    z: 10,
  });
  return {
    animation: false,
    backgroundColor: "transparent",
    legend: { top: 4, data: [labels.price, labels.establish, labels.increase, labels.reduce, labels.clear], textStyle: { color: "#93a49e", fontSize: 10 } },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(11,17,15,.96)",
      borderColor: "#33443e",
      textStyle: { color: "#dfe8e4", fontSize: 11 },
    },
    grid: { left: 12, right: 62, top: 46, bottom: 58, containLabel: true },
    xAxis: {
      type: "category",
      data: bars.map((bar) => bar.time),
      boundaryGap: true,
      axisLine: { lineStyle: { color: "#26332f" } },
      axisTick: { show: false },
      axisLabel: { color: "#6f807a", fontSize: 10, hideOverlap: true },
    },
    yAxis: {
      type: "value",
      scale: true,
      position: "right",
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: "#6f807a", fontSize: 10 },
      splitLine: { lineStyle: { color: "#1b2723", type: "dashed" } },
    },
    dataZoom: [
      { type: "inside", id: "cycle-rolling-zoom-inside", ...initialZoom, moveOnMouseMove: false, moveOnMouseWheel: false, zoomOnMouseWheel: true },
      { type: "slider", id: "cycle-rolling-zoom-slider", ...initialZoom, height: 18, bottom: 9, borderColor: "#26332f", fillerColor: "rgba(56,189,248,.12)", backgroundColor: "#0d1613", textStyle: { color: "#6f807a", fontSize: 9 } },
    ],
    series: [
      { name: labels.price, type: "candlestick", data: bars.map((bar) => [bar.open, bar.close, bar.low, bar.high]), itemStyle: { color: "#22c55e", color0: "#ef5350", borderColor: "#22c55e", borderColor0: "#ef5350" } },
      markerSeries(labels.establish, establishPoints, "#38bdf8"),
      markerSeries(labels.increase, increasePoints, "#0ea5e9"),
      markerSeries(labels.reduce, reducePoints, "#f59e0b"),
      markerSeries(labels.clear, clearPoints, "#ef5350"),
      ...buildContextBandSeries(contextAreas),
    ],
  };
}

interface StrategyCycleRollingChartProps {
  bars: readonly MarketBar[];
  contextBars?: readonly MarketBar[];
  rebalances: readonly AllocationRebalance[];
  labels: StrategyCycleRollingChartLabels;
  ariaLabel: string;
  dataKey: string;
}

const CYCLE_ROLLING_PAN_ZOOM_IDS = [
  "cycle-rolling-zoom-inside",
  "cycle-rolling-zoom-slider",
] as const;

export const StrategyCycleRollingChart = memo(function StrategyCycleRollingChart({
  bars,
  contextBars,
  rebalances,
  labels,
  ariaLabel,
  dataKey,
}: StrategyCycleRollingChartProps) {
  const { areas } = useNikkeiCloseTargetChart(bars, contextBars);
  const option = useMemo(
    () => buildStrategyCycleRollingChartOption(bars, rebalances, labels, areas),
    [bars, rebalances, labels, areas],
  );
  return <EChart option={option} className="cycle-transition-chart" height={430} ariaLabel={ariaLabel} preserveDataZoom dataZoomResetKey={dataKey} horizontalPanDataZoomIds={CYCLE_ROLLING_PAN_ZOOM_IDS} horizontalPanDirection="content" />;
});
