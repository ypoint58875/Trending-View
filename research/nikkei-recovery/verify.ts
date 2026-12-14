import assert from "node:assert/strict";
import { bars, latest, digest, validate, audit, auditPath, read, folder, start } from "./audit";
import { study, replay, variants, pre, prepare, base, path } from "./study";

assert.throws(()=>validate(Array(10001).fill(bars[0])),/limit/);
assert.throws(()=>validate([bars[0],bars[0]]),/Non-increasing/);
assert.equal(new Set(variants.map(v=>digest(v))).size,variants.length);
assert.equal(variants.filter(v=>v.remove.length===1 && v.weekly==="original" && v.release==="original").length,11);
assert.equal(variants.filter(v=>v.remove.length===2 && v.weekly==="original" && v.release==="original").length,55);
audit();
const snapshot=JSON.parse(read(auditPath));
assert.equal(snapshot.input,latest.hash);
assert.equal(snapshot.digests.repaired,digest(bars));
assert.equal(snapshot.gapsAfter.length,0);
assert.equal(snapshot.cases.frozen.calendar,snapshot.cases.repaired.calendar);
assert.equal(snapshot.cases.frozen.targets,snapshot.cases.repaired.targets);
assert.equal(snapshot.cases.repaired.calendar,snapshot.cases.taskSensitivity.calendar);
study();
const results=read(folder+"/results.json");
const cp=JSON.parse(read(path));
assert.equal(cp.pending,0);
assert.equal(cp.rows.length,variants.length);
assert.deepEqual(JSON.parse(results).rows,cp.rows);
const clipped=prepare(bars.slice(0,-128));
const baseline=replay(pre,base);
const firstDiff=baseline.releases.find(r=>r.fromZero && r.bias < -6);
assert(firstDiff);
for(const cfg of variants){
  const all=replay(pre,cfg);
  const prefix=replay(clipped,cfg);
  assert.deepEqual(prefix.targets,all.targets.slice(0,-128));
  assert.deepEqual(all.effectives,[null,...all.targets.slice(0,-1)]);
  if(cfg.weekly==="original"&&cfg.release.startsWith("cap")&&!cfg.remove.length){
    assert.deepEqual(all.releases,baseline.releases);
    assert(all.targets.every((value,i)=>Number(value)<=Number(baseline.targets[i])));
    if(cfg.release==="cap1"){
      assert.equal(all.targets[bars.findIndex(b=>b.time===firstDiff.date)],40);
      assert(all.targets.every((value,i)=>value===baseline.targets[i]||baseline.targets[i-1]===0));
    }
  }
}
assert.equal(bars[start].time,snapshot.first);
study();
assert.equal(read(folder+"/results.json"),results);
console.log("Verified frozen account, calendar, volume, bounded input, next-open timing, prefix parity and deterministic resume.",
  {variants:variants.length,heapMiB:Math.ceil(process.memoryUsage().heapUsed/1048576)});
