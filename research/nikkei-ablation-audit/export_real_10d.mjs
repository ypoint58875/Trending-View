import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const edgeIdbRoot = join(
  process.env.LOCALAPPDATA,
  "Microsoft",
  "Edge",
  "User Data",
  "Default",
  "IndexedDB",
);
const tempProfile = join(tmpdir(), `quantscope-winner-study-${Date.now().toString(16)}`);
const tempIdb = join(tempProfile, "Default", "IndexedDB");
const outPath = resolve("research/nikkei-ablation-audit/data/real_10d_account.json");

await mkdir(tempIdb, { recursive: true });
await mkdir(resolve("research/nikkei-ablation-audit/data"), { recursive: true });

for (const suffix of ["leveldb", "blob"]) {
  const src = join(edgeIdbRoot, `http_127.0.0.1_3000.indexeddb.${suffix}`);
  const dst = join(tempIdb, `http_127.0.0.1_3000.indexeddb.${suffix}`);
  try {
    await cp(src, dst, { recursive: true, force: true });
  } catch {
    // .blob folder may not exist
  }
}

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE || "playwright");
const browser = await chromium.launchPersistentContext(tempProfile, {
  channel: "msedge",
  headless: true,
  serviceWorkers: "block",
});
try {
  const origin = "http://127.0.0.1:3000";
  await browser.route("**/*", (route) =>
    route.request().url() === origin + "/"
      ? route.fulfill({ contentType: "text/html", body: "<title>Offline cycle export</title>" })
      : route.abort(),
  );
  const page = await browser.newPage();
  await page.goto(origin);
  const profiles = await page.evaluate(async () => {
    const db = await new Promise((resolveDb, rejectDb) => {
      const req = indexedDB.open("quantscope-validated-cycle-strategies");
      req.onsuccess = () => resolveDb(req.result);
      req.onerror = () => rejectDb(req.error);
    });
    try {
      const tx = db.transaction("strategies", "readonly");
      return await new Promise((resolveAll, rejectAll) => {
        const req = tx.objectStore("strategies").getAll();
        req.onsuccess = () => resolveAll(req.result);
        req.onerror = () => rejectAll(req.error);
      });
    } finally {
      db.close();
    }
  });
  for (const p of profiles) {
    console.log(
      JSON.stringify({
        key: p.key,
        window: p.screeningWindow,
        model: p.settings?.positionOverlay?.model,
        bars: p.series?.bars?.length,
        snapshots: p.snapshots?.length,
        start: p.startTime,
        end: p.report?.evaluationEndTime,
        updateReturn: p.report?.updateReturn,
        benchmarkReturn: p.report?.benchmarkReturn,
        backupModel: p.ruleBackup?.settings?.positionOverlay?.model,
        backupReturn: p.ruleBackup?.report?.updateReturn,
      }),
    );
  }
  await writeFile(outPath, JSON.stringify(profiles), "utf8");
  console.log("Exported", profiles.length, "profiles to", outPath);
} finally {
  await browser.close();
  await rm(tempProfile, { recursive: true, force: true }).catch(() => {});
}
