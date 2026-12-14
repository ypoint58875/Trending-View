import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { aux, auditId, bars, digest, dir, equity, folder, frozen, latest, metrics, read, round,
  savedProfile as account, savedTask as task, start, windows, write } from "./audit";
import { pre, archivedWarnings } from "./study";
import { buildStrategyCycleRollingReport, strategyCycleRecentSignals, strategyCycleSignalDirection,
  type StrategyCycleSelectionSnapshot as Selection } from "../../lib/analysis/strategy-cycle-validation";
import { CYCLE_POSITION_OVERLAY_OPTIONS, SmaPositionOverlay } from "../../lib/analysis/sma-position-overlay";
import { buildV5OptContext, V5_OPT_START_DATE } from "../../lib/analysis/v5-opt-context";
import { sma, wma } from "../../lib/analysis/indicators";

assert(process.argv.includes("--weights"), "Use the isolated weights export");
const saved=account.series.bars, plans=account.snapshots, history=saved.slice(start);
assert.equal(digest(saved),digest(frozen));
assert.equal(digest(saved),JSON.parse(task.signature).historyDigest);
assert.equal(digest(plans),digest(task.snapshots));
assert.equal(account.report.evaluationEndTime,bars.at(-1)!.time);
assert(plans.length<=2048 && saved.length<=10000 && history.length===task.evaluationSessions);
const original=account.report.dayDiagnostics!;
assert.deepEqual(original.map(d=>d.time),history.map(b=>b.time));
const cycleControl=original.map(d=>d.target);
const v5=archivedWarnings(buildV5OptContext(bars,aux));
const trendControl=v5.map(d=>(d.target??0)/100);
const first=pre.dates.findIndex(d=>d>=V5_OPT_START_DATE)+1;
const ledger=(x:number[],trend:boolean,fee=1)=>equity(trend?bars:history,
  trend?x.map((_,i)=>x[i-1]??0):x,trend,fee);
