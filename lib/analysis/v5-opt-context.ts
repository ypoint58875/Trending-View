import { atr, sma, type NumericSeries } from "./indicators";
import { alignPriorTrendSeries, type TrendAuxiliary } from "./trend-panels";
import { buildWeeklyMarketContext } from "./weekly-market-context";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "./sma200-risk";
import { buildMoveVolStressMask, buildSkewIgCreditStressMask, buildVolDerivativesStressMask } from "./vol-derivatives-risk";
import { DAILY_HISTORY_LIMIT } from "@/lib/market/history";
import type { MarketBar } from "@/lib/market/types";

export const V5_OPT_START_DATE = "2007-07-20";
export type V5OptAllocation = 0 | 10 | 40 | 100;
export type V5OptReason = "initial" | "atr-shock" | "severe" | "vix-spike" | "realized-volatility"
  | "elevated" | "vix-recovery" | "rsi-recovery" | "normal-recovery" | "sma200-hold" | "vol-derivatives-hold" | "move-vol-hold"
  | "weekly-heat-hold" | "joint-risk-hold";
export interface V5OptObservation {
  time: string;
  target: V5OptAllocation | null;
  effective: V5OptAllocation | null;
  reason: V5OptReason | null;
  changedAt: string | null;
  vix: number | null;
  credit: number | null;
  vvix?: number | null;
  vix3m?: number | null;
  move?: number | null;
  jointDataMissing?: boolean;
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
  return replayReference(bars, auxiliary);
}

function replayReference(
  bars: readonly MarketBar[],
  auxiliary: Pick<TrendAuxiliary, "vix" | "credit">,
  weeklyBias?: NumericSeries,
): V5OptObservation[] {
  const direction = buildWeeklyMarketContext(bars).observations;
  const dates = bars.map(bar => bar.time), closes = bars.map(bar => bar.close);
  const vix = alignPriorTrendSeries(dates, auxiliary.vix), credit = alignPriorTrendSeries(dates, auxiliary.credit);
  const vix20 = alignedMean(vix, 20), credit63 = alignedMean(credit, 63);
  const ema7 = seededEma(closes, 7), sma20 = sma(closes, 20);
  const rsi14 = seededEma(referenceRsi(closes), 10);
  const dailyBars = [...bars], atr18 = atr(dailyBars, 18);
  let target: V5OptAllocation | null = null, reason: V5OptReason | null = null;
  let changedAt: string | null = null, wait = 0;

  return dates.map((time, i) => {
    const effective = target, currentVix = vix[i], currentCredit = credit[i];
    let weeklyBlocked = false;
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
      const rsiRecovery = above20 && creditOk && rsi14[i] !== null && rsi14[i]! < 45
        && rsi14[i - 3] != null && rsi14[i]! > rsi14[i - 3]!;
      const recovery = vixRecovery || rsiRecovery;
      const down = direction[i].confirmed === "down";
      const vixSpike = below20 && currentVix !== null && currentVix >= 18
        && vix20[i] !== null && vix20[i]! > 0 && currentVix / vix20[i]! >= 1.2;
      const highRealizedVol = below20 && i >= 5 && realizedVolatility5(closes, i) >= 28;
      const elevated = !recovery && (vixSpike || highRealizedVol
        || (down && below20 && (highAtr || (currentVix !== null && currentVix >= 22))));
      const weeklyBull = direction[i].confirmed === "up" && (currentVix !== null || !below20);
      const lowVolBull = above20 && currentVix !== null && currentVix < 22 && atrPercent !== null && !highAtr && creditOk;

      let next = target, nextReason = reason;
      if (shock) {
        next = 0;
        nextReason = "atr-shock";
      } else if (elevated && target > 40 && wait >= 5) {
        next = 40;
        nextReason = vixSpike ? "vix-spike" : highRealizedVol ? "realized-volatility" : "elevated";
      } else if (target < 100 && (recovery || (wait >= 5 && (weeklyBull || lowVolBull)))) {
        const bias = weeklyBias?.[i];
        weeklyBlocked = weeklyBull && !recovery && !lowVolBull && highAtr &&
          bias != null && bias > 0 && !isInsideSma200RiskBand(bias);
        if (!weeklyBlocked) {
          next = 100;
          nextReason = vixRecovery ? "vix-recovery"
            : rsiRecovery ? "rsi-recovery" : "normal-recovery";
        }
      }
      if (next !== target) { wait = 0; changedAt = time; }
      target = next;
      reason = nextReason;
    }
    // A denied weekly recovery is a one-day diagnostic, not a state transition.
    return { time, target, effective, reason: weeklyBlocked ? "weekly-heat-hold" : reason,
      changedAt, vix: currentVix, credit: currentCredit };
  });
}

