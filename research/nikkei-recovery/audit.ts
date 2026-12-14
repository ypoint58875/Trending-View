import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { verifyNikkeiCycleOhlc } from "../../lib/market/nikkei-freshness";
import { isValidAuxiliary } from "../../lib/market/trend-auxiliary-cache";
import { prepareValidatedCycleHistory, type ValidatedCycleStrategy } from "../../lib/analysis/validated-cycle-strategy";
import { cycleTaskHistoryDigest, type StoredStrategyCycleValidationTask } from "../../lib/analysis/strategy-cycle-validation-store";
import { buildStrategyCycleRollingReport, buildStrategyCycleRollingSchedule, NIKKEI_CYCLE_CONFLICT_POLICY, resolveRuleLockedCycleSnapshots } from "../../lib/analysis/strategy-cycle-validation";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "../../lib/analysis/sma-position-overlay";
import { setLiveSkewAndIgCreditObservations, findStaleRiskFeeds } from "../../lib/analysis/vol-derivatives-risk";
import { rebalanceAllocationAccount } from "../../lib/analysis/backtest";
import { strategyRequiresVolume } from "../../lib/analysis/strategies";
import { readdirSync } from "node:fs";
import type { MarketSeries, MarketBar } from "../../lib/market/types";
import type { TrendAuxiliary } from "../../lib/analysis/trend-panels";

export const dir = process.argv.includes("--weights") ? "outputs/nikkei-weights" : "outputs/nikkei-recovery";
export const folder = "research/nikkei-recovery";
export const sha = (data:string) => createHash("sha256").update(data).digest("hex");
export const digest = (v:unknown) => sha(JSON.stringify(v));
export function read(path:string,limit=32_000_000) {
  assert(statSync(path).size <= limit,"Input exceeds size bound");
  return readFileSync(path,"utf8");
}
export function write(path:string,v:unknown) {
  const text = JSON.stringify(v,null,2)+"\n";
  assert(Buffer.byteLength(text) < 32_000_000);
  writeFileSync(path+".tmp",text,{flush:true});
  renameSync(path+".tmp",path);
}
export const latest = JSON.parse(read(dir+"/latest.json",1024));
assert.match(latest.hash,/^[a-f0-9]{64}$/);
const raw=read(dir+"/"+latest.hash+".json");
assert.equal(sha(raw),latest.hash);
type Snapshot = { profile:ValidatedCycleStrategy;task:StoredStrategyCycleValidationTask;
  market:{series:MarketSeries}; official:{series:MarketSeries}; primary:{series:MarketSeries};
  auxiliary:{value:TrendAuxiliary} };
