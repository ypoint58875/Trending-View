/**
 * Multi-window Cycle Validation v18 ablation check across:
 *   - 2000 sessions (~2018-08 .. 2026-11, matching typical Cycle Validation evaluation history)
 *   - Trailing 500 sessions (~2y)
 *   - Trailing 250 sessions (~1y)
 *   - Trailing 128 sessions (default screening & chart window)
 * Using BOTH 128-day screening window and 10-day screening window.
 */
import { readFileSync } from "node:fs";
import { buildV5OptContext } from "../../lib/analysis/v5-opt-context";
import { atr, ema, rsi, sma, wma } from "../../lib/analysis/indicators";
import { buildVvixSpikeMask } from "../../lib/analysis/vol-derivatives-risk";
import {
  POSITION_SHAPE_RSI_PERIOD,
  POSITION_SHAPE_ENTRY_RSI_LOOKBACK,
  POSITION_SHAPE_ENTRY_RSI_THRESHOLD,
  ORDINARY_EXIT_RANGE_FRACTION,
  SUPPLEMENTAL_MINIMUM_HOLD_BARS,
  EARLY_POSITION_STOP_BARS,
  EARLY_POSITION_STOP_FRACTION,
  POST_STOP_WAIT_BARS,
} from "../../lib/analysis/sma-position-overlay";
import { buildStrategyCycleRollingSchedule } from "../../lib/analysis/strategy-cycle-validation";
import { buildScreeningCandidates } from "../../lib/analysis/screening";
import { STRATEGIES } from "../../lib/analysis/strategies";
import type { MarketBar } from "../../lib/market/types";

const rawBaseline = JSON.parse(readFileSync("research/nikkei-100-indicators/data/nikkei_baseline.json", "utf8"));
const bars: MarketBar[] = rawBaseline.bars;
const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const creditJson = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const dates = bars.map((b) => b.time);
const closes = bars.map((b) => b.close);

const v5Obs = buildV5OptContext(bars, { vix: aux.vix, credit: creditJson.values, vvix: volJson.vvix, vix3m: volJson.vix3m });
const v5Zero = v5Obs.map((o) => (o.target ?? 100) <= 0);

const ema7 = ema(closes, 7), sma11 = sma(closes, 11), wma7 = wma(closes, 7), sma20 = sma(closes, 20);
const atr14 = atr(bars, 14), shapeRsi = rsi(closes, POSITION_SHAPE_RSI_PERIOD);
const vvixBlocked = buildVvixSpikeMask(dates, volJson.vvix).mask;
const fTurns = ema7.map((v, i) => v != null && ema7[i - 1] != null && ema7[i - 2] != null && v > ema7[i - 1]! && ema7[i - 1]! <= ema7[i - 2]!);
const fProtected = sma11.map((v, i) => v != null && sma11[i - 1] != null && sma11[i - 1]! > 0 && v / sma11[i - 1]! - 1 > 0.00075);
const fFullClearProtected = sma11.map((v, i) => v == null || sma11[i - 1] == null || sma11[i - 1]! <= 0 || 100 * (v / sma11[i - 1]! - 1) >= 0.075);
const fEntryAllowed = wma7.map((v, i) => v != null && wma7[i - 1] != null && v >= wma7[i - 1]!);
const fWmaNeg = wma7.map((v, i) => v != null && wma7[i - 1] != null && v < wma7[i - 1]!);
const fSuppAllowed = closes.map((c, i) => sma20[i] != null && c > sma20[i]!);
const fRecoveryAllowed = ema7.map((v, i) => v != null && ema7[i - 1] != null && v > ema7[i - 1]! && wma7[i] != null && wma7[i - 1] != null && wma7[i]! > wma7[i - 1]! && closes[i]! > v);
const fShockExit = closes.map((c, i) => ema7[i] != null && c < ema7[i]! && atr14[i - 1] != null && atr14[i - 1]! > 0 && closes[i - 1]! - c >= 2 * atr14[i - 1]!);
const fShapeExit = bars.map((b, i) => i >= 3 && shapeRsi[i] != null && shapeRsi[i]! < 35 && bars[i - 3]!.high > bars[i - 2]!.high && bars[i - 2]!.high > bars[i - 1]!.high && bars[i - 1]!.high > b.high);
const fShapeEntry = bars.map((b, i) => {
  if (i < 1 || shapeRsi[i] == null || shapeRsi[i - 1] == null || shapeRsi[i]! <= shapeRsi[i - 1]! || b.low <= bars[i - 1]!.low || b.close <= bars[i - 1]!.high) return false;
  if (!shapeRsi.slice(Math.max(0, i - POSITION_SHAPE_ENTRY_RSI_LOOKBACK), i).some((v) => v != null && v <= POSITION_SHAPE_ENTRY_RSI_THRESHOLD)) return false;
  let lowIdx = Math.max(0, i - 10);
  for (let c = lowIdx + 1; c < i; c++) if (closes[c]! <= closes[lowIdx]!) lowIdx = c;
  let peak = 0;
  for (let c = Math.max(0, lowIdx - 10); c < lowIdx; c++) peak = Math.max(peak, closes[c]!);
  return peak > 0 && closes[lowIdx]! > 0 && 1 - closes[lowIdx]! / peak + 1e-12 >= 0.09;
});
const fReversal = bars.map((b, i) => {
  if (i < 11) return false;
  let lowIdx = i;
  for (let n = i - 4; n <= i; n++) if (bars[n]!.open <= bars[lowIdx]!.open) lowIdx = n;
  const low = bars[lowIdx]!.open;
  let peak = 0;
  for (let n = Math.max(0, lowIdx - 10); n < lowIdx; n++) peak = Math.max(peak, closes[n]!);
  const prev = bars[i - 1]!;
  if (low <= 0 || peak <= 0 || low > peak * 0.95) return false;
  return prev.close < prev.open && b.open <= prev.close && b.close > prev.open && b.close > b.open;
});

