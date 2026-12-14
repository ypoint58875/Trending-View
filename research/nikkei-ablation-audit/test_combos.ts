/**
 * Test pruned combinations and cross-system (V5-Opt x Cycle v18) combinations
 * on both Trend Analysis and Cycle Validation (19y full + 3 subperiods).
 */
import { readFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { buildV5OptContext, V5_OPT_START_DATE } from "../../lib/analysis/v5-opt-context";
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

// Production V5-Opt (with Plan B) targets
const v5Obs = buildV5OptContext(bars, {
  vix: aux.vix,
  credit: creditJson.values,
  vvix: volJson.vvix,
  vix3m: volJson.vix3m,
});
const v5Cap = v5Obs.map((o) => (o.target ?? 100) / 100);

// Exact v18 features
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

// Build rolling 10d raw targets
const s0 = dates.findIndex((d) => d >= V5_OPT_START_DATE);
const p2 = dates.findIndex((d) => d >= "2016-01-01");
const p3 = dates.findIndex((d) => d >= "2022-01-01");
const schedule = buildStrategyCycleRollingSchedule(bars, bars.length - s0, 10)!;
const stratById = new Map(STRATEGIES.map((s) => [s.id, s]));
const allCandidates = buildScreeningCandidates(["long", "short"], [], "1d");
const decisionIndexes = schedule.decisionIndexes;
const bestScore = new Float64Array(decisionIndexes.length).fill(-Infinity);
const bestCandIdx = new Int32Array(decisionIndexes.length).fill(0);
function scoreWindow(target: readonly number[], endIdx: number): number {
  const st = Math.max(1, endIdx - 9);
  let eq = 1.0, alloc = 0.0;
  for (let i = st; i <= endIdx; i++) {
    const d = target[i] ?? 0;
    const t = Math.abs(d - alloc);
    if (t > 1e-9) { eq *= 1 - t * 0.0005; alloc = d; }
    if (i < endIdx) eq *= 1 + alloc * (closes[i + 1]! / closes[i]! - 1);
  }
  return eq - 1;
}
const candTargetsCache = new Map<number, readonly number[]>();
for (let c = 0; c < allCandidates.length; c++) {
  const cand = allCandidates[c]!;
  const strat = stratById.get(cand.strategyId);
  if (!strat) continue;
  const target = strat.buildTarget(bars, cand.parameters);
  for (let j = 0; j < decisionIndexes.length; j++) {
    const sc = scoreWindow(target, decisionIndexes[j]!);
    if (sc > bestScore[j]!) { bestScore[j] = sc; bestCandIdx[j] = c; }
  }
}
const rawRolling = new Array<number>(bars.length).fill(0);
let activeTarget: readonly number[] | null = null;
let dPtr = 0;
for (let i = s0; i < bars.length; i++) {
  if (dPtr < decisionIndexes.length && decisionIndexes[dPtr] === i) {
    const cIdx = bestCandIdx[dPtr]!;
    let t = candTargetsCache.get(cIdx);
    if (!t) {
      const cand = allCandidates[cIdx]!;
      t = stratById.get(cand.strategyId)!.buildTarget(bars, cand.parameters);
      candTargetsCache.set(cIdx, t);
    }
    activeTarget = t;
    dPtr++;
  }
  rawRolling[i] = activeTarget ? (activeTarget[i] ?? 0) : 0;
}

interface ComboOpts {
  earlyStop: boolean;
  recovery: boolean;
  engulf: boolean;
  v5Mode: "none" | "cap" | "entry_gate_zero" | "blend_50_50";
}

function simCombo(sIdx: number, eIdx: number, opts: ComboOpts) {
  const fee = 0.0005;
  let eq = 1.0, alloc = 0.0, peak = 1.0, maxDd = 0.0, trades = 0;
  let pending: number | null = null, lastSupplement: number | null = null, entryIndex: number | null = null;
  let entryClose = 0, recoveryTarget: number | null = null, stoppedAt = -1, blockedUntil = 0;
  let epCost = 0, epHigh = 0, epLow = 0, hasEp = false;
  let cycleAlloc = 0.0;

  for (let i = sIdx; i < eIdx; i++) {
    if (i > sIdx) eq *= 1 + alloc * (closes[i]! / closes[i - 1]! - 1);
    if (hasEp) { epHigh = Math.max(epHigh, bars[i]!.high); epLow = Math.min(epLow, bars[i]!.low); }

    const prevAlloc = cycleAlloc;
    const desiredRaw = rawRolling[i] ?? 0;
    const prevRaw = i > 0 ? (rawRolling[i - 1] ?? 0) : 0;
    const origInc = desiredRaw > prevRaw + 1e-10;
    const origRed = desiredRaw < prevRaw - 1e-10;
    let hasOrig = origInc || origRed;
    const vvixBlk = vvixBlocked[i]! || (opts.v5Mode === "entry_gate_zero" && v5Cap[i]! <= 0);
    const entryOk = fEntryAllowed[i]!;

    const inStopWin = entryIndex !== null && i > entryIndex && i - entryIndex <= EARLY_POSITION_STOP_BARS;
    const hitEarlyStop = opts.earlyStop && prevAlloc > 1e-10 && inStopWin && entryClose > 0 && closes[i]! <= entryClose * (1 - EARLY_POSITION_STOP_FRACTION);
    const hitAtrShock = prevAlloc > 1e-10 && fShockExit[i]!;

    let nextAlloc = cycleAlloc;
    if (hitEarlyStop || hitAtrShock) {
      stoppedAt = i;
      recoveryTarget = hitEarlyStop ? cycleAlloc : null;
      blockedUntil = hitEarlyStop ? i + POST_STOP_WAIT_BARS + 1 : Math.max(blockedUntil, i + 1);
      nextAlloc = 0; pending = null; lastSupplement = null; entryIndex = null;
      if (!hitEarlyStop) entryClose = 0;
    } else {
      if (origInc && desiredRaw > nextAlloc + 1e-10) {
        if (!vvixBlk) {
          pending = null;
          if (!(nextAlloc <= 1e-10 && i < blockedUntil) && (nextAlloc > 1e-10 || entryOk)) nextAlloc = Math.max(nextAlloc, desiredRaw);
        }
      } else if (origRed && desiredRaw < nextAlloc - 1e-10) {
        pending = Math.min(pending ?? nextAlloc, desiredRaw);
      }
      if (opts.engulf && prevAlloc <= 1e-10 && nextAlloc <= 1e-10 && pending === null && fReversal[i] && !vvixBlk &&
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
        if (nextAlloc <= 1e-10 && !hasOrig && !vvixBlk && fTurns[i] && entryOk && fSuppAllowed[i]) { nextAlloc = 1; pending = null; lastSupplement = i; }
        if (opts.recovery && recoveryTarget !== null && i > stoppedAt && !hasOrig && !vvixBlk && fRecoveryAllowed[i]) {
          nextAlloc = Math.max(nextAlloc, recoveryTarget); pending = null; recoveryTarget = null; entryIndex = i; entryClose = closes[i]!;
        }
        if (prevAlloc <= 1e-10 && nextAlloc <= 1e-10 && !hasOrig && pending === null && i >= blockedUntil && entryOk && !vvixBlk && fShapeEntry[i]) {
          nextAlloc = 1; lastSupplement = i;
        }
      }
      if (prevAlloc <= 1e-10 && nextAlloc > 1e-10) { entryIndex = i; entryClose = closes[i]!; recoveryTarget = null; }
      else if (prevAlloc > 1e-10 && nextAlloc <= 1e-10) { entryIndex = null; entryClose = 0; recoveryTarget = null; }
    }
    if (cycleAlloc <= 1e-10 && nextAlloc > 1e-10) { hasEp = true; epCost = closes[i]! * 1.0003; epHigh = closes[i]!; epLow = closes[i]!; }
    else if (cycleAlloc > 1e-10 && nextAlloc <= 1e-10) hasEp = false;
    cycleAlloc = nextAlloc;

    let finalAlloc = cycleAlloc;
    if (opts.v5Mode === "cap") finalAlloc = Math.min(cycleAlloc, v5Cap[i]!);
    else if (opts.v5Mode === "blend_50_50") finalAlloc = 0.5 * cycleAlloc + 0.5 * v5Cap[i]!;

    const turn = Math.abs(finalAlloc - alloc);
    if (turn > 1e-9) { eq *= 1 - turn * fee; alloc = finalAlloc; trades++; }
    if (eq > peak) peak = eq;
    const dd = (eq / peak - 1) * 100;
    if (dd < maxDd) maxDd = dd;
  }
  const years = Math.max((eIdx - sIdx) / 252, 1e-6);
  const total = (eq - 1) * 100;
  const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
  const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
  return { total: Number(total.toFixed(1)), cagr: Number(cagr.toFixed(2)), dd: Number(maxDd.toFixed(2)), calmar: Number(calmar.toFixed(3)), trades };
}

const combos: Array<[string, ComboOpts]> = [
  ["0. Baseline v18 (all on)", { earlyStop: true, recovery: true, engulf: true, v5Mode: "none" }],
  ["1. Prune earlyStop + recovery", { earlyStop: false, recovery: false, engulf: true, v5Mode: "none" }],
  ["2. Prune earlyStop + rec + engulf", { earlyStop: false, recovery: false, engulf: false, v5Mode: "none" }],
  ["3. v18 + V5-Opt Cap (min alloc)", { earlyStop: true, recovery: true, engulf: true, v5Mode: "cap" }],
  ["4. Pruned(1) + V5-Opt Cap", { earlyStop: false, recovery: false, engulf: true, v5Mode: "cap" }],
  ["5. Pruned(1) + V5-Opt 0% EntryGate", { earlyStop: false, recovery: false, engulf: true, v5Mode: "entry_gate_zero" }],
  ["6. 50% Pruned(1) + 50% V5-Opt", { earlyStop: false, recovery: false, engulf: true, v5Mode: "blend_50_50" }],
];

console.log("=== Pruned & Cross-System Combination Results (Real Rolling 2007-2026) ===");
for (const [name, opts] of combos) {
  const f = simCombo(s0, bars.length, opts);
  const s1 = simCombo(s0, p2, opts);
  const s2 = simCombo(p2, p3, opts);
  const s3 = simCombo(p3, bars.length, opts);
  console.log(
    `  ${name.padEnd(36)} | Total=${f.total.toFixed(1).padStart(6)}% | CAGR=${f.cagr.toFixed(2)}% | DD=${f.dd.toFixed(2)}% | Calmar=${f.calmar.toFixed(3)} | Tr=${f.trades} | sub=[${s1.calmar.toFixed(3)}, ${s2.calmar.toFixed(3)}, ${s3.calmar.toFixed(3)}]`,
  );
}
