/**
 * Independent Research Study: 6-Tier Trend Analysis Risk Control (0 / 20 / 40 / 60 / 80 / 100%)
 *
 * Completely isolated under research/v5-opt-six-tier/. Does not modify any production code.
 * Replays strictly causal daily Nikkei 225 bars (next-open execution, 5 bps & 20 bps costs)
 * comparing production 3-tier V5-Opt (0 / 40 / 100%) against three 6-tier architectures:
 *   1. Model A (Ladder): 6-tier state machine expanding V5-Opt severity & external stress gates.
 *   2. Model B (Score):  6-tier additive causal risk-score mapping with hysteresis & BIAS200 band.
 *   3. Model C (Ramp):   3-tier V5-Opt anchor with staged 6-tier recovery/de-escalation steps.
 *
 * Outputs:
 *   - research/v5-opt-six-tier/output/summary.json
 *   - research/v5-opt-six-tier/output/preview.html  (interactive ECharts Trend Analysis preview)
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { atr, sma, type NumericSeries } from "../../lib/analysis/indicators";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "../../lib/analysis/sma200-risk";
import { alignPriorTrendSeries } from "../../lib/analysis/trend-panels";
import {
  buildV5OptContext,
  V5_OPT_START_DATE,
  type V5OptObservation,
} from "../../lib/analysis/v5-opt-context";
import {
  buildMoveVolStressMask,
  buildVolDerivativesStressMask,
} from "../../lib/analysis/vol-derivatives-risk";
import { buildWeeklyMarketContext } from "../../lib/analysis/weekly-market-context";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import type { MarketBar } from "../../lib/market/types";

type SixTierAllocation = 0 | 20 | 40 | 60 | 80 | 100;

interface TierObservation {
  time: string;
  target: SixTierAllocation | null;
  effective: SixTierAllocation | null;
  reason: string | null;
  changedAt: string | null;
}

interface PeriodMetrics {
  label: string;
  startDate: string;
  endDate: string;
  sessions: number;
  netReturnPct: number;
  cagrPct: number;
  maxDrawdownPct: number;
  sharpe: number;
  calmar: number;
  switches: number;
  annualTurnover: number;
  avgExposurePct: number;
}

interface ModelReport {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  tiers: readonly number[];
  full5bp: PeriodMetrics;
  full20bp: PeriodMetrics;
  subperiods: PeriodMetrics[];
  occupancyPct: Record<string, number>;
  recent10: Array<{
    time: string;
    close: number;
    target: number | null;
    effective: number | null;
    reason: string | null;
  }>;
}

const BARS_PATH = "data/state/screening-engine/batch-db41c23f9809b7a01f3fef80/bars.bin";
const AUX_PATH = "data/processed/trend-auxiliary.json";
const CREDIT_PATH = "data/processed/v5-opt-credit.json";
const VOL_DERIV_PATH = "data/processed/v5-opt-vol-derivatives.json";
const OUTPUT_DIR = "research/v5-opt-six-tier/output";

function seededEma(values: NumericSeries, period: number): NumericSeries {
  const weight = 2 / (period + 1);
  let prior: number | null = null;
  return values.map((v) =>
    v === null ? null : (prior = prior === null ? v : v * weight + prior * (1 - weight)),
  );
}

function referenceRsi(closes: number[]): NumericSeries {
  const weight = 1 / 14;
  let gain = 0;
  let loss = 0;
  return closes.map((close, i) => {
    if (!i) return null;
    const delta = close - closes[i - 1]!;
    gain = (i === 1 ? 0 : gain * (1 - weight)) + Math.max(0, delta) * (i === 1 ? 1 : weight);
    loss = (i === 1 ? 0 : loss * (1 - weight)) + Math.max(0, -delta) * (i === 1 ? 1 : weight);
    return i < 14 ? null : 100 - 100 / (1 + gain / (loss + 1e-12));
  });
}

function realizedVolatility5(closes: number[], i: number): number {
  let sum = 0;
  let squares = 0;
  for (let j = i - 4; j <= i; j++) {
    const value = Math.log(closes[j]! / closes[j - 1]!);
    sum += value;
    squares += value * value;
  }
  return 100 * Math.sqrt(Math.max(0, squares / 5 - (sum / 5) ** 2) * 252);
}

function alignedMean(values: NumericSeries, period: number): NumericSeries {
  let total = 0;
  let count = 0;
  return values.map((value, i) => {
    if (value !== null) {
      total += value;
      count++;
    }
    const expired = values[i - period];
    if (expired != null) {
      total -= expired;
      count--;
    }
    return count === period ? total / period : null;
  });
}

interface SharedFeatures {
  dates: string[];
  closes: number[];
  direction: ReturnType<typeof buildWeeklyMarketContext>["observations"];
  vix: NumericSeries;
  vix20: NumericSeries;
  credit: NumericSeries;
  credit63: NumericSeries;
  ema7: NumericSeries;
  sma20: NumericSeries;
  rsi14: NumericSeries;
  atr18: NumericSeries;
  bias200: NumericSeries;
  volStress: boolean[];
  moveStress: boolean[];
}

function buildSharedFeatures(
  bars: readonly MarketBar[],
  auxiliary: {
    vix: { date: string; value: number }[];
    credit: { date: string; value: number }[];
    vvix: { date: string; value: number }[];
    vix3m: { date: string; value: number }[];
    move: { date: string; value: number }[];
  },
): SharedFeatures {
  const dates = bars.map((b) => b.time);
  const closes = bars.map((b) => b.close);
  const direction = buildWeeklyMarketContext(bars).observations;
  const vix = alignPriorTrendSeries(dates, auxiliary.vix);
  const credit = alignPriorTrendSeries(dates, auxiliary.credit);
  const vix20 = alignedMean(vix, 20);
  const credit63 = alignedMean(credit, 63);
  const ema7 = seededEma(closes, 7);
  const sma20 = sma(closes, 20);
  const rsi14 = seededEma(referenceRsi(closes), 10);
  const atr18 = atr([...bars], 18);
  const { bias: bias200 } = buildSma200RiskSeries(closes);
  const { mask: volStress } = buildVolDerivativesStressMask(
    dates,
    vix,
    auxiliary.vvix,
    auxiliary.vix3m,
  );
  const { mask: moveStress } = buildMoveVolStressMask(dates, auxiliary.move);
  return {
    dates,
    closes,
    direction,
    vix,
    vix20,
    credit,
    credit63,
    ema7,
    sma20,
    rsi14,
    atr18,
    bias200,
    volStress,
    moveStress,
  };
}

/**
 * Model A: 6-Tier Risk Ladder State Machine (0 / 20 / 40 / 60 / 80 / 100%)
 *
 * - 0%   : Acute ATR shock (same as V5-Opt).
 * - 20%  : Compound severe warning (e.g., dual vol spike or elevated + external/credit stress).
 * - 40%  : Standard elevated warning (vix-spike / realized-vol / elevated).
 * - 60%  : Mild caution or initial recovery landing (below SMA20 w/o severe warning, or first recovery from <=20%).
 * - 80%  : Constructive bull with a single external/macro headwind (volStress, moveStress, or weak credit).
 * - 100% : Clean bull regime (above SMA20, healthy vol & credit, no external stress).
 *
 * Retains 5-day hysteresis (except instant ATR shock & recovery) and BIAS200 +-6% increase cap.
 */