const cp=ledger(cycleControl,false),tp=ledger(trendControl,true);
assert.equal(metrics(cp).ret,round(account.report.updateReturn));
assert.equal(metrics(cp).trades,account.report.rebalances.length);
const id=digest([auditId,read(folder+"/weights.ts"),read(folder+"/study.ts")]);
const root=dir+"/"+latest.hash.slice(0,16);
const path=root+"/weights-progress.json";
const load=(file:string)=>existsSync(file)?JSON.parse(read(file)):null;
const slotNames=["strategyA","strategyB","strategyC","strategyD","strategyE","strategyF"] as const;
const slots=(s:Selection)=>slotNames.filter(k=>s.plan[k]);
const powers=[1,0,0.5,1.5,2];
const cores=[-1,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9];
type Signal={direction:"increase"|"reduce"|null; value:number; any:boolean};
const records=plans.map(s=>{
  const d=original[s.decisionIndex-start];
  const direction=d.signal==="increase"||d.signal==="reduce"?d.signal:null;
  return {s,n:slots(s).length,orig:{direction,value:d.signalTarget??0,any:d.signal!=="none"} as Signal};
});
function weigh(s:Selection,core:number,power:number):Selection {
  const active=slots(s);
  if(active.length<2 || (active.length===2?core<0:power===1)) return s;
  const fixed=s.fixedRelativeLongStrategy!;
  const tactical=active.filter(k=>k!==fixed);
  assert.equal(tactical.length,active.length-1);
  const plan={...s.plan};
  const weights=plan as unknown as Record<string,number>;
  if(active.length===2) {
    weights[fixed+"Allocation"]=core;
    weights[tactical[0]+"Allocation"]=1-core;
  } else {
    const residual=1-weights[fixed+"Allocation"];
    const total=tactical.reduce((z,k)=>z+weights[k+"Allocation"]**power,0);
    for(const key of tactical) weights[key+"Allocation"]=residual*(weights[key+"Allocation"]**power)/total;
  }
  return {...s,plan};
}
function signal(s:Selection):Signal {
  const recent=strategyCycleRecentSignals(saved,s,s.decisionIndex);
  const direction=strategyCycleSignalDirection(recent);
  return {direction,value:direction?recent.at(-1)!.targetAllocation:0,any:recent.length>0};
}
function compile(){
  const file=root+"/weight-signals.json";
  const fingerprint=digest([auditId,read(folder+"/weights.ts").split("// End of compilation")[0]]);
  const state=load(file);
  const done:Signal[][]=state?.id===fingerprint?state.done:[];
  const multi=records.filter(r=>r.n>2);
  const save=(status:string,error?:string)=>write(file,{id:fingerprint,status,updated:new Date().toISOString(),
    completed:done.length,pending:multi.length-done.length,error,done});
  const limit=Number(process.env.COMPILE_LIMIT??multi.length);
  assert(Number.isInteger(limit)&&limit>=1&&done.length<=multi.length);
  console.log("Tactical plans",done.length,"/",multi.length);
  try {
    while(done.length<Math.min(multi.length,limit)){
      const {s,orig}=multi[done.length];
      const set=powers.map(power=>signal(weigh(s,-1,power)));
      assert.deepEqual(set[0],orig);
      done.push(set);
      if(done.length%10===0)save("running");
    }
    if(done.length<multi.length){save("paused");process.exit(0);}
    save("complete");
  } catch(e){save("error",String(e).slice(0,250));throw e;}
  return new Map(multi.map((r,i)=>[r.s.decisionIndex,done[i]]));
}
// End of compilation
import { rebalanceAllocationAccount } from "../../lib/analysis/backtest";
const compiled=compile();
function cycle(core:number,power:number,fee=1) {
  const overlay=new SmaPositionOverlay(saved,CYCLE_POSITION_OVERLAY_OPTIONS,0,1);
  const capital={cash:account.settings.initialCash,units:0};
  const commission=account.settings.commissionRate*fee,slip=account.settings.slippageRate*fee;
  let planned=0;
  function settle(index:number,target:number) {
    const prior=capital.units;
    const bar=saved[index];
    if(Math.abs(planned-target)>1e-10 && rebalanceAllocationAccount(capital,bar,bar.close,target,commission,slip,[],"strategy",false))
      overlay.recordExecution(index,prior,capital.units,bar.close*(1+(capital.units>prior?slip:-slip)),commission);
    planned=target;
    return target;
  }
  let cursor=0,invalid=0;
  const targets=history.map((_,offset)=>{
    const index=start+offset;
    const unit=records[cursor];
    if(!unit||unit.s.decisionIndex!==index) return settle(index,overlay.close(index,false));
    cursor++;
    if(unit.s.ruleLockReason && !overlay.cycleDecisionRuleLockAt(index)) invalid++;
    const {direction,value,any}=unit.n>2?compiled.get(index)![powers.indexOf(power)]:unit.orig;
    if(direction) {
      let next=value;
      if(unit.n===2 && core>=0 && value>1e-10 && value<1-1e-10){
        const key=unit.s.fixedRelativeLongStrategy!+"Allocation";
        assert(Math.abs((unit.s.plan as unknown as Record<string,number>)[key]-value)<1e-9);
        next=core;
      }
      overlay.request(direction,next,index);
    }
    return settle(index,overlay.close(index,any,direction==="increase",direction==="reduce"));
  });
  assert.equal(cursor,plans.length);
  return {targets,invalid};
}
const replayed=cycle(-1,1);
assert.deepEqual(replayed.targets,cycleControl);
console.log("Saved account reproduced",replayed.invalid,metrics(cp).ret,metrics(tp,first).ret);
// Direct parity uses full production rolling reports, including the old-conflict diagnostic.
function verifyLayers() {
  const file=root+"/weights-parity.json";
  const key=digest([auditId,read(folder+"/weights.ts").split("// End of parity")[0]]);
  const state=load(file);
  const checked:{core:number;power:number;ret:number;trades:number;signature:string}[]=state?.id===key?state.checked:[];
  const cases=[[-1,1],[0.1,1],[0.1,2],[0.2,1]];
  const persist=(status:string,error?:string)=>write(file,{id:key,status,updated:new Date().toISOString(),
    completed:checked.length,pending:cases.length-checked.length,checked,error});
  try {
    for(const [core,power] of cases.slice(checked.length)){
      const changed=plans.map(s=>weigh(s,core,power));
      const exact=buildStrategyCycleRollingReport(saved,changed,history.length,account.screeningWindow,account.settings);
      const expected=cycle(core,power);
      assert.equal(expected.invalid,0);
      const targets=exact.dayDiagnostics!.map(d=>d.target);
      assert.equal(targets.length,expected.targets.length);
      for(let i=0;i<targets.length;i++)
        assert(Math.abs(targets[i]-expected.targets[i])<1e-9,"Layer mismatch on "+history[i].time);
      const book=metrics(ledger(expected.targets,false));
      assert.equal(book.ret,round(exact.updateReturn));
      assert.equal(book.trades,exact.rebalances.length);
      checked.push({core,power,ret:book.ret,trades:book.trades,signature:digest(targets.map(round))});
      persist(checked.length===cases.length?"complete":"running");
      console.log("Production replay",core,power,book.ret,book.trades);
    }
  } catch(e){persist("error",String(e).slice(0,250));throw e;}
  return checked;
}
if(process.env.VERIFY_WEIGHTS==="1"){console.log(verifyLayers().length,"verified");process.exit(0);}
// End of parity
const closes=pre.closes;
const ma11=sma(closes,11),gate7=wma(closes,7);
const votes=(trend:boolean)=>pre.dates.map((_,i)=>{
  const up=(a:(number|null)[])=>a[i]!=null && a[i-1]!=null && a[i]!>=a[i-1]!;
  const above=pre.sma20[i]!=null && closes[i]>pre.sma20[i]!;
  return trend?[pre.direction[i].confirmed==="up",above,
    pre.vix[i]==null||pre.vix20[i]==null||pre.vix[i]!<=pre.vix20[i]!,
    pre.credit[i]==null||pre.credit63[i]==null||pre.credit[i]!>=pre.credit63[i]!]:
    [up(gate7),up(pre.ema7),ma11[i]!=null&&ma11[i-1]!=null&&ma11[i]!/ma11[i-1]!>=1.00075,above];
});
const cycleVotes=votes(false).slice(start),trendVotes=votes(true);
type Study="layers"|"tiers"|"warning"|"confidence"|"source";
type Job={trend:boolean;study:Study;w:number[]};
const jobs:Job[]=[];
const add=(trend:boolean,study:Study,...w:number[])=>jobs.push({trend,study,w});
for(const core of cores)for(const power of powers)add(false,"layers",core,power);
for(const low of [0.1,0.2,0.3,0.4,0.5])for(const high of [0.5,0.6,0.7,0.8,0.9])if(low<high)add(false,"tiers",low,high);
const sizes=[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8];
for(const vix of sizes)for(const rv of sizes)for(const down of sizes)add(true,"warning",vix,rv,down);
for(const trend of [true,false]){
  for(const floor of [0.5,0.75])for(let a=0;a<=4;a++)for(let b=0;b<=4-a;b++)for(let c=0;c<=4-a-b;c++)
    add(trend,"confidence",floor,a/4,b/4,c/4,(4-a-b-c)/4);
  for(const x of [0.5,0.75,1]) for(const y of [0.5,0.75,1]) for(const z of [0.5,0.75,1])
    add(trend,"source",x,y,z);
}
assert(jobs.length<850);
const warningReasons=["vix-spike","realized-volatility","elevated"];
const riseReasons=["normal-recovery","vix-recovery","rsi-recovery"];
const stressCycle=cycle(-1,1,4);
const controls=[cycleControl,trendControl];
const stressControls=[stressCycle.targets,trendControl];
const books=[cp,tp];
function scenario(job:Job,fee=1){
  const {trend,study,w}=job;
  if(study==="layers")return cycle(w[0],w[1],fee);
  const base=(fee===1?controls:stressControls)[Number(trend)];
  const flags=trend?trendVotes:cycleVotes;
  let last=0;
  const targets=base.map((t,i)=>{
    const prev=base[i-1]??0;
    if(study==="tiers")return t===0.3?w[0]:t===0.6?w[1]:t;
    if(t===prev)return last;
    if(study==="warning"){
      if(t===0.4){
        const slot=warningReasons.indexOf(v5[i].reason!);
        assert(slot>=0 && prev===1);
        last=w[slot];
      } else last=t;
    } else if(t>prev){
      const group=trend?riseReasons.indexOf(v5[i].reason!):
        original[i].entry==="ema-turn"?1:original[i].entry?2:0;
      const fraction=study==="confidence"?w[0]+(1-w[0])*flags[i].reduce((s,flag,k)=>s+(flag?w[k+1]:0),0)
        :group<0?1:w[group];
      last=Math.max(last,t*fraction);
    } else last=Math.min(last,t);
    assert(last>=0 && last<=1);
    return last;
  });
  return {targets,invalid:0};
}
const at=(trend:boolean,year:number)=>(trend?bars:history).findIndex(b=>b.time>=year+"-01-01");
const begin=(trend:boolean)=>trend?first:0;
const splits=(trend:boolean)=>trend?[2016,2022]:[2022,2024];
const eq=(x:number,y:number)=>Math.abs(x-y)<1e-9;
const total=(job:Job)=>{
  const {trend}=job, base=controls[Number(trend)],control=books[Number(trend)];
  const {targets,invalid}=scenario(job), stress=scenario(job,4);
  const pts=ledger(targets,trend),cost=ledger(stress.targets,trend,4);
  const from=begin(trend);
  const [a,b]=splits(trend).map(y=>at(trend,y));
  const spans:{i:number;j:number}[]=[];
  let changed=0;
  for(let i=0;i<targets.length-Number(trend);i++){
    if(eq(targets[i],base[i]))continue;
    changed++;
    if(spans.at(-1)?.j===i-1)spans.at(-1)!.j=i;
    else spans.push({i,j:i});
  }
  const effects=spans.map(({i,j})=>{
    const left=i+Number(trend),right=Math.min(pts.length-1,j+1+Number(trend));
    const relative=(pts[right].eq/(pts[left-1]?.eq??account.settings.initialCash))/
      (control[right].eq/(control[left-1]?.eq??account.settings.initialCash));
    return {i,j,relative};
  }).sort((p,q)=>q.relative-p.relative);
  const biggest=effects[0];
  const removed=targets.slice();
  if(biggest?.relative>1) for(let i=biggest.i;i<=biggest.j;i++)removed[i]=base[i];
  const result=windows(pts,from);
  const years=trend?[2016,2018,2020,2022,2024,2026]:[2022,2023,2024,2025,2026];
  const walk=years.map((year,i)=>{
    const cut=at(trend,year);
    const train=metrics(pts,from,cut),forward=metrics(pts,cut,years[i+1]?at(trend,years[i+1]):undefined);
    return {year,train:[train.ret,train.dd,train.sharpe],forward:[forward.ret,forward.dd,forward.sharpe]};
  });
  return {job,invalid,invalidStress:stress.invalid,changed,episodes:spans.length,positive:effects.filter(e=>e.relative>1).length,
    best:biggest?(trend?bars:history)[biggest.i].time:null,
    withoutBest:biggest?metrics(ledger(removed,trend),from).ret:result.full.ret,
    ...result,early:metrics(pts,from,a),mid:metrics(pts,a,b),late:metrics(pts,b),stress:metrics(cost,from),
    walk,signature:digest(targets.map(round))};
};
type Row=ReturnType<typeof total>;
const state=load(path);
const rows:Row[]=state?.id===id?state.rows:[];
assert(rows.length<=jobs.length);
rows.forEach((row,i)=>assert.deepEqual(row.job,jobs[i]));
const save=(status:string,error?:string)=>write(path,{id,status,updated:new Date().toISOString(),
  completed:rows.length,pending:jobs.length-rows.length,error,rows});