interface CachedV5OptEntry {
  length: number;
  firstTime: string;
  lastTime: string;
  lastClose: number;
  inputs: Array<readonly { date: string; value: number }[]>;
  observations: V5OptObservation[];
}

const v5OptCache = new WeakMap<readonly MarketBar[], CachedV5OptEntry>();

/** Replay completed Nikkei daily bars. Today's target applies at the next bar's open. */
export function buildV5OptContext(
  bars: readonly MarketBar[],
  auxiliary: Pick<TrendAuxiliary, "vix" | "credit" | "vvix" | "vix3m" | "move" | "skew" | "igCredit">,
): V5OptObservation[] {
  if (bars.length > DAILY_HISTORY_LIMIT) throw new Error("Market context exceeds daily history limit");
  const firstTime = bars[0]?.time ?? "";
  const lastBar = bars.at(-1);
  const lastTime = lastBar?.time ?? "";
  const lastClose = lastBar?.close ?? NaN;
  const inputs = [auxiliary.vix, auxiliary.credit, auxiliary.vvix ?? [], auxiliary.vix3m ?? [],
    auxiliary.move ?? [], auxiliary.skew ?? [], auxiliary.igCredit ?? []];
  if (inputs.some(rows => rows.length > DAILY_HISTORY_LIMIT)) throw new Error("Trend auxiliary history exceeds limit");
  const cached = v5OptCache.get(bars);
  if (
    cached &&
    cached.length === bars.length &&
    cached.firstTime === firstTime &&
    cached.lastTime === lastTime &&
    Object.is(cached.lastClose, lastClose) &&
    inputs.every((rows, index) => {
      const saved = cached.inputs[index];
      return rows.length === saved.length &&
        rows.every((row, i) => row.date === saved[i].date && row.value === saved[i].value);
    })
  ) {
    return cached.observations;
  }

  const dates = bars.map(bar => bar.time);
  const { bias } = buildSma200RiskSeries(bars.map(bar => bar.close));
  const reference = replayReference(bars, auxiliary, bias);
  const joint = buildSkewIgCreditStressMask(dates, auxiliary.skew, auxiliary.igCredit, auxiliary.vvix);
  const { alignedVvix, alignedVix3m, mask: volStress } = buildVolDerivativesStressMask(
    dates,
    reference.map(row => row.vix),
    auxiliary.vvix,
    auxiliary.vix3m,
  );
  const { alignedMove, mask: moveStress } = buildMoveVolStressMask(dates, auxiliary.move);
  let target: V5OptAllocation | null = null;
  let changedAt: string | null = null;
  const result = reference.map((row, index) => {
    const vvix = alignedVvix[index] ?? null;
    const vix3m = alignedVix3m[index] ?? null;
    const move = alignedMove[index] ?? null;
    if (row.target === null) return { ...row, vvix, vix3m, move };
    const effective = target;
    const cap = target ?? 0;
    // Size the whole published warning episode at its first reduction. A
    // blocked recovery or a one-day diagnostic must not reset its weight.
    const reducedWarning = row.target === 40 &&
      (cap === 10 || (cap === 100 && row.reason === "realized-volatility"));
    const requested: V5OptAllocation = reducedWarning ? 10 : row.target;
    // Every hold sees the last published target, including on the release day.
    const deviation = bias[index];
    let hold: V5OptReason | null = null;
    let jointDataMissing = false;
    if (requested > cap) {
      if (requested !== 100 || isInsideSma200RiskBand(deviation)) hold = "sma200-hold";
      else if (volStress[index]) hold = "vol-derivatives-hold";
      else if (moveStress[index]) hold = "move-vol-hold";
      else if (deviation != null && deviation < 0) {
        if (joint.mask[index]) hold = "joint-risk-hold";
        else jointDataMissing = joint.alignedIgCredit[index] == null || joint.alignedSkew[index] == null;
      }
    }
    target = hold ? cap : requested;
    if (effective !== null && target !== effective) changedAt = row.time;
    return { ...row, target, effective, changedAt, reason: hold ?? row.reason, vvix, vix3m, move, jointDataMissing };
  });

  v5OptCache.set(bars, {
    length: bars.length,
    firstTime,
    lastTime,
    lastClose,
    inputs: inputs.map(rows => rows.map(({ date, value }) => ({ date, value }))),
    observations: result,
  });
  return result;
}