function buildModelALadder(f: SharedFeatures): TierObservation[] {
  let target: SixTierAllocation | null = null;
  let reason: string | null = null;
  let changedAt: string | null = null;
  let wait = 0;

  return f.dates.map((time, i) => {
    const effective = target;
    if (time >= V5_OPT_START_DATE) {
      if (target === null) {
        target = 100;
        reason = "initial";
      }
      wait++;
      const close = f.closes[i]!;
      const prevAtr = f.atr18[i - 1];
      const average20 = f.sma20[i];
      const above20 = average20 !== null && close > average20;
      const below20 = average20 !== null && close < average20;
      const atrPercent = f.atr18[i] === null ? null : (100 * f.atr18[i]!) / close;
      const highAtr = atrPercent !== null && atrPercent >= 1.8;
      const shock =
        prevAtr != null &&
        prevAtr > 0 &&
        close < f.ema7[i]! &&
        f.closes[i - 1]! - close >= 2 * prevAtr;

      const currentVix = f.vix[i];
      let peakVix = 0;
      if (i >= 10 && currentVix !== null) {
        for (let j = i - 9; j <= i; j++) peakVix = Math.max(peakVix, f.vix[j] ?? 0);
      }
      const creditWeak =
        f.credit[i] !== null && f.credit63[i] !== null && f.credit[i]! < f.credit63[i]!;
      const creditOk = !creditWeak;
      const vixRecovery =
        currentVix !== null && peakVix >= 28 && currentVix <= peakVix * 0.85 && above20;
      const rsiRecovery =
        above20 &&
        creditOk &&
        f.rsi14[i] !== null &&
        f.rsi14[i]! < 45 &&
        f.rsi14[i - 3] != null &&
        f.rsi14[i]! > f.rsi14[i - 3]!;
      const recovery = vixRecovery || rsiRecovery;

      const down = f.direction[i]!.confirmed === "down";
      const up = f.direction[i]!.confirmed === "up";
      const vixSpike =
        below20 &&
        currentVix !== null &&
        currentVix >= 18 &&
        f.vix20[i] !== null &&
        f.vix20[i]! > 0 &&
        currentVix / f.vix20[i]! >= 1.2;
      const highRealizedVol = below20 && i >= 5 && realizedVolatility5(f.closes, i) >= 28;
      const elevated =
        !recovery &&
        (vixSpike ||
          highRealizedVol ||
          (down && below20 && (highAtr || (currentVix !== null && currentVix >= 22))));

      const externalStress = f.volStress[i] === true || f.moveStress[i] === true;
      const compoundStress =
        !recovery &&
        ((vixSpike && highRealizedVol) ||
          (elevated && (externalStress || (creditWeak && down))));
      const mildCaution = !recovery && !elevated && below20 && (down || externalStress || creditWeak);
      const bullClean =
        (up && above20 && !externalStress && creditOk && !highAtr) ||
        (above20 &&
          currentVix !== null &&
          currentVix < 22 &&
          atrPercent !== null &&
          !highAtr &&
          creditOk &&
          !externalStress);
      const bullConstrained =
        (up && (currentVix !== null || !below20)) ||
        recovery ||
        (above20 && currentVix !== null && currentVix < 22 && !highAtr);

      let desired: SixTierAllocation = target;
      let desiredReason: string | null = reason;

      if (shock) {
        desired = 0;
        desiredReason = "atr-shock";
      } else if (compoundStress && target > 20 && wait >= 5) {
        desired = 20;
        desiredReason = "compound-stress";
      } else if (elevated && target > 40 && wait >= 5) {
        desired = 40;
        desiredReason = vixSpike
          ? "vix-spike"
          : highRealizedVol
            ? "realized-volatility"
            : "elevated";
      } else if (mildCaution && target > 60 && wait >= 5) {
        desired = 60;
        desiredReason = "mild-caution";
      } else if (bullClean && target < 100 && (recovery || wait >= 5)) {
        // From deep defense (0/20%), step to 60% first unless strong recovery above SMA20
        if (target <= 20 && !recovery) {
          desired = 60;
          desiredReason = "staged-recovery-60";
        } else {
          desired = 100;
          desiredReason = vixRecovery
            ? "vix-recovery"
            : rsiRecovery
              ? "rsi-recovery"
              : "normal-recovery";
        }
      } else if (bullConstrained && target < 80 && (recovery || wait >= 5)) {
        desired = target <= 20 && !recovery ? 60 : 80;
        desiredReason = externalStress
          ? "constrained-bull-80"
          : creditWeak
            ? "credit-capped-80"
            : recovery
              ? "recovery-80"
              : "bull-80";
      } else if (target === 100 && externalStress && below20 && wait >= 5) {
        desired = 80;
        desiredReason = "external-trim-80";
      }

      // Apply BIAS200 +-6% and external stress increase-cap (never blocks cuts)
      const cap = target;
      let finalTarget = desired;
      let finalReason = desiredReason;
      if (desired > cap) {
        if (isInsideSma200RiskBand(f.bias200[i]!)) {
          finalTarget = cap;
          finalReason = "sma200-hold";
        } else if (f.volStress[i] === true && desired > 60) {
          finalTarget = Math.max(cap, 60) as SixTierAllocation;
          finalReason = finalTarget === cap ? "vol-derivatives-hold" : "vol-capped-60";
        } else if (f.moveStress[i] === true && desired > 60) {
          finalTarget = Math.max(cap, 60) as SixTierAllocation;
          finalReason = finalTarget === cap ? "move-vol-hold" : "move-capped-60";
        }
      }

      if (finalTarget !== target) {
        wait = 0;
        changedAt = time;
      }
      target = finalTarget;
      reason = finalReason;
    }
    return { time, target, effective, reason, changedAt };
  });
}

