// Research-only execution overlays. Never change reference or outer model state.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { bars, aux, metrics, windows, equity, digest, read, write, folder, dir, latest, auditId, round } from "./audit";
import { pre, base, replay, variants, prepare } from "./study";
import { V5_OPT_START_DATE, buildV5OptReferenceContext } from "../../lib/analysis/v5-opt-context";
import { alignedRollingMean, buildSkewIgCreditStressMask, buildVvixSpikeMask, SKEW_STRESS_THRESHOLD,
  IG_CREDIT_SMA_PERIOD, IG_CREDIT_SMA_MIN_SAMPLES, VVIX_SMA_PERIOD, VVIX_SMA_MIN_SAMPLES }
  from "../../lib/analysis/vol-derivatives-risk";

const gates = ["control", "jointExit", "jointCap", "jointWait", "skewCredit", "vvixCredit", "allThree",
  "jointDelayed", "lost", "reversed", "reversedCap", "lostOrJoint", "reverseOrJoint", "reverseAndJoint",
  "reverseAllZones", "lostAllZones", "reverse5", "reverse15", "jointAllZones"] as const;
type Gate = typeof gates[number];
const models = variants.filter(v => v.weekly === "original" && v.release === "original");
assert.equal(models.length, 67);
const index = (date:string) => pre.dates.findIndex(d => d >= date);
const start = index(V5_OPT_START_DATE) + 1, middle = index("2016-01-01"), late = index("2022-01-01");

