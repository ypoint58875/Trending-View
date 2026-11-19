import { atr, sma, type NumericSeries } from "./indicators";
import { alignPriorTrendSeries, type TrendAuxiliary } from "./trend-panels";
import { buildWeeklyMarketContext } from "./weekly-market-context";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "./sma200-risk";
import type { MarketBar } from "@/lib/market/types";

export const V5_OPT_START_DATE = "2007-07-20";
export type V5OptAllocation = 0 | 40 | 100;
export type V5OptReason = "initial" | "atr-shock" | "severe" | "vix-spike" | "realized-volatility"
  | "elevated" | "vix-recovery" | "trend-recovery" | "rsi-recovery" | "normal-recovery" | "sma200-hold";
export interface V5OptObservation {
  time: string;
  target: V5OptAllocation | null;
  effective: V5OptAllocation | null;
  reason: V5OptReason | null;
  changedAt: string | null;
  vix: number | null;
  credit: number | null;
}

// The reference seeds EMA from its first observation and RSI from the first
// change. The general indicator registry uses different initial seeds.
function seededEma(values: NumericSeries, period: number): NumericSeries {
  const weight = 2 / (period + 1);
  let prior: number | null = null;
  return values.map(value => value === null ? null : (prior = prior === null
    ? value : value * weight + prior * (1 - weight)));
}

function referenceRsi(closes: number[]): NumericSeries {
  const weight = 1 / 14;
  let gain = 0, loss = 0;
  return closes.map((close, i) => {
    if (!i) return null;
    const delta = close - closes[i - 1];
    gain = (i === 1 ? 0 : gain * (1 - weight)) + Math.max(0, delta) * (i === 1 ? 1 : weight);
    loss = (i === 1 ? 0 : loss * (1 - weight)) + Math.max(0, -delta) * (i === 1 ? 1 : weight);
    return i < 14 ? null : 100 - 100 / (1 + gain / (loss + 1e-12));
  });
}

function rank180(values: NumericSeries): NumericSeries {
  return values.map((value, i) => {
    if (value === null) return null;
    let count = 0, below = 0;
    for (let j = Math.max(0, i - 179); j <= i; j++) {
      const sample = values[j];
      if (sample === null) continue;
      count++;
      if (sample <= value) below++;
    }
    return count < 30 ? null : 100 * below / count;
  });
}

function realizedVolatility5(closes: number[], i: number) {
  let sum = 0, squares = 0;
  for (let j = i - 4; j <= i; j++) {
    const value = Math.log(closes[j] / closes[j - 1]);
    sum += value;
    squares += value * value;
  }
  return 100 * Math.sqrt(Math.max(0, squares / 5 - (sum / 5) ** 2) * 252);
}

function alignedMean(values: NumericSeries, period: number): NumericSeries {
  let total = 0, count = 0;
  return values.map((value, i) => {
    if (value !== null) { total += value; count++; }
    const expired = values[i - period];
    if (expired != null) { total -= expired; count--; }
    return count === period ? total / period : null;
  });
}

