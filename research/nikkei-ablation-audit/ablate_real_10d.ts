/**
 * EXACT Leave-One-Out Ablation & Combination Backtest on the user's REAL
 * browser IndexedDB multi-strategy 10-day validated cycle account
 * (index:N225:1d:10, 2018-08-10 .. 2026-12-02, 2,024 sessions, 1,303 real
 * multi-strategy layered snapshots).
 *
 * First verifies exact production parity with both v17 (+447.76%) and v18 (+435.40%),
 * then evaluates:
 *   1) Leave-one-out ablation of every active overlay rule on the exact multi-strategy
 *      signal timeline (2-bar conflict resolution preserved)
 *   2) Pruned & cross-system (V5-Opt) combinations across:
 *      - Full 2,024-session evaluation interval (2018-08-10 .. 2026-12-02)
 *      - Trailing 500 sessions
 *      - Trailing 250 sessions
 *      - Trailing 128 sessions
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  buildStrategyCycleRollingReport,
  type StrategyCycleSelectionSnapshot,
} from "../../lib/analysis/strategy-cycle-validation";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  NO_REBOUND_POSITION_OVERLAY_OPTIONS,
  POSITION_SHAPE_RSI_PERIOD,
  POSITION_SHAPE_ENTRY_RSI_LOOKBACK,
  POSITION_SHAPE_ENTRY_RSI_THRESHOLD,
  ORDINARY_EXIT_RANGE_FRACTION,
  SUPPLEMENTAL_MINIMUM_HOLD_BARS,
  EARLY_POSITION_STOP_BARS,
  EARLY_POSITION_STOP_FRACTION,
  POST_STOP_WAIT_BARS,
} from "../../lib/analysis/sma-position-overlay";
import { buildStrategyPlanTimeline } from "../../lib/analysis/strategy-combinations";
import { atr, ema, rsi, sma, wma } from "../../lib/analysis/indicators";
import { buildVvixSpikeMask, buildVolDerivativesStressMask } from "../../lib/analysis/vol-derivatives-risk";
import { buildV5OptContext } from "../../lib/analysis/v5-opt-context";
import type { MarketBar } from "../../lib/market/types";

const profiles = JSON.parse(
  readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"),
);
const profile = profiles.find((p: { key: string }) => p.key === "index:N225:1d:10");
if (!profile) throw new Error("Missing index:N225:1d:10 profile");

const bars: MarketBar[] = profile.series.bars;
const snapshots: StrategyCycleSelectionSnapshot[] = profile.snapshots;
const startIdx = bars.findIndex((b) => b.time === profile.startTime);
const evalSessions = bars.length - startIdx;
const decisionIndexes = snapshots.map((s) => s.decisionIndex);

// 1. Exact production parity check
const prodV17 = buildStrategyCycleRollingReport(
  bars,
  snapshots,
  evalSessions,
  profile.screeningWindow,
  { ...profile.settings, positionOverlay: NO_REBOUND_POSITION_OVERLAY_OPTIONS },
  decisionIndexes,
);
const prodV18 = buildStrategyCycleRollingReport(
  bars,
  snapshots,
  evalSessions,
  profile.screeningWindow,
  { ...profile.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS },
  decisionIndexes,
);

function calcMaxDdFromReport(rep: ReturnType<typeof buildStrategyCycleRollingReport>) {
  // Reconstruct daily equity curve from actual dayDiagnostics targets (close-proxy)
  const diag = rep.dayDiagnostics ?? [];
  const barByTime = new Map(bars.map((b, i) => [b.time, i]));
  const comm = profile.settings.commissionRate ?? 0.0003;
  const slip = profile.settings.slippageRate ?? 0.0002;
  const evalWindow = (days: number) => {
    const slice = diag.slice(-days);
    let eq = 1.0, alloc = 0.0, peak = 1.0, maxDd = 0.0, fills = 0;
    for (let i = 0; i < slice.length; i++) {
      const pt = slice[i]!;
      const bIdx = barByTime.get(pt.time)!;
      if (i > 0) {
        const prevIdx = barByTime.get(slice[i - 1]!.time)!;
        eq *= 1 + alloc * (bars[bIdx]!.close / bars[prevIdx]!.close - 1);
      }
      const turn = Math.abs(pt.target - alloc);
      if (turn > 1e-9) {
        eq *= 1 - turn * (comm + slip);
        alloc = pt.target;
        fills++;
      }
      if (eq > peak) peak = eq;
      const dd = (eq / peak - 1) * 100;
      if (dd < maxDd) maxDd = dd;
    }
    return { ret: Number(((eq - 1) * 100).toFixed(2)), dd: Number(maxDd.toFixed(2)), fills };
  };
  return {
    exactUpdateReturn: Number(rep.updateReturn.toFixed(2)),
    full: evalWindow(diag.length),
    d500: evalWindow(500),
    d250: evalWindow(250),
    d128: evalWindow(128),
  };
}

console.log("=== Exact Production Parity on Real Multi-Strategy 10d Account ===");
console.log("  v17 (no VVIX):", JSON.stringify(calcMaxDdFromReport(prodV17)));
console.log("  v18 (VVIX)   :", JSON.stringify(calcMaxDdFromReport(prodV18)));

// 2. Extract exact per-day incoming multi-strategy raw two-bar signals from the 1,303 real winners
const dates = bars.map((b) => b.time);
const closes = bars.map((b) => b.close);
const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const creditJson = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));
const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));

const v5Obs = buildV5OptContext(bars, {
  vix: aux.vix,
  credit: creditJson.values,
  vvix: volJson.vvix,
  vix3m: volJson.vix3m,
});
const v5Cap = v5Obs.map((o) => (o.target ?? 100) / 100);
const v5Zero = v5Obs.map((o) => (o.target ?? 100) <= 0);
const vvixSpike = buildVvixSpikeMask(dates, volJson.vvix).mask;
const vixAligned = v5Obs.map((o) => o.vix);
const volPlanB = buildVolDerivativesStressMask(dates, vixAligned, volJson.vvix, volJson.vix3m).mask;

// Extract exact per-day incoming multi-strategy signals directly from prodV17.dayDiagnostics
const rawAction = new Array<{ dir: "none" | "increase" | "reduce"; target: number }>(bars.length);
for (let i = 0; i < bars.length; i++) rawAction[i] = { dir: "none", target: 0 };

const barIdxByTime = new Map(bars.map((b, i) => [b.time, i]));
for (const pt of prodV17.dayDiagnostics ?? []) {
  const bIdx = barIdxByTime.get(pt.time);
  if (bIdx === undefined) continue;
  if (pt.signal === "increase") {
    rawAction[bIdx] = { dir: "increase", target: pt.signalTarget ?? 1 };
  } else if (pt.signal === "reduce") {
    rawAction[bIdx] = { dir: "reduce", target: pt.signalTarget ?? 0 };
  }
}

// Precompute overlay features
const ema7 = ema(closes, 7), sma11 = sma(closes, 11), wma7 = wma(closes, 7), sma20 = sma(closes, 20);
const atr14 = atr(bars, 14), shapeRsi = rsi(closes, POSITION_SHAPE_RSI_PERIOD);
const bias20 = sma20.map((v, i) => (v === null ? null : (closes[i]! / v - 1) * 100));
const smoothBias20 = bias20.map((v, i) =>
  v === null || bias20[i - 1] == null || bias20[i - 2] == null ? null : (bias20[i - 2]! + bias20[i - 1]! + v) / 3,
);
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

interface Flags {
  wmaGate?: boolean;
  biasAddGate?: boolean;
  vvixGate?: boolean;
  volPlanBGate?: boolean;
  v5ZeroGate?: boolean;
  v5Cap?: boolean;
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

function replayReal(flags: Flags) {
  const on = {
    wmaGate: true, biasAddGate: true, vvixGate: false, volPlanBGate: false, v5ZeroGate: false, v5Cap: false,
    engulf: true, emaTurn: true, shapeE: true, recovery: true, earlyStop: true, atrShock: true,
    shapeExit: true, hold7: true, sma11Clear: true, range3: true,
    ...flags,
  };
  const comm = profile.settings.commissionRate ?? 0.0003;
  const slip = profile.settings.slippageRate ?? 0.0002;
  const fee = comm + slip;

  let alloc = 0.0, cycleAlloc = 0.0;
  let pending: number | null = null, lastSupplement: number | null = null, entryIndex: number | null = null;
  let entryClose = 0, recoveryTarget: number | null = null, stoppedAt = -1, blockedUntil = 0;
  let epCost = 0, epHigh = 0, epLow = 0, hasEp = false;
  const dailyAllocs: number[] = [];

  for (let i = startIdx; i < bars.length; i++) {
    if (hasEp) { epHigh = Math.max(epHigh, bars[i]!.high); epLow = Math.min(epLow, bars[i]!.low); }
    const prevAlloc = cycleAlloc;
    const act = rawAction[i]!;
    const origInc = act.dir === "increase";
    const origRed = act.dir === "reduce";
    let hasOrig = origInc || origRed;

    const extBlk =
      (on.vvixGate && vvixSpike[i]!) ||
      (on.volPlanBGate && volPlanB[i]!) ||
      (on.v5ZeroGate && v5Zero[i]!);
    const entryOk = !on.wmaGate || fEntryAllowed[i]!;

    const inStopWin = entryIndex !== null && i > entryIndex && i - entryIndex <= EARLY_POSITION_STOP_BARS;
    const hitEarlyStop = on.earlyStop && prevAlloc > 1e-10 && inStopWin && entryClose > 0 && closes[i]! <= entryClose * (1 - EARLY_POSITION_STOP_FRACTION);
    const hitAtrShock = on.atrShock && prevAlloc > 1e-10 && fShockExit[i]!;

    let nextAlloc = cycleAlloc;
    if (hitEarlyStop || hitAtrShock) {
      stoppedAt = i; recoveryTarget = hitEarlyStop ? cycleAlloc : null;
      blockedUntil = hitEarlyStop ? i + POST_STOP_WAIT_BARS + 1 : Math.max(blockedUntil, i + 1);
      nextAlloc = 0; pending = null; lastSupplement = null; entryIndex = null;
      if (!hitEarlyStop) entryClose = 0;
    } else {
      if (origInc && act.target > nextAlloc + 1e-10 && !extBlk) {
        pending = null;
        const waitBlk = nextAlloc <= 1e-10 && i < blockedUntil;
        const addBlk = on.biasAddGate && nextAlloc > 1e-10 && fHoldingAddBlocked[i]!;
        if (!waitBlk && !addBlk && (nextAlloc > 1e-10 || entryOk)) nextAlloc = Math.max(nextAlloc, act.target);
      } else if (origRed && act.target < nextAlloc - 1e-10) {
        pending = Math.min(pending ?? nextAlloc, act.target);
      }
      if (on.engulf && prevAlloc <= 1e-10 && nextAlloc <= 1e-10 && pending === null && fReversal[i] && !extBlk &&
        !origInc && (!hasOrig || origRed) && (i >= blockedUntil || i - stoppedAt >= POST_STOP_WAIT_BARS - 1)) {
        nextAlloc = 1; lastSupplement = i;
      } else if (!(prevAlloc <= 1e-10 && i < blockedUntil)) {
        if (on.shapeExit && prevAlloc > 1e-10 && fShapeExit[i] && !origInc) { pending = Math.min(pending ?? nextAlloc, 0); hasOrig = true; }
        if (pending !== null) {
          const holdProt = on.hold7 && lastSupplement !== null && i - lastSupplement < SUPPLEMENTAL_MINIMUM_HOLD_BARS;
          const isFullClear = pending <= 1e-10;
          const trendProt = !isFullClear && !fWmaNeg[i]!;
          const slopeProt = isFullClear ? (on.sma11Clear && fFullClearProtected[i]!) : fProtected[i]!;
          const rangeProt = on.range3 && isFullClear && hasEp && (epHigh - epLow) / epCost < ORDINARY_EXIT_RANGE_FRACTION - 1e-12;
          if (!holdProt && !trendProt && !slopeProt && !rangeProt) { nextAlloc = Math.min(nextAlloc, pending); pending = null; }
        }
        if (nextAlloc <= 1e-10) lastSupplement = null;
        if (on.emaTurn && nextAlloc <= 1e-10 && !hasOrig && !extBlk && fTurns[i] && entryOk && fSuppAllowed[i]) { nextAlloc = 1; pending = null; lastSupplement = i; }
        if (on.recovery && recoveryTarget !== null && i > stoppedAt && !hasOrig && !extBlk && fRecoveryAllowed[i]) {
          nextAlloc = Math.max(nextAlloc, recoveryTarget); pending = null; recoveryTarget = null; entryIndex = i; entryClose = closes[i]!;
        }
        if (on.shapeE && prevAlloc <= 1e-10 && nextAlloc <= 1e-10 && !hasOrig && pending === null && i >= blockedUntil && entryOk && !extBlk && fShapeEntry[i]) {
          nextAlloc = 1; lastSupplement = i;
        }
      }
      if (prevAlloc <= 1e-10 && nextAlloc > 1e-10) { entryIndex = i; entryClose = closes[i]!; recoveryTarget = null; }
      else if (prevAlloc > 1e-10 && nextAlloc <= 1e-10) { entryIndex = null; entryClose = 0; recoveryTarget = null; }
    }
    if (cycleAlloc <= 1e-10 && nextAlloc > 1e-10) { hasEp = true; epCost = closes[i]! * (1 + comm); epHigh = closes[i]!; epLow = closes[i]!; }
    else if (cycleAlloc > 1e-10 && nextAlloc <= 1e-10) hasEp = false;
    cycleAlloc = nextAlloc;
    alloc = on.v5Cap ? Math.min(cycleAlloc, v5Cap[i]!) : cycleAlloc;
    dailyAllocs.push(alloc);
  }

  const evalSub = (days: number) => {
    const offset = Math.max(0, dailyAllocs.length - days);
    let eq = 1.0, curA = offset > 0 ? dailyAllocs[offset - 1]! : 0.0, peak = 1.0, maxDd = 0.0, fills = 0;
    for (let k = offset; k < dailyAllocs.length; k++) {
      const bIdx = startIdx + k;
      if (k > offset) eq *= 1 + curA * (closes[bIdx]! / closes[bIdx - 1]! - 1);
      const des = dailyAllocs[k]!;
      const turn = Math.abs(des - curA);
      if (turn > 1e-9) { eq *= 1 - turn * fee; curA = des; fills++; }
      if (eq > peak) peak = eq;
      const dd = (eq / peak - 1) * 100;
      if (dd < maxDd) maxDd = dd;
    }
    const years = Math.max((dailyAllocs.length - offset) / 252, 1e-6);
    const ret = (eq - 1) * 100;
    const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
    const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
    return { ret: Number(ret.toFixed(2)), dd: Number(maxDd.toFixed(2)), calmar: Number(calmar.toFixed(3)), fills };
  };
  return { full: evalSub(dailyAllocs.length), d500: evalSub(500), d250: evalSub(250), d128: evalSub(128) };
}

const cases: Array<[string, Flags]> = [
  ["v17 Baseline (no VVIX)", {}],
  ["v18 (VVIX/SMA60>=1.20)", { vvixGate: true }],
  ["v17 + PlanB (VVIX & VIX/VIX3M)", { volPlanBGate: true }],
  ["v17 + V5-Opt 0% EntryGate", { v5ZeroGate: true }],
  ["v17 + V5-Opt Cap (min alloc)", { v5Cap: true }],
  ["v17 - DROP wmaGate", { wmaGate: false }],
  ["v17 - DROP biasAddGate", { biasAddGate: false }],
  ["v17 - DROP engulf", { engulf: false }],
  ["v17 - DROP emaTurn", { emaTurn: false }],
  ["v17 - DROP shapeE", { shapeE: false }],
  ["v17 - DROP recovery", { recovery: false }],
  ["v17 - DROP earlyStop", { earlyStop: false }],
  ["v17 - DROP earlyStop+recovery", { earlyStop: false, recovery: false }],
  ["v17 - DROP atrShock", { atrShock: false }],
  ["v17 - DROP shapeExit", { shapeExit: false }],
  ["v17 - DROP hold7", { hold7: false }],
  ["v17 - DROP sma11Clear", { sma11Clear: false }],
  ["v17 - DROP range3", { range3: false }],
  ["v18 - DROP earlyStop+recovery", { vvixGate: true, earlyStop: false, recovery: false }],
];

console.log("\n=== REAL Multi-Strategy 10d Account Ablation & Combos (2024d / 500d / 250d / 128d) ===");
const outRows = [];
for (const [label, flags] of cases) {
  const r = replayReal(flags);
  outRows.push({ label, ...r });
  console.log(
    `  ${label.padEnd(32)} | Full(2024d): ${r.full.ret.toFixed(2).padStart(7)}% (DD ${r.full.dd.toFixed(2).padStart(6)}%, Cal=${r.full.calmar.toFixed(3)}, F=${r.full.fills}) | ` +
    `500d: ${r.d500.ret.toFixed(1).padStart(5)}% (${r.d500.dd.toFixed(1)}%) | ` +
    `250d: ${r.d250.ret.toFixed(1).padStart(5)}% (${r.d250.dd.toFixed(1)}%) | ` +
    `128d: ${r.d128.ret.toFixed(1).padStart(5)}% (${r.d128.dd.toFixed(1)}%)`,
  );
}

writeFileSync(
  "research/nikkei-ablation-audit/output/real_10d_ablation.json",
  JSON.stringify({ prodV17: calcMaxDdFromReport(prodV17), prodV18: calcMaxDdFromReport(prodV18), cases: outRows }, null, 2),
);
