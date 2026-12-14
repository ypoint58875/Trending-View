// Research-only independent V5 replay adapted from v5-opt-stale-release-ablation.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { bars, aux, canonical, auditId, auditPath, latest, read, write, digest, folder, dir, equity, metrics, windows } from "./audit";
import { buildV5OptReferenceContext } from "../../lib/analysis/v5-opt-context";
import { atr, sma, type NumericSeries } from "../../lib/analysis/indicators";
import { alignPriorTrendSeries } from "../../lib/analysis/trend-panels";
import { buildWeeklyMarketContext } from "../../lib/analysis/weekly-market-context";
import { buildSma200RiskSeries, isInsideSma200RiskBand } from "../../lib/analysis/sma200-risk";
import { buildMoveVolStressMask, buildVolDerivativesStressMask } from "../../lib/analysis/vol-derivatives-risk";
import { V5_OPT_START_DATE, type V5OptAllocation, type V5OptObservation } from "../../lib/analysis/v5-opt-context";
import type { MarketBar } from "../../lib/market/types";

interface RuleFlags {
  atrShock: boolean;
  vixSpike: boolean;
  highRealizedVol: boolean;
  downElevated: boolean;
  vixRecovery: boolean;
  rsiRecovery: boolean;
  normalWeeklyBull: boolean;
  normalLowVolBull: boolean;
  sma200Hold: boolean;
  volDerivativesHold: boolean;
  moveVolHold: boolean;
}
type Rule = keyof RuleFlags;
type Weekly = "original"|"above20"|"rising"|"credit"|"quiet"|"positive"|"noWeak"|"noStress"|"slope"|"aboveOrQuiet"|"heated";
type Release = "original"|"expire5"|"expire10"|"deep1"|"deep3"|"deep5"|"delay3"|"old3"|"confirm"|"credit3"|"cap1"|"cap3"|"cap5"|"capOld";
type Variant = { remove:Rule[]; weekly:Weekly; release:Release; biasCut?:number; atrCut?:number; ignoreDay?:boolean };
const BASELINE: RuleFlags = {
  atrShock: true,
  vixSpike: true,
  highRealizedVol: true,
  downElevated: true,
  vixRecovery: true,
  rsiRecovery: true,
  normalWeeklyBull: true,
  normalLowVolBull: true,
  sma200Hold: true,
  volDerivativesHold: true,
  moveVolHold: true,
};
function seededEma(values: NumericSeries, period: number): NumericSeries {
  const weight = 2 / (period + 1);
  let prior: number | null = null;
  return values.map(v => v === null ? null : (prior = prior === null ? v : v * weight + prior * (1 - weight)));
}

function referenceRsi(closes: number[]): NumericSeries {
  const weight = 1 / 14;
  let gain = 0, loss = 0;
  return closes.map((close, i) => {
    if (!i) return null;
    const delta = close - closes[i - 1];
    gain = (i === 1 ? 0 : gain * (1 - weight)) + Math.max(0, delta) * (i === 1 ? 1 : weight);
    loss = (i === 1 ? 0 : loss * (1 - weight)) + Math.max(0, -delta) * (i === 1 ? 1 : weight);
    return i < 14 ? null : 100 - 100 / (1 + gain / (loss + 1e-12));
  });
}

function realizedVolatility5(closes: number[], i: number) {
  let sum = 0, squares = 0;
  for (let j = i - 4; j <= i; j++) {
    const value = Math.log(closes[j] / closes[j - 1]);
    sum += value;
    squares += value * value;
  }
  return 100 * Math.sqrt(Math.max(0, squares / 5 - (sum / 5) ** 2) * 252);
}

function alignedMean(values: NumericSeries, period: number): NumericSeries {
  let total = 0, count = 0;
  return values.map((value, i) => {
    if (value !== null) { total += value; count++; }
    const expired = values[i - period];
    if (expired != null) { total -= expired; count--; }
    return count === period ? total / period : null;
  });
}