function context(p:typeof pre, model:typeof base) {
  const {dates, bias200, vix, closes, sma20, atr18, rsi14, credit, credit63, direction} = p;
  const risk = buildSkewIgCreditStressMask(dates, aux.skew, aux.igCredit, aux.vvix);
  const spike = buildVvixSpikeMask(dates, aux.vvix).mask;
  const igMean = alignedRollingMean(risk.alignedIgCredit, IG_CREDIT_SMA_PERIOD, IG_CREDIT_SMA_MIN_SAMPLES);
  const vvMean = alignedRollingMean(risk.alignedVvix, VVIX_SMA_PERIOD, VVIX_SMA_MIN_SAMPLES);
  const {targets} = replay(p, model);
  const raw = replay(p, {...model, remove:[...model.remove,"sma200Hold","volDerivativesHold","moveVolHold"]}).targets;
  const production = !model.remove.length ? buildV5OptReferenceContext(p.bars, aux) : null;
  let origin = -1;
  let source = "initial";
  let peakAtSignal = 0;
  let weekly = false, quiet = false;
  return dates.map((date,i) => {
    const above = sma20[i] != null && closes[i] > sma20[i]!;
    const ok = credit[i] == null || credit63[i] == null || credit[i]! >= credit63[i]!;
    const vv = vix[i];
    const bull = !model.remove.includes("normalWeeklyBull") && direction[i].confirmed === "up" &&
      (vv != null || sma20[i] == null || closes[i] >= sma20[i]!);
    const calm = !model.remove.includes("normalLowVolBull") && above && ok && vv != null && vv < 22 &&
      atr18[i] != null && 100 * atr18[i]! / closes[i] < 1.8;
    const peak = Math.max(...vix.slice(Math.max(0,i-9),i+1).map(n => n ?? 0));
    const vixOk = !model.remove.includes("vixRecovery") && above && vv != null && peak >= 28 && vv <= peak * 0.85;
    const rising = rsi14[i] != null && rsi14[i-3] != null && rsi14[i]! > rsi14[i-3]!;
    const rsiOk = !model.remove.includes("rsiRecovery") && above && ok && rising && rsi14[i]! < 45;
    if (raw[i] !== 100) origin = -1;
    else if (raw[i-1] != null && raw[i-1] !== 100) {
      origin = i;
      source = vixOk ? "vix-recovery" : rsiOk ? "rsi-recovery" : "normal-recovery";
      peakAtSignal = peak;
      quiet = calm;
      weekly = bull;
      assert(vixOk || rsiOk || weekly || quiet);
    }
    if (production) {
      assert.equal(production[i].target, raw[i]);
      if (origin >= 0) {
        assert.equal(production[i].changedAt, dates[origin]);
        assert.equal(production[i].reason, source);
      }
    }
    const delayed = targets[i] === 100 && origin >= 0 && origin < i;
    const normalLost = !(weekly && bull || quiet && calm);
    const lost = delayed && (source === "vix-recovery" ? !vixOk : source === "rsi-recovery" ? !rsiOk : normalLost);
    const reverse = (threshold:number) => delayed && (
      source === "vix-recovery" ? vv != null && vv >= vix[origin]! * (1+threshold) && (!above || vv > 0.85 * peakAtSignal) :
      source === "rsi-recovery" ? rsi14[i] != null && rsi14[i-3] != null && rsi14[i]! < rsi14[i-3]! && (!above || !ok) :
      normalLost && (!above || !ok));
    const weak = risk.alignedIgCredit[i] != null && igMean[i] != null && risk.alignedIgCredit[i]! < igMean[i]!;
    const skew = weak && (risk.alignedSkew[i] ?? 0) >= SKEW_STRESS_THRESHOLD;
    const vvix = weak && spike[i];
    assert.equal(risk.mask[i], skew || vvix);
    return {date, target:targets[i] ?? 0, deep:bias200[i] != null && bias200[i]! < -6,
      joint:risk.mask[i], skew, vvix, delayed, lost, reversed:reverse(.10), reverse5:reverse(.05), reverse15:reverse(.15),
      signal:origin < 0 ? null : dates[origin], source:origin < 0 ? null : source,
      bias:bias200[i], vix:vv, signalVix:origin < 0 ? null : vix[origin], peakAtSignal:origin < 0 ? null : peakAtSignal,
      above, creditOk:ok, priorSkew:risk.alignedSkew[i], priorVvix:risk.alignedVvix[i], vvMean:vvMean[i],
      ig:risk.alignedIgCredit[i], igMean:igMean[i]};
  });
}
type Frames = ReturnType<typeof context>;
function execute(frames:Frames, gate:Gate) {
  let held = 0;
  return frames.map((r,i) => {
    const from = held;
    held = r.target;
    if (gate === "control" || (!r.deep && !gate.endsWith("AllZones"))) return held;
    if (gate === "jointExit" || gate === "jointCap") {
      if (r.joint) held = Math.min(held, gate === "jointExit" ? 0 : 40);
      return held;
    }
    // A delayed release must already have been deferred by the outer model.
    // A veto cannot turn a fresh signal into a historical one.
    if (held <= from || held !== 100) return held;
    const pending = r.delayed && frames[i-1]?.signal === r.signal;
    const deny = gate === "jointWait" || gate === "jointAllZones" ? r.joint :
      gate === "skewCredit" ? r.skew : gate === "vvixCredit" ? r.vvix : gate === "allThree" ? r.skew && r.vvix :
      pending && (gate === "jointDelayed" ? r.joint :
        gate === "lost" || gate === "lostAllZones" ? r.lost :
        gate === "lostOrJoint" ? r.lost || r.joint :
        gate === "reverseOrJoint" ? r.reversed || r.joint :
        gate === "reverseAndJoint" ? r.reversed && r.joint :
        gate === "reverse5" ? r.reverse5 : gate === "reverse15" ? r.reverse15 : r.reversed);
    if (deny) held = gate === "reversedCap" ? 40 : from;
    return held;
  });
}

const baseline = context(pre, base);
const control = baseline.map((_,i)=>(baseline[i-1]?.target??0)/100);
const ledger = equity(bars,control,true);
const delayed = baseline.flatMap((r,i) => r.delayed && baseline[i-1].target < 100 ?
  [{...r, from:baseline[i-1].target, nextOpen:baseline[i+1]?.date ?? null}] : []);
