import {
  MAX_SAVED_BACKTEST_FOLDERS,
  MAX_SAVED_BACKTEST_SCROLL_RECORDS,
  type SavedBacktestRecord,
  type SavedBacktestFolder,
} from "./saved-backtests";

export interface SavedBacktestSnapshot {
  savedBacktests: SavedBacktestRecord[];
  savedBacktestFolders: SavedBacktestFolder[];
}

export async function readSavedBacktests(signal: AbortSignal, request = fetch): Promise<SavedBacktestSnapshot> {
  const response = await request("/api/saved-backtests", { signal, cache: "no-store" });
  if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
  const data: Partial<SavedBacktestSnapshot> = await response.json();
  const { savedBacktests, savedBacktestFolders } = data;
  if (!Array.isArray(savedBacktests) || savedBacktests.length > MAX_SAVED_BACKTEST_SCROLL_RECORDS ||
      !Array.isArray(savedBacktestFolders) || savedBacktestFolders.length > MAX_SAVED_BACKTEST_FOLDERS) {
    throw new Error("INVALID_SAVED_BACKTEST_SNAPSHOT");
  }
  return { savedBacktests, savedBacktestFolders };
}

/** Reads belong to the provider, so navigating away cannot cancel another subscriber's load. */
export function createSavedBacktestLoader(read = readSavedBacktests) {
  let current: { controller: AbortController; promise: Promise<void> } | undefined;
  function cancel() {
    current?.controller.abort();
    current = undefined;
  }
  function load(accept: (data: SavedBacktestSnapshot) => void, fail: () => void, force = false) {
    if (current && !force) return current.promise;
    cancel();
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]);
    const promise = read(signal).then(data => {
      if (!controller.signal.aborted) accept(data);
    }, () => {
      if (!controller.signal.aborted) fail();
    }).finally(() => {
      if (current?.controller === controller) current = undefined;
    });
    current = { controller, promise };
    return promise;
  }
  return { load, cancel };
}