interface Precomputed {
  bars: MarketBar[];
  dates: string[];
  closes: number[];
  direction: ReturnType<typeof buildWeeklyMarketContext>["observations"];
  vix: NumericSeries;
  credit: NumericSeries;
  vix20: NumericSeries;
  credit63: NumericSeries;
  ema7: NumericSeries;
  sma20: NumericSeries;
  rsi14: NumericSeries;
  atr18: NumericSeries;
  bias200: NumericSeries;
  volStress: boolean[];
  moveStress: boolean[];
  jointStress?: boolean[];
  realizedCut?: number;
  alignedVvix: NumericSeries;
  alignedVix3m: NumericSeries;
  alignedMove: NumericSeries;
}

export function prepare(bars:MarketBar[]) {
  const dates = bars.map(b => b.time);
  const closes = bars.map(b => b.close);
  const vix = alignPriorTrendSeries(dates, aux.vix);
  const credit = alignPriorTrendSeries(dates, aux.credit);
  const { bias: bias200 } = buildSma200RiskSeries(closes);
  const vol = buildVolDerivativesStressMask(dates, vix, aux.vvix, aux.vix3m);
  const mov = buildMoveVolStressMask(dates, aux.move);

  const pre: Precomputed = {
    bars, dates, closes,
    direction: buildWeeklyMarketContext(bars).observations,
    vix, credit,
    vix20: alignedMean(vix, 20),
    credit63: alignedMean(credit, 63),
    ema7: seededEma(closes, 7),
    sma20: sma(closes, 20),
    rsi14: seededEma(referenceRsi(closes), 10),
    atr18: atr([...bars], 18),
    bias200,
    volStress: vol.mask,
    moveStress: mov.mask,
    alignedVvix: vol.alignedVvix,
    alignedVix3m: vol.alignedVix3m,
    alignedMove: mov.alignedMove,
  };

  return pre;
}
export function replay(pre:Precomputed, variant:Variant) {
  const flags={...BASELINE};
  for(const rule of variant.remove) flags[rule]=false;
  let signalAt=-1,stageEnd=-1;
  const releases:{date:string;age:number;bias:number;cap:number;fromZero:boolean}[]=[];
  const { dates, closes, direction, vix, credit, vix20, credit63, ema7, sma20, rsi14, atr18, bias200, volStress, moveStress } = pre;
  let refTarget: V5OptAllocation | null = null;
  let wait = 0;
  let outerTarget: V5OptAllocation | null = null;
  const targets: (V5OptAllocation | null)[] = new Array(dates.length).fill(null);
  const effectives: (V5OptAllocation | null)[] = new Array(dates.length).fill(null);
  const realizedStarts: number[] = [];

  for (let i = 0; i < dates.length; i++) {
    const time = dates[i];
    const currentVix = vix[i], currentCredit = credit[i];
    if (time >= V5_OPT_START_DATE) {
      if (refTarget === null) refTarget = 100;
      wait++;
      const close = closes[i], prevAtr = atr18[i - 1], average20 = sma20[i];
      const above20 = average20 !== null && close > average20;
      const below20 = average20 !== null && close < average20;
      const atrPercent = atr18[i] === null ? null : 100 * atr18[i]! / close;
      const highAtr = atrPercent !== null && atrPercent >= 1.8;
      const shock = flags.atrShock && prevAtr != null && prevAtr > 0 && close < ema7[i]! && closes[i - 1] - close >= 2 * prevAtr;
      let peakVix = 0;
      if (i >= 10 && currentVix !== null) {
        for (let j = i - 9; j <= i; j++) peakVix = Math.max(peakVix, vix[j] ?? 0);
      }
      const creditOk = currentCredit === null || credit63[i] === null || currentCredit >= credit63[i]!;
      const vixRecovery = flags.vixRecovery && currentVix !== null && peakVix >= 28 && currentVix <= peakVix * 0.85 && above20;
      const rsiRecovery = flags.rsiRecovery && above20 && creditOk && rsi14[i] !== null && rsi14[i]! < 45
        && rsi14[i - 3] != null && rsi14[i]! > rsi14[i - 3]!;
      const recovery = vixRecovery || rsiRecovery;
      const down = direction[i].confirmed === "down";
      const vixSpike = flags.vixSpike && below20 && currentVix !== null && currentVix >= 18
        && vix20[i] !== null && vix20[i]! > 0 && currentVix / vix20[i]! >= 1.2;
      const highRealizedVol = flags.highRealizedVol && below20 && i >= 5 && realizedVolatility5(closes, i) >= (pre.realizedCut ?? 28);
      const downElev = flags.downElevated && down && below20 && (highAtr || (currentVix !== null && currentVix >= 22));
      const elevated = !recovery && (vixSpike || highRealizedVol || downElev);

      const rising=close>closes[i-1];
      const quiet=!highAtr && currentVix!==null && currentVix<22;
      const weeklyOk={
        original:true,above20,rising,credit:creditOk,quiet,
        positive:above20||rising,noWeak:above20||creditOk,
        noStress:above20||(!highAtr && !vixSpike && !highRealizedVol),
        slope:average20!==null && sma20[i-3]!=null && average20>sma20[i-3]!,
        aboveOrQuiet:above20||quiet,
        heated:!(bias200[i]!>(variant.biasCut??6) && atrPercent!==null &&
          atrPercent>=(variant.atrCut??1.8) && (variant.ignoreDay||!rising))
      }[variant.weekly];
      const bull = (flags.normalWeeklyBull && weeklyOk && direction[i].confirmed === "up" && (currentVix !== null || !below20))
        || recovery
        || (flags.normalLowVolBull && above20 && currentVix !== null && currentVix < 22 && atrPercent !== null && !highAtr && creditOk);

      let nextRef:V5OptAllocation = refTarget;
      if (shock) nextRef = 0;
      else if (elevated && refTarget > 40 && wait >= 5) nextRef = 40;
      else if (bull && refTarget < 100 && (recovery || wait >= 5)) nextRef = 100;
      if (nextRef !== refTarget) {
        wait=0;
        signalAt=nextRef===100?i:-1;
        stageEnd=-1;
      }
      refTarget = nextRef;

      const effective = targets[i-1]??null;
      const cap:V5OptAllocation = outerTarget ?? 0;
      const wantsIncrease:boolean = refTarget > cap;
      const b200 = bias200[i]!;
      const blockedBySma200:boolean = flags.sma200Hold && wantsIncrease && (refTarget === 40 || isInsideSma200RiskBand(b200));
      const blockedByVol:boolean = flags.volDerivativesHold && !blockedBySma200 && wantsIncrease && volStress[i] === true;
      const blockedByMove:boolean = flags.moveVolHold && !blockedBySma200 && !blockedByVol && wantsIncrease && moveStress[i] === true;

      const blocked:boolean=blockedBySma200||blockedByVol||blockedByMove||
        (wantsIncrease && pre.jointStress?.[i] === true);
      const executionOnly=variant.release.startsWith("cap");
      let next:V5OptAllocation=blocked?cap:refTarget;
      if(!blocked && next===100 && cap<100 && signalAt>=0 && i>signalAt) {
        const age=i-signalAt, deep=b200 < -6;
        if(stageEnd===-1) {
          releases.push({date:time,age,bias:b200,cap,fromZero:cap===0});
          const period={
            original:0,expire5:0,expire10:0,deep1:deep?1:0,deep3:deep?3:0,deep5:deep?5:0,
            delay3:3,old3:age>=5?3:0,confirm:deep?1:0,credit3:!creditOk?3:0,
            cap1:deep?1:0,cap3:deep?3:0,cap5:deep?5:0,capOld:age>=5?3:0
          }[variant.release];
          if(period && cap===0)stageEnd=i+period;
        }
        const expires=variant.release==="expire5"?5:variant.release==="expire10"?10:Infinity;
        if(age>=expires && !recovery && !above20) next=cap;
        else if(!executionOnly && (i<stageEnd || (variant.release==="confirm" && stageEnd>=0 && !above20 && !rising))) next=40;
      }
      outerTarget=next;
      if (cap === 100 && next === 40 && !vixSpike && highRealizedVol) realizedStarts.push(i);
      // The execution cap cannot feed back into the reference or published state.
      targets[i]=executionOnly && next===100 && i<stageEnd ? 40 : next;
      effectives[i]=effective;
    }
  }
  return {targets,effectives,releases,realizedStarts};
}

