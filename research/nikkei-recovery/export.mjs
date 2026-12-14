// Run against a private copy of the QuantScope origin only.
import { createRequire } from "node:module";
import { cp, mkdir, mkdtemp, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { join, resolve, dirname, basename } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE || "playwright");
const dir = resolve(process.argv.includes("--weights") ? "outputs/nikkei-weights" : "outputs/nikkei-recovery");
const origin = "http://127.0.0.1:3000";
const source = join(process.env.LOCALAPPDATA, "Microsoft/Edge/User Data/Default/IndexedDB");
const names = ["leveldb", "blob"].map(ext => "http_127.0.0.1_3000.indexeddb." + ext);
const root = await mkdtemp(join(tmpdir(), "qs-nikkei-copy-"));
const copy = join(root, "Default/IndexedDB");
let context;
async function inventory() {
  const files = [];
  let total = 0;
  async function walk(path) {
    for (const item of await readdir(path, { withFileTypes: true })) {
      if (item.isSymbolicLink()) throw Error("Refusing linked origin data");
      const file = join(path, item.name);
      if (item.isDirectory()) await walk(file);
      else {
        const s = await stat(file);
        total += s.size;
        if (total > 128 * 1024 ** 2 || files.length >= 4096) throw Error("Origin exceeds export limit");
        files.push([file, s.size, s.mtimeMs]);
      }
    }
  }
  for (const name of names) await walk(join(source, name));
  return files;
}
try {
  const before = await inventory();
  await mkdir(copy, { recursive: true });
  for (const name of names) await cp(join(source, name), join(copy, name), { recursive: true });
  assert.deepEqual(await inventory(), before, "Origin changed during copy. Retry when idle.");
  context = await chromium.launchPersistentContext(root, {
    channel: "msedge", headless: true, serviceWorkers: "block", timeout: 20000,
  });
  await context.route("**/*", r => r.request().url() === origin + "/"
    ? r.fulfill({ contentType: "text/html", body: "<title>Offline audit</title>" }) : r.abort());
  const page = await context.newPage();
  await page.goto(origin);
  const records = await page.evaluate(async () => {
    const databases = await indexedDB.databases();
    const request = req => new Promise((ok, fail) => {
      req.onerror = () => fail(req.error);
      req.onsuccess = () => ok(req.result);
    });
    async function get(dbName, store, key) {
      const name = "quantscope-" + dbName;
      if (!databases.some(d => d.name === name)) return null;
      const db = await request(indexedDB.open(name));
      try {
        const data = db.transaction(store, "readonly").objectStore(store);
        return await request(data.get(key)) ?? null;
      } finally { db.close(); }
    }
    const profile = await get("validated-cycle-strategies", "strategies", "index:N225:1d:10");
    const task = await get("strategy-cycle-validation", "tasks", "latest");
    const market = await get("canonical-market", "canonicalSeries", "index:N225:1d");
    const auxiliary = await get("trend-auxiliary", "snapshots", "latest");
    if (task && task.instrument.code !== "N225") throw Error("Unexpected task instrument");
    const last = market.series.bars.at(-1).time;
    const source = provider => get("canonical-market", "sourceSnapshots",
      "index:N225:" + provider + ":1d:history:" + last);
    const official = await source("nikkei");
    const primary = await source("yahoo");
    const data = JSON.stringify({ profile, task, market, auxiliary, official, primary });
    if (data.length > 24000000) throw Error("Snapshot too large");
    return data;
  });
  const {profile:p, task:t, market:m, auxiliary:a} = JSON.parse(records);
  console.log({profile:[p?.updatedAt,p?.settings,p?.series.bars.length,p?.report.evaluationEndTime,
    p?.report.updateReturn,p?.snapshots.length,Boolean(p?.pending)],task:[t?.updatedAt,t?.status,
    t?.snapshots.length,t?.instrument.code],canonical:[m?.series.bars.length,m?.series.bars.at(-1)?.time],
    risk:a?.value.vix.at(-1)?.date});
  if (!p && !t && !m) throw Error("No Nikkei data in the offline copy");
  await mkdir(dir,{recursive:true});
  const hash = createHash("sha256").update(records).digest("hex");
  const path = join(dir,hash+".json");
  await writeFile(path+".tmp",records);
  await rename(path+".tmp",path);
  await writeFile(join(dir,"latest.tmp"), JSON.stringify({hash,exportedAt:new Date().toISOString()}));
  await rename(join(dir,"latest.tmp"),join(dir,"latest.json"));
  console.log("Saved offline snapshot",hash);
} finally {
  try { await context?.close(); } finally {
    assert.equal(dirname(root),resolve(tmpdir()));
    assert.ok(basename(root).startsWith("qs-nikkei-copy-"));
    await rm(root,{recursive:true,force:true,maxRetries:3});
  }
}
