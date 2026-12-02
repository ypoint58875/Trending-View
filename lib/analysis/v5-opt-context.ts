import { atr, sma, type NumericSeries } from "./indicators";
import { alignPriorTrendSeries, type TrendAuxiliary } from "./trend-panels";
import { buildWeeklyMarketContext } from "./weekly-market-context";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "./sma200-risk";
import { buildMoveVolStressMask, buildVolDerivativesStressMask } from "./vol-derivatives-risk";
import type { MarketBar } from "@/lib/market/types";

export const V5_OPT_START_DATE = "2007-07-20";
export type V5OptAllocation = 0 | 40 | 100;
export type V5OptReason = "initial" | "atr-shock" | "severe" | "vix-spike" | "realized-volatility"
  | "elevated" | "vix-recovery" | "rsi-recovery" | "normal-recovery" | "sma200-hold" | "vol-derivatives-hold" | "move-vol-hold";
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
        nextReason = vixRecovery ? "vix-recovery"
          : rsiRecovery ? "rsi-recovery" : "normal-recovery";
      }
      if (next !== target) { wait = 0; changedAt = time; }
      target = next;
      reason = nextReason;
    }
    return { time, target, effective, reason, changedAt, vix: currentVix, credit: currentCredit };
  });
}

interface CachedV5OptEntry {
  length: number;
  firstTime: string;
  lastTime: string;
  lastClose: number;
  vixLength: number;
  vixLastDate: string;
  creditLength: number;
  creditLastDate: string;
  vvixLength: number;
  vvixLastDate: string;
  vix3mLength: number;
  vix3mLastDate: string;
  moveLength: number;
  moveLastDate: string;
  observations: V5OptObservation[];
}

const v5OptCache = new WeakMap<readonly MarketBar[], CachedV5OptEntry>();

/** Replay completed Nikkei daily bars. Today's target applies at the next bar's open. */
export function buildV5OptContext(
  bars: readonly MarketBar[],
  auxiliary: Pick<TrendAuxiliary, "vix" | "credit" | "vvix" | "vix3m" | "move">,
): V5OptObservation[] {
  const firstTime = bars[0]?.time ?? "";
  const lastBar = bars.at(-1);
  const lastTime = lastBar?.time ?? "";
  const lastClose = lastBar?.close ?? NaN;
  const vixLength = auxiliary.vix.length;
  const vixLastDate = auxiliary.vix.at(-1)?.date ?? "";
  const creditLength = auxiliary.credit.length;
  const creditLastDate = auxiliary.credit.at(-1)?.date ?? "";
  const vvixLength = auxiliary.vvix?.length ?? 0;
  const vvixLastDate = auxiliary.vvix?.at(-1)?.date ?? "";
  const vix3mLength = auxiliary.vix3m?.length ?? 0;
  const vix3mLastDate = auxiliary.vix3m?.at(-1)?.date ?? "";
  const moveLength = auxiliary.move?.length ?? 0;
  const moveLastDate = auxiliary.move?.at(-1)?.date ?? "";
  const cached = v5OptCache.get(bars);
  if (
    cached &&
    cached.length === bars.length &&
    cached.firstTime === firstTime &&
    cached.lastTime === lastTime &&
    Object.is(cached.lastClose, lastClose) &&
    cached.vixLength === vixLength &&
    cached.vixLastDate === vixLastDate &&
    cached.creditLength === creditLength &&
    cached.creditLastDate === creditLastDate &&
    cached.vvixLength === vvixLength &&
    cached.vvixLastDate === vvixLastDate &&
    cached.vix3mLength === vix3mLength &&
    cached.vix3mLastDate === vix3mLastDate &&
    cached.moveLength === moveLength &&
    cached.moveLastDate === moveLastDate
  ) {
    return cached.observations;
  }

  const reference = buildV5OptReferenceContext(bars, auxiliary);
  const dates = bars.map(bar => bar.time);
  const { bias } = buildSma200RiskSeries(bars.map(bar => bar.close));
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
    const blockedBySma200 = row.target > cap && (row.target === 40 || isInsideSma200RiskBand(bias[index]!));
    const blockedByVol = !blockedBySma200 && row.target > cap && volStress[index] === true;
    const blockedByMove = !blockedBySma200 && !blockedByVol && row.target > cap && moveStress[index] === true;
    const blocked = blockedBySma200 || blockedByVol || blockedByMove;
    target = blocked ? cap : row.target;
    if (effective !== null && target !== effective) changedAt = row.time;
    const reason: V5OptReason | null = blockedBySma200
      ? "sma200-hold"
      : blockedByVol
        ? "vol-derivatives-hold"
        : blockedByMove
          ? "move-vol-hold"
          : row.reason;
    return { ...row, target, effective, changedAt, reason, vvix, vix3m, move };
  });

  v5OptCache.set(bars, {
    length: bars.length,
    firstTime,
    lastTime,
    lastClose,
    vixLength,
    vixLastDate,
    creditLength,
    creditLastDate,
    vvixLength,
    vvixLastDate,
    vix3mLength,
    vix3mLastDate,
    moveLength,
    moveLastDate,
    observations: result,
  });
  return result;
}