// Historical comparisons use the pre-adoption published warning weight.
export function archivedWarnings(rows: V5OptObservation[]): V5OptObservation[] {
  return rows.map(row => ({...row, target: row.target === 10 ? 40 : row.target,
    effective: row.effective === 10 ? 40 : row.effective}));
}

// Independent projection of the tested episode sizing onto the archived replay.
export function planB(ref: ReturnType<typeof replay>) {
  const starts = new Set(ref.realizedStarts);
  let active = false;
  const targets = ref.targets.map((value, i) => {
    if (value !== 40) active = false;
    if (starts.has(i)) active = true;
    return active ? 10 as const : value;
  });
  return {...ref, targets, effectives: [null, ...targets.slice(0, -1)]};
}

export const weekly:Weekly[]=["original","above20","rising","credit","quiet","positive","noWeak","noStress","slope","aboveOrQuiet","heated"];
export const release:Release[]=["original","expire5","expire10","deep1","deep3","deep5","delay3","old3","confirm","credit3","cap1","cap3","cap5","capOld"];
const rules=Object.keys(BASELINE) as Rule[];
export const variants:Variant[]=[];
for(const w of weekly)for(const r of release)variants.push({remove:[],weekly:w,release:r});
for(let i=0;i<rules.length;i++){
  for(const remove of [[rules[i]],...rules.slice(i+1).map(k=>[rules[i],k])])
    variants.push({...variants[0],remove});
}
for(const remove of [["downElevated"],["rsiRecovery"],["normalLowVolBull"],["downElevated","rsiRecovery"]] as Rule[][]){
  for(const w of ["positive","credit","noStress"] as Weekly[])for(const r of ["original","deep3","old3"] as Release[])
    variants.push({weekly:w,release:r,remove});
}
// Follow-up sensitivity only. Never include these perturbations in forward model selection.
const heated:Variant={weekly:"heated",release:"original",remove:[]};
for(const biasCut of [4,6,8]) for(const atrCut of [1.6,1.8,2]){
  if(biasCut!==6 || atrCut!==1.8)variants.push({...heated,biasCut,atrCut});
}
variants.push({...heated,ignoreDay:true},{...heated,biasCut:-100},{...heated,atrCut:0});
for(const release of ["original","cap5"] as Release[]){
  for(const remove of rules)variants.push({...heated,release,remove:[remove]});
}
for(const remove of rules)variants.push({...heated,ignoreDay:true,remove:[remove]});
export const base=variants[0];
export const pre=prepare(bars);
const at=(date:string)=>bars.findIndex(b=>b.time>=date);
const first=at(V5_OPT_START_DATE)+1;
const middle=at("2016-01-01"),late=at("2022-01-01");
// Freeze the archived outer gates independently of future production changes.
function archivedContext(input:MarketBar[]) {
  const raw=buildV5OptReferenceContext(input,aux);
  const data=input===bars ? pre : prepare(input);
  let target:V5OptAllocation|null=null;
  return raw.map(({target:desired},i)=>{
    const effective=target;
    if(desired!==null){
      const cap=target??0;
      const hold=desired===40 || isInsideSma200RiskBand(data.bias200[i]) ||
        data.volStress[i] || data.moveStress[i];
      target=desired>cap && hold ? cap : desired;
    }
    return {time:input[i].time,target,effective};
  });
}
const reference=archivedContext(bars);
const control=replay(pre,base);
assert.deepEqual(control.targets,reference.map(d=>d.target));
assert.deepEqual(control.effectives,reference.map(d=>d.effective));
const rawReference=buildV5OptReferenceContext(bars,aux);
const original=archivedContext(canonical);
const runs=(flags:Variant)=>{
  const {targets,effectives}=replay(pre,flags);
  const allocations=effectives.map(x=>(x??0)/100);
  const pts=equity(bars,allocations,true);
  const stats=windows(pts,first);
  let episodes=0,different=0;
  const spans:number[][]=[];
  effectives.forEach((x,i)=>{
    if(x===control.effectives[i]) return;
    different++;
    if(i===0 || effectives[i-1]===control.effectives[i-1]){episodes++;spans.push([i,i]);}
    else spans.at(-1)![1]=i;
  });
  const episodeReturns=spans.map(([i,j])=>{
    const relative=(pts[j].eq/pts[i-1].eq)/(basePts[j].eq/basePts[i-1].eq);
    return {start:bars[i].time,end:bars[j].time,relative};
  }).sort((a,b)=>b.relative-a.relative);
  const best=episodeReturns[0];
  const minusBest=best && best.relative>1 ? allocations.map((a,i)=>
    bars[i].time>=best.start && bars[i].time<=best.end ? (control.effectives[i]??0)/100 : a) : allocations;
  return {flags, ...stats,early:metrics(pts,first,middle),mid:metrics(pts,middle,late),late:metrics(pts,late),
    train:metrics(pts,first,late),stress:metrics(equity(bars,allocations,true,4),first),
    episodes,different,latest:targets.at(-1),best,
    ...(flags.weekly==="heated" && !flags.remove.length && flags.release==="original" ? {episodeReturns}:{}),
    withoutBest:metrics(equity(bars,minusBest,true),first).ret,
    changed:targets.filter((x,i)=>x!==control.targets[i]).length};
};
const basePts=equity(bars,control.effectives.map(x=>(x??0)/100),true);
export const path=dir+"/"+latest.hash.slice(0,16)+"/study-progress.json";
const id=digest([auditId,read(folder+"/study.ts"),read("lib/analysis/v5-opt-context.ts"),
  read("lib/analysis/weekly-market-context.ts"),read("lib/analysis/backtest-allocation.ts")]);