/**
 * Model B: 6-Tier Risk-Score Mapping (0..5 stress points -> 100 / 80 / 60 / 40 / 20 / 0%)
 *
 * Counts 5 independent causal stress flags each day:
 *   1. Weekly trend confirmed down
 *   2. Close below SMA20
 *   3. Volatility elevated (VIX >= 22 or VIX/VIX20 >= 1.2 or ATR% >= 1.8% or RV5 >= 28)
 *   4. External derivatives/bond stress (volStress OR moveStress)
 *   5. Credit weak (HYG/IEF < SMA63)
 * Plus acute ATR shock overrides directly to 0% immediately.
 * Non-shock transitions require 5-day hysteresis and respect BIAS200 +-6% increase cap.
 */
function buildModelBScore(f: SharedFeatures): TierObservation[] {
  let target: SixTierAllocation | null = null;
  let reason: string | null = null;
  let changedAt: string | null = null;
  let wait = 0;

  const scoreToTier: readonly SixTierAllocation[] = [100, 80, 60, 40, 20, 0];

  return f.dates.map((time, i) => {
    const effective = target;
    if (time >= V5_OPT_START_DATE) {
      if (target === null) {
        target = 100;
        reason = "initial";
      }
      wait++;
      const close = f.closes[i]!;
      const prevAtr = f.atr18[i - 1];
      const shock =
        prevAtr != null &&
        prevAtr > 0 &&
        close < f.ema7[i]! &&
        f.closes[i - 1]! - close >= 2 * prevAtr;

      const average20 = f.sma20[i];
      const below20 = average20 !== null && close < average20;
      const down = f.direction[i]!.confirmed === "down";
      const currentVix = f.vix[i];
      const atrPercent = f.atr18[i] === null ? null : (100 * f.atr18[i]!) / close;
      const volHigh =
        (currentVix !== null && currentVix >= 22) ||
        (currentVix !== null &&
          f.vix20[i] !== null &&
          f.vix20[i]! > 0 &&
          currentVix / f.vix20[i]! >= 1.2) ||
        (atrPercent !== null && atrPercent >= 1.8) ||
        (i >= 5 && realizedVolatility5(f.closes, i) >= 28);
      const extStress = f.volStress[i] === true || f.moveStress[i] === true;
      const creditWeak =
        f.credit[i] !== null && f.credit63[i] !== null && f.credit[i]! < f.credit63[i]!;

      const score =
        (down ? 1 : 0) +
        (below20 ? 1 : 0) +
        (volHigh ? 1 : 0) +
        (extStress ? 1 : 0) +
        (creditWeak ? 1 : 0);

      let next: SixTierAllocation = target;
      let nextReason = reason;

      if (shock) {
        next = 0;
        nextReason = "atr-shock";
      } else if (wait >= 5) {
        const mapped = scoreToTier[Math.min(5, score)]!;
        if (mapped < target) {
          next = mapped;
          nextReason = `risk-score-${score}`;
        } else if (mapped > target) {
          if (isInsideSma200RiskBand(f.bias200[i]!)) {
            next = target;
            nextReason = "sma200-hold";
          } else {
            next = mapped;
            nextReason = `risk-score-${score}`;
          }
        }
      }

      if (next !== target) {
        wait = 0;
        changedAt = time;
      }
      target = next;
      reason = nextReason;
    }
    return { time, target, effective, reason, changedAt };
  });
}

/**
 * Model C: 3-Tier V5-Opt Anchor with Staged 6-Tier Ramp (0 / 20 / 40 / 60 / 80 / 100%)
 *
 * Uses the exact production V5-Opt target (0 / 40 / 100%) as the destination anchor,
 * but softens large upward jumps into 20% steps every 3 sessions while keeping downward
 * risk cuts immediate (0% shock / 40% warning execute immediately; 100->40 can pause at 60%
 * only if not a shock, or drop straight to 40% while recoveries ramp +40% / +20% cleanly).
 */
function buildModelCRamp(baseline: readonly V5OptObservation[]): TierObservation[] {
  let target: SixTierAllocation | null = null;
  let reason: string | null = null;
  let changedAt: string | null = null;
  let stepAge = 0;

  return baseline.map((row) => {
    const effective = target;
    if (row.target === null) {
      return { time: row.time, target: null, effective: null, reason: null, changedAt: null };
    }
    if (target === null) {
      target = row.target as SixTierAllocation;
      reason = row.reason;
      changedAt = row.changedAt;
      return { time: row.time, target, effective, reason, changedAt };
    }

    stepAge++;
    const anchor = row.target as SixTierAllocation;
    let next: SixTierAllocation = target;
    let nextReason: string | null = row.reason;

    if (anchor === 0) {
      // Acute shock cuts straight to 0%
      next = 0;
      nextReason = row.reason;
    } else if (anchor < target) {
      // Non-shock cut (e.g. 100 -> 40): step through 60% first if drop is >= 60%, then 40% after 2 days
      if (target - anchor >= 60) {
        next = 60;
        nextReason = `${row.reason ?? "cut"}-step-60`;
      } else {
        next = anchor;
        nextReason = row.reason;
      }
    } else if (anchor > target) {
      // Upward ramp: move +20% immediately on first trigger, then +20% every 3 sessions until reaching anchor
      if (stepAge >= 3 || target === 0) {
        next = Math.min(anchor, target + 20) as SixTierAllocation;
        nextReason = next === anchor ? row.reason : `ramp-up-${next}`;
      } else {
        next = target;
        nextReason = `ramp-hold-${target}`;
      }
    }

    if (next !== target) {
      stepAge = 0;
      changedAt = row.time;
    }
    target = next;
    reason = nextReason;
    return { time: row.time, target, effective, reason, changedAt };
  });
}