assert.deepEqual(delayed.map(r=>r.date), replay(pre,base).releases.map(r=>r.date));
for(const n of [middle, late, bars.length-1]) {
  const prefix = context(prepare(bars.slice(0,n)),base);
  assert.deepEqual(prefix,baseline.slice(0,n));
  for(const gate of gates) assert.deepEqual(execute(prefix,gate),execute(baseline,gate).slice(0,n));
}
function isolate(gate:Gate) {
  const targets = execute(baseline,gate);
  const effective = targets.map((_,i)=>(targets[i-1]??0)/100);
  const spans:{first:number,last:number}[]=[];
  for(let i=start;i<effective.length;i++) {
    if(effective[i]===control[i]) continue;
    if(spans.at(-1)?.last===i-1) spans.at(-1)!.last=i;
    else spans.push({first:i,last:i});
  }
  return {gate,events:spans.map(({first,last})=>{
    const only=control.slice(), without=effective.slice();
    for(let i=first;i<=last;i++) {
      only[i]=effective[i];
      without[i]=control[i];
    }
    return {decision:bars[first-1].time,firstOpen:bars[first].time,lastSession:bars[last].time,
      relativePct:round((equity(bars,only,true).at(-1)!.eq/ledger.at(-1)!.eq-1)*100),
      without:metrics(equity(bars,without,true),start)};
  })};
}
function evaluate(frames:Frames, gate:Gate) {
  const targets = execute(frames,gate);
  const effective = targets.map((_,i)=>(targets[i-1]??0)/100);
  const pts = equity(bars,effective,true);
  const changes = targets.map((v,i)=>v!==frames[i].target);
  const sessions = changes.slice(0,-1).filter(Boolean).length;
  const episodes = changes.slice(0,-1).filter((v,i)=>v&&!changes[i-1]).length;
  return {gate, sessions, episodes, latest:targets.at(-1), ...windows(pts,start),
    early:metrics(pts,start,middle), mid:metrics(pts,middle,late), late:metrics(pts,late),
    train:metrics(pts,start,late), stress:metrics(equity(bars,effective,true,4),start)};
}
function batch(k:number) {
  const model=models[k];
  const frames=k===0 ? baseline : context(pre,model);
  return {remove:model.remove, results:gates.map(g=>evaluate(frames,g))};
}
const path = dir+"/"+latest.hash.slice(0,16)+"/deep-progress.json";
const id = digest([auditId, read(folder+"/study.ts"),read(folder+"/deep-risk.ts"),models,gates]);
const old = existsSync(path) ? JSON.parse(read(path)) : null;
const done:ReturnType<typeof batch>[] = old?.id===id ? old.done : [];
assert(done.length<=models.length);
done.forEach((row,i)=>{
  assert.deepEqual(row.remove,models[i].remove);
  assert.deepEqual(row.results.map(r=>r.gate),gates);
});
const limit=Number(process.env.LIMIT??models.length);
assert(Number.isSafeInteger(limit)&&limit>0);
const save=(status:string,error?:string)=>write(path,{id,status,updated:new Date().toISOString(),done,
  pending:models.length-done.length,error});
console.log("Resuming at",done.length,"of",models.length);
try {
  while(done.length<Math.min(limit,models.length)) {
    done.push(batch(done.length));
    if(done.length%8===0) save("running");
  }
  if(done.length===models.length) {
    const all=done.flatMap(m=>m.results.map(r=>({...r,remove:m.remove})));
    const folds=(["early","train"] as const).map(train=>{
      const test=train==="early"?"mid":"late";
      const winner=[...all].sort((a,b)=>b[train].sharpe-a[train].sharpe)[0];
      return {train,test,gate:winner.gate,remove:winner.remove,control:all[0][test],result:winner[test]};
    });
    const deep=baseline.filter(r=>r.deep && r.date>=V5_OPT_START_DATE);
    assert(aux.skew?.length && aux.igCredit?.length && aux.vvix?.length, "Incomplete joint risk inputs");
    const report={id,snapshot:latest.hash,first:bars[start].time,last:bars.at(-1)!.time,
      cases:all.length,deepDays:deep.length,jointDeepDays:deep.filter(r=>r.joint).length,
      increases:baseline.filter((r,i)=>r.deep && r.target===100 && baseline[i-1]?.target<100).length,
      coverage:{skew:aux.skew[0]?.date,ig:aux.igCredit[0]?.date,vvix:aux.vvix[0]?.date},
      isolation:gates.map(isolate),delayed,folds,base:done[0].results,pruning:done.slice(1).map(m=>({remove:m.remove,
        results:m.results.map(r=>({gate:r.gate,ret:r.full.ret,dd:r.full.dd,sharpe:r.full.sharpe,
          early:r.early.sharpe,mid:r.mid.sharpe,late:r.late.sharpe,stress:r.stress.sharpe}))}))};
    write(folder+"/deep-risk.json",report);
    save("complete");
  } else save("paused");
  console.log("Saved",done.length,"batches. Peak RSS MiB",round(process.resourceUsage().maxRSS/1024));
} catch(e) {
  save("error",String(e).slice(0,300));
  throw e;
}
