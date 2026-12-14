/**
 * Full-Model Leave-One-Out Ablation & Combination/Pruning Audit for Upgraded
 * Cycle Validation v18 (`(SKEW >= 145 OR VVIX/SMA60 >= 1.20) AND LQD/IEF < SMA63`)
 * across ALL 14 active overlay rules + 3 macro sub-components on the user's
 * REAL IndexedDB Multi-Strategy 10-Day Account (2,024 sessions, 1,303 winners).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { buildStrategyCycleRollingReport } from "../../lib/analysis/strategy-cycle-validation";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  NO_REBOUND_POSITION_OVERLAY_OPTIONS,
  SmaPositionOverlay,
} from "../../lib/analysis/sma-position-overlay";
import {
  alignedRollingMean,
  buildSkewIgCreditStressMask,
  buildVvixSpikeMask,
  IG_CREDIT_SMA_MIN_SAMPLES,
  IG_CREDIT_SMA_PERIOD,
  SKEW_STRESS_THRESHOLD,
} from "../../lib/analysis/vol-derivatives-risk";
import type { MarketBar } from "../../lib/market/types";

const profile = JSON.parse(
  readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"),
)[0];
const baseBars: MarketBar[] = profile.series.bars;
const startIdx = baseBars.findIndex((b) => b.time === profile.startTime);
const decIdxs: number[] = profile.snapshots.map((s: { decisionIndex: number }) => s.decisionIndex);
const comm = profile.settings.commissionRate ?? 0.0003;
const slip = profile.settings.slippageRate ?? 0.0002;
const fee = comm + slip;
const barIdxByTime = new Map(baseBars.map((b, i) => [b.time, i]));

const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const allDates = baseBars.map((b) => b.time);

// Precompute macro sub-component masks
const macroFull = buildSkewIgCreditStressMask(allDates, volJson.skew, volJson.igCredit, volJson.vvix);
const igMean63 = alignedRollingMean(macroFull.alignedIgCredit, IG_CREDIT_SMA_PERIOD, IG_CREDIT_SMA_MIN_SAMPLES);
const skewOnlyMask = macroFull.alignedSkew.map((v) => v !== null && v >= SKEW_STRESS_THRESHOLD);
const vvixOnlyMask = buildVvixSpikeMask(allDates, volJson.vvix).mask;
const igOnlyMask = macroFull.alignedIgCredit.map((v, i) => v !== null && igMean63[i] !== null && v < igMean63[i]!);
const skewOrVvixNoIgMask = allDates.map((_, i) => Boolean(skewOnlyMask[i] || vvixOnlyMask[i]));
const skewAndIgOnlyMask = buildSkewIgCreditStressMask(allDates, volJson.skew, volJson.igCredit, undefined).mask;
const vvixAndIgOnlyMask = buildSkewIgCreditStressMask(allDates, undefined, volJson.igCredit, volJson.vvix).mask;

interface AblationConfig {
  dropWmaEntryGate?: boolean;
  dropEmaTurn?: boolean;
  dropEngulf?: boolean;
  dropShapeEntry?: boolean;
  dropRecovery?: boolean;
  dropHoldingAddBlock?: boolean;
  dropHold7?: boolean;
  dropWmaReduceGuard?: boolean;
  dropSma11ClearGuard?: boolean;
  dropRange3?: boolean;
  dropEarlyStop?: boolean;
  dropAtrShock?: boolean;
  dropShapeExit?: boolean;
  customMacroMask?: boolean[];
}

interface Metrics {
  exactRet: number;
  fullRet: number;
  cagr: number;
  dd: number;
  calmar: number;
  fills: number;
  d500Ret: number;
  d500Dd: number;
  d250Ret: number;
  d250Dd: number;
  d128Ret: number;
  d128Dd: number;
}

function summarizeReport(rep: ReturnType<typeof buildStrategyCycleRollingReport>): Metrics {
  const diag = rep.dayDiagnostics ?? [];
  const evalSub = (days: number) => {
    const slice = diag.slice(-days);
    let eq = 1.0, curA = 0.0, peak = 1.0, maxDd = 0.0, fills = 0;
    const offset = diag.length - slice.length;
    if (offset > 0) curA = diag[offset - 1]!.target;
    for (let i = 0; i < slice.length; i++) {
      const bIdx = barIdxByTime.get(slice[i]!.time)!;
      if (i > 0) {
        const prevIdx = barIdxByTime.get(slice[i - 1]!.time)!;
        eq *= 1 + curA * (baseBars[bIdx]!.close / baseBars[prevIdx]!.close - 1);
      }
      const turn = Math.abs(slice[i]!.target - curA);
      if (turn > 1e-9) { eq *= 1 - turn * fee; curA = slice[i]!.target; fills++; }
      if (eq > peak) peak = eq;
      const dd = (eq / peak - 1) * 100;
      if (dd < maxDd) maxDd = dd;
    }
    const years = Math.max(slice.length / 252, 1e-6);
    const ret = (eq - 1) * 100;
    const cagr = (Math.pow(eq, 1 / years) - 1) * 100;
    const calmar = maxDd < -1e-6 ? cagr / Math.abs(maxDd) : 0;
    return { ret, cagr, dd: maxDd, calmar, fills };
  };
  const full = evalSub(diag.length);
  const d500 = evalSub(500);
  const d250 = evalSub(250);
  const d128 = evalSub(128);
  return {
    exactRet: Number(rep.updateReturn.toFixed(2)),
    fullRet: Number(full.ret.toFixed(2)),
    cagr: Number(full.cagr.toFixed(2)),
    dd: Number(full.dd.toFixed(2)),
    calmar: Number(full.calmar.toFixed(3)),
    fills: full.fills,
    d500Ret: Number(d500.ret.toFixed(2)),
    d500Dd: Number(d500.dd.toFixed(2)),
    d250Ret: Number(d250.ret.toFixed(2)),
    d250Dd: Number(d250.dd.toFixed(2)),
    d128Ret: Number(d128.ret.toFixed(2)),
    d128Dd: Number(d128.dd.toFixed(2)),
  };
}

function runAblatedV18(cfg: AblationConfig): Metrics {
  // Shallow-clone bars array so WeakMap features cache is isolated per run
  const barsCopy = [...baseBars];
  const warm = new SmaPositionOverlay(barsCopy, CYCLE_POSITION_OVERLAY_OPTIONS, 0, 1) as unknown as {
    features: {
      turns: boolean[];
      protected: boolean[];
      fullClearProtected?: boolean[];
      entryAllowed: boolean[];
      policy?: {
        supplementalAllowed: boolean[];
        wmaNegative: boolean[];
        recoveryAllowed: boolean[];
        reversalEntry: boolean[];
        reboundAllowed: boolean[];
        shockExit: boolean[];
        shapeEntry: boolean[];
        shapeExit: boolean[];
        holdingAddBlocked: boolean[];
        skewIgExitStress?: boolean[];
      };
    };
  };
  const f = warm.features;
  const p = f.policy!;

  if (cfg.dropWmaEntryGate) f.entryAllowed.fill(true);
  if (cfg.dropEmaTurn) f.turns.fill(false);
  if (cfg.dropEngulf) p.reversalEntry.fill(false);
  if (cfg.dropShapeEntry) p.shapeEntry.fill(false);
  if (cfg.dropRecovery) p.recoveryAllowed.fill(false);
  if (cfg.dropHoldingAddBlock) p.holdingAddBlocked.fill(false);
  if (cfg.dropWmaReduceGuard) p.wmaNegative.fill(true);
  if (cfg.dropSma11ClearGuard) {
    f.protected.fill(false);
    if (f.fullClearProtected) f.fullClearProtected.fill(false);
  }
  if (cfg.dropAtrShock) p.shockExit.fill(false);
  if (cfg.dropShapeExit) p.shapeExit.fill(false);
  if (cfg.customMacroMask) p.skewIgExitStress = cfg.customMacroMask;

  const proto = SmaPositionOverlay.prototype as unknown as Record<string, (...args: unknown[]) => unknown>;
  const origRangeBlocksExit = proto.rangeBlocksExit;
  const origInEarlyStopWindow = proto.inEarlyStopWindow;
  const origRelease = proto.release;

  if (cfg.dropRange3) proto.rangeBlocksExit = () => false;
  if (cfg.dropEarlyStop) proto.inEarlyStopWindow = () => false;
  if (cfg.dropHold7) {
    proto.release = function (this: Record<string, unknown>, ...args: unknown[]) {
      const saved = this.minimumHoldBars;
      this.minimumHoldBars = 0;
      try {
        return origRelease.apply(this, args);
      } finally {
        this.minimumHoldBars = saved;
      }
    };
  }

  try {
    const rep = buildStrategyCycleRollingReport(
      barsCopy, profile.snapshots, barsCopy.length - startIdx, profile.screeningWindow,
      { ...profile.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS }, decIdxs,
    );
    return summarizeReport(rep);
  } finally {
    proto.rangeBlocksExit = origRangeBlocksExit;
    proto.inEarlyStopWindow = origInEarlyStopWindow;
    proto.release = origRelease;
  }
}

// 1. Exact production baselines
const repV17 = buildStrategyCycleRollingReport(
  baseBars, profile.snapshots, baseBars.length - startIdx, profile.screeningWindow,
  { ...profile.settings, positionOverlay: NO_REBOUND_POSITION_OVERLAY_OPTIONS }, decIdxs,
);
const repV18 = buildStrategyCycleRollingReport(
  baseBars, profile.snapshots, baseBars.length - startIdx, profile.screeningWindow,
  { ...profile.settings, positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS }, decIdxs,
);
const m17 = summarizeReport(repV17);
const m18 = summarizeReport(repV18);
const m18Check = runAblatedV18({});
if (m18Check.exactRet !== m18.exactRet || m18Check.dd !== m18.dd || m18Check.fills !== m18.fills) {
  throw new Error(`Parity mismatch! prod=${JSON.stringify(m18)} check=${JSON.stringify(m18Check)}`);
}

console.log("=== 1. EXACT PRODUCTION BASELINE (REAL 10d ACCOUNT, 2,024 SESSIONS) ===");
console.log(`  v17 (archived)         : exact=${m17.exactRet}% | DD=${m17.dd}% | Cal=${m17.calmar} | 500d=${m17.d500Ret}% | 250d=${m17.d250Ret}% | 128d=${m17.d128Ret}% | fills=${m17.fills}`);
console.log(`  v18 (#1 combo upgraded): exact=${m18.exactRet}% | DD=${m18.dd}% | Cal=${m18.calmar} | 500d=${m18.d500Ret}% | 250d=${m18.d250Ret}% | 128d=${m18.d128Ret}% | fills=${m18.fills}`);

// 2. Full Leave-One-Out Ablation across ALL 14 rules + 3 macro sub-components
const ablations: Array<{ name: string; group: string; cfg: AblationConfig }> = [
  // Group A: Entry rules
  { name: "- wmaEntryGate (空仓WMA7上升门控)", group: "Entry", cfg: { dropWmaEntryGate: true } },
  { name: "- emaTurn (EMA7拐点+收于SMA20上)", group: "Entry", cfg: { dropEmaTurn: true } },
  { name: "- engulf (跌5%+看涨吞没补仓)", group: "Entry", cfg: { dropEngulf: true } },
  { name: "- shapeEntry (跌9%+RSI10<=25形态入场)", group: "Entry", cfg: { dropShapeEntry: true } },
  { name: "- recovery (止损后恢复入场)", group: "Entry", cfg: { dropRecovery: true } },
  // Group B: Holding / exit protection
  { name: "- holdingAddBlock (BIAS20三连降禁加仓)", group: "Hold", cfg: { dropHoldingAddBlock: true } },
  { name: "- hold7 (补仓后7日最小持有)", group: "Hold", cfg: { dropHold7: true } },
  { name: "- wmaReduceGuard (WMA7非负护持减仓)", group: "Hold", cfg: { dropWmaReduceGuard: true } },
  { name: "- sma11ClearGuard (SMA11斜率护持清仓)", group: "Hold", cfg: { dropSma11ClearGuard: true } },
  { name: "- range3 (3%振幅普通清仓保护)", group: "Hold", cfg: { dropRange3: true } },
  // Group C: Risk exits
  { name: "- earlyStop (5日内4%早期止损)", group: "Risk", cfg: { dropEarlyStop: true } },
  { name: "- atrShock (2*ATR暴跌清仓)", group: "Risk", cfg: { dropAtrShock: true } },
  { name: "- shapeExit (RSI10<35+三连降高点清仓)", group: "Risk", cfg: { dropShapeExit: true } },
  // Group D: Macro pause & sub-components
  { name: "- macroPause ENTIRE (回到v17)", group: "Macro", cfg: { customMacroMask: allDates.map(() => false) } },
  { name: "- macro: drop VVIX (仅留SKEW&LQD/IEF)", group: "Macro", cfg: { customMacroMask: skewAndIgOnlyMask } },
  { name: "- macro: drop SKEW (仅留VVIX&LQD/IEF)", group: "Macro", cfg: { customMacroMask: vvixAndIgOnlyMask } },
  { name: "- macro: drop LQD/IEF (仅留SKEW|VVIX)", group: "Macro", cfg: { customMacroMask: skewOrVvixNoIgMask } },
];

console.log("\n=== 2. FULL-MODEL LEAVE-ONE-OUT ABLATION (ALL 14 RULES + MACRO SUB-PARTS) ===");
const looResults = ablations.map((a) => {
  const m = runAblatedV18(a.cfg);
  const dRet = Number((m.exactRet - m18.exactRet).toFixed(2));
  const dDd = Number((m.dd - m18.dd).toFixed(2));
  const dCal = Number((m.calmar - m18.calmar).toFixed(3));
  const d500 = Number((m.d500Ret - m18.d500Ret).toFixed(2));
  const d250 = Number((m.d250Ret - m18.d250Ret).toFixed(2));
  const d128 = Number((m.d128Ret - m18.d128Ret).toFixed(2));
  let verdict = "HELPFUL";
  if (Math.abs(dRet) < 0.05 && Math.abs(dDd) < 0.05) verdict = "REDUNDANT (0-impact)";
  else if (dRet > 0 && dCal >= 0) verdict = "REVERSE (pruning improves Ret & Calmar!)";
  else if (dRet > 0 && dCal < 0) verdict = "TRADE-OFF (pruning adds Ret, hurts DD/Cal)";
  else if (dRet < 0 && dCal > 0.05) verdict = "TRADE-OFF (pruning cuts Ret, improves Cal)";
  const r = { name: a.name, group: a.group, cfg: a.cfg, m, dRet, dDd, dCal, d500, d250, d128, verdict };
  console.log(
    `  [${r.group.padEnd(5)}] ${r.name.padEnd(40)} | Ret=${r.m.exactRet}% (${r.dRet >= 0 ? "+" : ""}${r.dRet}%) | DD=${r.m.dd}% (${r.dDd >= 0 ? "+" : ""}${r.dDd}%) | Cal=${r.m.calmar} (${r.dCal >= 0 ? "+" : ""}${r.dCal}) | 500d=${r.m.d500Ret}% | 250d=${r.m.d250Ret}% | 128d=${r.m.d128Ret}% | ${r.verdict}`,
  );
  return r;
});

// 3. Combination / Pruning Optimization across ALL non-zero reverse/trade-off rules + joint zero-impact check
const zeroImpact = looResults.filter((r) => r.group !== "Macro" && r.verdict.startsWith("REDUNDANT"));
const activeCandidates = looResults.filter(
  (r) => r.group !== "Macro" && !r.verdict.startsWith("REDUNDANT") && (r.dRet > 0 || r.dCal > 0),
);
console.log(`\n=== 3. PRUNING COMBINATIONS (${zeroImpact.length} zero-impact, ${activeCandidates.length} active reverse/trade-off candidates) ===`);
const comboResults: Array<{ label: string; m: Metrics; dRet: number; dDd: number; dCal: number }> = [];

if (zeroImpact.length > 0) {
  const mergedZero: AblationConfig = {};
  for (const z of zeroImpact) Object.assign(mergedZero, z.cfg);
  const m = runAblatedV18(mergedZero);
  const label = `prune_all_0impact[${zeroImpact.map((z) => z.name.split(" ")[1]).join("+")}]`;
  comboResults.push({
    label,
    m,
    dRet: Number((m.exactRet - m18.exactRet).toFixed(2)),
    dDd: Number((m.dd - m18.dd).toFixed(2)),
    dCal: Number((m.calmar - m18.calmar).toFixed(3)),
  });
}

const n = activeCandidates.length;
const maxMask = n > 0 && n <= 6 ? 1 << n : 0;
for (let mask = 1; mask < maxMask; mask++) {
  const merged: AblationConfig = {};
  const names: string[] = [];
  for (let i = 0; i < n; i++) {
    if (mask & (1 << i)) {
      Object.assign(merged, activeCandidates[i]!.cfg);
      names.push(activeCandidates[i]!.name.split(" ")[1]!);
    }
  }
  const m = runAblatedV18(merged);
  comboResults.push({
    label: `prune[${names.join(" + ")}]`,
    m,
    dRet: Number((m.exactRet - m18.exactRet).toFixed(2)),
    dDd: Number((m.dd - m18.dd).toFixed(2)),
    dCal: Number((m.calmar - m18.calmar).toFixed(3)),
  });
}
comboResults.sort((a, b) => b.m.calmar - a.m.calmar);
console.log("  Top 10 pruning combinations by Calmar:");
for (const r of comboResults.slice(0, 10)) {
  console.log(
    `    ${r.label.padEnd(46)} | Ret=${r.m.exactRet}% (${r.dRet >= 0 ? "+" : ""}${r.dRet}%) | DD=${r.m.dd}% (${r.dDd >= 0 ? "+" : ""}${r.dDd}%) | Cal=${r.m.calmar} (${r.dCal >= 0 ? "+" : ""}${r.dCal}) | 500d=${r.m.d500Ret}% | 250d=${r.m.d250Ret}% | 128d=${r.m.d128Ret}%`,
  );
}
comboResults.sort((a, b) => b.m.exactRet - a.m.exactRet);
console.log("  Top 5 pruning combinations by Full Return:");
for (const r of comboResults.slice(0, 5)) {
  console.log(
    `    ${r.label.padEnd(46)} | Ret=${r.m.exactRet}% (${r.dRet >= 0 ? "+" : ""}${r.dRet}%) | DD=${r.m.dd}% (${r.dDd >= 0 ? "+" : ""}${r.dDd}%) | Cal=${r.m.calmar} (${r.dCal >= 0 ? "+" : ""}${r.dCal}) | 500d=${r.m.d500Ret}% | 250d=${r.m.d250Ret}% | 128d=${r.m.d128Ret}%`,
  );
}

writeFileSync(
  "research/nikkei-ablation-audit/output/audit_v18_full_rules.json",
  JSON.stringify({ m17, m18, looResults: looResults.map(({ cfg: _c, ...rest }) => rest), topCalmar: comboResults.slice(0, 10) }, null, 2),
);
console.log("\nSaved to research/nikkei-ablation-audit/output/audit_v18_full_rules.json");