const evalSessions = 2000;
const s0 = bars.length - evalSessions;
const stratById = new Map(STRATEGIES.map((s) => [s.id, s]));
const allCandidates = buildScreeningCandidates(["long", "short"], [], "1d");

const logRet = new Float64Array(bars.length);
for (let i = 1; i < bars.length; i++) {
  logRet[i] = Math.log(closes[i]! / closes[i - 1]!);
}
const logFee = Math.log(1 - 0.0005);

function buildRollingRaw(win: number): number[] {
  const schedule = buildStrategyCycleRollingSchedule(bars, evalSessions, win)!;
  const decisionIndexes = schedule.decisionIndexes;
  const bestScore = new Float64Array(decisionIndexes.length).fill(-Infinity);
  const bestCandIdx = new Int32Array(decisionIndexes.length).fill(0);
  const pref = new Float64Array(bars.length + 1);
  for (let c = 0; c < allCandidates.length; c++) {
    const cand = allCandidates[c]!;
    const strat = stratById.get(cand.strategyId);
    if (!strat) continue;
    const target = strat.buildTarget(bars, cand.parameters);
    // O(1) per window via cumulative log-return prefix sum
    pref[0] = 0;
    let prev = 0;
    for (let i = 0; i < bars.length; i++) {
      const d = target[i] ?? 0;
      let step = i > 0 ? prev * logRet[i]! : 0;
      const turn = Math.abs(d - prev);
      if (turn > 1e-9) step += turn * logFee;
      pref[i + 1] = pref[i]! + step;
      prev = d;
    }
    for (let j = 0; j < decisionIndexes.length; j++) {
      const endIdx = decisionIndexes[j]!;
      const st = Math.max(0, endIdx - win + 1);
      const sc = pref[endIdx + 1]! - pref[st]!;
      if (sc > bestScore[j]!) { bestScore[j] = sc; bestCandIdx[j] = c; }
    }
  }
  const cache = new Map<number, readonly number[]>();
  const out = new Array<number>(bars.length).fill(0);
  let active: readonly number[] | null = null;
  let dPtr = 0;
  for (let i = s0; i < bars.length; i++) {
    if (dPtr < decisionIndexes.length && decisionIndexes[dPtr] === i) {
      const cIdx = bestCandIdx[dPtr]!;
      let t = cache.get(cIdx);
      if (!t) {
        const cand = allCandidates[cIdx]!;
        t = stratById.get(cand.strategyId)!.buildTarget(bars, cand.parameters);
        cache.set(cIdx, t);
      }
      active = t;
      dPtr++;
    }
    out[i] = active ? (active[i] ?? 0) : 0;
  }
  return out;
}

