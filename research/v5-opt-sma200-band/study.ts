import { readFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { unpackMarketBars } from "../../lib/analysis/screening-worker-bars";
import { sma } from "../../lib/analysis/indicators";
import { buildSma200RiskSeries } from "../../lib/analysis/sma200-risk";
import {
  buildV5OptReferenceContext,
  type V5OptAllocation,
  type V5OptObservation,
} from "../../lib/analysis/v5-opt-context";
import type { MarketBar } from "../../lib/market/types";

const packed = deserialize(readFileSync("data/state/screening-engine/b01d2c1130f8fb431c37af86/bars.bin"));
const bars: MarketBar[] = unpackMarketBars(packed);
const aux = JSON.parse(readFileSync("data/processed/trend-auxiliary.json", "utf8"));
const credit = JSON.parse(readFileSync("data/processed/v5-opt-credit.json", "utf8"));

const auxiliary = {
  vix: aux.vix as { date: string; value: number }[],
  credit: credit.values as { date: string; value: number }[],
};

const reference = buildV5OptReferenceContext(bars, auxiliary);
const closes = bars.map((b) => b.close);
const sma20 = sma(closes, 20);
const { bias: bias200 } = buildSma200RiskSeries(closes);

interface BandVariant {
  name: string;
  lower: number | null; // e.g., -6 means BIAS200 >= -6
  upper: number | null; // e.g., +8 means BIAS200 <= +8
  restore3Close40?: boolean; // 3 consecutive closes strictly above SMA20 restores 0% -> 40% inside band
  restore3CloseFull?: boolean; // 3 consecutive closes strictly above SMA20 releases cap inside band
  outsideConfirmDays?: number; // require N consecutive closes outside band to release cap
}

function inside(b: number | null, lower: number | null, upper: number | null): boolean {
  if (lower === null || upper === null || b === null) return false;
  return b >= lower - 1e-10 && b <= upper + 1e-10;
}

function applyVariant(v: BandVariant): V5OptObservation[] {
  let target: V5OptAllocation | null = null;
  let changedAt: string | null = null;
  let outsideStreak = 0;

  return reference.map((row, i) => {
    if (row.target === null) return row;
    const effective = target;
    const cap = target ?? 0;
    const inBand = inside(bias200[i], v.lower, v.upper);
    outsideStreak = inBand ? 0 : outsideStreak + 1;

    const threeAboveSma20 =
      i >= 2 &&
      sma20[i] !== null &&
      sma20[i - 1] !== null &&
      sma20[i - 2] !== null &&
      closes[i] > sma20[i]! &&
      closes[i - 1] > sma20[i - 1]! &&
      closes[i - 2] > sma20[i - 2]!;

    let next: V5OptAllocation = row.target;
    let reason = row.reason;

    if (row.target > cap) {
      if (inBand) {
        if (v.restore3CloseFull && threeAboveSma20) {
          next = row.target;
        } else if (v.restore3Close40 && threeAboveSma20 && cap < 40) {
          next = Math.min(row.target, 40) as V5OptAllocation;
          reason = "sma200-hold";
        } else {
          next = cap;
          reason = "sma200-hold";
        }
      } else if (v.outsideConfirmDays && outsideStreak < v.outsideConfirmDays) {
        next = cap;
        reason = "sma200-hold";
      }
    }

    target = next;
    if (effective !== null && target !== effective) changedAt = row.time;
    return { ...row, target, effective, changedAt, reason };
  });
}

function evalPortfolio(obs: V5OptObservation[], startDate: string, endDate: string, costBps = 5) {
  let equity = 1;
  let peak = 1;
  let maxDD = 0;
  let alloc = 0;
  let switches = 0;
  let turnover = 0;
  const dailyRets: number[] = [];
  let initialized = false;
  let prevEquity = 1;
  let ddPeakDate = "";
  let ddTroughDate = "";
  let curPeakDate = "";

  for (let i = 1; i < bars.length; i++) {
    const time = bars[i].time;
    if (time < startDate || time > endDate) continue;
    const eff = obs[i].effective;
    if (eff === null) continue;
    const desired = eff / 100;
    if (!initialized) {
      alloc = desired;
      initialized = true;
      curPeakDate = time;
      continue;
    }
    const prevBar = bars[i - 1];
    const bar = bars[i];
    // Overnight return from prev close to today open at previous allocation
    const overnight = bar.open / prevBar.close - 1;
    equity *= 1 + alloc * overnight;
    // Rebalance at today's open to desired allocation
    const diff = Math.abs(desired - alloc);
    if (diff > 1e-10) {
      equity *= 1 - diff * (costBps / 10000);
      switches++;
      turnover += diff;
      alloc = desired;
    }
    // Intraday return from open to close at new allocation
    const intraday = bar.close / bar.open - 1;
    equity *= 1 + alloc * intraday;

    dailyRets.push(equity / prevEquity - 1);
    prevEquity = equity;

    if (equity > peak) {
      peak = equity;
      curPeakDate = time;
    }
    const dd = (peak - equity) / peak;
    if (dd > maxDD) {
      maxDD = dd;
      ddPeakDate = curPeakDate;
      ddTroughDate = time;
    }
  }

  const years = dailyRets.length / 245;
  const totalRet = (equity - 1) * 100;
  const cagr = (Math.pow(equity, 1 / years) - 1) * 100;
  const mean = dailyRets.reduce((a, b) => a + b, 0) / dailyRets.length;
  const variance = dailyRets.reduce((a, b) => a + (b - mean) ** 2, 0) / dailyRets.length;
  const sharpe = variance > 0 ? (mean / Math.sqrt(variance)) * Math.sqrt(245) : 0;
  const calmar = maxDD > 0 ? cagr / (maxDD * 100) : 0;
  return { totalRet, cagr, maxDD: maxDD * 100, sharpe, calmar, switches, turnover, ddPeakDate, ddTroughDate };
}

function lboCheck(baseObs: V5OptObservation[], candObs: V5OptObservation[], startDate: string, endDate: string, costBps = 5) {
  // Find contiguous episodes where candObs.effective !== baseObs.effective
  const episodes: { start: number; end: number; startDate: string; endDate: string; deltaLog: number }[] = [];
  let epStart = -1;
  for (let i = 1; i < bars.length; i++) {
    const t = bars[i].time;
    if (t < startDate || t > endDate) continue;
    const diff = candObs[i].effective !== baseObs[i].effective;
    if (diff && epStart < 0) epStart = i;
    if (!diff && epStart >= 0) {
      episodes.push({ start: epStart, end: i - 1, startDate: bars[epStart].time, endDate: bars[i - 1].time, deltaLog: 0 });
      epStart = -1;
    }
  }
  if (epStart >= 0) {
    const lastIdx = bars.findIndex((b) => b.time > endDate);
    const end = lastIdx < 0 ? bars.length - 1 : lastIdx - 1;
    episodes.push({ start: epStart, end, startDate: bars[epStart].time, endDate: bars[end].time, deltaLog: 0 });
  }

  let wins = 0;
  let worstLboRet = Infinity;
  let bestEp = "";
  let bestEpDelta = -Infinity;

  for (const ep of episodes) {
    // Replace candObs effective with baseObs effective ONLY inside this episode
    const patched = candObs.map((row, idx) => (idx >= ep.start && idx <= ep.end ? { ...row, effective: baseObs[idx].effective } : row));
    const full = evalPortfolio(candObs, startDate, endDate, costBps).totalRet;
    const withoutEp = evalPortfolio(patched, startDate, endDate, costBps).totalRet;
    const contrib = full - withoutEp;
    if (contrib > 0) wins++;
    if (contrib > bestEpDelta) {
      bestEpDelta = contrib;
      bestEp = `${ep.startDate}..${ep.endDate}`;
      worstLboRet = withoutEp;
    }
  }

  return {
    episodes: episodes.length,
    wins,
    lboRet: episodes.length ? worstLboRet : evalPortfolio(candObs, startDate, endDate, costBps).totalRet,
    bestEp,
    bestEpDelta,
  };
}

const variants: BandVariant[] = [
  { name: "No-Band (Reference)", lower: null, upper: null },
  { name: "Current [-6,+6]", lower: -6, upper: 6 },
  { name: "Asym [-6,+8]", lower: -6, upper: 8 },
  { name: "Asym [-8,+6]", lower: -8, upper: 6 },
  { name: "Sym [-8,+8]", lower: -8, upper: 8 },
  { name: "Sym [-10,+10]", lower: -10, upper: 10 },
  { name: "[-6,+6] + 3dSMA20->40%", lower: -6, upper: 6, restore3Close40: true },
  { name: "[-6,+8] + 3dSMA20->40%", lower: -6, upper: 8, restore3Close40: true },
  { name: "[-8,+6] + 3dSMA20->40%", lower: -8, upper: 6, restore3Close40: true },
  { name: "[-8,+8] + 3dSMA20->40%", lower: -8, upper: 8, restore3Close40: true },
  { name: "[-6,+6] + 3dSMA20->Full", lower: -6, upper: 6, restore3CloseFull: true },
  { name: "[-8,+8] + 3dSMA20->Full", lower: -8, upper: 8, restore3CloseFull: true },
  { name: "[-6,+6] + 3dOut", lower: -6, upper: 6, outsideConfirmDays: 3 },
  { name: "[-8,+8] + 3dOut", lower: -8, upper: 8, outsideConfirmDays: 3 },
];

const START = "2007-07-20";
const END = "2026-11-05";
const SUBS: [string, string, string][] = [
  ["07-12", "2007-07-20", "2012-12-31"],
  ["12-17", "2013-01-01", "2017-12-31"],
  ["17-22", "2018-01-01", "2022-12-31"],
  ["22-26", "2022-01-01", "2026-11-05"],
];

const currentObs = applyVariant(variants[1]);

console.log("=== FULL SAMPLE (2007-07-20..2026-11-05) on Updated V5-Opt (no severe, stale-VIX guard) ===");
console.log(
  "Variant".padEnd(25) +
    "Ret5bp".padStart(9) +
    "Ret10bp".padStart(9) +
    "Ret20bp".padStart(9) +
    "CAGR".padStart(7) +
    "MaxDD".padStart(8) +
    "Sharpe".padStart(7) +
    "Calmar".padStart(7) +
    "Sw".padStart(5) +
    " | " +
    "07-12".padStart(7) +
    "12-17".padStart(7) +
    "17-22".padStart(7) +
    "22-26".padStart(7) +
    " | LBO(vs Cur) Wins BestEp"
);

for (const v of variants) {
  const obs = applyVariant(v);
  const r5 = evalPortfolio(obs, START, END, 5);
  const r10 = evalPortfolio(obs, START, END, 10);
  const r20 = evalPortfolio(obs, START, END, 20);
  const subRets = SUBS.map(([, s, e]) => evalPortfolio(obs, s, e, 10).totalRet);
  const lbo = v.name === variants[1].name ? null : lboCheck(currentObs, obs, START, END, 10);
  console.log(
    v.name.padEnd(25) +
      `${r5.totalRet.toFixed(1)}%`.padStart(9) +
      `${r10.totalRet.toFixed(1)}%`.padStart(9) +
      `${r20.totalRet.toFixed(1)}%`.padStart(9) +
      `${r10.cagr.toFixed(2)}%`.padStart(7) +
      `${r10.maxDD.toFixed(2)}%`.padStart(8) +
      `${r10.sharpe.toFixed(2)}`.padStart(7) +
      `${r10.calmar.toFixed(2)}`.padStart(7) +
      `${r10.switches}`.padStart(5) +
      " | " +
      subRets.map((x) => `${x.toFixed(1)}%`.padStart(7)).join("") +
      (lbo
        ? ` | ${lbo.lboRet.toFixed(1)}% ${lbo.wins}/${lbo.episodes} (${lbo.bestEp} +${lbo.bestEpDelta.toFixed(1)}pp)`
        : " | [baseline]")
  );
}

console.log("\n=== DIVERGENT EPISODES: [-6,+8] vs Current [-6,+6] ===");
{
  const c66 = applyVariant(variants[1]);
  const c68 = applyVariant(variants[2]);
  let s = -1;
  for (let i = 1; i < bars.length; i++) {
    if (bars[i].time < START || bars[i].time > END) continue;
    const d = c68[i].effective !== c66[i].effective;
    if (d && s < 0) s = i;
    if ((!d || i === bars.length - 1) && s >= 0) {
      const e = d ? i : i - 1;
      const mkt = (bars[e].close / bars[s].open - 1) * 100;
      const diffPct = (c68[s].effective ?? 0) - (c66[s].effective ?? 0);
      const win = (diffPct < 0 && mkt < 0) || (diffPct > 0 && mkt > 0);
      console.log(
        `${bars[s].time}..${bars[e].time} (${String(e - s + 1).padStart(2)}d) ` +
          `cur66=${String(c66[s].effective).padStart(3)}% vs 68=${String(c68[s].effective).padStart(3)}% | ` +
          `Nikkei=${mkt >= 0 ? "+" : ""}${mkt.toFixed(2)}% | ${win ? "[-6,+8] WIN" : "[-6,+6] WIN"}`
      );
      s = -1;
    }
  }
}

console.log("\n=== LATEST TAIL (2026-10-20..2026-11-17) ===");
const tailBars = bars.slice(-20);
const curTail = applyVariant(variants[1]).slice(-20);
const asym68Tail = applyVariant(variants[2]).slice(-20);
const asym86Tail = applyVariant(variants[3]).slice(-20);
const sym88Tail = applyVariant(variants[4]).slice(-20);
const sym88r3Tail = applyVariant(variants[9]).slice(-20);
for (let k = 0; k < tailBars.length; k++) {
  const idx = bars.length - 20 + k;
  const b = bias200[idx];
  console.log(
    `${tailBars[k].time} close=${tailBars[k].close.toFixed(0)} BIAS200=${b?.toFixed(2)}% | ` +
      `Cur[-6,+6]=${curTail[k].target}(${curTail[k].reason}) | ` +
      `[-6,+8]=${asym68Tail[k].target} | [-8,+6]=${asym86Tail[k].target} | [-8,+8]=${sym88Tail[k].target} | [-8,+8]+3d40=${sym88r3Tail[k].target}`
  );
}