export function study(limit=variants.length) {
  assert(Number.isInteger(limit) && limit>0 && limit<=variants.length && variants.length<=300);
  const state=existsSync(path)?JSON.parse(read(path)):null;
  const rows:ReturnType<typeof runs>[]=state?.id===id?state.rows:[];
  assert(rows.length<=variants.length);
  rows.forEach((row,i)=>assert.deepEqual(row.flags,variants[i]));
  for(let i=rows.length;i<Math.min(limit,variants.length);i++){
    rows.push(runs(variants[i]));
    if(rows.length%10===0 || rows.length===limit || rows.length===variants.length)
      write(path,{id,updated:new Date().toISOString(),completed:rows.length,pending:variants.length-rows.length,rows});
  }
  if(rows.length<variants.length)return;
  assert(existsSync(auditPath),"Run audit.ts first to verify the cycle inputs");
  const audit=JSON.parse(read(auditPath));
  assert.equal(audit.id,auditId);
  const eligible=rows.slice(0,weekly.length*release.length);
  const folds=(["early","train"] as const).map(period=>{
    const train=rows[0][period];
    const chosen=eligible.filter(r=>r[period].dd<=train.dd && r[period].ret>=train.ret)
      .sort((a,b)=>b[period].sharpe-a[period].sharpe)[0];
    const test=period==="early"?"mid":"late";
    return {period,flags:chosen.flags,test,baseline:rows[0][test],result:chosen[test]};
  });
  const result={id,audit,firstSignal:V5_OPT_START_DATE,first:bars[first].time,last:bars.at(-1)!.time,folds,
    chartTargetDifferences:original.filter((x,i)=>x.target!==control.targets[i]).map(x=>x.time),
    canonical:windows(equity(canonical,original.map(x=>(x.effective??0)/100),true),first),
    latest:{target:reference.at(-1)!.target,effective:reference.at(-1)!.effective,
      reason:rawReference.at(-1)!.reason,signalDate:rawReference.at(-1)!.changedAt},
    releases:control.releases,rows};
  write(folder+"/results.json",result);
  console.log("Completed",rows.length,"cases",result.latest,"chart differences",result.chartTargetDifferences);
}
if(import.meta.url===pathToFileURL(resolve(process.argv[1])).href) study(Number(process.env.LIMIT??variants.length));
