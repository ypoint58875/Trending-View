import {
  stat,
  readFile,
  writeFile,
  mkdir,
  rename,
  appendFile,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import seed from "../data/processed/trend-japan.json";
import {
  sources,
  download,
  baseline,
  japanCutoff,
  refreshJapan,
} from "../lib/market/trend-japan-inputs";

import snapshot from "../data/processed/trend-auxiliary.json";
const now = new Date();
const folder =
  "data/raw/trend-japan/" +
  now.toISOString().slice(0, 10) +
  (japanCutoff(now) === now.toISOString().slice(0, 10) ? "-closed" : "");
await mkdir(folder, { recursive: true });
const queue = Object.entries(sources);
async function worker() {
  while (queue.length) {
    const [key, url] = queue.shift()!;
    const file = folder + "/" + key + ".txt";
    try {
      if ((await stat(file)).size <= 2000000) continue;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    try {
      const body = await download(url, AbortSignal.timeout(15000));
      await writeFile(file + ".tmp", body);
      await appendFile(
        "data/source_registry.jsonl",
        JSON.stringify({
          url,
          file,
          accessedAt: new Date().toISOString(),
          sha256: createHash("sha256").update(body).digest("hex"),
        }) + "\n",
      );
      await rename(file + ".tmp", file);
    } catch (error) {
      console.warn(key, String(error));
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
console.log(folder, seed.members.length);

const result = await refreshJapan(baseline, japanCutoff(now), async (key) => {
  const path = folder + "/" + key + ".txt";
  if ((await stat(path)).size > 2000000) throw new Error("Oversize checkpoint");
  return readFile(path, "utf8");
});
const output = {
  members: seed.members,
  breadth: result.breadth.filter((r) => r.date > snapshot.breadth.at(-1)!.date),
  vi: result.vi.filter((r) => r.date > snapshot.vi.at(-1)!.date),
  rates: result.rates.filter((r) => r.date > snapshot.rates.at(-1)!.date),
};
const target = "data/processed/trend-japan.json";
await writeFile(target + ".tmp", JSON.stringify(output, null, 2) + "\n");
await rename(target + ".tmp", target);
for (const rows of [output.breadth, output.vi, output.rates])
  console.log(rows.length, rows.at(-1));
