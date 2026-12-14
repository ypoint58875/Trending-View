// Offline only. Keep both the initial output-only experiment and the executable hold.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { bars, aux, auditId, dir, folder, latest, read, write, digest, windows, metrics, equity } from "./audit";
import { pre, base, replay, variants, planB, archivedWarnings } from "./study";
import { buildV5OptContext, V5_OPT_START_DATE } from "../../lib/analysis/v5-opt-context";
import { alignedRollingMean, buildSkewIgCreditStressMask } from "../../lib/analysis/vol-derivatives-risk";
import { isInsideSma200RiskBand } from "../../lib/analysis/sma200-risk";

const { dates, bias200 } = pre;
const usePlanB = process.argv.includes("--plan-b");
const name = usePlanB ? "plan-b" : "fusion";
const macro = buildSkewIgCreditStressMask(dates, aux.skew, aux.igCredit, aux.vvix);
const vvMean = alignedRollingMean(macro.alignedVvix,60,30);
const igMean = alignedRollingMean(macro.alignedIgCredit,63,30);
const first = dates.findIndex(d=>d>=V5_OPT_START_DATE)+1;
const mid = dates.findIndex(d=>d>="2016-01-01"), late = dates.findIndex(d=>d>="2022-01-01");
const defaults = {upper:6, atr:1.8, lower:-6, skew:145, vvix:1.2, ig:true};
const originals = variants.filter(v=>v.weekly==="original" && v.release==="original");
assert.equal(originals.length,67);
const jobs = originals.flatMap(({remove})=>[true,false].flatMap(weekly=>[true,false].map(joint=>({
  remove, weekly, joint, thresholds:defaults, name:"grid"
}))));
const full=jobs[0];
for(const [key,values] of Object.entries({upper:[5,7],atr:[1.6,2],lower:[-5,-7],skew:[140,150],vvix:[1.15,1.25]})){
  for(const value of values) jobs.push({...full,name:key+"="+value,thresholds:{...defaults,[key]:value}});
}
for(const [name,change] of Object.entries({
  noSkew:{skew:10000},noVvix:{vvix:10000},noIg:{ig:false},noAtrFilter:{atr:0},noUpperBias:{upper:-100},
  noLowerBias:{lower:100},creditAlone:{skew:0,vvix:0},
})) jobs.push({...full,name,thresholds:{...defaults,...change}});
const omittedInputs = ["vix","credit","vvix","vix3m","move","skew","igCredit",
  "weekly","ema7","sma20","rsi14","atr18","bias200","credit63","vix20"];
for(const input of omittedInputs) jobs.push({...full,name:"omit:"+input});
assert(jobs.length<320);
function simulate(job:typeof full) {
  const {thresholds:t,weekly,joint,remove}=job;
  const omit=job.name.startsWith("omit:") ? job.name.slice(5) : "";
  const data={...pre};
  const blank=dates.map(()=>null);
  // Disable all dependent paths for an unavailable input. Keep unrelated paths intact.
  if(omit==="vix" || omit==="credit" || omit==="sma20" || omit==="rsi14" ||
    omit==="atr18" || omit==="bias200" || omit==="credit63" || omit==="vix20") data[omit]=blank;
  if(omit==="vix" || omit==="vix3m" || omit==="vvix") data.volStress=dates.map(()=>false);
  if(omit==="move") data.moveStress=dates.map(()=>false);
  if(omit==="weekly") data.direction=pre.direction.map(row=>({...row,confirmed:null}));
  if(omit==="ema7") data.ema7=blank;
  const jointStress=dates.map((_,i)=>{
    const bias=data.bias200[i], ig=macro.alignedIgCredit[i], vv=macro.alignedVvix[i];
    const weak=ig!=null && igMean[i]!=null && ig<igMean[i]!;
    const risk=(!t.ig || (omit!=="igCredit" && weak)) &&
      ((omit!=="skew" && (macro.alignedSkew[i]??-1)>=t.skew) ||
      (omit!=="vvix" && vv!=null && vvMean[i]!=null && vvMean[i]!>0 && vv/vvMean[i]!>=t.vvix));
    if(job===full) assert.equal(risk,macro.mask[i]);
    return joint && bias!=null && bias<t.lower-1e-10 && risk;
  });
  const ref = replay({...data,jointStress},{...base,weekly:weekly?"heated":"original",
    biasCut:t.upper+1e-10,atrCut:t.atr,ignoreDay:true,remove});
  return usePlanB ? planB(ref) : ref;
}
const reference=simulate(full);
const old=simulate(jobs[3]);
const weeklyOnly=simulate(jobs[1]);
let held=0;
const preview=weeklyOnly.targets.map((target,i)=>{
  if(target===100 && held<100 && bias200[i]!=null && bias200[i]! < -6 && macro.mask[i]) return held;
  held=target??0;
  return target;
});
const previewDiff=dates.filter((_,i)=>preview[i]!==reference.targets[i]);
const jointDates=dates.filter((_,i)=>weeklyOnly.targets[i]!==reference.targets[i]);
assert.deepEqual(reference.effectives,[null,...reference.targets.slice(0,-1)]);
for(let i=first;i<bars.length;i++){
  const prior=reference.effectives[i]??0, target=reference.targets[i]??0;
  if(target<=prior) continue;
  assert.equal(target,100);
  assert(!isInsideSma200RiskBand(bias200[i]));
  assert(!(bias200[i]!=null && bias200[i]! < -6 && macro.mask[i]));
}
function run(job:typeof full) {
  const {targets,effectives}=simulate(job);
  const allocations=effectives.map(v=>(v??0)/100);
  const pts=equity(bars,allocations,true);
  const changed=effectives.map((v,i)=>v!==reference.effectives[i]);
  return {...job,...windows(pts,first),early:metrics(pts,first,mid),mid:metrics(pts,mid,late),
    late:metrics(pts,late),train:metrics(pts,first,late),stress:metrics(equity(bars,allocations,true,4),first),
    sessions:changed.filter(Boolean).length,episodes:changed.filter((v,i)=>v&&!changed[i-1]).length,
    digest:digest(targets)};
}

