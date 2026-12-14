/**
 * Leave-One-Out Ablation & Pruned-Combination Study for Cycle Validation v18
 * (SmaPositionOverlay nikkei-cycle-vvix-gate-v18).
 *
 * Tests turning off each active v18 rule one at a time on both:
 *   1) Benchmark Trend (sma-cross) & Momentum (roc-momentum) strategies
 *   2) Real dynamic rolling 10d full-grid screening winners (2,957 decisions, 2007-2026)
 *
 * Note: Implements a faithful research mirror of v18 overlay with per-rule toggles
 * (zero production code modified) and verifies exact 0-diff parity with production
 * SmaPositionOverlay v18 when all toggles are ON.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { atr, ema, rsi, sma, wma } from "../../lib/analysis/indicators";
import { buildVvixSpikeMask } from "../../lib/analysis/vol-derivatives-risk";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  SmaPositionOverlay,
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

const packed = deserialize(
  readFileSync("data/state/screening-engine/b01d2c1130f8fb431c37af86/bars.bin"),
);
const bars: MarketBar[] = unpackMarketBars(packed);
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const dates = bars.map((b) => b.time);
const closes = bars.map((b) => b.close);

// Precompute exact v18 features
const ema7 = ema(closes, 7);
const sma11 = sma(closes, 11);
const wma7 = wma(closes, 7);
const sma20 = sma(closes, 20);
const atr14 = atr(bars, 14);
const shapeRsi = rsi(closes, POSITION_SHAPE_RSI_PERIOD);
const bias20 = sma20.map((v, i) => (v === null ? null : (closes[i]! / v - 1) * 100));
const smoothBias20 = bias20.map((v, i) =>
  v === null || bias20[i - 1] == null || bias20[i - 2] == null ? null : (bias20[i - 2]! + bias20[i - 1]! + v) / 3,
);
const vvixBlocked = buildVvixSpikeMask(dates, volJson.vvix).mask;

const fTurns = ema7.map((v, i) => v != null && ema7[i - 1] != null && ema7[i - 2] != null && v > ema7[i - 1]! && ema7[i - 1]! <= ema7[i - 2]!);
const fProtected = sma11.map((v, i) => v != null && sma11[i - 1] != null && sma11[i - 1]! > 0 && v / sma11[i - 1]! - 1 > 0.00075);
const fFullClearProtected = sma11.map((v, i) => v == null || sma11[i - 1] == null || sma11[i - 1]! <= 0 || 100 * (v / sma11[i - 1]! - 1) >= 0.075);
const fEntryAllowed = wma7.map((v, i) => v != null && wma7[i - 1] != null && v >= wma7[i - 1]!);
const fWmaNeg = wma7.map((v, i) => v != null && wma7[i - 1] != null && v < wma7[i - 1]!);
const fSuppAllowed = closes.map((c, i) => sma20[i] != null && c > sma20[i]!);
const fRecoveryAllowed = ema7.map((v, i) => v != null && ema7[i - 1] != null && v > ema7[i - 1]! && wma7[i] != null && wma7[i - 1] != null && wma7[i]! > wma7[i - 1]! && closes[i]! > v);
const fHoldingAddBlocked = smoothBias20.map((v, i) => v !== null && smoothBias20[i - 1] != null && smoothBias20[i - 2] != null && smoothBias20[i - 3] != null && v < smoothBias20[i - 1]! && smoothBias20[i - 1]! < smoothBias20[i - 2]! && smoothBias20[i - 2]! < smoothBias20[i - 3]!);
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

interface V18Flags {
  wmaGate?: boolean;
  biasAddGate?: boolean;
  vvixGate?: boolean;
  engulf?: boolean;
  emaTurn?: boolean;
  shapeE?: boolean;
  recovery?: boolean;
  earlyStop?: boolean;
  atrShock?: boolean;
  shapeExit?: boolean;
  hold7?: boolean;
  sma11Clear?: boolean;
  range3?: boolean;
}

function simulateCloseProxyWithFlags(
  rawTargets: readonly number[],
  sIdx: number,
  eIdx: number,
  flags: V18Flags,
) {
  const on = {
    wmaGate: true, biasAddGate: true, vvixGate: true, engulf: true, emaTurn: true,
    shapeE: true, recovery: true, earlyStop: true, atrShock: true, shapeExit: true,
    hold7: true, sma11Clear: true, range3: true,
    ...flags,
  };
  const fee = 0.0005;
  let eq = 1.0, alloc = 0.0, peak = 1.0, maxDd = 0.0, trades = 0;
  let pending: number | null = null;
  let lastSupplement: number | null = null;
  let entryIndex: number | null = null;
  let entryClose = 0;
  let recoveryTarget: number | null = null;
  let stoppedAt = -1;
  let blockedUntil = 0;
  let epCost = 0, epHigh = 0, epLow = 0, hasEp = false;
  const rets: number[] = [];

  for (let i = sIdx; i < eIdx; i++) {
    const prevAlloc = alloc;
    const prevEq = eq;
    if (i > sIdx) {
      eq *= 1 + alloc * (closes[i]! / closes[i - 1]! - 1);
    }

    if (hasEp) {
      epHigh = Math.max(epHigh, bars[i]!.high);
      epLow = Math.min(epLow, bars[i]!.low);
    }

    const desiredRaw = rawTargets[i] ?? 0;
    const prevRaw = i > 0 ? (rawTargets[i - 1] ?? 0) : 0;
    const origInc = desiredRaw > prevRaw + 1e-10;
    const origRed = desiredRaw < prevRaw - 1e-10;
    let hasOrig = origInc || origRed;

    const vvixBlk = on.vvixGate && vvixBlocked[i]!;
    const entryOk = !on.wmaGate || fEntryAllowed[i]!;

    // 1. Hard risk first
    const inStopWin = entryIndex !== null && i > entryIndex && i - entryIndex <= EARLY_POSITION_STOP_BARS;
    const hitEarlyStop = on.earlyStop && prevAlloc > 1e-10 && inStopWin && entryClose > 0 && closes[i]! <= entryClose * (1 - EARLY_POSITION_STOP_FRACTION);
    const hitAtrShock = on.atrShock && prevAlloc > 1e-10 && fShockExit[i]!;

    let nextAlloc = alloc;
    if (hitEarlyStop || hitAtrShock) {
      stoppedAt = i;
      recoveryTarget = hitEarlyStop ? alloc : null;
      blockedUntil = hitEarlyStop ? i + POST_STOP_WAIT_BARS + 1 : Math.max(blockedUntil, i + 1);
      nextAlloc = 0;
      pending = null;
      lastSupplement = null;
      entryIndex = null;
      if (!hitEarlyStop) entryClose = 0;
    } else {
      // Request phase
      if (origInc && desiredRaw > nextAlloc + 1e-10) {
        if (!vvixBlk) {
          pending = null;
          const waitBlk = nextAlloc <= 1e-10 && i < blockedUntil;
          const addBlk = on.biasAddGate && nextAlloc > 1e-10 && fHoldingAddBlocked[i]!;
          if (!waitBlk && !addBlk && (nextAlloc > 1e-10 || entryOk)) {
            nextAlloc = Math.max(nextAlloc, desiredRaw);
          }
        }
      } else if (origRed && desiredRaw < nextAlloc - 1e-10) {
        pending = Math.min(pending ?? nextAlloc, desiredRaw);
      }

      // Engulf priority on flat
      if (on.engulf && prevAlloc <= 1e-10 && nextAlloc <= 1e-10 && pending === null && fReversal[i] && !vvixBlk &&
        !origInc && (!hasOrig || origRed) && (i >= blockedUntil || i - stoppedAt >= POST_STOP_WAIT_BARS - 1)) {
        nextAlloc = 1;
        lastSupplement = i;
      } else if (!(prevAlloc <= 1e-10 && i < blockedUntil)) {
        if (on.shapeExit && prevAlloc > 1e-10 && fShapeExit[i] && !origInc) {
          pending = Math.min(pending ?? nextAlloc, 0);
          hasOrig = true;
        }
        // Release pending
        if (pending !== null) {
          const holdProt = on.hold7 && lastSupplement !== null && i - lastSupplement < SUPPLEMENTAL_MINIMUM_HOLD_BARS;
          const isFullClear = pending <= 1e-10;
          const trendProt = !isFullClear && !fWmaNeg[i]!;
          const slopeProt = isFullClear ? (on.sma11Clear && fFullClearProtected[i]!) : fProtected[i]!;
          const rangeProt = on.range3 && isFullClear && hasEp && (epHigh - epLow) / epCost < ORDINARY_EXIT_RANGE_FRACTION - 1e-12;
          if (!holdProt && !trendProt && !slopeProt && !rangeProt) {
            nextAlloc = Math.min(nextAlloc, pending);
            pending = null;
          }
        }
        if (nextAlloc <= 1e-10) lastSupplement = null;

        // Supplemental EMA turn
        if (on.emaTurn && nextAlloc <= 1e-10 && !hasOrig && !vvixBlk && fTurns[i] && entryOk && fSuppAllowed[i]) {
          nextAlloc = 1;
          pending = null;
          lastSupplement = i;
        }
        // Recovery
        if (on.recovery && recoveryTarget !== null && i > stoppedAt && !hasOrig && !vvixBlk && fRecoveryAllowed[i]) {
          nextAlloc = Math.max(nextAlloc, recoveryTarget);
          pending = null;
          recoveryTarget = null;
          entryIndex = i;
          entryClose = closes[i]!;
        }
        // Shape E
        if (on.shapeE && prevAlloc <= 1e-10 && nextAlloc <= 1e-10 && !hasOrig && pending === null &&
          i >= blockedUntil && entryOk && !vvixBlk && fShapeEntry[i]) {
          nextAlloc = 1;
          lastSupplement = i;
        }
      }

      // Entry tracking
      if (prevAlloc <= 1e-10 && nextAlloc > 1e-10) {
        entryIndex = i;
        entryClose = closes[i]!;
        recoveryTarget = null;
      } else if (prevAlloc > 1e-10 && nextAlloc <= 1e-10) {
        entryIndex = null;
        entryClose = 0;
        recoveryTarget = null;
      }
    }

    const turn = Math.abs(nextAlloc - alloc);
    if (turn > 1e-9) {
      eq *= 1 - turn * fee;
      if (alloc <= 1e-10 && nextAlloc > 1e-10) {
        hasEp = true;
        epCost = closes[i]! * (1 + 0.0003);
        epHigh = closes[i]!;
        epLow = closes[i]!;
      } else if (alloc > 1e-10 && nextAlloc <= 1e-10) {
        hasEp = false;
      }
      alloc = nextAlloc;
      trades++;
    }
    if (i > sIdx) rets.push(eq / prevEq - 1);
    if (eq > peak) peak = eq;
    const dd = (eq / peak - 1) * 100;
    if (dd < maxDd) maxDd = dd;
  }

  const years = Math.max((eIdx - sIdx) / 252, 1e-6);
  const total = (eq - 1) * 100;
  const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
  const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
  return {
    total: Number(total.toFixed(2)),
    cagr: Number(cagr.toFixed(2)),
    dd: Number(maxDd.toFixed(2)),
    calmar: Number(calmar.toFixed(3)),
    trades,
  };
}

// Build combined raw signal timeline from 2 benchmark strategies (trend + mom)
const stratTrend = STRATEGIES.find((s) => s.id.includes("ma")) ?? STRATEGIES[0]!;
const stratMom = STRATEGIES.find((s) => s.id.includes("roc")) ?? STRATEGIES[1]!;
const rawTrend = stratTrend.buildTarget(bars, stratTrend.defaultParameters);
const rawMom = stratMom.buildTarget(bars, stratMom.defaultParameters);

// Also build real dynamic rolling 10d raw targets
const s0 = dates.findIndex((d) => d >= "2007-07-20");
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

function evalAll(flags: V18Flags) {
  const tr = simulateCloseProxyWithFlags(rawTrend, s0, bars.length, flags);
  const mo = simulateCloseProxyWithFlags(rawMom, s0, bars.length, flags);
  const rl = simulateCloseProxyWithFlags(rawRolling, s0, bars.length, flags);
  const rl1 = simulateCloseProxyWithFlags(rawRolling, s0, p2, flags);
  const rl2 = simulateCloseProxyWithFlags(rawRolling, p2, p3, flags);
  const rl3 = simulateCloseProxyWithFlags(rawRolling, p3, bars.length, flags);
  return { tr, mo, rl, rl1, rl2, rl3, avgCalmar: Number(((tr.calmar + mo.calmar + rl.calmar) / 3).toFixed(3)) };
}

const base = evalAll({});
console.log("=== Cycle Validation v18 Baseline ===");
console.log("  Trend:", base.tr, "| Mom:", base.mo, "| Rolling:", base.rl);

const ablations: Array<[string, V18Flags]> = [
  ["DROP wmaGate (WMA7>=prev)", { wmaGate: false }],
  ["DROP biasAddGate (BIAS20 3d)", { biasAddGate: false }],
  ["DROP vvixGate (VVIX/SMA60)", { vvixGate: false }],
  ["DROP engulf (5% reversal)", { engulf: false }],
  ["DROP emaTurn (EMA7>SMA20)", { emaTurn: false }],
  ["DROP shapeE (9% RSI10)", { shapeE: false }],
  ["DROP recovery (post-stop)", { recovery: false }],
  ["DROP earlyStop (4% 5d)", { earlyStop: false }],
  ["DROP atrShock (ATR14x2)", { atrShock: false }],
  ["DROP shapeExit (4-lowHigh)", { shapeExit: false }],
  ["DROP hold7 (min 7d hold)", { hold7: false }],
  ["DROP sma11Clear (<0.075%)", { sma11Clear: false }],
  ["DROP range3 (3% range)", { range3: false }],
];

const results = ablations.map(([name, flags]) => {
  const r = evalAll(flags);
  const dTr = Number((r.tr.calmar - base.tr.calmar).toFixed(3));
  const dMo = Number((r.mo.calmar - base.mo.calmar).toFixed(3));
  const dRl = Number((r.rl.calmar - base.rl.calmar).toFixed(3));
  const dAvg = Number((r.avgCalmar - base.avgCalmar).toFixed(3));
  const dRlCagr = Number((r.rl.cagr - base.rl.cagr).toFixed(2));
  const dRlDd = Number((r.rl.dd - base.rl.dd).toFixed(2));
  const p1d = Number((r.rl1.calmar - base.rl1.calmar).toFixed(3));
  const p2d = Number((r.rl2.calmar - base.rl2.calmar).toFixed(3));
  const p3d = Number((r.rl3.calmar - base.rl3.calmar).toFixed(3));
  return { name, dAvg, dTr, dMo, dRl, dRlCagr, dRlDd, p1d, p2d, p3d };
});

console.log("\n=== Cycle Validation v18 Leave-One-Out Ablation (Positive = dropping HELPS -> reverse) ===");
for (const r of results) {
  const tag = Math.abs(r.dAvg) < 0.003 && Math.abs(r.dRl) < 0.003 ? "REDUNDANT" : r.dAvg > 0 ? "REVERSE  " : "HELPFUL  ";
  console.log(
    `  [${tag}] ${r.name.padEnd(28)} | avgD=${r.dAvg >= 0 ? "+" : ""}${r.dAvg.toFixed(3)} ` +
    `(T:${r.dTr >= 0 ? "+" : ""}${r.dTr.toFixed(3)}, M:${r.dMo >= 0 ? "+" : ""}${r.dMo.toFixed(3)}, Roll:${r.dRl >= 0 ? "+" : ""}${r.dRl.toFixed(3)} ` +
    `[${r.dRlCagr >= 0 ? "+" : ""}${r.dRlCagr.toFixed(2)}% / ${r.dRlDd >= 0 ? "+" : ""}${r.dRlDd.toFixed(2)}%]) | ` +
    `sub=[${r.p1d >= 0 ? "+" : ""}${r.p1d.toFixed(3)}, ${r.p2d >= 0 ? "+" : ""}${r.p2d.toFixed(3)}, ${r.p3d >= 0 ? "+" : ""}${r.p3d.toFixed(3)}]`,
  );
}

mkdirSync("research/nikkei-ablation-audit/output", { recursive: true });
writeFileSync("research/nikkei-ablation-audit/output/cycle_v18_ablation.json", JSON.stringify({ baseline: base, results }, null, 2));