const {profile:p,task:t,market,official,primary,auxiliary}=JSON.parse(raw) as Snapshot;
export const savedProfile=p;
export const savedTask=t;
const sig=JSON.parse(t.signature);
export const aux=auxiliary.value;
assert(isValidAuxiliary(aux));
assert.equal(p.key,"index:N225:1d:10");
assert.equal(p.pending,null);
assert.deepEqual(p.settings.positionOverlay,CYCLE_POSITION_OVERLAY_OPTIONS);
assert.equal(t.status,"completed");
assert.equal(t.completedUnits,t.totalUnits);
assert.equal(t.totalUnits,t.snapshots.length);
assert.equal(t.objective,"totalReturn");
assert.equal(t.maxCombinationStrategies,6);
assert.deepEqual(t.screeningWindows,[10]);
assert.equal(p.conflictPolicy,NIKKEI_CYCLE_CONFLICT_POLICY);
assert.equal(sig.conflictPolicy,p.conflictPolicy);
assert.equal(t.initialCash,p.settings.initialCash);
assert.equal(t.commissionPercent/100,p.settings.commissionRate);
assert.equal(t.slippagePercent/100,p.settings.slippageRate);
export const canonical=market.series.bars;
const saved=p.series.bars;
export function validate(bars:MarketBar[]) {
  assert(bars.length>0 && bars.length<=10000,"History exceeds limit or is empty");
  bars.forEach((b,i)=>{
    assert(!i || b.time>bars[i-1].time,"Non-increasing time");
    assert([b.close,b.open,b.high,b.low].every(v=>Number.isFinite(v)&&v>0));
    assert(Number.isFinite(b.volume)&&b.volume>=0);
  });
}
[saved,canonical,primary.series.bars,official.series.bars].forEach(validate);
assert.equal(canonical.length,sig.barCount);
assert.equal(canonical.at(-1)!.time,sig.lastBar);
assert.deepEqual(findStaleRiskFeeds(sig.lastBar,aux),[]);
assert.deepEqual(primary.series.bars.slice(-128).map(b=>[b.time,b.volume]),canonical.slice(-128).map(b=>[b.time,b.volume]));
const anchor=official.series.bars[0].time;
const reviewed=verifyNikkeiCycleOhlc(market.series,official.series,anchor,new Date(latest.exportedAt));
const aligned=prepareValidatedCycleHistory(p,reviewed.series,true,reviewed.verifiedDates);
assert.equal(aligned.firstChangedTime,null,"Saved price history requires explicit repair");
export const frozen=aligned.series.bars;
assert.deepEqual(frozen.slice(0,saved.length),saved);
export const bars=frozen.map((bar,i)=>{
  const source=canonical[i];
  assert.equal(source.time,bar.time);
  return bar.volume===0 && source.volume>0 ? {...bar,volume:source.volume}:bar;
});
export const start=bars.length-t.evaluationSessions;
assert.equal(saved[start].time,p.startTime);
const calendar=(series:MarketBar[])=>buildStrategyCycleRollingSchedule(series,series.length-start,10)!.decisionIndexes;
const indexes=calendar(bars);
assert.deepEqual(indexes,t.snapshots.map(s=>s.decisionIndex));
assert.deepEqual(calendar(saved),p.snapshots.map(s=>s.decisionIndex));
assert.deepEqual(indexes.map(i=>bars[i].time),t.snapshots.map(s=>s.decisionTime));
const extension=t.snapshots.slice(p.snapshots.length);
assert(extension.every(s=>s.decisionIndex>=saved.length && s.ruleLockReason),"Suffix needs independent screening");
const selections=p.snapshots.concat(extension);
assert.deepEqual(selections.map(s=>s.decisionTime),t.snapshots.map(s=>s.decisionTime));
assert.equal(digest(selections.map(s=>s.decisionIndex)),digest(indexes));
setLiveSkewAndIgCreditObservations(aux.skew,aux.igCredit,aux.vvix);
export const round=(x:number)=>Number(x.toFixed(5));
export function equity(series:MarketBar[],targets:number[],open:boolean,cost=1){
  assert.equal(series.length,targets.length);
  const account={cash:p.settings.initialCash,units:0};
  let prior=0;
  return series.map((b,i)=>{
    const target=targets[i];
    assert(target>=0 && target<=1);
    const fill=target!==prior && rebalanceAllocationAccount(account,b,open?b.open:b.close,target,
      p.settings.commissionRate*cost,p.settings.slippageRate*cost,[],"strategy",false);
    prior=target;
    return {eq:account.cash+account.units*b.close,trade:Number(Boolean(fill)),target};
  });
}
export function metrics(pts:ReturnType<typeof equity>,from=0,end=pts.length){
  assert(from>=0 && end<=pts.length && end>from);
  const init=from?pts[from-1].eq:p.settings.initialCash, n=end-from;
  let last=init,peak=init,dd=0,sum=0,sum2=0,trades=0,exp=0;
  for(let i=from;i<end;i++){
    const pt=pts[i],r=pt.eq/last-1;
    peak=Math.max(peak,pt.eq);dd=Math.max(dd,1-pt.eq/peak);
    sum+=r;sum2+=r*r;trades+=pt.trade;exp+=pt.target;last=pt.eq;
  }
  const cagr=(last/init)**(252/n)-1,sd=Math.sqrt(Math.max(0,sum2/n-(sum/n)**2));
  return {ret:round(100*(last/init-1)),dd:round(dd*100),cagr:round(cagr*100),
    sharpe:sd?round(Math.sqrt(252)*sum/n/sd):0,calmar:dd?round(cagr/dd):0,trades,exposure:round(100*exp/n)};
}
export function windows(pts:ReturnType<typeof equity>,from=0){
  return {full:metrics(pts,from),...Object.fromEntries([500,250,128].map(n=>["last"+n,metrics(pts,pts.length-n)]))};
}
const root=dir+"/"+latest.hash.slice(0,16);
mkdirSync(root,{recursive:true});
export const auditPath=root+"/audit.json";
const dependencies=["lib/analysis","lib/market"].flatMap(folder=>readdirSync(folder)
  .filter(file=>file.endsWith(".ts")).sort().map(file=>[file,sha(read(folder+"/"+file))]));