/** Reference state machine for comparing archived model runs. */
export function buildV5OptReferenceContext(
  bars: readonly MarketBar[],
  auxiliary: Pick<TrendAuxiliary, "vix" | "credit">,
): V5OptObservation[] {
  const direction = buildWeeklyMarketContext(bars).observations;
  const dates = bars.map(bar => bar.time), closes = bars.map(bar => bar.close);
  const vix = alignPriorTrendSeries(dates, auxiliary.vix), credit = alignPriorTrendSeries(dates, auxiliary.credit);
  const vix20 = alignedMean(vix, 20), credit63 = alignedMean(credit, 63);
  const ema7 = seededEma(closes, 7), sma20 = sma(closes, 20), sma100 = sma(closes, 100);
  const trend100 = seededEma(rank180(closes.map((close, i) => sma100[i] === null ? null : close / sma100[i]! - 1)), 14);
  const rsi14 = seededEma(referenceRsi(closes), 10);
  const dailyBars = [...bars], atr18 = atr(dailyBars, 18);
  let target: V5OptAllocation | null = null, reason: V5OptReason | null = null;
  let changedAt: string | null = null, wait = 0;

  return dates.map((time, i) => {
    const effective = target, currentVix = vix[i], currentCredit = credit[i];
    if (time >= V5_OPT_START_DATE) {
      if (target === null) { target = 100; reason = "initial"; }
      wait++;
      const close = closes[i], prevAtr = atr18[i - 1], average20 = sma20[i];
      const above20 = average20 !== null && close > average20;
      const below20 = average20 !== null && close < average20;
      const atrPercent = atr18[i] === null ? null : 100 * atr18[i]! / close;
      const highAtr = atrPercent !== null && atrPercent >= 1.8;
      const shock = prevAtr != null && prevAtr > 0 && close < ema7[i]! && closes[i - 1] - close >= 2 * prevAtr;
      let peakVix = 0;
      if (i >= 10 && currentVix !== null) {
        for (let j = i - 9; j <= i; j++) peakVix = Math.max(peakVix, vix[j] ?? 0);
      }
      const creditOk = currentCredit === null || credit63[i] === null || currentCredit >= credit63[i]!;
      const vixRecovery = currentVix !== null && peakVix >= 28 && currentVix <= peakVix * .85 && above20;
      const trendRecovery = above20 && creditOk && trend100[i] !== null && trend100[i]! < 25
        && trend100[i - 3] != null && trend100[i]! > trend100[i - 3]!;
      const rsiRecovery = above20 && creditOk && rsi14[i] !== null && rsi14[i]! < 45
        && rsi14[i - 3] != null && rsi14[i]! > rsi14[i - 3]!;
      const recovery = vixRecovery || trendRecovery || rsiRecovery;
      const down = direction[i].confirmed === "down";
      const vixSpike = below20 && currentVix !== null && currentVix >= 18
        && vix20[i] !== null && vix20[i]! > 0 && currentVix / vix20[i]! >= 1.2;
      const highRealizedVol = below20 && i >= 5 && realizedVolatility5(closes, i) >= 28;
      const elevated = !recovery && (vixSpike || highRealizedVol
        || (down && below20 && (highAtr || (currentVix !== null && currentVix >= 22))));
      const bull = (direction[i].confirmed === "up" && (currentVix !== null || !below20)) || recovery
        || (above20 && currentVix !== null && currentVix < 22 && atrPercent !== null && !highAtr && creditOk);

      let next = target, nextReason = reason;
      if (shock) {
        next = 0;
        nextReason = "atr-shock";
      } else if (elevated && target > 40 && wait >= 5) {
        next = 40;
        nextReason = vixSpike ? "vix-spike" : highRealizedVol ? "realized-volatility" : "elevated";
      } else if (bull && target < 100 && (recovery || wait >= 5)) {
        next = 100;
        nextReason = vixRecovery ? "vix-recovery" : trendRecovery ? "trend-recovery"
          : rsiRecovery ? "rsi-recovery" : "normal-recovery";
      }
      if (next !== target) { wait = 0; changedAt = time; }
      target = next;
      reason = nextReason;
    }
    return { time, target, effective, reason, changedAt, vix: currentVix, credit: currentCredit };
  });
}

/** Replay completed Nikkei daily bars. Today's target applies at the next bar's open. */
export function buildV5OptContext(
  bars: readonly MarketBar[],
  auxiliary: Pick<TrendAuxiliary, "vix" | "credit">,
): V5OptObservation[] {
  const reference = buildV5OptReferenceContext(bars, auxiliary);
  const { bias } = buildSma200RiskSeries(bars.map(bar => bar.close));
  let target: V5OptAllocation | null = null;
  let changedAt: string | null = null;
  return reference.map((row, index) => {
    if (row.target === null) return row;
    const effective = target;
    const cap = target ?? 0;
    const blocked = row.target > cap && isInsideSma200RiskBand(bias[index]!);
    target = blocked ? cap : row.target;
    if (effective !== null && target !== effective) changedAt = row.time;
    return { ...row, target, effective, changedAt, reason: blocked ? "sma200-hold" : row.reason };
  });
}
