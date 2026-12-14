import volDerivativesSnapshot from "@/data/processed/v5-opt-vol-derivatives.json";
import { DAILY_HISTORY_LIMIT } from "@/lib/market/history";
import type { NumericSeries } from "./indicators";

export interface RiskObservation {
  date: string;
  value: number;
}

export const VVIX_SMA_PERIOD = 60;
export const VVIX_SMA_MIN_SAMPLES = 30;
export const VVIX_SPIKE_THRESHOLD = 1.2;
export const VIX_TERM_INVERSION_THRESHOLD = 1.0;

export const SKEW_STRESS_THRESHOLD = 145;
export const IG_CREDIT_SMA_PERIOD = 63;
export const IG_CREDIT_SMA_MIN_SAMPLES = 30;

export const MOVE_SMA_PERIOD = 60;
export const MOVE_SMA_MIN_SAMPLES = 30;
export const MOVE_SPIKE_THRESHOLD = 1.2;

let liveSkewObservations: readonly RiskObservation[] | null = null;
let liveIgCreditObservations: readonly RiskObservation[] | null = null;
let liveVvixObservations: readonly RiskObservation[] | null = null;
let liveSkewIgVersion = 0;

let riskIdentity = volDerivativesSnapshot.source.sha256;

function revisedSeries(
  current: readonly RiskObservation[] | null,
  next?: readonly RiskObservation[] | null,
) {
  if (!next) return current;
  if (next.length > DAILY_HISTORY_LIMIT) throw new Error("Risk history exceeds limit");
  if (current && current.length === next.length &&
      current.every((row, i) => row.date === next[i].date && row.value === next[i].value)) return current;
  return next.map(({ date, value }) => ({ date, value }));
}

/** Publish all three inputs together. Partial updates retain unspecified feeds. */
export function setLiveSkewAndIgCreditObservations(
  skew: readonly RiskObservation[] | null | undefined,
  igCredit: readonly RiskObservation[] | null | undefined,
  vvix?: readonly RiskObservation[] | null,
  identity?: string,
): void {
  const nextSkew = revisedSeries(liveSkewObservations, skew);
  const nextCredit = revisedSeries(liveIgCreditObservations, igCredit);
  const nextVvix = revisedSeries(liveVvixObservations, vvix);
  if (nextSkew !== liveSkewObservations || nextCredit !== liveIgCreditObservations ||
      nextVvix !== liveVvixObservations) {
    liveSkewObservations = nextSkew;
    liveIgCreditObservations = nextCredit;
    liveVvixObservations = nextVvix;
    liveSkewIgVersion++;
    riskIdentity = identity ?? "local-" + liveSkewIgVersion;
  } else if (identity) {
    riskIdentity = identity;
  }
}

export function activeCycleRiskSnapshot() {
  return {
    identity: riskIdentity,
    skew: getActiveSkewObservations(),
    igCredit: getActiveIgCreditObservations(),
    vvix: getActiveVvixObservations(),
  };
}

export function getActiveSkewObservations(): readonly RiskObservation[] {
  return liveSkewObservations ?? ((volDerivativesSnapshot as { skew?: RiskObservation[] }).skew ?? []);
}

export function getActiveIgCreditObservations(): readonly RiskObservation[] {
  return liveIgCreditObservations ?? ((volDerivativesSnapshot as { igCredit?: RiskObservation[] }).igCredit ?? []);
}

export function getActiveVvixObservations(): readonly RiskObservation[] {
  return liveVvixObservations ?? ((volDerivativesSnapshot as { vvix?: RiskObservation[] }).vvix ?? []);
}

export function getActiveSkewIgVersion(): number {
  return liveSkewIgVersion;
}

/** Trailing rolling mean over aligned observations, allowing up to half missing values (minSamples). */
export function alignedRollingMean(
  values: NumericSeries,
  period: number,
  minSamples: number = period,
): NumericSeries {
  let total = 0;
  let count = 0;
  return values.map((value, index) => {
    if (value !== null) {
      total += value;
      count += 1;
    }
    const expired = values[index - period];
    if (expired != null) {
      total -= expired;
      count -= 1;
    }
    return count >= minSamples ? total / count : null;
  });
}

