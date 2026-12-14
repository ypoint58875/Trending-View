/**
 * Rigorous Verification & Full-Model Ablation of Decoupled 1-Day Ordinary-Cut Execution Buffer
 * on top of Cycle Validation v18 (2,024 sessions, 1,305 selections, 2018-08-10..2026-12-02).
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { deserialize } from "node:v8";
import { rebalanceAllocationAccount } from "../../lib/analysis/backtest";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { CYCLE_POSITION_OVERLAY_OPTIONS, SmaPositionOverlay } from "../../lib/analysis/sma-position-overlay";
import type { StoredStrategyCycleValidationTask } from "../../lib/analysis/strategy-cycle-validation-store";
import {
  buildStrategyCycleRollingReport,
  type StrategyCycleDayDiagnostic,
} from "../../lib/analysis/strategy-cycle-validation";
import type { ValidatedCycleStrategy } from "../../lib/analysis/validated-cycle-strategy";
import {
  buildSkewIgCreditStressMask,
  buildVvixSpikeMask,
  SKEW_STRESS_THRESHOLD,
} from "../../lib/analysis/vol-derivatives-risk";
import { parseNikkei225DailyCsv } from "../../lib/market/nikkei";
import { verifyNikkeiCycleOhlc } from "../../lib/market/nikkei-freshness";
import type { MarketBar, MarketSeries } from "../../lib/market/types";

const HISTORY = "data/state/screening-engine/batch-49b053c9e11dbebf1c4e086b/bars.bin";
const DIR = resolve("research/rsi-price-speed");
const EPS = 1e-10;

const readTask = `
import sqlite3, pathlib
path = next(p for p in pathlib.Path(".wrangler/state/v3/d1").rglob("*.sqlite") if p.name != "metadata.sqlite")
with sqlite3.connect(path.absolute().as_uri() + "?mode=ro", uri=True) as db:
    print(db.execute("select observations from trend_risk_cache where feed = ?", ("portable-cycle-validation-task",)).fetchone()[0])
`;
const task = JSON.parse(
  execFileSync("python", ["-c", readTask], { maxBuffer: 8_000_000, env: { ...process.env, PYTHONIOENCODING: "utf-8" } }).toString("utf8"),
) as StoredStrategyCycleValidationTask;
const marketBars = unpackMarketBars(deserialize(readFileSync(HISTORY)));
const [reference] = JSON.parse(readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8")) as ValidatedCycleStrategy[];
const officialAccess = JSON.parse(readFileSync(resolve(DIR, "data/official-nikkei-daily.json"), "utf8")) as { accessedAt: string };
const market: MarketSeries = { ...reference!.series, bars: marketBars };
const official: MarketSeries = {
  ...market, source: "nikkei",
  bars: parseNikkei225DailyCsv(readFileSync(resolve(DIR, "data/official-nikkei-daily.csv"), "utf8")),
  fetchedAt: officialAccess.accessedAt,
};
const bars: MarketBar[] = verifyNikkeiCycleOhlc(market, official, undefined, new Date(officialAccess.accessedAt)).series.bars;
const snapshots = task.snapshots.filter((s) => s.screeningWindow === 10);
const rates = { commission: task.commissionPercent / 100, slippage: task.slippagePercent / 100 };
const allDates = bars.map((b) => b.time);
const evalOffset = bars.length - task.evaluationSessions;
const evalBars = bars.slice(evalOffset);

const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const macroFull = buildSkewIgCreditStressMask(allDates, volJson.skew, volJson.igCredit, volJson.vvix);
const skewOnlyMask = macroFull.alignedSkew.map((v) => v !== null && v >= SKEW_STRESS_THRESHOLD);
const vvixOnlyMask = buildVvixSpikeMask(allDates, volJson.vvix).mask;
const skewOrVvixNoIgMask = allDates.map((_, i) => Boolean(skewOnlyMask[i] || vvixOnlyMask[i]));
const skewAndIgOnlyMask = buildSkewIgCreditStressMask(allDates, volJson.skew, volJson.igCredit, undefined).mask;
const vvixAndIgOnlyMask = buildSkewIgCreditStressMask(allDates, undefined, volJson.igCredit, volJson.vvix).mask;

const windows = [
  { name: "full", first: 0, end: evalBars.length },
  { name: "2018-2021", first: 0, end: evalBars.findIndex((b) => b.time >= "2022-01-01") },
  { name: "2022-2026", first: evalBars.findIndex((b) => b.time >= "2022-01-01"), end: evalBars.length },
  ...[500, 250, 128].map((n) => ({ name: `last-${n}`, first: evalBars.length - n, end: evalBars.length })),
];

function evalTargets(targets: number[], costScale = 1) {
  const account = { cash: task.initialCash, units: 0 };
  let previous = 0;
  const pts = targets.map((t, i) => {
    const b = evalBars[i]!;
    const chg = Math.abs(t - previous) > EPS;
    const fill = chg && rebalanceAllocationAccount(account, b, b.close, t, rates.commission * costScale, rates.slippage * costScale, [], "strategy", false);
    previous = t;
    return { equity: account.cash + account.units * b.close, traded: Boolean(fill), target: t };
  });
  const metrics = Object.fromEntries(windows.map(({ name, first, end }) => {
    const init = pts[first - 1]?.equity ?? task.initialCash;
    const s = pts.slice(first, end);
    let peak = init, prev = init, dd = 0;
    const rets: number[] = [];
    for (const p of s) { peak = Math.max(peak, p.equity); dd = Math.max(dd, 1 - p.equity / peak); rets.push(p.equity / prev - 1); prev = p.equity; }
    const net = (prev / init - 1) * 100;
    const cagr = ((prev / init) ** (252 / s.length) - 1) * 100;
    const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
    const std = Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length);
    return [name, {
      ret: Number(net.toFixed(2)),
      cagr: Number(cagr.toFixed(2)),
      dd: Number((dd * 100).toFixed(2)),
      cal: dd > 0 ? Number((cagr / (dd * 100)).toFixed(3)) : null,
      sh: std > 0 ? Number(((mean / std) * Math.sqrt(252)).toFixed(3)) : null,
      fills: s.filter((p) => p.traded).length,
    }];
  }));
  return { metrics, pts };
}

/**
 * Decoupled ordinary-cut execution buffer variants:
 * - "fresh-1d": if !exit && rawTarget < rawPrev && rawTarget < executedPrev -> keep executedPrev
 * - "strict-1d": same, but never defer 2 consecutive days (if deferred yesterday, execute today)
 * - "strict-k": delay ordinary cuts by k days (0 = baseline, 1, 2, 3)
 * - "clears-only": only defer full clears (rawTarget <= EPS)
 * - "partials-only": only defer partial reductions (rawTarget > EPS)
 */