function evaluateSeries(
  bars: readonly MarketBar[],
  obs: readonly TierObservation[],
  startDate: string,
  endDate: string,
  label: string,
  costBps: number,
): { metrics: PeriodMetrics; equityCurve: Array<{ time: string; value: number }> } {
  let equity = 1;
  let peak = 1;
  let maxDD = 0;
  let alloc = 0;
  let switches = 0;
  let turnover = 0;
  let exposureSum = 0;
  let sessions = 0;
  const dailyRets: number[] = [];
  const equityCurve: Array<{ time: string; value: number }> = [];
  let initialized = false;
  let prevEquity = 1;
  const costRate = costBps / 10000;

  for (let i = 1; i < bars.length; i++) {
    const bar = bars[i]!;
    const prevBar = bars[i - 1]!;
    const time = bar.time;
    if (time < startDate || time > endDate) continue;
    const eff = obs[i]!.effective;
    if (eff === null) continue;
    const desired = eff / 100;

    if (!initialized) {
      alloc = desired;
      if (alloc > 0) {
        equity *= 1 - alloc * costRate;
        turnover += alloc;
      }
      initialized = true;
      prevEquity = equity;
      peak = equity;
      equityCurve.push({ time, value: equity });
      continue;
    }

    // Overnight return from prior close to today open at prior allocation
    const overnight = bar.open / prevBar.close - 1;
    equity *= 1 + alloc * overnight;

    // Rebalance at today's open
    const delta = Math.abs(desired - alloc);
    if (delta > 1e-9) {
      equity *= 1 - delta * costRate;
      switches += 1;
      turnover += delta;
      alloc = desired;
    }

    // Intraday return from today open to today close at new allocation
    const intraday = bar.close / bar.open - 1;
    equity *= 1 + alloc * intraday;

    const dayRet = equity / prevEquity - 1;
    dailyRets.push(dayRet);
    prevEquity = equity;
    exposureSum += alloc * 100;
    sessions += 1;

    if (equity > peak) peak = equity;
    const dd = (peak - equity) / peak;
    if (dd > maxDD) maxDD = dd;
    equityCurve.push({ time, value: equity });
  }

  const netReturnPct = (equity - 1) * 100;
  const years = Math.max(1 / 252, sessions / 252);
  const cagrPct = (Math.pow(equity, 1 / years) - 1) * 100;
  const mean = dailyRets.reduce((s, x) => s + x, 0) / Math.max(1, dailyRets.length);
  const variance =
    dailyRets.reduce((s, x) => s + (x - mean) ** 2, 0) / Math.max(1, dailyRets.length - 1);
  const sharpe = variance > 0 ? (mean / Math.sqrt(variance)) * Math.sqrt(252) : 0;
  const maxDrawdownPct = maxDD * 100;
  const calmar = maxDrawdownPct > 0 ? cagrPct / maxDrawdownPct : 0;

  return {
    metrics: {
      label,
      startDate,
      endDate,
      sessions,
      netReturnPct: Number(netReturnPct.toFixed(2)),
      cagrPct: Number(cagrPct.toFixed(2)),
      maxDrawdownPct: Number(maxDrawdownPct.toFixed(2)),
      sharpe: Number(sharpe.toFixed(3)),
      calmar: Number(calmar.toFixed(3)),
      switches,
      annualTurnover: Number((turnover / years).toFixed(2)),
      avgExposurePct: Number((exposureSum / Math.max(1, sessions)).toFixed(1)),
    },
    equityCurve,
  };
}

function computeOccupancy(
  obs: readonly TierObservation[],
  tiers: readonly number[],
): Record<string, number> {
  const counts = new Map<number, number>(tiers.map((t) => [t, 0]));
  let total = 0;
  for (const row of obs) {
    if (row.time < V5_OPT_START_DATE || row.target === null) continue;
    counts.set(row.target, (counts.get(row.target) ?? 0) + 1);
    total += 1;
  }
  const out: Record<string, number> = {};
  for (const t of tiers) {
    out[String(t)] = Number((((counts.get(t) ?? 0) / Math.max(1, total)) * 100).toFixed(1));
  }
  return out;
}

function verifyCausalPrefix(
  bars: readonly MarketBar[],
  auxiliary: {
    vix: { date: string; value: number }[];
    credit: { date: string; value: number }[];
    vvix: { date: string; value: number }[];
    vix3m: { date: string; value: number }[];
    move: { date: string; value: number }[];
  },
  fullA: readonly TierObservation[],
  fullB: readonly TierObservation[],
  fullC: readonly TierObservation[],
) {
  const cut = Math.floor(bars.length * 0.7);
  const subBars = bars.slice(0, cut);
  const subF = buildSharedFeatures(subBars, auxiliary);
  const subBase = buildV5OptContext(subBars, auxiliary);
  const subA = buildModelALadder(subF);
  const subB = buildModelBScore(subF);
  const subC = buildModelCRamp(subBase);

  for (let i = 0; i < cut; i++) {
    if (subA[i]!.target !== fullA[i]!.target) {
      throw new Error(`Model A causal violation at index ${i} (${bars[i]!.time})`);
    }
    if (subB[i]!.target !== fullB[i]!.target) {
      throw new Error(`Model B causal violation at index ${i} (${bars[i]!.time})`);
    }
    if (subC[i]!.target !== fullC[i]!.target) {
      throw new Error(`Model C causal violation at index ${i} (${bars[i]!.time})`);
    }
  }
}

