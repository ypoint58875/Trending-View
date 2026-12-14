import { useCallback, useEffect, useMemo, useRef, useState, type SetStateAction } from "react";
import { createSavedBacktestLoader } from "@/lib/analysis/saved-backtests-client";
import type { SavedBacktestRecord, SavedBacktestFolder } from "@/lib/analysis/saved-backtests";

export function useSavedBacktests() {
  const [loader] = useState(() => createSavedBacktestLoader());
  const [savedBacktests, updateRecords] = useState<SavedBacktestRecord[]>([]);
  const [savedBacktestFolders, updateFolders] = useState<SavedBacktestFolder[]>([]);
  const [savedBacktestsReady, setReady] = useState(false);
  const [savedBacktestsLoading, setLoading] = useState(false);
  const [savedBacktestsError, setSavedBacktestsError] = useState(false);
  const loaded = useRef(false);
  useEffect(() => loader.cancel, [loader]);

  const refreshSavedBacktests = useCallback(async (force = false) => {
    if (loaded.current && !force) return;
    setLoading(true);
    setSavedBacktestsError(false);
    await loader.load(snapshot => {
      updateRecords(snapshot.savedBacktests);
      updateFolders(snapshot.savedBacktestFolders);
      loaded.current = true;
      setReady(true);
      setLoading(false);
    }, () => {
      setSavedBacktestsError(true);
      setReady(true);
      setLoading(false);
    }, force);
  }, [loader]);

  // A write acknowledgement or optimistic reorder supersedes older GET responses.
  const supersedeRead = useCallback(() => {
    loader.cancel();
    setLoading(false);
  }, [loader]);
  const setSavedBacktests = useCallback((next: SetStateAction<SavedBacktestRecord[]>) => {
    supersedeRead();
    updateRecords(next);
  }, [supersedeRead]);
  const setSavedBacktestFolders = useCallback((next: SetStateAction<SavedBacktestFolder[]>) => {
    supersedeRead();
    updateFolders(next);
  }, [supersedeRead]);

  return useMemo(() => ({
    savedBacktests, savedBacktestFolders, savedBacktestsReady, savedBacktestsLoading, savedBacktestsError,
    refreshSavedBacktests, setSavedBacktests, setSavedBacktestFolders, setSavedBacktestsError,
  }), [
    savedBacktests, savedBacktestFolders, savedBacktestsReady, savedBacktestsLoading, savedBacktestsError,
    refreshSavedBacktests, setSavedBacktests, setSavedBacktestFolders,
  ]);
}