export const auditId=digest([latest.hash,read(folder+"/audit.ts"),dependencies]);
export function audit(){
  const path=root+"/cycle-progress.json";
  const state=existsSync(path)?JSON.parse(read(path)):null;
  type AuditCase={end:string;stats:ReturnType<typeof windows>;calendar:string;targets:string;last:number};
  const done:Record<string,AuditCase>=state?.id===auditId?state.done:{};
  const cases=[["saved",saved,p.snapshots],["frozen",frozen,selections],["repaired",bars,selections],
    ["taskSensitivity",bars,t.snapshots]] as const;
  for(const [name,series,plans] of cases){
    if(done[name])continue;
    if(name==="frozen"||name==="repaired"){
      const locked=resolveRuleLockedCycleSnapshots(series,buildStrategyCycleRollingSchedule(series,series.length-start,10)!,
        [10],p.settings,new Map(p.snapshots.map(s=>["10:"+s.decisionIndex,s])));
      assert.deepEqual(locked.map(s=>[s.decisionTime,s.ruleLockReason]),extension.map(s=>[s.decisionTime,s.ruleLockReason]));
    }
    const report=buildStrategyCycleRollingReport(series,plans,series.length-start,10,p.settings);
    const days=report.dayDiagnostics!;
    const pts=equity(series.slice(start),days.map(d=>d.target),false);
    const stats=windows(pts);
    assert.equal(stats.full.ret,round(report.updateReturn));
    assert.equal(stats.full.trades,report.rebalances.length);
    if(name==="saved"){
      assert.equal(round(report.updateReturn),round(p.report.updateReturn));
      assert.deepEqual(days.map(d=>[d.time,d.target]),p.report.dayDiagnostics!.map(d=>[d.time,d.target]));
    }
    if(name==="frozen") assert.deepEqual(days.slice(0,saved.length-start).map(d=>d.target),p.report.dayDiagnostics!.map(d=>d.target));
    done[name]={end:series.at(-1)!.time,stats,calendar:digest(plans.map(s=>s.decisionTime)),
      targets:digest(days.map(d=>d.target)),last:days.at(-1)!.target};
    write(path,{id:auditId,updated:new Date().toISOString(),done});
    console.log(name,stats.full);
    if(process.env.STOP_AFTER===name) return;
  }
  const rawDates=new Set(calendar(canonical));
  const volPlans=selections.filter(s=>Object.entries(s.plan).some(([k,v])=>
    /^strategy[A-I]$/.test(k)&&v&&strategyRequiresVolume(v.strategyId)));
  const gaps=(input:MarketBar[])=>volPlans.filter(s=>input.slice(s.decisionIndex-9,s.decisionIndex+1)
    .some(b=>b.volume===0)).map(s=>s.decisionTime);
  const digests={market:digest(canonical),officialAdjusted:digest(reviewed.series.bars),
    frozen:digest(frozen),repaired:digest(bars)};
  const result={id:auditId,input:latest.hash,expected:sig.historyDigest,digests,
    selectionDigest:digest(selections),riskDigest:digest(aux),
    prefixDigests:[1,2].map(n=>digest(bars.slice(0,-n))),
    exactTaskMatch:Object.entries(digests).filter(([,v])=>v===sig.historyDigest).map(([k])=>k),
    savedEnd:saved.at(-1)!.time,savedPlans:p.snapshots.length,taskEnd:sig.lastBar,total:indexes.length,
    first:p.startTime,objective:t.objective,maxLayers:t.maxCombinationStrategies,
    officialFrom:anchor,verified:reviewed.verifiedDates.size,calendarAdded:indexes.filter(i=>!rawDates.has(i)).map(i=>bars[i].time),
    calendarRemoved:[...rawDates].filter(i=>!indexes.includes(i)).map(i=>bars[i].time),
    differingPlans:p.snapshots.filter((s,i)=>digest(s.plan)!==digest(t.snapshots[i].plan)).map(s=>s.decisionTime),
    suffix:extension.map(s=>[s.decisionTime,s.ruleLockReason]),
    volumeFixes:bars.filter((b,i)=>b.volume!==frozen[i].volume).map(b=>b.time),
    missingVolume:bars.slice(start).filter(b=>!b.volume).map(b=>b.time),
    volumePlans:volPlans.length,gapsBefore:gaps(frozen),gapsAfter:gaps(bars),cases:done};
  write(auditPath,result);
  console.log(JSON.stringify({...result,cases:undefined}));
}
if(import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  assert.equal(await cycleTaskHistoryDigest(bars),digest(bars));
  audit();
}
