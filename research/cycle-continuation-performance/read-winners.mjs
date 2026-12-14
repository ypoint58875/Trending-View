import assert from "node:assert/strict";
import { mkdir, realpath, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

// Takes a temporary copy of the QuantScope origin's IndexedDB, never a live profile.
const [profile, output] = process.argv.slice(2);
const relativeProfile = relative(await realpath(tmpdir()), await realpath(profile));
assert.match(relativeProfile, /^quantscope-winner-study-[a-f0-9]+$/i);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE || "playwright");
const browser = await chromium.launchPersistentContext(profile, {
  channel: "msedge", headless: true, serviceWorkers: "block",
});
try {
  const origin = "http://127.0.0.1:3000";
  await browser.route("**/*", route => route.request().url() === origin + "/"
    ? route.fulfill({ contentType: "text/html", body: "<title>Offline cycle study</title>" })
    : route.abort());
  const page = await browser.newPage();
  await page.goto(origin);
  const accounts = await page.evaluate(async () => {
    const name = "quantscope-validated-cycle-strategies";
    if (!(await indexedDB.databases()).some(db => db.name === name)) throw new Error("Published accounts missing");
    const connection = indexedDB.open(name);
    const db = await new Promise((resolve, reject) => {
      connection.onsuccess = () => resolve(connection.result);
      connection.onerror = () => reject(connection.error);
    });
    try {
      const request = db.transaction("strategies", "readonly").objectStore("strategies").getAll();
      const profiles = await new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      return profiles.filter(p => p.key === "index:N225:1d:" + p.screeningWindow).map(p => ({
        key: p.key, revision: p.revision, start: p.startTime, end: p.report.evaluationEndTime,
        window: p.screeningWindow, model: p.model, decisions: p.report.decisionCount,
        snapshots: p.snapshots.map(s => ({ date: s.decisionTime, window: s.screeningWindow, plan: s.plan })),
      }));
    } finally { db.close(); }
  });
  assert.ok(accounts.length);
  for (const account of accounts) {
    assert.equal(account.snapshots.length, account.decisions);
    assert.equal(new Set(account.snapshots.map(s => s.date)).size, account.decisions);
    console.log(JSON.stringify({ ...account, snapshots: undefined }));
  }
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify(accounts), { flag: "wx" });
} finally {
  await browser.close();
}
