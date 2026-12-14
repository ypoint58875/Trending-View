import { DAILY_HISTORY_LIMIT } from "./history";
import type { TrendAuxiliary } from "@/lib/analysis/trend-panels";

const DATABASE_NAME = "quantscope-trend-auxiliary";
const DATABASE_VERSION = 1;
const SNAPSHOT_STORE = "snapshots";
const LATEST_KEY = "latest";
const LEGACY_LOCAL_STORAGE_KEY = "quantscope.trend-auxiliary-risk.v1";

export interface CachedTrendAuxiliaryRecord {
  key: string;
  identity: string | null;
  cachedAt: number;
  value: TrendAuxiliary;
}

let databasePromise: Promise<IDBDatabase | null> | null = null;

export function isValidAuxiliary(candidate: unknown): candidate is TrendAuxiliary {
  if (!candidate || typeof candidate !== "object") return false;
  const parsed = candidate as Partial<TrendAuxiliary>;
  return (
    parsed.metadata?.model === "trend-auxiliary-snapshot-v1" &&
    [parsed.vix, parsed.credit, parsed.vvix, parsed.vix3m, parsed.skew, parsed.igCredit, parsed.move]
      .every(rows => Array.isArray(rows) && rows.length <= DAILY_HISTORY_LIMIT &&
        rows.every((row, index) => row && Number.isFinite(row.value) &&
          /^\d{4}-\d{2}-\d{2}$/.test(row.date) && (!index || row.date > rows[index - 1].date))) &&
    [parsed.breadth, parsed.vi, parsed.rates].every(rows => Array.isArray(rows) &&
      rows.length <= DAILY_HISTORY_LIMIT && rows.every((row, index) =>
        row && /^\d{4}-\d{2}-\d{2}$/.test(row.date) && (!index || row.date > rows[index - 1].date)))
  );
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(SNAPSHOT_STORE)) {
          db.createObjectStore(SNAPSHOT_STORE, { keyPath: "key" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        databasePromise = null;
        resolve(null);
      };
    } catch {
      databasePromise = null;
      resolve(null);
    }
  });
  return databasePromise;
}

function clearLegacyLocalStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
  } catch {
    // Ignore storage access errors.
  }
}

export async function readCachedTrendAuxiliary(): Promise<{
  identity: string | null;
  value: TrendAuxiliary;
} | null> {
  const db = await openDatabase();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const transaction = db.transaction(SNAPSHOT_STORE, "readonly");
      const request = transaction.objectStore(SNAPSHOT_STORE).get(LATEST_KEY);
      request.onsuccess = () => {
        const record = request.result as Partial<CachedTrendAuxiliaryRecord> | undefined;
        if (!record || !isValidAuxiliary(record.value)) {
          resolve(null);
          return;
        }
        resolve({
          identity: typeof record.identity === "string" && record.identity ? record.identity : null,
          value: record.value,
        });
      };
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeCachedTrendAuxiliary(
  value: TrendAuxiliary,
  identity: string | null,
): Promise<void> {
  clearLegacyLocalStorage();
  const db = await openDatabase();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const transaction = db.transaction(SNAPSHOT_STORE, "readwrite");
      const record: CachedTrendAuxiliaryRecord = {
        key: LATEST_KEY,
        identity,
        cachedAt: Date.now(),
        value,
      };
      transaction.objectStore(SNAPSHOT_STORE).put(record);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