function applyDecoupledDelay(
  days: StrategyCycleDayDiagnostic[],
  mode: "fresh-1d" | "strict-1d" | "clears-only" | "partials-only" | "delay-2d" | "delay-3d",
): number[] {
  let execPrev = 0;
  let deferredStreak = 0;
  const maxDelay = mode === "delay-2d" ? 2 : mode === "delay-3d" ? 3 : 1;
  return days.map((d) => {
    const rawTarget = d.target;
    const rawPrev = d.before;
    const isHardExit = Boolean(d.exit);
    if (isHardExit || rawTarget >= execPrev - EPS) {
      execPrev = rawTarget;
      deferredStreak = 0;
      return rawTarget;
    }
    const isFreshCut = rawTarget < rawPrev - EPS;
    const isClear = rawTarget <= EPS;
    let shouldDefer = false;
    if (mode === "fresh-1d") {
      shouldDefer = isFreshCut;
    } else if (mode === "strict-1d") {
      shouldDefer = isFreshCut && deferredStreak < 1;
    } else if (mode === "clears-only") {
      shouldDefer = isFreshCut && isClear && deferredStreak < 1;
    } else if (mode === "partials-only") {
      shouldDefer = isFreshCut && !isClear && deferredStreak < 1;
    } else {
      shouldDefer = deferredStreak < maxDelay;
    }
    if (shouldDefer) {
      deferredStreak += 1;
      return execPrev;
    }
    execPrev = rawTarget;
    deferredStreak = 0;
    return rawTarget;
  });
}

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
  dropShapeExit?: boolean;
  customMacroMask?: boolean[];
}