function benchmark(trend:boolean){
  const index=rows.findIndex(r=>r.job.trend===trend && (trend?r.job.study==="warning"&&r.job.w.every(n=>n===0.4)
    :r.job.study==="layers"&&r.job.w[0]===-1&&r.job.w[1]===1));
  assert(index>=0);
  return rows[index];
}
function summarize(trend:boolean,study:Study){
  const ref=benchmark(trend);
  const all=rows.filter(r=>r.job.trend===trend&&r.job.study===study);
  const valid=all.filter(r=>!r.invalid&&!r.invalidStress);
  const pick=(candidates:Row[])=>candidates.slice().sort((l,r)=>r.full.sharpe-l.full.sharpe||r.full.ret-l.full.ret)[0];
  const best=pick(valid);
  const stable=valid.filter(r=>r.full.ret>ref.full.ret && r.full.dd<=ref.full.dd &&
    r.full.sharpe>ref.full.sharpe && r.withoutBest>ref.full.ret && r.stress.ret>ref.stress.ret &&
    r.early.sharpe>=ref.early.sharpe && r.mid.sharpe>=ref.mid.sharpe && r.late.sharpe>=ref.late.sharpe);
  const folds=ref.walk.map((point,i)=>{
    // A strategy is eligible solely on information ending before this fold.
    const chosen=[ref,...all].filter(r=>{
      const m=r.walk[i].train;
      return m[0]>=point.train[0] && m[1]<=point.train[1] && m[2]>point.train[2];
    }).sort((a,b)=>b.walk[i].train[2]-a.walk[i].train[2])[0]??ref;
    return {year:point.year,index:rows.indexOf(chosen),reference:point.forward,test:chosen.walk[i].forward,invalid:chosen.invalid};
  });
  const compound=(values:number[])=>round(100*(values.reduce((s,v)=>s*(1+v/100),1)-1));
  return {trend,study,count:all.length,valid:valid.length,unique:new Set(valid.map(r=>r.signature)).size,
    best:rows.indexOf(best),stable:stable.length,stableBest:rows.indexOf(pick(stable)),
    forward:compound(folds.map(f=>f.test[0])),reference:compound(folds.map(f=>f.reference[0])),
    wins:folds.filter(f=>f.test[0]>f.reference[0]).length,folds};
}
// Exploratory one-parameter follow-up. This subset was chosen after inspecting the grid.
function inspect(row:Row) {
  const trend=row.job.trend;
  const truth=controls[Number(trend)];
  const {targets}=scenario(row.job);
  const market=trend?bars:history;
  const from=begin(trend);
  const spans:{i:number;j:number}[]=[];
  for(let i=0;i<targets.length-Number(trend);i++){
    if(eq(targets[i],truth[i]))continue;
    if(spans.at(-1)?.j===i-1)spans.at(-1)!.j=i;
    else spans.push({i,j:i});
  }
  assert(spans.length<=64);
  const events=spans.map(({i,j})=>{
    const replaced=targets.slice();
    for(let k=i;k<=j;k++)replaced[k]=truth[k];
    const without=metrics(ledger(replaced,trend),from);
    return {i,j,decision:market[i].time,firstFill:market[i+Number(trend)].time,last:market[j+Number(trend)].time,
      relative:round(100*((100+row.full.ret)/(100+without.ret)-1)),without:without.ret};
  }).sort((a,b)=>b.relative-a.relative);
  const removed=targets.slice();
  const exclusions=events.slice(0,3).map(e=>{
    for(let k=e.i;k<=e.j;k++)removed[k]=truth[k];
    return metrics(ledger(removed,trend),from).ret;
  });
  const excludedYears=trend?[[2008,2009],[2026],[2008,2009,2026]]:[[2023],[2024],[2023,2024]];
  const leaveYearsOut=excludedYears.map(years=>{
    const adjusted=targets.map((t,i)=>years.includes(Number(market[i].time.slice(0,4)))?truth[i]:t);
    return {years,stats:metrics(ledger(adjusted,trend),from)};
  });
  const sums=events.map(e=>Math.log1p(e.relative/100));
  // Paired episode resampling is a concentration diagnostic, with no multiplicity correction.
  let seed=67391;
  const sample=Array.from({length:5000},()=>{
    let change=0;
    for(let i=0;i<sums.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      change+=sums[Math.floor(seed/4294967296*sums.length)];
    }
    return round(100*Math.expm1(change));
  }).sort((a,b)=>a-b);
  return {index:rows.indexOf(row),job:row.job,positive:events.filter(e=>e.relative>0).length,events,exclusions,leaveYearsOut,
    relativeWealthPercentiles:[sample[125],sample[2500],sample[4874]]};
}
function reducedGrid(trend:boolean){
  const ref=benchmark(trend);
  const candidates=rows.filter(r=>trend?r.job.study==="warning" && r.job.w[0]===0.4 && r.job.w[2]===0.4:
    r.job.study==="layers"&&r.job.w[1]===1);
  const windows=ref.walk.map((point,i)=>{
    const choose=[ref,...candidates].filter(r=>{
      const [ret,dd]=r.walk[i].train;
      return ret>=point.train[0] && dd<=point.train[1];
    }).sort((l,r)=>r.walk[i].train[2]-l.walk[i].train[2])[0];
    return {year:point.year,index:rows.indexOf(choose),test:choose.walk[i].forward,reference:point.forward};
  });
  const compound=(a:number[])=>round(100*(a.reduce((s,v)=>s*(1+v/100),1)-1));
  return {trend,windows,forward:compound(windows.map(x=>x.test[0])),legacy:compound(windows.map(x=>x.reference[0]))};
}
function followUp() {
  const parity=verifyLayers();
  for(const p of parity)assert.equal(rows.find(r=>r.job.study==="layers" &&
    r.job.w[0]===p.core&&r.job.w[1]===p.power)!.signature,p.signature);
  const focus=rows.filter(r=>r.job.study==="layers"&&r.job.w[1]===1&&[0.1,0.2].includes(r.job.w[0]) ||
    r.job.study==="warning"&&r.job.w[0]===0.4&&r.job.w[2]===0.4&&[0.1,0.2,0.3].includes(r.job.w[1]) ||
    r.job.study==="tiers"&&r.job.w[0]===0.1&&r.job.w[1]===0.5);
  const extra=[0.05,0.15,0.25,0.35].flatMap(weight=>[
    total({trend:false,study:"layers",w:[weight,1]}),total({trend:true,study:"warning",w:[0.4,weight,0.4]})
  ]);
  const flatWarning=total({trend:true,study:"warning",w:[0.4,0,0.4]});
  return {parity,focus:focus.map(inspect),reduced:[reducedGrid(false),reducedGrid(true)],extra:[...extra,flatWarning]};
}
const limit=Number(process.env.LIMIT??jobs.length);
assert(Number.isSafeInteger(limit)&&limit>0);
console.log("Resume",rows.length,"of",jobs.length);
try{
  while(rows.length<Math.min(limit,jobs.length)){
    rows.push(total(jobs[rows.length]));
    if(rows.length%50===0)save("running");
  }
  if(rows.length===jobs.length){
    assert(rows.every(row=>!row.invalid&&!row.invalidStress),"A missing unlocked winner needs fresh screening");
    assert.equal(benchmark(true).signature,digest(trendControl.map(round)));
    assert.equal(benchmark(false).signature,digest(cycleControl.map(round)));
    for(const length of [at(true,2016),at(true,2022),bars.length-128]){
      const prefix=archivedWarnings(buildV5OptContext(bars.slice(0,length),aux));
      assert.deepEqual(prefix,v5.slice(0,length));
    }
    const summaries=[summarize(false,"layers"),summarize(false,"tiers"),summarize(true,"warning"),
      ...[false,true].flatMap(t=>[summarize(t,"confidence"),summarize(t,"source")])];
    const output={id,input:latest.hash,account:account.key,objective:task.objective,
      sessions:history.length,end:history.at(-1)!.time,plans:plans.length,
      layers:Array.from({length:7},(_,n)=>records.filter(r=>r.n===n).length),
      warningCounts:warningReasons.map(k=>v5.filter(r=>r.target===40&&r.effective!==40&&r.reason===k).length),
      control:[rows.indexOf(benchmark(false)),rows.indexOf(benchmark(true))],summaries,followUp:followUp(),rows};
    write(folder+"/weights.json",output);
    save("complete");
    console.log("Completed",rows.length,"peak MiB",Math.ceil(process.resourceUsage().maxRSS/1024));
  } else save("paused");
}catch(e){save("error",String(e).slice(0,300));throw e;}