const id=digest([auditId,read(folder+"/study.ts"),read(folder+"/fusion.ts"),jobs,name]);
const checkpoint=dir+"/"+latest.hash.slice(0,16)+"/"+name+"-progress.json";
const state=existsSync(checkpoint)?JSON.parse(read(checkpoint)):null;
const done:ReturnType<typeof run>[]=state?.id===id ? state.done : [];
assert(done.length<=jobs.length);
done.forEach(({name,thresholds,remove,weekly,joint},i)=>{
  assert.deepEqual({name,thresholds,remove,weekly,joint},jobs[i]);
});
const limit=Number(process.env.LIMIT??jobs.length);
assert(Number.isSafeInteger(limit)&&limit>0);
const save=(status:string,error?:string)=>write(checkpoint,{id,status,updated:new Date().toISOString(),
  completed:done.length,pending:jobs.length-done.length,error,done});
const reportPath=folder+"/"+name+".json";
if(process.env.VERIFY_FUSION==="1"){
  const report=JSON.parse(read(reportPath));
  assert.equal(report.snapshot,latest.hash);
  assert.equal(report.signalDigest,digest(reference.targets));
  assert.equal(report.legacyDigest,digest(old.targets));
  assert.deepEqual(run(full),report.rows[0]);
  for(const length of [mid,late,bars.length-128,bars.length]){
    const live=buildV5OptContext(bars.slice(0,length),aux);
    const rows=usePlanB ? live : archivedWarnings(live);
    assert.deepEqual(rows.map(r=>r.target),reference.targets.slice(0,length));
    assert.deepEqual(rows.map(r=>r.effective),reference.effectives.slice(0,length));
    if(length===bars.length) console.log("Live holds",rows.filter(r=>String(r.reason)==="joint-risk-hold").map(r=>r.time),
      "Weekly blocks",rows.filter(r=>String(r.reason)==="weekly-heat-hold").length);
  }
  console.log(name,"matches full replay and all prefixes",report.signalDigest);
} else {
  console.log("Resuming",done.length,"of",jobs.length);
  try {
    while(done.length<Math.min(limit,jobs.length)){
      done.push(run(jobs[done.length]));
      if(done.length%20===0) save("running");
    }
    if(done.length===jobs.length){
      const folds=(["early","train"] as const).map(train=>{
        const test=train==="early"?"mid":"late";
        const best=done.slice(0,268).sort((a,b)=>b[train].sharpe-a[train].sharpe)[0];
        return {train,test,selection:done.indexOf(best),winner:best[test],fusion:done[0][test],legacy:done[3][test]};
      });
      const rows=done;
      write(reportPath,{id,snapshot:latest.hash,first:dates[first],last:dates.at(-1),count:rows.length,
        signalDigest:digest(reference.targets),legacyDigest:digest(old.targets),jointDates,previewDiff,folds,rows});
      console.log("Completed",rows.length,"peak MiB",Math.ceil(process.resourceUsage().maxRSS/1024),jointDates,previewDiff);
      save("complete");
    } else save("paused");
  } catch(e) {
    save("error",String(e).slice(0,250));
    throw e;
  }
}
