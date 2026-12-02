import { inArray } from "drizzle-orm";
import { trendRiskCache } from "@/db/schema";
import {
  NIKKEI_CYCLE_CONFLICT_POLICY,
  NIKKEI_CYCLE_MODEL,
} from "@/lib/analysis/strategy-cycle-validation";
import {
  isCurrentCycleScreeningSignature,
  type StoredStrategyCycleValidationTask,
} from "@/lib/analysis/strategy-cycle-validation-store";
import type { ValidatedCycleStrategy } from "@/lib/analysis/validated-cycle-strategy";

const PROFILES_FEED = "portable-validated-cycles";
const TASK_FEED = "portable-cycle-validation-task";
const MAX_PORTABLE_PROFILES = 32;

export interface PortableCycleStatePayload {
  profiles: ValidatedCycleStrategy[];
  task: StoredStrategyCycleValidationTask | null;
}

let cachedState: PortableCycleStatePayload | null = null;

function isValidPortableProfile(value: unknown): value is ValidatedCycleStrategy {
  if (!value || typeof value !== "object") return false;
  const record = value as ValidatedCycleStrategy;
  return (
    record.version === 1 &&
    typeof record.key === "string" &&
    record.key.length > 0 &&
    record.model === NIKKEI_CYCLE_MODEL &&
    record.conflictPolicy === NIKKEI_CYCLE_CONFLICT_POLICY &&
    typeof record.revision === "number" &&
    Array.isArray(record.series?.bars) &&
    record.series.bars.length > 0 &&
    Array.isArray(record.snapshots) &&
    record.report !== null &&
    typeof record.report === "object"
  );
}

function isValidPortableTask(value: unknown): value is StoredStrategyCycleValidationTask {
  if (!value || typeof value !== "object") return false;
  const task = value as StoredStrategyCycleValidationTask;
  return (
    task.version === 2 &&
    typeof task.signature === "string" &&
    isCurrentCycleScreeningSignature(task.signature) &&
    Array.isArray(task.screeningWindows) &&
    Array.isArray(task.snapshots) &&
    Array.isArray(task.queuedUnits)
  );
}

export function isPortableProfileNewer(
  current: ValidatedCycleStrategy | undefined,
  candidate: ValidatedCycleStrategy,
): boolean {
  if (!current) return true;
  const currentLastBar = current.series.bars.at(-1)?.time ?? "";
  const candidateLastBar = candidate.series.bars.at(-1)?.time ?? "";
  if (candidateLastBar !== currentLastBar) return candidateLastBar > currentLastBar;
  if (candidate.revision !== current.revision) return candidate.revision > current.revision;
  if (candidate.snapshots.length !== current.snapshots.length) {
    return candidate.snapshots.length > current.snapshots.length;
  }
  if (candidate.pending && !current.pending) return true;
  return (candidate.updatedAt ?? "") > (current.updatedAt ?? "");
}

function taskSignatureLastBar(signature: string): string {
  try {
    const parsed = JSON.parse(signature) as { lastBar?: unknown };
    return typeof parsed.lastBar === "string" ? parsed.lastBar : "";
  } catch {
    return "";
  }
}

export function isPortableTaskNewer(
  current: StoredStrategyCycleValidationTask | null,
  candidate: StoredStrategyCycleValidationTask,
): boolean {
  if (!current) return true;
  const currentLastBar = taskSignatureLastBar(current.signature);
  const candidateLastBar = taskSignatureLastBar(candidate.signature);
  if (candidateLastBar !== currentLastBar) return candidateLastBar > currentLastBar;
  if (candidate.snapshots.length !== current.snapshots.length) {
    return candidate.snapshots.length > current.snapshots.length;
  }
  if (candidate.completedUnits !== current.completedUnits) {
    return candidate.completedUnits > current.completedUnits;
  }
  if (candidate.status === "completed" && current.status !== "completed") return true;
  return (candidate.updatedAt ?? "") > (current.updatedAt ?? "");
}