function runRawV18(cfg: AblationConfig = {}) {
  const barsCopy = [...bars];
  const warm = new SmaPositionOverlay(barsCopy, CYCLE_POSITION_OVERLAY_OPTIONS, 0, 1) as unknown as {
    features: {
      turns: boolean[]; protected: boolean[]; fullClearProtected?: boolean[]; entryAllowed: boolean[];
      policy?: {
        wmaNegative: boolean[]; recoveryAllowed: boolean[]; reversalEntry: boolean[];
        shapeEntry: boolean[]; shapeExit: boolean[]; holdingAddBlocked: boolean[];
        skewIgExitStress?: boolean[];
      };
    };
  };
  const f = warm.features, p = f.policy!;
  if (cfg.dropWmaEntryGate) f.entryAllowed.fill(true);
  if (cfg.dropEmaTurn) f.turns.fill(false);
  if (cfg.dropEngulf) p.reversalEntry.fill(false);
  if (cfg.dropShapeEntry) p.shapeEntry.fill(false);
  if (cfg.dropRecovery) p.recoveryAllowed.fill(false);
  if (cfg.dropHoldingAddBlock) p.holdingAddBlocked.fill(false);
  if (cfg.dropWmaReduceGuard) p.wmaNegative.fill(true);
  if (cfg.dropSma11ClearGuard) { f.protected.fill(false); if (f.fullClearProtected) f.fullClearProtected.fill(false); }
  if (cfg.dropShapeExit) p.shapeExit.fill(false);
  if (cfg.customMacroMask) p.skewIgExitStress = cfg.customMacroMask;

  const proto = SmaPositionOverlay.prototype as unknown as Record<string, (...args: unknown[]) => unknown>;
  const origRange = proto.rangeBlocksExit, origEarly = proto.inEarlyStopWindow, origRel = proto.release;
  if (cfg.dropRange3) proto.rangeBlocksExit = () => false;
  if (cfg.dropEarlyStop) proto.inEarlyStopWindow = () => false;
  if (cfg.dropHold7) {
    proto.release = function (this: Record<string, unknown>, ...args: unknown[]) {
      const saved = this.minimumHoldBars; this.minimumHoldBars = 0;
      try { return origRel.apply(this, args); } finally { this.minimumHoldBars = saved; }
    };
  }
  try {
    const rep = buildStrategyCycleRollingReport(barsCopy, snapshots, task.evaluationSessions, 10, {
      initialCash: task.initialCash, commissionRate: rates.commission, slippageRate: rates.slippage,
      interval: "1d", executionPolicy: "hybrid", positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
    });
    return rep.dayDiagnostics!;
  } finally {
    proto.rangeBlocksExit = origRange; proto.inEarlyStopWindow = origEarly; proto.release = origRel;
  }
}

const baseDays = runRawV18({});
const baseEval = evalTargets(baseDays.map((d) => d.target), 1);
const baseStress = evalTargets(baseDays.map((d) => d.target), 4);

console.log("=== 1. DECOUPLED DELAY VARIANTS COMPARISON ===");
const modes: Array<"fresh-1d" | "strict-1d" | "clears-only" | "partials-only" | "delay-2d" | "delay-3d"> = [
  "fresh-1d", "strict-1d", "clears-only", "partials-only", "delay-2d", "delay-3d",
];
for (const mode of modes) {
  const tgts = applyDecoupledDelay(baseDays, mode);
  const ev = evalTargets(tgts, 1).metrics;
  const st = evalTargets(tgts, 4).metrics;
  const chg = tgts.filter((t, i) => Math.abs(t - baseDays[i]!.target) > EPS).length;
  console.log(
    `  ${mode.padEnd(14)} | full=${ev.full!.ret}% DD=${ev.full!.dd}% Cal=${ev.full!.cal} Sh=${ev.full!.sh} fills=${ev.full!.fills} chg=${chg} | 18-21=${ev["2018-2021"]!.ret}% 22-26=${ev["2022-2026"]!.ret}% | 500=${ev["last-500"]!.ret}% 250=${ev["last-250"]!.ret}% 128=${ev["last-128"]!.ret}% | 4x=${st.full!.ret}% Cal4x=${st.full!.cal}`,
  );
}

