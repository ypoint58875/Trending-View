// Research-only challenge of frozen candidates. All decisions use completed bars.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { bars, aux, start, savedProfile as account, savedTask as task, equity, metrics, windows, round,
  digest, latest, auditId, folder, dir, read, write } from "./audit";
import { pre, replay, variants, base, archivedWarnings, planB } from "./study";
import { buildV5OptContext, V5_OPT_START_DATE } from "../../lib/analysis/v5-opt-context";
import { buildSkewIgCreditStressMask } from "../../lib/analysis/vol-derivatives-risk";
import { isInsideSma200RiskBand } from "../../lib/analysis/sma200-risk";
import { buildStrategyCycleRollingReport, type StrategyCycleSelectionSnapshot } from "../../lib/analysis/strategy-cycle-validation";

assert(process.argv.includes("--weights"));
const previous=JSON.parse(read(folder+"/weights.json"));
assert.equal(previous.input,latest.hash);
const saved=account.series.bars, plans=account.snapshots, history=saved.slice(start);
assert.equal(digest(saved),JSON.parse(task.signature).historyDigest);
assert.equal(digest(plans),digest(task.snapshots));
assert.equal(history.length,task.evaluationSessions);
assert(plans.length<=2048 && bars.length<=10000);
const live=buildV5OptContext(bars,aux);
const trend=archivedWarnings(live);
const first=pre.dates.findIndex(d=>d>=V5_OPT_START_DATE)+1;
const joint=buildSkewIgCreditStressMask(pre.dates,aux.skew,aux.igCredit,aux.vvix).mask;
const deep=joint.map((v,i)=>v && pre.bias200[i]!=null && pre.bias200[i]! < -6-1e-10);
const original=trend.map(d=>(d.target??0)/100);
const cycleBase=account.report.dayDiagnostics!.map(d=>d.target);
function runRef(realizedCut=28,remove:typeof base.remove=[],weekly=true,macro=true) {
  return replay({...pre,realizedCut,jointStress:macro?deep:undefined},
    {...base,remove,weekly:weekly?"heated":"original",biasCut:6+1e-10,ignoreDay:true});
}
const control=runRef();
const expected=planB(control);
assert.deepEqual(live.map(r=>r.target),expected.targets);
assert.deepEqual(live.map(r=>r.effective),expected.effectives);
assert.deepEqual(control.targets,trend.map(r=>r.target));
assert.deepEqual(control.effectives,trend.map(r=>r.effective));
assert.deepEqual(control.realizedStarts,trend.flatMap((r,i)=>
  r.target===40 && r.effective===100 && r.reason==="realized-volatility"?[i]:[]));