interface Opts { earlyStop: boolean; recovery: boolean; vvix: boolean; v5ZeroGate: boolean }

function sim(raw: readonly number[], startIdx: number, opts: Opts) {
  const fee = 0.0005;
  let eq = 1.0, alloc = 0.0, peak = 1.0, maxDd = 0.0;
  let pending: number | null = null, lastSupplement: number | null = null, entryIndex: number | null = null;
  let entryClose = 0, recoveryTarget: number | null = null, stoppedAt = -1, blockedUntil = 0;
  let epCost = 0, epHigh = 0, epLow = 0, hasEp = false;
  for (let i = startIdx; i < bars.length; i++) {
    if (i > startIdx) eq *= 1 + alloc * (closes[i]! / closes[i - 1]! - 1);
    if (hasEp) { epHigh = Math.max(epHigh, bars[i]!.high); epLow = Math.min(epLow, bars[i]!.low); }
    const prevAlloc = alloc;
    const desiredRaw = raw[i] ?? 0;
    const prevRaw = i > 0 ? (raw[i - 1] ?? 0) : 0;
    const origInc = desiredRaw > prevRaw + 1e-10;
    const origRed = desiredRaw < prevRaw - 1e-10;
    let hasOrig = origInc || origRed;
    const blk = (opts.vvix && vvixBlocked[i]!) || (opts.v5ZeroGate && v5Zero[i]!);
    const entryOk = fEntryAllowed[i]!;
    const inStopWin = entryIndex !== null && i > entryIndex && i - entryIndex <= EARLY_POSITION_STOP_BARS;
    const hitEarlyStop = opts.earlyStop && prevAlloc > 1e-10 && inStopWin && entryClose > 0 && closes[i]! <= entryClose * (1 - EARLY_POSITION_STOP_FRACTION);
    const hitAtrShock = prevAlloc > 1e-10 && fShockExit[i]!;
    let nextAlloc = alloc;
    if (hitEarlyStop || hitAtrShock) {
      stoppedAt = i; recoveryTarget = hitEarlyStop ? alloc : null;
      blockedUntil = hitEarlyStop ? i + POST_STOP_WAIT_BARS + 1 : Math.max(blockedUntil, i + 1);
      nextAlloc = 0; pending = null; lastSupplement = null; entryIndex = null;
      if (!hitEarlyStop) entryClose = 0;
    } else {
      if (origInc && desiredRaw > nextAlloc + 1e-10 && !blk) {
        pending = null;
        if (!(nextAlloc <= 1e-10 && i < blockedUntil) && (nextAlloc > 1e-10 || entryOk)) nextAlloc = Math.max(nextAlloc, desiredRaw);
      } else if (origRed && desiredRaw < nextAlloc - 1e-10) {
        pending = Math.min(pending ?? nextAlloc, desiredRaw);
      }
      if (prevAlloc <= 1e-10 && nextAlloc <= 1e-10 && pending === null && fReversal[i] && !blk &&
        !origInc && (!hasOrig || origRed) && (i >= blockedUntil || i - stoppedAt >= POST_STOP_WAIT_BARS - 1)) {
        nextAlloc = 1; lastSupplement = i;
      } else if (!(prevAlloc <= 1e-10 && i < blockedUntil)) {
        if (prevAlloc > 1e-10 && fShapeExit[i] && !origInc) { pending = Math.min(pending ?? nextAlloc, 0); hasOrig = true; }
        if (pending !== null) {
          const holdProt = lastSupplement !== null && i - lastSupplement < SUPPLEMENTAL_MINIMUM_HOLD_BARS;
          const isFullClear = pending <= 1e-10;
          const trendProt = !isFullClear && !fWmaNeg[i]!;
          const slopeProt = isFullClear ? fFullClearProtected[i]! : fProtected[i]!;
          const rangeProt = isFullClear && hasEp && (epHigh - epLow) / epCost < ORDINARY_EXIT_RANGE_FRACTION - 1e-12;
          if (!holdProt && !trendProt && !slopeProt && !rangeProt) { nextAlloc = Math.min(nextAlloc, pending); pending = null; }
        }
        if (nextAlloc <= 1e-10) lastSupplement = null;
        if (nextAlloc <= 1e-10 && !hasOrig && !blk && fTurns[i] && entryOk && fSuppAllowed[i]) { nextAlloc = 1; pending = null; lastSupplement = i; }
        if (opts.recovery && recoveryTarget !== null && i > stoppedAt && !hasOrig && !blk && fRecoveryAllowed[i]) {
          nextAlloc = Math.max(nextAlloc, recoveryTarget); pending = null; recoveryTarget = null; entryIndex = i; entryClose = closes[i]!;
        }
        if (prevAlloc <= 1e-10 && nextAlloc <= 1e-10 && !hasOrig && pending === null && i >= blockedUntil && entryOk && !blk && fShapeEntry[i]) {
          nextAlloc = 1; lastSupplement = i;
        }
      }
      if (prevAlloc <= 1e-10 && nextAlloc > 1e-10) { entryIndex = i; entryClose = closes[i]!; recoveryTarget = null; }
      else if (prevAlloc > 1e-10 && nextAlloc <= 1e-10) { entryIndex = null; entryClose = 0; recoveryTarget = null; }
    }
    const turn = Math.abs(nextAlloc - alloc);
    if (turn > 1e-9) {
      eq *= 1 - turn * fee;
      if (alloc <= 1e-10 && nextAlloc > 1e-10) { hasEp = true; epCost = closes[i]! * 1.0003; epHigh = closes[i]!; epLow = closes[i]!; }
      else if (alloc > 1e-10 && nextAlloc <= 1e-10) hasEp = false;
      alloc = nextAlloc;
    }
    if (eq > peak) peak = eq;
    const dd = (eq / peak - 1) * 100;
    if (dd < maxDd) maxDd = dd;
  }
  return { ret: Number(((eq - 1) * 100).toFixed(2)), dd: Number(maxDd.toFixed(2)) };
}