export function mergePortableProfiles(
  existing: readonly ValidatedCycleStrategy[],
  incoming: readonly ValidatedCycleStrategy[],
): { profiles: ValidatedCycleStrategy[]; changed: boolean } {
  const byKey = new Map<string, ValidatedCycleStrategy>();
  for (const profile of existing) {
    if (isValidPortableProfile(profile)) byKey.set(profile.key, profile);
  }
  let changed = false;
  for (const candidate of incoming) {
    if (!isValidPortableProfile(candidate)) continue;
    const current = byKey.get(candidate.key);
    if (!current && byKey.size >= MAX_PORTABLE_PROFILES) continue;
    if (isPortableProfileNewer(current, candidate)) {
      byKey.set(candidate.key, candidate);
      changed = true;
    }
  }
  return { profiles: [...byKey.values()], changed };
}

async function getDatabase() {
  try {
    const { getDb } = await import("@/db");
    return getDb();
  } catch {
    return null;
  }
}

export async function readPortableCycleState(): Promise<PortableCycleStatePayload> {
  const database = await getDatabase();
  if (!database) {
    return cachedState ?? { profiles: [], task: null };
  }
  try {
    const rows = await database
      .select()
      .from(trendRiskCache)
      .where(inArray(trendRiskCache.feed, [PROFILES_FEED, TASK_FEED]));
    let profiles: ValidatedCycleStrategy[] = [];
    let task: StoredStrategyCycleValidationTask | null = null;
    for (const row of rows) {
      if (row.feed === PROFILES_FEED) {
        const parsed = JSON.parse(row.observations) as unknown;
        if (Array.isArray(parsed)) {
          profiles = parsed.filter(isValidPortableProfile).slice(0, MAX_PORTABLE_PROFILES);
        }
      } else if (row.feed === TASK_FEED) {
        const parsed = JSON.parse(row.observations) as unknown;
        if (isValidPortableTask(parsed)) {
          task = parsed;
        }
      }
    }
    if (cachedState) {
      const merged = mergePortableProfiles(profiles, cachedState.profiles);
      profiles = merged.profiles;
      if (cachedState.task && isPortableTaskNewer(task, cachedState.task)) {
        task = cachedState.task;
      }
    }
    cachedState = { profiles, task };
    return cachedState;
  } catch {
    return cachedState ?? { profiles: [], task: null };
  }
}

export async function writePortableCycleState(input: {
  profiles?: unknown;
  task?: unknown;
  clearTask?: boolean;
}): Promise<PortableCycleStatePayload> {
  const current = await readPortableCycleState();
  let nextProfiles = current.profiles;
  let profilesChanged = false;
  if (Array.isArray(input.profiles)) {
    const validIncoming = input.profiles.filter(isValidPortableProfile);
    const merged = mergePortableProfiles(current.profiles, validIncoming);
    nextProfiles = merged.profiles;
    profilesChanged = merged.changed;
  }

  let nextTask = current.task;
  let taskChanged = false;
  if (input.clearTask === true) {
    if (nextTask !== null) {
      nextTask = null;
      taskChanged = true;
    }
  } else if (isValidPortableTask(input.task)) {
    if (isPortableTaskNewer(current.task, input.task)) {
      nextTask = input.task;
      taskChanged = true;
    }
  }

  cachedState = { profiles: nextProfiles, task: nextTask };
  const database = await getDatabase();
  if (database) {
    const now = new Date().toISOString();
    if (profilesChanged) {
      const lastDate =
        nextProfiles
          .map((profile) => profile.series.bars.at(-1)?.time ?? "")
          .sort()
          .at(-1) || "1970-01-01";
      const row = {
        feed: PROFILES_FEED,
        baseline: "portable-validated-cycles-v1",
        lastDate,
        observations: JSON.stringify(nextProfiles),
        updatedAt: now,
      };
      try {
        await database
          .insert(trendRiskCache)
          .values(row)
          .onConflictDoUpdate({ target: trendRiskCache.feed, set: row });
      } catch {
        // Best-effort persistence
      }
    }
    if (taskChanged) {
      const row = {
        feed: TASK_FEED,
        baseline: "portable-cycle-validation-task-v2",
        lastDate: nextTask ? taskSignatureLastBar(nextTask.signature) || "1970-01-01" : "1970-01-01",
        observations: JSON.stringify(nextTask),
        updatedAt: now,
      };
      try {
        await database
          .insert(trendRiskCache)
          .values(row)
          .onConflictDoUpdate({ target: trendRiskCache.feed, set: row });
      } catch {
        // Best-effort persistence
      }
    }
  }
  return cachedState;
}