function buildHtmlPreview(payload: {
  bars: Array<[string, number, number, number, number]>;
  series: Record<string, Array<number | null>>;
  reasons: Record<string, Array<string | null>>;
  equity: Record<string, Array<number | null>>;
  reports: ModelReport[];
}): string {
  const json = JSON.stringify(payload);
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>QuantScope Research · 走势分析 6档风控原型预览</title>
  <script src="../../../node_modules/echarts/dist/echarts.min.js"></script>
  <style>
    :root {
      --bg: #0f1419;
      --panel: #161d26;
      --border: #263140;
      --text: #e6edf3;
      --muted: #8b9bb0;
      --accent: #38bdf8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
      background: var(--bg);
      color: var(--text);
      padding: 16px 20px 28px;
    }
    .header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .title h1 { margin: 0; font-size: 18px; font-weight: 600; }
    .title p { margin: 4px 0 0; font-size: 12px; color: var(--muted); }
    .controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .btn-group {
      display: inline-flex;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow: hidden;
    }
    .btn {
      background: transparent;
      color: var(--muted);
      border: none;
      padding: 6px 11px;
      font-size: 12px;
      cursor: pointer;
      border-right: 1px solid var(--border);
    }
    .btn:last-child { border-right: none; }
    .btn.active { background: #1f3348; color: #fff; font-weight: 600; }
    .btn:hover:not(.active) { background: #1b2430; color: var(--text); }
    .legend-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      margin-bottom: 12px;
      padding: 8px 12px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 8px;
      font-size: 12px;
    }
    .swatch {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .swatch i {
      display: inline-block;
      width: 14px;
      height: 12px;
      border-radius: 3px;
      border: 1px solid rgba(255,255,255,0.2);
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 14px;
      align-items: start;
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px;
    }
    #mainChart { width: 100%; height: 620px; }
    #equityChart { width: 100%; height: 220px; margin-top: 10px; }
    .side-title { font-size: 13px; font-weight: 600; margin: 0 0 8px; }
    .desc { font-size: 12px; color: var(--muted); line-height: 1.5; margin-bottom: 12px; }
    .kpi-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 12px;
    }
    .kpi {
      background: #111821;
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px;
    }
    .kpi .k { font-size: 11px; color: var(--muted); }
    .kpi .v { font-size: 16px; font-weight: 600; margin-top: 2px; }
    .occ-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      margin-bottom: 5px;
    }
    .occ-label { width: 42px; text-align: right; color: var(--muted); }
    .occ-bar-wrap {
      flex: 1;
      height: 10px;
      background: #0d131a;
      border-radius: 4px;
      overflow: hidden;
    }
    .occ-bar { height: 100%; border-radius: 4px; }
    .occ-val { width: 44px; text-align: right; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-top: 14px;
    }
    th, td {
      padding: 7px 8px;
      border-bottom: 1px solid var(--border);
      text-align: right;
    }
    th:first-child, td:first-child { text-align: left; }
    th { color: var(--muted); font-weight: 500; background: #121922; }
    tr.highlight td { background: rgba(56, 189, 248, 0.08); }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">
      <h1>QuantScope Research · 走势分析 6 档风控独立实验</h1>
      <p>日经 225 日线（2007-07-20 至 2026-12-07）· 严格因果次日开盘执行 · 不影响生产代码</p>
    </div>
    <div class="controls">
      <div class="btn-group" id="modelButtons"></div>
      <div class="btn-group" id="rangeButtons">
        <button class="btn active" data-range="128">128日</button>
        <button class="btn" data-range="250">250日</button>
        <button class="btn" data-range="500">500日</button>
        <button class="btn" data-range="1000">1000日</button>
        <button class="btn" data-range="all">全部</button>
      </div>
    </div>
  </div>

  <div class="legend-bar">
    <strong style="margin-right:4px;">6档背景色带：</strong>
    <span class="swatch"><i style="background:rgba(220,38,38,0.45)"></i>0% 休克空仓</span>
    <span class="swatch"><i style="background:rgba(234,88,12,0.42)"></i>20% 重度防御</span>
    <span class="swatch"><i style="background:rgba(234,179,8,0.40)"></i>40% 中度警戒</span>
    <span class="swatch"><i style="background:rgba(132,204,22,0.38)"></i>60% 谨慎试探</span>
    <span class="swatch"><i style="background:rgba(16,185,129,0.38)"></i>80% 偏多受限</span>
    <span class="swatch"><i style="background:rgba(22,163,74,0.45)"></i>100% 全面多头</span>
    <span style="margin-left:auto;color:var(--muted);">副图虚线 = 当前生产 3 档 V5-Opt 基线</span>
  </div>

  <div class="grid">
    <div class="card">
      <div id="mainChart"></div>
      <div id="equityChart"></div>
    </div>
    <div class="card">
      <h3 class="side-title" id="sideName"></h3>
      <div class="desc" id="sideDesc"></div>
      <div class="kpi-grid" id="kpiGrid"></div>
      <h4 class="side-title" style="margin-top:6px;">各档位历史占比（2007-07-20 起）</h4>
      <div id="occContainer"></div>
      <h4 class="side-title" style="margin-top:14px;">最近 5 个交易日状态</h4>
      <table id="recentTable" style="margin-top:6px;">
        <thead><tr><th>日期</th><th>目标</th><th>原因</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
  </div>

  <div class="card" style="margin-top:14px;">
    <h3 class="side-title">全周期与子区间定量对比（次日开盘执行，单边 5bp / 20bp 压力测试）</h3>
    <table id="summaryTable">
      <thead>
        <tr>
          <th>模型</th>
          <th>全周期净收益(5bp)</th>
          <th>20bp压力收益</th>
          <th>年化CAGR</th>
          <th>最大回撤</th>
          <th>Sharpe</th>
          <th>Calmar</th>
          <th>调仓次数</th>
          <th>年换手</th>
          <th>平均仓位</th>
          <th>2007-2015</th>
          <th>2016-2021</th>
          <th>2022-2026</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
  </div>

  <script>
    const DATA = ${json};
    const TIER_COLORS = {
      0:   { band: "rgba(220, 38, 38, 0.26)",  solid: "#ef4444" },
      20:  { band: "rgba(234, 88, 12, 0.22)",  solid: "#f97316" },
      40:  { band: "rgba(234, 179, 8, 0.20)",  solid: "#eab308" },
      60:  { band: "rgba(132, 204, 22, 0.18)", solid: "#84cc16" },
      80:  { band: "rgba(16, 185, 129, 0.18)", solid: "#10b981" },
      100: { band: "rgba(22, 163, 74, 0.24)",  solid: "#22c55e" }
    };

    let activeModel = "modelA";
    let activeRange = "128";

    const mainChart = echarts.init(document.getElementById("mainChart"));
    const equityChart = echarts.init(document.getElementById("equityChart"));

    const dates = DATA.bars.map(b => b[0]);
    const ohlc = DATA.bars.map(b => [b[1], b[4], b[3], b[2]]); // open, close, low, high

    function buildAreas(targets) {
      const areas = [];
      for (let i = 0; i < targets.length; ) {
        let j = i + 1;
        while (j < targets.length && targets[j] === targets[i]) j++;
        if (targets[i] !== null && TIER_COLORS[targets[i]]) {
          areas.push({ firstIndex: i, lastIndex: j - 1, color: TIER_COLORS[targets[i]].band });
        }
        i = j;
      }
      return areas;
    }

    function getZoomRange(rangeKey) {
      if (rangeKey === "all") return { startValue: 0, endValue: dates.length - 1 };
      const n = Number(rangeKey);
      return { startValue: Math.max(0, dates.length - n), endValue: dates.length - 1 };
    }

    function renderMain() {
      const targets = DATA.series[activeModel];
      const baseTargets = DATA.series.baseline;
      const reasons = DATA.reasons[activeModel];
      const areas = buildAreas(targets);
      const zoom = getZoomRange(activeRange);

      mainChart.setOption({
        animation: false,
        backgroundColor: "transparent",
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "cross" },
          backgroundColor: "#111821",
          borderColor: "#334155",
          textStyle: { color: "#e6edf3", fontSize: 12 },
          formatter(params) {
            const idx = params[0]?.dataIndex;
            if (idx == null) return "";
            const b = DATA.bars[idx];
            const t = targets[idx];
            const bt = baseTargets[idx];
            const r = reasons[idx] || "-";
            return [
              "<b>" + b[0] + "</b>",
              "开 " + b[1].toFixed(2) + " 高 " + b[2].toFixed(2) + " 低 " + b[3].toFixed(2) + " 收 " + b[4].toFixed(2),
              "当前模型目标仓位: <b>" + (t == null ? "-" : t + "%") + "</b> (" + r + ")",
              "生产 3 档基线目标: " + (bt == null ? "-" : bt + "%")
            ].join("<br/>");
          }
        },
        axisPointer: { link: [{ xAxisIndex: "all" }] },
        grid: [
          { left: 58, right: 20, top: 18, height: "58%" },
          { left: 58, right: 20, top: "68%", height: "21%" }
        ],
        xAxis: [
          {
            type: "category",
            data: dates,
            axisLine: { lineStyle: { color: "#334155" } },
            axisLabel: { show: false }
          },
          {
            type: "category",
            gridIndex: 1,
            data: dates,
            axisLine: { lineStyle: { color: "#334155" } },
            axisLabel: { color: "#8b9bb0", fontSize: 11 }
          }
        ],
        yAxis: [
          {
            scale: true,
            splitLine: { lineStyle: { color: "#1e293b" } },
            axisLabel: { color: "#8b9bb0", fontSize: 11 }
          },
          {
            gridIndex: 1,
            min: 0,
            max: 100,
            interval: 20,
            splitLine: { lineStyle: { color: "#1e293b" } },
            axisLabel: { color: "#8b9bb0", fontSize: 11, formatter: "{value}%" }
          }
        ],
        dataZoom: [
          { type: "inside", xAxisIndex: [0, 1], startValue: zoom.startValue, endValue: zoom.endValue },
          { type: "slider", xAxisIndex: [0, 1], bottom: 6, height: 22, startValue: zoom.startValue, endValue: zoom.endValue }
        ],
        series: [
          {
            id: "bands",
            type: "custom",
            coordinateSystem: "cartesian2d",
            silent: true,
            z: 0,
            encode: { x: -1, y: -1, tooltip: [] },
            data: areas.map(a => [a.firstIndex, a.lastIndex]),
            renderItem(params, api) {
              const area = areas[params.dataIndex];
              const grid = params.coordSys;
              const size = api.size([1, 0]);
              const half = (Array.isArray(size) ? size[0] : size) / 2;
              const left = Math.max(grid.x, api.coord([area.firstIndex, 0])[0] - half);
              const right = Math.min(grid.x + grid.width, api.coord([area.lastIndex, 0])[0] + half);
              if (!(right > left)) return;
              return {
                type: "rect",
                shape: { x: left, y: grid.y, width: right - left, height: grid.height },
                style: { fill: area.color }
              };
            }
          },
          {
            name: "日经 225",
            type: "candlestick",
            data: ohlc,
            itemStyle: {
              color: "#22c55e",
              color0: "#ef4444",
              borderColor: "#22c55e",
              borderColor0: "#ef4444"
            }
          },
          {
            name: "当前模型目标",
            type: "line",
            xAxisIndex: 1,
            yAxisIndex: 1,
            step: "end",
            showSymbol: false,
            lineStyle: { width: 2, color: "#38bdf8" },
            data: targets
          },
          {
            name: "生产3档基线",
            type: "line",
            xAxisIndex: 1,
            yAxisIndex: 1,
            step: "end",
            showSymbol: false,
            lineStyle: { width: 1.4, type: "dashed", color: "#94a3b8" },
            data: baseTargets
          }
        ]
      }, true);
    }

    function renderEquity() {
      const colors = { baseline: "#94a3b8", modelA: "#38bdf8", modelB: "#f59e0b", modelC: "#a855f7" };
      equityChart.setOption({
        animation: false,
        backgroundColor: "transparent",
        tooltip: { trigger: "axis", backgroundColor: "#111821", borderColor: "#334155", textStyle: { color: "#e6edf3", fontSize: 12 } },
        legend: { top: 0, textStyle: { color: "#cbd5e1", fontSize: 11 } },
        grid: { left: 58, right: 20, top: 28, bottom: 24 },
        xAxis: { type: "category", data: dates, axisLabel: { color: "#8b9bb0", fontSize: 11 } },
        yAxis: { type: "log", splitLine: { lineStyle: { color: "#1e293b" } }, axisLabel: { color: "#8b9bb0", fontSize: 11 } },
        series: DATA.reports.map(r => ({
          name: r.shortLabel,
          type: "line",
          showSymbol: false,
          lineStyle: { width: r.id === activeModel ? 2.4 : 1.3, color: colors[r.id] },
          data: DATA.equity[r.id]
        }))
      }, true);
    }

    function renderSideAndTables() {
      const report = DATA.reports.find(r => r.id === activeModel);
      document.getElementById("sideName").textContent = report.name;
      document.getElementById("sideDesc").textContent = report.description;
      const m = report.full5bp;
      document.getElementById("kpiGrid").innerHTML = [
        ["全周期收益 (5bp)", (m.netReturnPct >= 0 ? "+" : "") + m.netReturnPct + "%"],
        ["最大回撤", "-" + m.maxDrawdownPct + "%"],
        ["Sharpe / Calmar", m.sharpe + " / " + m.calmar],
        ["调仓次数 / 均仓", m.switches + " 次 / " + m.avgExposurePct + "%"]
      ].map(([k, v]) => '<div class="kpi"><div class="k">' + k + '</div><div class="v">' + v + '</div></div>').join("");

      const allTiers = [100, 80, 60, 40, 20, 0];
      document.getElementById("occContainer").innerHTML = allTiers.map(t => {
        const pct = report.occupancyPct[String(t)] ?? 0;
        return '<div class="occ-row">' +
          '<span class="occ-label">' + t + '%</span>' +
          '<div class="occ-bar-wrap"><div class="occ-bar" style="width:' + pct + '%;background:' + TIER_COLORS[t].solid + '"></div></div>' +
          '<span class="occ-val">' + pct.toFixed(1) + '%</span>' +
        '</div>';
      }).join("");

      const recentBody = document.querySelector("#recentTable tbody");
      recentBody.innerHTML = report.recent10.slice(-5).reverse().map(row =>
        '<tr><td>' + row.time + '</td><td><b>' + (row.target == null ? "-" : row.target + "%") + '</b></td><td>' + (row.reason || "-") + '</td></tr>'
      ).join("");

      const tbody = document.querySelector("#summaryTable tbody");
      tbody.innerHTML = DATA.reports.map(r => {
        const f = r.full5bp;
        const s20 = r.full20bp;
        const p1 = r.subperiods[0];
        const p2 = r.subperiods[1];
        const p3 = r.subperiods[2];
        return '<tr class="' + (r.id === activeModel ? "highlight" : "") + '">' +
          '<td><b>' + r.shortLabel + '</b></td>' +
          '<td>+' + f.netReturnPct + '%</td>' +
          '<td>+' + s20.netReturnPct + '%</td>' +
          '<td>' + f.cagrPct + '%</td>' +
          '<td>-' + f.maxDrawdownPct + '%</td>' +
          '<td>' + f.sharpe + '</td>' +
          '<td>' + f.calmar + '</td>' +
          '<td>' + f.switches + '</td>' +
          '<td>' + f.annualTurnover + 'x</td>' +
          '<td>' + f.avgExposurePct + '%</td>' +
          '<td>' + (p1.netReturnPct >= 0 ? "+" : "") + p1.netReturnPct + '%</td>' +
          '<td>' + (p2.netReturnPct >= 0 ? "+" : "") + p2.netReturnPct + '%</td>' +
          '<td>' + (p3.netReturnPct >= 0 ? "+" : "") + p3.netReturnPct + '%</td>' +
        '</tr>';
      }).join("");
    }

    const mb = document.getElementById("modelButtons");
    DATA.reports.forEach(r => {
      const btn = document.createElement("button");
      btn.className = "btn" + (r.id === activeModel ? " active" : "");
      btn.textContent = r.shortLabel;
      btn.onclick = () => {
        activeModel = r.id;
        mb.querySelectorAll(".btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderMain();
        renderEquity();
        renderSideAndTables();
      };
      mb.appendChild(btn);
    });

    document.querySelectorAll("#rangeButtons .btn").forEach(btn => {
      btn.onclick = () => {
        activeRange = btn.dataset.range;
        document.querySelectorAll("#rangeButtons .btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderMain();
      };
    });

    renderMain();
    renderEquity();
    renderSideAndTables();
    window.addEventListener("resize", () => { mainChart.resize(); equityChart.resize(); });
  </script>
</body>
</html>`;
}

function main() {
  mkdirSync(OUTPUT_DIR, { recursive: true });

  const packed = deserialize(readFileSync(BARS_PATH));
  const bars: MarketBar[] = unpackMarketBars(packed);
  const aux = JSON.parse(readFileSync(AUX_PATH, "utf8"));
  const creditJson = JSON.parse(readFileSync(CREDIT_PATH, "utf8"));
  const volJson = JSON.parse(readFileSync(VOL_DERIV_PATH, "utf8"));

  const auxiliary = {
    vix: aux.vix as { date: string; value: number }[],
    credit: creditJson.values as { date: string; value: number }[],
    vvix: volJson.vvix as { date: string; value: number }[],
    vix3m: volJson.vix3m as { date: string; value: number }[],
    move: volJson.move as { date: string; value: number }[],
  };

  const features = buildSharedFeatures(bars, auxiliary);
  const baselineRaw = buildV5OptContext(bars, auxiliary);
  const baseline: TierObservation[] = baselineRaw.map((r) => ({
    time: r.time,
    target: r.target as SixTierAllocation | null,
    effective: r.effective as SixTierAllocation | null,
    reason: r.reason,
    changedAt: r.changedAt,
  }));

  const modelA = buildModelALadder(features);
  const modelB = buildModelBScore(features);
  const modelC = buildModelCRamp(baselineRaw);

  verifyCausalPrefix(bars, auxiliary, modelA, modelB, modelC);

  const endDate = bars.at(-1)!.time;
  const subDefs = [
    { label: "P1 (2007-2015)", start: V5_OPT_START_DATE, end: "2015-12-31" },
    { label: "P2 (2016-2021)", start: "2016-01-01", end: "2021-12-31" },
    { label: "P3 (2022-Present)", start: "2022-01-01", end: endDate },
  ];

  const defs = [
    {
      id: "baseline",
      name: "生产基线 · V5-Opt 3档 (0/40/100%)",
      shortLabel: "基线 3档",
      description:
        "当前生产走势分析风控：仅保留 0%（ATR 休克）、40%（VIX/波动警戒）、100%（正常多头）三档，叠加 BIAS200 ±6%、VVIX/VIX3M 与 MOVE 增仓拦截。",
      tiers: [0, 40, 100] as const,
      obs: baseline,
    },
    {
      id: "modelA",
      name: "方案A · 6档风险阶梯状态机 (0/20/40/60/80/100%)",
      shortLabel: "方案A 阶梯6档",
      description:
        "把现有 V5-Opt 因子拆分为 6 档：0% 休克、20% 复合重危、40% 单项警戒、60% 轻度偏弱/初段修复、80% 受限多头（外部波动或信用偏弱）、100% 全面多头。",
      tiers: [0, 20, 40, 60, 80, 100] as const,
      obs: modelA,
    },
    {
      id: "modelB",
      name: "方案B · 6档风险评分映射 (0..5分 -> 100..0%)",
      shortLabel: "方案B 评分6档",
      description:
        "每日统计 5 项独立风险因子（周线向下、破 SMA20、波动抬升、外部衍生物/债市波动、信用走弱），按 0~5 分线性映射 100%/80%/60%/40%/20%/0%，ATR 休克直降 0%。",
      tiers: [0, 20, 40, 60, 80, 100] as const,
      obs: modelB,
    },
    {
      id: "modelC",
      name: "方案C · 3档锚点平滑过渡6档 (0/20/40/60/80/100%)",
      shortLabel: "方案C 平滑6档",
      description:
        "保持生产 V5-Opt 的 0/40/100% 作为目标锚点，休克仍直降 0%，但非休克大减仓先经 60% 过渡，恢复加仓按每 3 日 +20% 阶梯推进。",
      tiers: [0, 20, 40, 60, 80, 100] as const,
      obs: modelC,
    },
  ];

  const startIdx = bars.findIndex((b) => b.time >= V5_OPT_START_DATE);
  const slicedBars = bars.slice(startIdx);
  const equityAligned: Record<string, Array<number | null>> = {};
  const seriesAligned: Record<string, Array<number | null>> = {};
  const reasonsAligned: Record<string, Array<string | null>> = {};
  const reports: ModelReport[] = [];

  for (const d of defs) {
    const full5 = evaluateSeries(bars, d.obs, V5_OPT_START_DATE, endDate, "Full (5bp)", 5);
    const full20 = evaluateSeries(bars, d.obs, V5_OPT_START_DATE, endDate, "Full (20bp)", 20);
    const subperiods = subDefs.map(
      (s) => evaluateSeries(bars, d.obs, s.start, s.end, s.label, 5).metrics,
    );
    const eqByDate = new Map(full5.equityCurve.map((pt) => [pt.time, Number(pt.value.toFixed(4))]));
    equityAligned[d.id] = slicedBars.map((b) => eqByDate.get(b.time) ?? null);
    seriesAligned[d.id] = d.obs.slice(startIdx).map((o) => o.target);
    reasonsAligned[d.id] = d.obs.slice(startIdx).map((o) => o.reason);

    reports.push({
      id: d.id,
      name: d.name,
      shortLabel: d.shortLabel,
      description: d.description,
      tiers: d.tiers,
      full5bp: full5.metrics,
      full20bp: full20.metrics,
      subperiods,
      occupancyPct: computeOccupancy(d.obs, d.tiers),
      recent10: d.obs.slice(-10).map((o, idx) => ({
        time: o.time,
        close: Number(bars[bars.length - 10 + idx]!.close.toFixed(2)),
        target: o.target,
        effective: o.effective,
        reason: o.reason,
      })),
    });
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    dataRange: {
      barsPath: BARS_PATH,
      firstBar: bars[0]!.time,
      evalStart: V5_OPT_START_DATE,
      lastBar: endDate,
      totalBars: bars.length,
      evalBars: slicedBars.length,
    },
    causalPrefixVerified: true,
    reports,
  };

  writeFileSync(`${OUTPUT_DIR}/summary.json`, JSON.stringify(summary, null, 2), "utf8");
  const html = buildHtmlPreview({
    bars: slicedBars.map((b) => [
      b.time,
      Number(b.open.toFixed(2)),
      Number(b.high.toFixed(2)),
      Number(b.low.toFixed(2)),
      Number(b.close.toFixed(2)),
    ]),
    series: seriesAligned,
    reasons: reasonsAligned,
    equity: equityAligned,
    reports,
  });
  writeFileSync(`${OUTPUT_DIR}/preview.html`, html, "utf8");

  console.log("=== 6-Tier Trend Analysis Risk Control Study ===");
  console.log(`Sample: ${V5_OPT_START_DATE} .. ${endDate} (${slicedBars.length} sessions)`);
  console.log("Causal prefix check: PASSED\n");
  for (const r of reports) {
    const f = r.full5bp;
    console.log(
      `${r.shortLabel.padEnd(14)} | 5bp: +${f.netReturnPct}% | 20bp: +${r.full20bp.netReturnPct}% | MaxDD: -${f.maxDrawdownPct}% | Sharpe: ${f.sharpe} | Calmar: ${f.calmar} | Sw: ${f.switches} | AvgExp: ${f.avgExposurePct}%`,
    );
    console.log(`   Occupancy: ${JSON.stringify(r.occupancyPct)}`);
    console.log(
      `   Subperiods: P1=${r.subperiods[0]!.netReturnPct}% | P2=${r.subperiods[1]!.netReturnPct}% | P3=${r.subperiods[2]!.netReturnPct}%`,
    );
  }
  console.log(`\nWrote ${OUTPUT_DIR}/summary.json and ${OUTPUT_DIR}/preview.html`);
}

main();