for (const win of [10, 128]) {
  const raw = buildRollingRaw(win);
  console.log(`\n=== Screening Window = ${win}d (Eval: 2000d=${dates[s0]}..${dates.at(-1)}) ===`);
  const variants: Array<[string, Opts]> = [
    ["v17 (no VVIX)", { earlyStop: true, recovery: true, vvix: false, v5ZeroGate: false }],
    ["v18 (with VVIX)", { earlyStop: true, recovery: true, vvix: true, v5ZeroGate: false }],
    ["v18 - earlyStop/rec", { earlyStop: false, recovery: false, vvix: true, v5ZeroGate: false }],
    ["v18 + V5-Opt 0% Gate", { earlyStop: true, recovery: true, vvix: true, v5ZeroGate: true }],
    ["v18 - earlyStop + V5", { earlyStop: false, recovery: false, vvix: true, v5ZeroGate: true }],
  ];
  for (const [label, opts] of variants) {
    const r2000 = sim(raw, bars.length - 2000, opts);
    const r500 = sim(raw, bars.length - 500, opts);
    const r250 = sim(raw, bars.length - 250, opts);
    const r128 = sim(raw, bars.length - 128, opts);
    console.log(
      `  ${label.padEnd(22)} | 2000d: ${r2000.ret.toFixed(1).padStart(6)}% (${r2000.dd.toFixed(1)}%) | ` +
      `500d: ${r500.ret.toFixed(1).padStart(5)}% (${r500.dd.toFixed(1)}%) | ` +
      `250d: ${r250.ret.toFixed(1).padStart(5)}% (${r250.dd.toFixed(1)}%) | ` +
      `128d: ${r128.ret.toFixed(1).padStart(5)}% (${r128.dd.toFixed(1)}%)`,
    );
  }
}