type Ref=ReturnType<typeof runRef>;
function resize(ref:Ref,size:number){
  const starts=new Set(ref.realizedStarts);
  let active=false;
  return ref.targets.map((target,i)=>{
    if(target!==40) active=false;
    if(starts.has(i))active=true;
    return active?size:(target??0)/100;
  });
}
function book(x:number[],isTrend:boolean,cost=1,lag=0){
  assert(isTrend || !lag);
  return equity(isTrend?bars:history,isTrend?x.map((_,i)=>x[i-1-lag]??0):x,isTrend,cost);
}
// Independent cash calculation cross-checks target-change fills, not daily fixed weights.
function checkLedger(x:number[],isTrend:boolean){
  const points=book(x,isTrend);
  const series=isTrend?bars:history;
  let cash=account.settings.initialCash,units=0,prior=0,turnover=0;
  const {commissionRate:c,slippageRate:s}=account.settings;
  for(let i=0;i<x.length;i++){
    const p=isTrend?series[i].open:series[i].close;
    const target=x[i-Number(isTrend)]??0;
    const nav=cash+units*p;
    if(Math.abs(target-prior)>1e-10){
      const order=nav*target-units*p;
      const factor=order>0?(1+s)*(1+c):(1-s)*(1-c);
      const amount=Math.min(order,cash/factor);
      cash-=amount*factor;
      units+=amount/p;
      turnover+=Math.abs(amount)/nav;
    }
    assert(Math.abs((cash+units*series[i].close)/points[i].eq-1)<1e-8);
    prior=target;
  }
  return round(turnover);
}
function stats(x:number[],t:boolean,costTargets=x) {
  const pts=book(x,t),from=t?first:0;
  const series=t?bars:history;
  const boundary=(year:number)=>series.findIndex(b=>b.time>=year+"-01-01");
  const a=boundary(t?2016:2022),b=boundary(t?2022:2024);
  return {...windows(pts,from),early:metrics(pts,from,a),mid:metrics(pts,a,b),late:metrics(pts,b),
    before2026:metrics(pts,from,boundary(2026)),since2026:metrics(pts,boundary(2026)),
    stress:metrics(book(costTargets,t,4),from),turnover:checkLedger(x,t),
    delayed:t?metrics(book(x,t,1,1),from):null};
}
function spans(x:number[],ref:number[],t:boolean){
  const parts:{a:number;b:number}[]=[];
  for(let i=0;i<x.length-Number(t);i++){
    if(Math.abs(x[i]-ref[i])<1e-9)continue;
    if(parts.at(-1)?.b===i-1)parts.at(-1)!.b=i;
    else parts.push({a:i,b:i});
  }
  assert(parts.length<=80);
  return parts;
}
function diagnose(x:number[],ref:number[],t:boolean){
  const market=t?bars:history,from=t?first:0;
  const score=(v:number[])=>metrics(book(v,t),from);
  const baseStats=score(ref);
  const events=spans(x,ref,t).map(({a,b})=>{
    const only=ref.slice();
    for(let i=a;i<=b;i++)only[i]=x[i];
    const rel=100*((100+score(only).ret)/(100+baseStats.ret)-1);
    return {signal:market[a].time,fill:market[a+Number(t)].time,end:market[b+Number(t)].time,
      days:b-a+1,relative:round(rel)};
  });
  const years=[...new Set(events.map(e=>e.signal.slice(0,4)))];
  const excludes=t?[[2008,2009],[2026],[2008,2009,2026]]:[[2023],[2024],[2023,2024]];
  const exclude=excludes.map(omit=>({omit,stats:score(x.map((v,i)=>omit.includes(+market[i].time.slice(0,4))?ref[i]:v))}));
  const annual=years.map(y=>({year:y,only:score(x.map((v,i)=>market[i].time.startsWith(y)?v:ref[i])).ret}));
  return {events,annual,exclude,positive:events.filter(e=>e.relative>0).length,
    changed:events.reduce((z,e)=>z+e.days,0)};
}
function comparePrior(x:number[],index:number){
  assert.equal(digest(x.map(round)),previous.rows[index].signature);
}
function warningCase(size:number) {
  const x=resize(control,size);
  const result=stats(x,true);
  const prior=[...previous.rows,...previous.followUp.extra].find(r=>r.job.study==="warning"&&
    r.job.w[0]===0.4&&r.job.w[1]===size&&r.job.w[2]===0.4);
  assert.equal(digest(x.map(round)),prior.signature);
  assert.deepEqual(result.full,prior.full);
  return {size,...result,...diagnose(x,original,true)};
}
const sourceKey=digest([auditId,read(folder+"/study.ts"),read(folder+"/weight-validation.ts"),previous.id]);
const root=dir+"/"+latest.hash.slice(0,16);
const file=root+"/weight-validation-progress.json";
const prior=existsSync(file)?JSON.parse(read(file)):null;
const records:Record<string,unknown>=prior?.id===sourceKey?prior.records:{};
const phases=["B","range","flat","tiers","core10","core15","core20","overlap"];
function persist(status:string,error?:string){
  write(file,{id:sourceKey,status,updated:new Date().toISOString(),completed:Object.keys(records),
    pending:phases.filter(k=>!records[k]),error,records});
}
function stage<T>(name:string,fn:()=>T):T {
  assert(phases.includes(name));
  if(!records[name]){
    try{
      records[name]=fn();
      persist("running");
      console.log("Verified",name);
    }catch(e){persist("error",String(e).slice(0,300));throw e;}
  }else console.log("Reused",name);
  if(process.env.STOP_AFTER===name){persist("paused");process.exit(0);}
  return records[name] as T;
}
const B=stage("B",()=>{
  const baseline=stats(original,true);
  comparePrior(original,previous.control[1]);
  const trial=warningCase(0.1);
  for(const i of control.realizedStarts){
    const prefix=buildV5OptContext(bars.slice(0,i+1),aux);
    assert.deepEqual(prefix,live.slice(0,i+1));
    assert.equal(prefix.at(-1)!.target,10);
    assert.equal(prefix.at(-1)!.reason,"realized-volatility");
  }
  return {baseline,trial};
});
console.log("B",B.trial.full,B.trial.delayed?.ret,B.baseline.delayed?.ret);
function delayOnly(size:number){
  const x=resize(control,size);
  // The normal 40% cut executes on time. Only the extra reduction is delayed.
  for(const i of control.realizedStarts)x[i]=0.4;
  return metrics(book(x,true),first);
}
function reentrySensitivity(size:number){
  const x=resize(control,size);
  const direct=[];
  for(const i of control.realizedStarts){
    let j=i+1;
    while(j<original.length && original[j]===0.4)j++;
    if(original[j]!==1 || !bars[j+1])continue;
    // Miss the initial recovery fill only, retaining the warning allocation for one open.
    x[j]=size;
    direct.push(bars[j].time);
  }
  return {direct,stats:metrics(book(x,true),first)};
}
function perturb(ref:Ref,size:number){
  const x=resize(ref,size);
  const model=metrics(book(x,true),first);
  return {size,ret:model.ret,dd:model.dd,sharpe:model.sharpe};
}
const models=variants.filter(v=>v.weekly==="original"&&v.release==="original");
assert.equal(models.length,67);
function stability(sizes:number[]) {
  const cuts=[24,25,26,27,28,29,30,31,32].map(cut=>{
    const ref=runRef(cut);
    return {cut,starts:ref.realizedStarts.length,results:sizes.map(w=>perturb(ref,w))};
  });
  const grid=models.flatMap(m=>[true,false].flatMap(weekly=>[true,false].map(macro=>{
    const ref=runRef(28,m.remove,weekly,macro);
    return {remove:m.remove,weekly,macro,starts:ref.realizedStarts.length,results:sizes.map(w=>perturb(ref,w))};
  })));
  const counts=sizes.slice(1).map((size,i)=>{
    const better=(r:typeof grid[number])=>r.results[i+1].ret>r.results[0].ret &&
      r.results[i+1].sharpe>r.results[0].sharpe && r.results[i+1].dd<=r.results[0].dd;
    return {size,total:grid.length,better:grid.filter(better).length,
      singles:grid.filter(r=>r.remove.length+Number(!r.weekly)+Number(!r.macro)===1&&better(r)).length};
  });
  return {cuts,counts,grid};
}
const range=stage("range",()=>({
  rows:[0.10,0.15,0.20].map(size=>({...warningCase(size),delayExtra:delayOnly(size)})),
  missedRecovery:[0.4,0.1,0.15,0.2].map(size=>({size,...reentrySensitivity(size)})),
  stress:stability([0.4,0.1,0.15,0.2]),
}));
console.log("Range",range.stress.counts);
type Policy="normal"|"above20"|"confirm2"|"stage40";
function restore(policy:Policy) {
  const zero=resize(control,0);
  let outstanding=false,staged=false,previous=0,consecutive=0;
  const targets=zero.map((value,i)=>{
    if(original[i]===0.4 && value===0){outstanding=true;staged=false;}
    if(!outstanding)return previous=value;
    const bias=pre.bias200[i];
    const eligible=original[i]===1 && !isInsideSma200RiskBand(bias) && !pre.volStress[i] && !pre.moveStress[i] && !deep[i];
    consecutive=eligible?consecutive+1:0;
    if(value<1){
      previous=Math.min(value,previous);
      if(previous===0)staged=false;
      return previous;
    }
    if(!eligible || (policy==="confirm2"&&consecutive<2) ||
      (policy==="above20"&&(pre.sma20[i]==null||bars[i].close<=pre.sma20[i]!))) return previous;
    if(policy==="stage40"&&!staged){
      staged=true;
      return previous=0.4;
    }
    outstanding=false;
    staged=false;
    consecutive=0;
    return previous=1;
  });
  if(policy==="normal")assert.deepEqual(targets,zero);
  for(let i=1;i<targets.length;i++){
    assert(targets[i]<=original[i]);
    if(targets[i]>targets[i-1] && targets[i]!==original[i-1]){
      assert.equal(original[i],1);
      assert(!isInsideSma200RiskBand(pre.bias200[i])&&!pre.volStress[i]&&!pre.moveStress[i]&&!deep[i]);
    }
  }
  const spells=control.realizedStarts.map((i,n)=>{
    const end=control.realizedStarts[n+1]??bars.length;
    let j=i+1;
    while(j<end&&original[j]===0.4)j++;
    const next=original[j]??null;
    let k=j;
    while(k<end&&original[k]!==1)k++;
    let r=k;
    while(r<end&&targets[r]!==1)r++;
    return {decision:bars[i].time,warningLength:j-i,next,baselineRecovery:k<end?bars[k].time:null,
      full:r<end?bars[r].time:null,fullOpen:r<end?bars[r+1]?.time??null:null,
      extraBars:r<end?r-k:null};
  });
  return {policy,spells,...stats(targets,true),...diagnose(targets,original,true)};
}
const flat=stage("flat",()=>{
  const cases=(["normal","above20","confirm2","stage40"] as const).map(restore);
  assert.deepEqual(cases[0].full,warningCase(0).full);
  return {cases,delayExtra:delayOnly(0),missedRecovery:reentrySensitivity(0),stress:stability([0.4,0])};
});
console.log("Restoration",flat.cases.map(r=>[r.policy,r.full.ret]));
// Recompute the incoming winner's two-bar signals with the production engine.
function weightedPlan(plan:StrategyCycleSelectionSnapshot,w:number){
  const p=plan.plan;
  if(!p.strategyB || p.strategyC || !w)return plan;
  assert(p.strategyA && (plan.fixedRelativeLongStrategy==="strategyA"||plan.fixedRelativeLongStrategy==="strategyB"));
  const a=plan.fixedRelativeLongStrategy==="strategyA"?w:1-w;
  return {...plan,plan:{...p,strategyAAllocation:a,strategyBAllocation:1-a}};
}
function exact(weight:number){
  const snapshots=plans.map(p=>weightedPlan(p,weight));
  const costRun=(fee:number)=>{
    const settings={...account.settings,commissionRate:account.settings.commissionRate*fee,
      slippageRate:account.settings.slippageRate*fee};
    const report=buildStrategyCycleRollingReport(saved,snapshots,history.length,account.screeningWindow,settings);
    const x=report.dayDiagnostics!.map(r=>r.target);
    assert.equal(x.length,history.length);
    const stats=metrics(book(x,false,fee));
    assert.equal(round(report.updateReturn),stats.ret);
    assert.equal(report.rebalances.length,stats.trades);
    assert.equal(report.decisionCount,plans.length);
    return x;
  };
  const targets=costRun(1),stress=costRun(4);
  const prior=[...previous.rows,...previous.followUp.extra].find(r=>r.job.study==="layers"&&
    r.job.w[0]===(weight||-1)&&r.job.w[1]===1);
  assert.equal(prior.invalid,0);
  assert.equal(prior.invalidStress,0);
  assert.equal(digest(targets.map(round)),prior.signature);
  assert.deepEqual(metrics(book(stress,false,4)),prior.stress);
  return {weight,targets,stress};
}
type Exact=ReturnType<typeof exact>;
function tier(x:number[],low:number,high:number){
  return x.map(t=>Math.abs(t-0.3)<1e-10?low:Math.abs(t-0.6)<1e-10?high:t);
}
function cycleCase(run:Exact,low=0.3,high=0.6) {
  const x=tier(run.targets,low,high),cost=tier(run.stress,low,high);
  assert(x.every((v,i)=>(v===0)===(run.targets[i]===0)));
  return {core:run.weight,low,high,...stats(x,false,cost),...diagnose(x,cycleBase,false)};
}
const tiers=stage("tiers",()=>{
  const native=exact(0);
  assert.deepEqual(native.targets,cycleBase);
  assert.deepEqual(tier(native.targets,0.3,0.6),cycleBase);
  const cases=[[0.3,0.6],[0.1,0.5],[0.1,0.6],[0.3,0.5],[0.2,0.5],[0.2,0.6]].map(([low,high])=>
    cycleCase(native,low,high));
  const priorTiers=[...previous.rows].find(r=>r.job.study==="tiers"&&r.job.w[0]===0.1&&r.job.w[1]===0.5);
  assert.deepEqual(cases[1].full,priorTiers.full);
  return {native,cases};
});
console.log("Tiers",tiers.cases.map(r=>[r.low,r.high,r.full.ret]));
const candidates=[0.1,0.15,0.2].map(w=>stage("core"+Math.round(w*100),()=>{
  const run=exact(w);
  return {run,stats:cycleCase(run)};
}));
const overlap=stage("overlap",()=>{
  const mapped=tier(cycleBase,0.1,0.5);
  const combined=candidates.map(c=>{
    const shared=mapped.filter((v,i)=>v!==cycleBase[i]&&Math.abs(c.run.targets[i]-cycleBase[i])>1e-9).length;
    const both=tier(c.run.targets,0.1,0.5);
    const differsFromTiers=both.filter((v,i)=>Math.abs(v-mapped[i])>1e-9).length;
    return {shared,differsFromTiers,...cycleCase(c.run,0.1,0.5)};
  });
  return combined;
});
assert.deepEqual(tier(candidates[0].run.targets,0.1,0.5).map(round),tier(cycleBase,0.1,0.5).map(round));
assert.deepEqual(candidates[0].run.targets.map(round),tier(cycleBase,0.1,0.6).map(round));
assert.deepEqual(tier(cycleBase,0.1,0.5).slice(-500),cycleBase.slice(-500));
for(const item of candidates)assert.deepEqual(item.run.targets.slice(-500),cycleBase.slice(-500));
assert.deepEqual(B.trial.full,range.rows[0].full);
const publicReport={id:sourceKey,input:latest.hash,first:bars[first].time,cycleStart:history[0].time,
  end:bars.at(-1)!.time,account:account.key,decisions:plans.length,sessions:history.length,
  B,range,flat,tiers:tiers.cases,core:candidates.map(c=>c.stats),overlap};
write(folder+"/weight-validation.json",publicReport);
persist("complete");
console.log("Checked",phases.length,"stages, peak RSS MiB",Math.ceil(process.resourceUsage().maxRSS/1024));