function alignPriorObservations(dates: readonly string[], input: readonly RiskObservation[]): NumericSeries {
  if (dates.length > DAILY_HISTORY_LIMIT || input.length > DAILY_HISTORY_LIMIT) {
    throw new Error("Trend auxiliary history exceeds limit");
  }
  let cursor = -1;
  return dates.map((date, index) => {
    if (index && date <= dates[index - 1]!) throw new Error("Unordered trend dates");
    while (cursor + 1 < input.length && input[cursor + 1]!.date < date) cursor += 1;
    return cursor < 0 || Date.parse(date) - Date.parse(input[cursor]!.date) > 7 * 86_400_000
      ? null
      : input[cursor]!.value;
  });
}

/**
 * Strictly causal VVIX spike mask (`prior VVIX / SMA60(prior VVIX) >= 1.20`).
 * Missing or stale (> 7 calendar days) observations fall back permissively to `false`.
 */
export function buildVvixSpikeMask(
  dates: readonly string[],
  vvix?: readonly RiskObservation[],
): { aligned: NumericSeries; mask: boolean[] } {
  if (!vvix?.length || !dates.length) {
    return { aligned: dates.map(() => null), mask: dates.map(() => false) };
  }
  const aligned = alignPriorObservations(dates, vvix);
  const mean60 = alignedRollingMean(aligned, VVIX_SMA_PERIOD, VVIX_SMA_MIN_SAMPLES);
  const mask = aligned.map((value, index) => {
    const baseline = mean60[index];
    return value !== null && baseline !== null && baseline > 0 && value / baseline >= VVIX_SPIKE_THRESHOLD;
  });
  return { aligned, mask };
}

/**
 * Strictly causal Plan B V5-Opt volatility-derivatives stress mask:
 * `(prior VVIX / SMA60 >= 1.20) AND (prior VIX / prior VIX3M >= 1.00)`.
 * Missing or stale inputs fall back permissively to `false`.
 */
export function buildVolDerivativesStressMask(
  dates: readonly string[],
  vix: NumericSeries,
  vvix?: readonly RiskObservation[],
  vix3m?: readonly RiskObservation[],
): { alignedVvix: NumericSeries; alignedVix3m: NumericSeries; mask: boolean[] } {
  const { aligned: alignedVvix, mask: vvixSpike } = buildVvixSpikeMask(dates, vvix);
  if (!vix3m?.length || !dates.length) {
    return { alignedVvix, alignedVix3m: dates.map(() => null), mask: dates.map(() => false) };
  }
  const alignedVix3m = alignPriorObservations(dates, vix3m);
  const mask = dates.map((_, index) => {
    if (!vvixSpike[index]) return false;
    const currentVix = vix[index];
    const currentVix3m = alignedVix3m[index];
    return (
      currentVix !== null &&
      currentVix3m !== null &&
      currentVix3m > 0 &&
      currentVix / currentVix3m >= VIX_TERM_INVERSION_THRESHOLD
    );
  });
  return { alignedVvix, alignedVix3m, mask };
}

/**
 * Strictly causal V5-Opt Treasury bond-volatility stress mask:
 * `prior MOVE / SMA60(prior MOVE) >= 1.20`.
 * Missing or stale (> 7 calendar days) observations fall back permissively to `false`.
 */
export function buildMoveVolStressMask(
  dates: readonly string[],
  move?: readonly RiskObservation[],
): { alignedMove: NumericSeries; mask: boolean[] } {
  if (!move?.length || !dates.length) {
    return { alignedMove: dates.map(() => null), mask: dates.map(() => false) };
  }
  const alignedMove = alignPriorObservations(dates, move);
  const mean60 = alignedRollingMean(alignedMove, MOVE_SMA_PERIOD, MOVE_SMA_MIN_SAMPLES);
  const mask = alignedMove.map((value, index) => {
    const baseline = mean60[index];
    return value !== null && baseline !== null && baseline > 0 && value / baseline >= MOVE_SPIKE_THRESHOLD;
  });
  return { alignedMove, mask };
}

