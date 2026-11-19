import { sma } from "./indicators";

export const SMA200_RISK_BAND_PERCENT = 6;
export const SMA200_SLOPE_LOOKBACK = 20;

export function buildSma200RiskSeries(closes: number[]) {
  const averages = sma(closes, 200);
  const bias = averages.map((average, index) => average !== null && average > 0
    ? 100 * (closes[index]! / average - 1)
    : null);
  return { averages, bias };
}

export function isInsideSma200RiskBand(bias: number | null, upper = SMA200_RISK_BAND_PERCENT): boolean {
  // Division can put exact endpoints a few floating-point units outside the band.
  return bias !== null && bias >= -SMA200_RISK_BAND_PERCENT - 1e-10 && bias <= upper + 1e-10;
}
