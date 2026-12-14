/**
 * Comprehensive Audit for Proposed v18 Price-Led-Down Reduction Deferral Rule
 * & Full-Model Leave-One-Out Ablation + Pruning/Combination Optimization
 * on the live canonical 10-session Cycle Validation task (2,024 sessions, 1,305 selections).
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { deserialize } from "node:v8";
import { rebalanceAllocationAccount } from "../../lib/analysis/backtest";
import { roc, rsi, rsi10PriceSpeedRatio } from "../../lib/analysis/indicators";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import {
  CYCLE_POSITION_OVERLAY_OPTIONS,
  SmaPositionOverlay,
} from "../../lib/analysis/sma-position-overlay";
import type { StoredStrategyCycleValidationTask } from "../../lib/analysis/strategy-cycle-validation-store";
import {
  buildStrategyCycleRollingReport,
  buildStrategyCycleRollingSchedule,
  type StrategyCycleDayDiagnostic,
} from "../../lib/analysis/strategy-cycle-validation";
import type { ValidatedCycleStrategy } from "../../lib/analysis/validated-cycle-strategy";
import {
  alignedRollingMean,
  buildSkewIgCreditStressMask,
  buildVvixSpikeMask,
  IG_CREDIT_SMA_MIN_SAMPLES,
  IG_CREDIT_SMA_PERIOD,
  SKEW_STRESS_THRESHOLD,
} from "../../lib/analysis/vol-derivatives-risk";
import { parseNikkei225DailyCsv } from "../../lib/market/nikkei";
import { verifyNikkeiCycleOhlc } from "../../lib/market/nikkei-freshness";
import type { MarketBar, MarketSeries } from "../../lib/market/types";

const HISTORY = "data/state/screening-engine/batch-49b053c9e11dbebf1c4e086b/bars.bin";
const DIR = resolve("research/rsi-price-speed");
const EPS = 1e-10;

// 1. Load canonical saved Cycle Validation task & verified Nikkei bars
const readTask = `
import sqlite3, pathlib
path = next(p for p in pathlib.Path(".wrangler/state/v3/d1").rglob("*.sqlite") if p.name != "metadata.sqlite")
with sqlite3.connect(path.absolute().as_uri() + "?mode=ro", uri=True) as db:
    row = db.execute("select observations from trend_risk_cache where feed = ?", ("portable-cycle-validation-task",)).fetchone()
    if row is None:
        raise RuntimeError("No completed cycle task in local mirror")
    print(row[0])
`;
const taskBytes = execFileSync("python", ["-c", readTask], {
  maxBuffer: 8_000_000,
  env: { ...process.env, PYTHONIOENCODING: "utf-8" },
});
const task = JSON.parse(taskBytes.toString("utf8")) as StoredStrategyCycleValidationTask;
const marketBars = unpackMarketBars(deserialize(readFileSync(HISTORY)));
const [reference] = JSON.parse(
  readFileSync("research/nikkei-ablation-audit/data/real_10d_account.json", "utf8"),
) as ValidatedCycleStrategy[];
assert.ok(reference);
const officialAccess = JSON.parse(readFileSync(resolve(DIR, "data/official-nikkei-daily.json"), "utf8")) as {
  accessedAt: string;
};
const officialBytes = readFileSync(resolve(DIR, "data/official-nikkei-daily.csv"));
const market: MarketSeries = { ...reference.series, bars: marketBars };
const official: MarketSeries = {
  ...market,
  source: "nikkei",
  bars: parseNikkei225DailyCsv(officialBytes.toString("utf8")),
  fetchedAt: officialAccess.accessedAt,
};
const confirmed = verifyNikkeiCycleOhlc(market, official, undefined, new Date(officialAccess.accessedAt));
const bars: MarketBar[] = confirmed.series.bars;
const decisionCalendar = buildStrategyCycleRollingSchedule(bars, task.evaluationSessions, 10)!.decisionIndexes;
const snapshots = task.snapshots.filter((s) => s.screeningWindow === 10);
assert.deepEqual(snapshots.map((s) => s.decisionIndex), decisionCalendar);

const rates = { commission: task.commissionPercent / 100, slippage: task.slippagePercent / 100 };
const allCloses = bars.map((b) => b.close);
const allDates = bars.map((b) => b.time);
const evalOffset = bars.length - task.evaluationSessions;
const evalBars = bars.slice(evalOffset);

const volJson = JSON.parse(readFileSync("data/processed/v5-opt-vol-derivatives.json", "utf8"));
const macroFull = buildSkewIgCreditStressMask(allDates, volJson.skew, volJson.igCredit, volJson.vvix);
const igMean63 = alignedRollingMean(macroFull.alignedIgCredit, IG_CREDIT_SMA_PERIOD, IG_CREDIT_SMA_MIN_SAMPLES);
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

interface WindowMetric {
  returnPct: number;
  cagrPct: number;
  maxDrawdownPct: number;
  calmar: number | null;
  sharpe: number | null;
  fills: number;
  changedSessions: number;
}
type MetricSet = Record<string, WindowMetric>;

function evalTargets(targets: number[], baselineTargets?: number[], costScale = 1): MetricSet {
  const account = { cash: task.initialCash, units: 0 };
  let previous = 0;
  const points = targets.map((target, index) => {
    const bar = evalBars[index]!;
    const changed = Math.abs(target - previous) > EPS;
    const fill = changed && rebalanceAllocationAccount(
      account, bar, bar.close, target,
      rates.commission * costScale, rates.slippage * costScale, [], "strategy", false,
    );
    previous = target;
    return {
      target,
      equity: account.cash + account.units * bar.close,
      traded: Boolean(fill),
      overridden: baselineTargets ? Math.abs(target - baselineTargets[index]!) > EPS : false,
    };
  });
  return Object.fromEntries(windows.map(({ name, first, end }) => {
    const initial = points[first - 1]?.equity ?? task.initialCash;
    const sampled = points.slice(first, end);
    let peak = initial;
    let prev = initial;
    let maxDd = 0;
    const rets: number[] = [];
    for (const p of sampled) {
      peak = Math.max(peak, p.equity);
      maxDd = Math.max(maxDd, 1 - p.equity / peak);
      rets.push(p.equity / prev - 1);
      prev = p.equity;
    }
    const net = prev / initial - 1;
    const annual = (prev / initial) ** (252 / sampled.length) - 1;
    const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
    const std = Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length);
    return [name, {
      returnPct: Number((net * 100).toFixed(2)),
      cagrPct: Number((annual * 100).toFixed(2)),
      maxDrawdownPct: Number((maxDd * 100).toFixed(2)),
      calmar: maxDd > 0 ? Number((annual / maxDd).toFixed(3)) : null,
      sharpe: std > 0 ? Number(((mean / std) * Math.sqrt(252)).toFixed(3)) : null,
      fills: sampled.filter((p) => p.traded).length,
      changedSessions: sampled.filter((p) => p.overridden).length,
    }];
  }));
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
  nativeDeferMask?: boolean[];
}

function runV18(cfg: AblationConfig = {}) {
  const barsCopy = [...bars];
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
  if (cfg.dropShapeExit) p.shapeExit.fill(false);
  if (cfg.customMacroMask) p.skewIgExitStress = cfg.customMacroMask;

  const proto = SmaPositionOverlay.prototype as unknown as Record<string, (...args: unknown[]) => unknown>;
  const origRangeBlocksExit = proto.rangeBlocksExit;
  const origInEarlyStopWindow = proto.inEarlyStopWindow;
  const origRelease = proto.release;
  const origClose = proto.close;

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
  if (cfg.nativeDeferMask) {
    const mask = cfg.nativeDeferMask;
    proto.close = function (this: Record<string, unknown>, index: unknown, ...rest: unknown[]) {
      const idx = index as number;
      const beforeState = (this.checkpoint as () => Record<string, unknown>)();
      const prevAlloc = (beforeState.previousCloseAllocation as number) ?? 0;
      const res = origClose.call(this, index, ...rest) as number;
      const hardStopped = (this.stoppedAt as number) === idx;
      const macroStress = Boolean(
        ((this.features as { policy?: { skewIgExitStress?: boolean[] } }).policy?.skewIgExitStress)?.[idx],
      );
      if (!hardStopped && !macroStress && prevAlloc > EPS && res < prevAlloc - EPS && mask[idx]) {
        (this.restore as (s: Record<string, unknown>) => void)(beforeState);
        this.allocation = prevAlloc;
        this.previousCloseAllocation = prevAlloc;
        this.lastClosedIndex = idx;
        this.pending = null;
        this.rangeRequestStart = null;
        this.rangeRequestIndex = -1;
        this.rangePartialAllocation = null;
        return prevAlloc;
      }
      return res;
    };
  }

  try {
    const rep = buildStrategyCycleRollingReport(barsCopy, snapshots, task.evaluationSessions, 10, {
      initialCash: task.initialCash,
      commissionRate: rates.commission,
      slippageRate: rates.slippage,
      interval: "1d",
      executionPolicy: "hybrid",
      positionOverlay: CYCLE_POSITION_OVERLAY_OPTIONS,
    });
    const days = rep.dayDiagnostics!;
    return { rep, days, targets: days.map((d) => d.target) };
  } finally {
    proto.rangeBlocksExit = origRangeBlocksExit;
    proto.inEarlyStopWindow = origInEarlyStopWindow;
    proto.release = origRelease;
    proto.close = origClose;
  }
}

// Baseline
const base = runV18({});
const baseMetrics = evalTargets(base.targets);
const baseStressed = evalTargets(base.targets, undefined, 4);
assert.ok(Math.abs(baseMetrics.full!.returnPct - Number(base.rep.updateReturn.toFixed(2))) < 0.05);

console.log("=== 1. CURRENT PRODUCTION V18 BASELINE ===");
console.log(JSON.stringify({ actual: baseMetrics, stressedFull: baseStressed.full }, null, 2));

// Build price-led-down masks for various windows & bands
function priceLedDownMask(window: number, band: number): boolean[] {
  const ratios = rsi10PriceSpeedRatio(allCloses, window);
  return ratios.map((r) => r != null && r < 0 && Math.abs(r) < 1 / band);
}

// Post-hoc deferral helper
function postHocDefer(days: StrategyCycleDayDiagnostic[], maskFull: boolean[], oneDayOnly = false): number[] {
  let prev = 0;
  return days.map((d, i) => {
    const idx = evalOffset + i;
    const baseCut = oneDayOnly ? d.before > d.target + EPS : prev > d.target + EPS;
    const target = !d.exit && baseCut && maskFull[idx] ? prev : d.target;
    prev = target;
    return target;
  });
}

// 2. Compare Post-hoc vs Native State-Machine Integration & Band Sweep
console.log("\n=== 2. PROPOSED RULE: POST-HOC VS NATIVE STATE-MACHINE & BAND SWEEP (w=5) ===");
const bandSweep = [1.0, 1.05, 1.1, 1.15, 1.2, 1.25, 1.33, 1.5].map((band) => {
  const mask = priceLedDownMask(5, band);
  const ph = evalTargets(postHocDefer(base.days, mask, false), base.targets);
  const ph1 = evalTargets(postHocDefer(base.days, mask, true), base.targets);
  const natRun = runV18({ nativeDeferMask: mask });
  const nat = evalTargets(natRun.targets, base.targets);
  const natStress = evalTargets(natRun.targets, base.targets, 4);
  console.log(
    `  band=${band.toFixed(2)} | PostHoc: full=${ph.full!.returnPct}% DD=${ph.full!.maxDrawdownPct}% Cal=${ph.full!.calmar} chg=${ph.full!.changedSessions}` +
    ` | 1DayPH: full=${ph1.full!.returnPct}% chg=${ph1.full!.changedSessions}` +
    ` | Native: full=${nat.full!.returnPct}% DD=${nat.full!.maxDrawdownPct}% Cal=${nat.full!.calmar} 18-21=${nat["2018-2021"]!.returnPct}% 22-26=${nat["2022-2026"]!.returnPct}% 500d=${nat["last-500"]!.returnPct}% 250d=${nat["last-250"]!.returnPct}% 128d=${nat["last-128"]!.returnPct}% chg=${nat.full!.changedSessions}`,
  );
  return { band, postHoc: ph, oneDayPostHoc: ph1, native: nat, nativeStressedFull: natStress.full };
});

// 3. Episode-level dissection for w=5, band=1.0 (Native & Post-hoc)
const ratios5 = rsi10PriceSpeedRatio(allCloses, 5);
const rsi10 = rsi(allCloses, 10);
const roc5 = roc(allCloses, 5);
const mask5_1 = priceLedDownMask(5, 1.0);
const nat5_1 = runV18({ nativeDeferMask: mask5_1 });

console.log("\n=== 3. NATIVE STATE-MACHINE EPISODES (w=5, band=1.0) ===");
interface EpisodeInfo {
  startDate: string;
  endDate: string;
  days: number;
  baseTargetAtStart: number;
  natTargetAtStart: number;
  ratioAtStart: number | null;
  roc5AtStart: number | null;
  dRsi5AtStart: number | null;
  relReturnPct: number;
}
const natEpisodes: EpisodeInfo[] = [];
{
  const baseEq: number[] = [];
  const natEq: number[] = [];
  for (const [arr, tgts] of [[baseEq, base.targets], [natEq, nat5_1.targets]] as [number[], number[]][]) {
    const acc = { cash: task.initialCash, units: 0 };
    let prev = 0;
    for (let i = 0; i < evalBars.length; i++) {
      const b = evalBars[i]!;
      const t = tgts[i]!;
      if (Math.abs(t - prev) > EPS) {
        rebalanceAllocationAccount(acc, b, b.close, t, rates.commission, rates.slippage, [], "strategy", false);
        prev = t;
      }
      arr.push(acc.cash + acc.units * b.close);
    }
  }
  for (let i = 0; i < evalBars.length; i++) {
    if (Math.abs(nat5_1.targets[i]! - base.targets[i]!) <= EPS) continue;
    const start = i;
    while (i + 1 < evalBars.length && Math.abs(nat5_1.targets[i + 1]! - base.targets[i + 1]!) > EPS) i++;
    const end = i;
    const after = Math.min(end + 1, evalBars.length - 1);
    const b0 = baseEq[start - 1] ?? task.initialCash;
    const n0 = natEq[start - 1] ?? task.initialCash;
    const rel = ((natEq[after]! / n0) / (baseEq[after]! / b0) - 1) * 100;
    const gIdx = evalOffset + start;
    const ep: EpisodeInfo = {
      startDate: evalBars[start]!.time,
      endDate: evalBars[end]!.time,
      days: end - start + 1,
      baseTargetAtStart: base.targets[start]!,
      natTargetAtStart: nat5_1.targets[start]!,
      ratioAtStart: ratios5[gIdx] != null ? Number(ratios5[gIdx]!.toFixed(3)) : null,
      roc5AtStart: roc5[gIdx] != null ? Number(roc5[gIdx]!.toFixed(2)) : null,
      dRsi5AtStart: rsi10[gIdx] != null && rsi10[gIdx - 5] != null ? Number((rsi10[gIdx]! - rsi10[gIdx - 5]!).toFixed(2)) : null,
      relReturnPct: Number(rel.toFixed(2)),
    };
    natEpisodes.push(ep);
    console.log(`  ${ep.startDate}..${ep.endDate} (${ep.days}d) | base=${ep.baseTargetAtStart} -> nat=${ep.natTargetAtStart} | ratio=${ep.ratioAtStart} roc5=${ep.roc5AtStart}% dRsi5=${ep.dRsi5AtStart} | relRet=${ep.relReturnPct >= 0 ? "+" : ""}${ep.relReturnPct}%`);
  }
}

// 4. Placebo / Unconditional 1-day Delay & Opposite-regime Checks
console.log("\n=== 4. PLACEBO / UNCONDITIONAL DELAY BENCHMARKS (POST-HOC & NATIVE) ===");
const allTrueMask = allDates.map(() => true);
const rsiLedDownMask = ratios5.map((r) => r != null && r < 0 && Math.abs(r) > 1);
const anyDownMask = ratios5.map((r) => r != null && r < 0);
const priceUpMask = ratios5.map((r) => r != null && r > 0);
const placeboTests: Array<[string, boolean[], boolean]> = [
  ["Unconditional 1-day delay (any ordinary cut)", allTrueMask, true],
  ["Price-led-down (w=5, b=1) 1-day delay", mask5_1, true],
  ["Price-led-down (w=5, b=1) multi-day delay", mask5_1, false],
  ["RSI-led-down (opposite down regime) 1-day delay", rsiLedDownMask, true],
  ["Any same-dir down (price OR rsi led) 1-day delay", anyDownMask, true],
  ["Same-dir UP (price OR rsi led) 1-day delay", priceUpMask, true],
];
const placeboResults = placeboTests.map(([label, m, oneDay]) => {
  const res = evalTargets(postHocDefer(base.days, m, oneDay), base.targets);
  console.log(
    `  ${label.padEnd(50)} | full=${res.full!.returnPct}% (d=${(res.full!.returnPct - baseMetrics.full!.returnPct).toFixed(2)}%) | DD=${res.full!.maxDrawdownPct}% | Cal=${res.full!.calmar} | 18-21=${res["2018-2021"]!.returnPct}% | 22-26=${res["2022-2026"]!.returnPct}% | chg=${res.full!.changedSessions}`,
  );
  return { label, metrics: res };
});

// 5. Full-Model Leave-One-Out Ablation across ALL active rules in current v18
console.log("\n=== 5. FULL-MODEL LEAVE-ONE-OUT ABLATION (CURRENT V18, 13 ACTIVE RULES + MACRO SUB-PARTS) ===");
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

const looResults = ablations.map((a) => {
  const run = runV18(a.cfg);
  const m = evalTargets(run.targets, base.targets);
  const dRet = Number((m.full!.returnPct - baseMetrics.full!.returnPct).toFixed(2));
  const dDd = Number((m.full!.maxDrawdownPct - baseMetrics.full!.maxDrawdownPct).toFixed(2));
  const dCal = Number(((m.full!.calmar ?? 0) - (baseMetrics.full!.calmar ?? 0)).toFixed(3));
  let verdict = "HELPFUL";
  if (Math.abs(dRet) < 0.05 && Math.abs(dDd) < 0.05) verdict = "REDUNDANT (0-impact)";
  else if (dRet > 0 && dCal >= 0) verdict = "REVERSE";
  else if (dRet > 0 || dCal > 0.02) verdict = "TRADE-OFF";
  console.log(
    `  [${a.group.padEnd(5)}] ${a.name.padEnd(22)} | Ret=${m.full!.returnPct}% (${dRet >= 0 ? "+" : ""}${dRet}%) | DD=${m.full!.maxDrawdownPct}% (${dDd >= 0 ? "+" : ""}${dDd}%) | Cal=${m.full!.calmar} (${dCal >= 0 ? "+" : ""}${dCal}) | 18-21=${m["2018-2021"]!.returnPct}% | 22-26=${m["2022-2026"]!.returnPct}% | 500d=${m["last-500"]!.returnPct}% | 250d=${m["last-250"]!.returnPct}% | 128d=${m["last-128"]!.returnPct}% | ${verdict}`,
  );
  return { name: a.name, group: a.group, cfg: a.cfg, m, dRet, dDd, dCal, verdict };
});

// 6. Combination & Pruning Optimization (with and without proposed rule)
console.log("\n=== 6. COMBINATION & PRUNING OPTIMIZATION ===");
const zeroImpact = looResults.filter((r) => r.group !== "Macro" && r.verdict.startsWith("REDUNDANT"));
const weakOrReverse = looResults.filter(
  (r) => r.group !== "Macro" && !r.verdict.startsWith("REDUNDANT") && (r.dRet > -15 || r.dCal > -0.05),
);
const comboSpecs: Array<{ label: string; cfg: AblationConfig }> = [];
if (zeroImpact.length > 0) {
  const merged: AblationConfig = {};
  for (const z of zeroImpact) Object.assign(merged, z.cfg);
  comboSpecs.push({ label: `prune_0impact[${zeroImpact.map((z) => z.name.slice(2)).join("+")}]`, cfg: merged });
  comboSpecs.push({
    label: `prune_0impact + nativeDefer(w=5,b=1)`,
    cfg: { ...merged, nativeDeferMask: mask5_1 },
  });
}
for (const w of weakOrReverse) {
  comboSpecs.push({ label: `prune[${w.name.slice(2)}] + nativeDefer(w=5,b=1)`, cfg: { ...w.cfg, nativeDeferMask: mask5_1 } });
}
// Also test nativeDefer with w=3, b=1 and w=10, b=1
comboSpecs.push({ label: "nativeDefer(w=3,b=1)", cfg: { nativeDeferMask: priceLedDownMask(3, 1) } });
comboSpecs.push({ label: "nativeDefer(w=5,b=1)", cfg: { nativeDeferMask: mask5_1 } });
comboSpecs.push({ label: "nativeDefer(w=10,b=1)", cfg: { nativeDeferMask: priceLedDownMask(10, 1) } });

const comboResults = comboSpecs.map((spec) => {
  const run = runV18(spec.cfg);
  const m = evalTargets(run.targets, base.targets);
  const dRet = Number((m.full!.returnPct - baseMetrics.full!.returnPct).toFixed(2));
  const dCal = Number(((m.full!.calmar ?? 0) - (baseMetrics.full!.calmar ?? 0)).toFixed(3));
  console.log(
    `  ${spec.label.padEnd(46)} | Ret=${m.full!.returnPct}% (${dRet >= 0 ? "+" : ""}${dRet}%) | DD=${m.full!.maxDrawdownPct}% | Cal=${m.full!.calmar} (${dCal >= 0 ? "+" : ""}${dCal}) | 18-21=${m["2018-2021"]!.returnPct}% | 22-26=${m["2022-2026"]!.returnPct}% | 500d=${m["last-500"]!.returnPct}% | 128d=${m["last-128"]!.returnPct}%`,
  );
  return { label: spec.label, m, dRet, dCal };
});

const outPath = resolve(DIR, "output/v18-deferral-and-ablation-audit.json");
writeFileSync(
  outPath,
  JSON.stringify(
    {
      baseline: { actual: baseMetrics, stressedFull: baseStressed.full },
      bandSweep,
      natEpisodes,
      placeboResults,
      looResults: looResults.map(({ cfg: _cfg, ...rest }) => rest),
      comboResults,
    },
    null,
    2,
  ),
);
console.log(`\nSaved full audit to ${outPath}`);