/**
 * Strictly causal Cycle Validation v18 macro stress mask:
 * `((prior SKEW >= 145) OR (prior VVIX / SMA60 >= 1.20)) AND (prior LQD/IEF < SMA63(prior LQD/IEF))`.
 * Missing or stale (> 7 calendar days) observations fall back permissively to `false`.
 */
export function buildSkewIgCreditStressMask(
  dates: readonly string[],
  skew?: readonly RiskObservation[],
  igCredit?: readonly RiskObservation[],
  vvix?: readonly RiskObservation[],
): { alignedSkew: NumericSeries; alignedIgCredit: NumericSeries; alignedVvix: NumericSeries; mask: boolean[] } {
  if (!igCredit?.length || (!skew?.length && !vvix?.length) || !dates.length) {
    return {
      alignedSkew: dates.map(() => null),
      alignedIgCredit: dates.map(() => null),
      alignedVvix: dates.map(() => null),
      mask: dates.map(() => false),
    };
  }
  const alignedSkew = skew?.length ? alignPriorObservations(dates, skew) : dates.map(() => null);
  const alignedIgCredit = alignPriorObservations(dates, igCredit);
  const igMean63 = alignedRollingMean(alignedIgCredit, IG_CREDIT_SMA_PERIOD, IG_CREDIT_SMA_MIN_SAMPLES);
  const { aligned: alignedVvix, mask: vvixSpike } = buildVvixSpikeMask(dates, vvix);
  const mask = dates.map((_, index) => {
    const ig = alignedIgCredit[index];
    const mean = igMean63[index];
    if (ig === null || mean === null || ig >= mean) return false;
    const s = alignedSkew[index];
    return (s !== null && s >= SKEW_STRESS_THRESHOLD) || Boolean(vvixSpike[index]);
  });
  return { alignedSkew, alignedIgCredit, alignedVvix, mask };
}

export type RiskFeedKey = "vix" | "credit" | "vvix" | "vix3m" | "move" | "skew" | "igCredit";

/**
 * Returns risk feed keys whose latest observation strictly prior to `latestMarketDate`
 * is missing or lags by more than `maxLagDays` calendar days (default 4, covering
 * normal weekends and 3-day US holiday weekends without false positives).
 */
export function findStaleRiskFeeds(
  latestMarketDate: string | null | undefined,
  feeds: Partial<Record<RiskFeedKey, readonly RiskObservation[] | undefined>>,
  maxLagDays = 4,
): RiskFeedKey[] {
  if (!latestMarketDate || !/^\d{4}-\d{2}-\d{2}$/.test(latestMarketDate)) return [];
  const targetMs = Date.parse(`${latestMarketDate}T00:00:00Z`);
  if (!Number.isFinite(targetMs)) return [];
  const maxLagMs = Math.max(1, maxLagDays) * 86_400_000;
  const keys: RiskFeedKey[] = ["vix", "credit", "vvix", "vix3m", "move", "skew", "igCredit"];
  const stale: RiskFeedKey[] = [];
  for (const key of keys) {
    const rows = feeds[key];
    if (!rows?.length) {
      stale.push(key);
      continue;
    }
    let latestPrior: string | null = null;
    for (let i = rows.length - 1; i >= 0; i -= 1) {
      const date = rows[i]?.date;
      if (date && date < latestMarketDate && Number.isFinite(rows[i]?.value)) {
        latestPrior = date;
        break;
      }
    }
    if (!latestPrior) {
      stale.push(key);
      continue;
    }
    const priorMs = Date.parse(`${latestPrior}T00:00:00Z`);
    if (!Number.isFinite(priorMs) || targetMs - priorMs > maxLagMs) {
      stale.push(key);
    }
  }
  return stale;
}