// 2. Year-by-year comparison: Baseline vs strict-1d
const strictTgts = applyDecoupledDelay(baseDays, "strict-1d");
const strictEval = evalTargets(strictTgts, 1);
console.log("\n=== 2. YEAR-BY-YEAR: BASELINE V18 VS DECOUPLED STRICT-1D ===");
const years = [...new Set(evalBars.map((b) => b.time.slice(0, 4)))];
let yearsWon = 0, yearsTied = 0, yearsLost = 0;
for (const yr of years) {
  const idxs = evalBars.map((b, i) => (b.time.startsWith(yr) ? i : -1)).filter((i) => i >= 0);
  const first = idxs[0]!, last = idxs.at(-1)!;
  const b0 = baseEval.pts[first - 1]?.equity ?? task.initialCash;
  const s0 = strictEval.pts[first - 1]?.equity ?? task.initialCash;
  const bRet = (baseEval.pts[last]!.equity / b0 - 1) * 100;
  const sRet = (strictEval.pts[last]!.equity / s0 - 1) * 100;
  const diff = sRet - bRet;
  if (diff > 0.05) yearsWon++; else if (diff < -0.05) yearsLost++; else yearsTied++;
  console.log(`  ${yr}: base=${bRet.toFixed(2).padStart(6)}% | strict-1d=${sRet.toFixed(2).padStart(6)}% | diff=${diff >= 0 ? "+" : ""}${diff.toFixed(2)}%`);
}
console.log(`  Summary: won=${yearsWon}, tied=${yearsTied}, lost=${yearsLost} out of ${years.length} years`);

// 3. Episode-level statistics for strict-1d
console.log("\n=== 3. EPISODE STATISTICS (STRICT-1D) ===");
const episodes: Array<{ date: string; relRet: number; avoidedWhip: boolean }> = [];
for (let i = 0; i < evalBars.length; i++) {
  if (Math.abs(strictTgts[i]! - baseDays[i]!.target) <= EPS) continue;
  const start = i;
  while (i + 1 < evalBars.length && Math.abs(strictTgts[i + 1]! - baseDays[i + 1]!.target) > EPS) i++;
  const after = Math.min(i + 1, evalBars.length - 1);
  const b0 = baseEval.pts[start - 1]?.equity ?? task.initialCash;
  const s0 = strictEval.pts[start - 1]?.equity ?? task.initialCash;
  const rel = ((strictEval.pts[after]!.equity / s0) / (baseEval.pts[after]!.equity / b0) - 1) * 100;
  const avoidedWhip = i + 1 < evalBars.length && baseDays[i + 1]!.target > baseDays[start]!.target + EPS;
  episodes.push({ date: evalBars[start]!.time, relRet: Number(rel.toFixed(3)), avoidedWhip });
}
const wins = episodes.filter((e) => e.relRet > 0);
const losses = episodes.filter((e) => e.relRet < 0);
const whipsSaved = episodes.filter((e) => e.avoidedWhip);
const sorted = [...episodes].sort((a, b) => a.relRet - b.relRet);
const meanRel = episodes.reduce((s, e) => s + e.relRet, 0) / episodes.length;
const medianRel = sorted[Math.floor(sorted.length / 2)]!.relRet;
// Leave-top-3-episodes-out check
const top3 = new Set(sorted.slice(-3).map((e) => e.date));
const noTop3Tgts = strictTgts.map((t, i) => (top3.has(evalBars[i]!.time) ? baseDays[i]!.target : t));
const noTop3 = evalTargets(noTop3Tgts, 1).metrics.full!;
console.log({
  totalEpisodes: episodes.length,
  wins: wins.length,
  losses: losses.length,
  winRatePct: Number(((wins.length / episodes.length) * 100).toFixed(1)),
  whipsawsAvoided: whipsSaved.length,
  meanRelPct: Number(meanRel.toFixed(3)),
  medianRelPct: medianRel,
  worst3: sorted.slice(0, 3),
  best3: sorted.slice(-3),
  leaveTop3OutFull: noTop3,
});

// 4. Full-Model Leave-One-Out Ablation WITH Decoupled strict-1d Active
console.log("\n=== 4. FULL-MODEL LOO ABLATION WITH DECOUPLED STRICT-1D ACTIVE ===");
const sBase = strictEval.metrics;
const ablations: Array<{ name: string; group: string; cfg: AblationConfig }> = [
  { name: "- wmaEntryGate", group: "Entry", cfg: { dropWmaEntryGate: true } },
  { name: "- emaTurn", group: "Entry", cfg: { dropEmaTurn: true } },
  { name: "- engulf", group: "Entry", cfg: { dropEngulf: true } },
  { name: "- shapeEntry", group: "Entry", cfg: { dropShapeEntry: true } },
  { name: "- recovery", group: "Entry", cfg: { dropRecovery: true } },
  { name: "- holdingAddBlock", group: "Hold", cfg: { dropHoldingAddBlock: true } },
  { name: "- hold7", group: "Hold", cfg: { dropHold7: true } },
  { name: "- wmaReduceGuard", group: "Hold", cfg: { dropWmaReduceGuard: true } },
  { name: "- sma11ClearGuard", group: "Hold", cfg: { dropSma11ClearGuard: true } },
  { name: "- range3", group: "Hold", cfg: { dropRange3: true } },
  { name: "- earlyStop", group: "Risk", cfg: { dropEarlyStop: true } },
  { name: "- shapeExit", group: "Risk", cfg: { dropShapeExit: true } },
  { name: "- macroPause ENTIRE", group: "Macro", cfg: { customMacroMask: allDates.map(() => false) } },
  { name: "- macro: drop VVIX", group: "Macro", cfg: { customMacroMask: skewAndIgOnlyMask } },
  { name: "- macro: drop SKEW", group: "Macro", cfg: { customMacroMask: vvixAndIgOnlyMask } },
  { name: "- macro: drop LQD/IEF", group: "Macro", cfg: { customMacroMask: skewOrVvixNoIgMask } },
];

const loo = ablations.map((a) => {
  const days = runRawV18(a.cfg);
  const tgts = applyDecoupledDelay(days, "strict-1d");
  const m = evalTargets(tgts, 1).metrics;
  const dRet = Number((m.full!.ret - sBase.full!.ret).toFixed(2));
  const dDd = Number((m.full!.dd - sBase.full!.dd).toFixed(2));
  const dCal = Number(((m.full!.cal ?? 0) - (sBase.full!.cal ?? 0)).toFixed(3));
  let verdict = "HELPFUL";
  if (Math.abs(dRet) < 0.05 && Math.abs(dDd) < 0.05) verdict = "REDUNDANT";
  else if (dRet > 0 && dCal >= 0) verdict = "REVERSE";
  else if (dRet > 0 || dCal > 0.02) verdict = "TRADE-OFF";
  console.log(
    `  [${a.group.padEnd(5)}] ${a.name.padEnd(22)} | Ret=${m.full!.ret}% (${dRet >= 0 ? "+" : ""}${dRet}%) | DD=${m.full!.dd}% (${dDd >= 0 ? "+" : ""}${dDd}%) | Cal=${m.full!.cal} (${dCal >= 0 ? "+" : ""}${dCal}) | 18-21=${m["2018-2021"]!.ret}% | 22-26=${m["2022-2026"]!.ret}% | ${verdict}`,
  );
  return { name: a.name, group: a.group, cfg: a.cfg, m, dRet, dDd, dCal, verdict };
});

// 5. Pruning combination check on top of strict-1d
const nonHelpful = loo.filter((r) => r.group !== "Macro" && r.verdict !== "HELPFUL");
console.log(`\n=== 5. PRUNING COMBINATIONS WITH STRICT-1D (${nonHelpful.length} non-helpful rules) ===`);
for (const r of nonHelpful) {
  console.log(`  Candidate: ${r.name} (${r.verdict}) -> Ret=${r.m.full!.ret}% DD=${r.m.full!.dd}% Cal=${r.m.full!.cal}`);
}
if (nonHelpful.length >= 2 && nonHelpful.length <= 5) {
  const merged: AblationConfig = {};
  for (const r of nonHelpful) Object.assign(merged, r.cfg);
  const days = runRawV18(merged);
  const m = evalTargets(applyDecoupledDelay(days, "strict-1d"), 1).metrics;
  console.log(`  Combined prune all [${nonHelpful.map((r) => r.name.slice(2)).join("+")}]: Ret=${m.full!.ret}% DD=${m.full!.dd}% Cal=${m.full!.cal}`);
}

writeFileSync(
  resolve(DIR, "output/decoupled-1d-buffer-audit.json"),
  JSON.stringify({ base: baseEval.metrics, baseStress: baseStress.metrics, strict1d: sBase, episodes, loo: loo.map(({ cfg: _c, ...x }) => x) }, null, 2),
);
console.log("\nSaved decoupled-1d-buffer-audit.json");
