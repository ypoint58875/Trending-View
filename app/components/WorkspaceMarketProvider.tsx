"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { MarketSeries } from "@/lib/market/types";
import { canonicalMarketInstrumentKey } from "@/lib/market/canonical";
import { readCanonicalMarketSeriesEntry } from "@/lib/market/canonical-cache";
import {
  isWorkspaceSeriesFresh,
  loadWorkspaceMarketSeries,
  preferWorkspaceSeries,
  WORKSPACE_DEFAULT_INSTRUMENT,
} from "@/lib/market/workspace-series";
import {
  marketRefreshFailureBackoffMs,
  resolveMarketAutoRefreshPolicy,
} from "@/lib/market/session";
import type { TrendAuxiliary } from "@/lib/analysis/trend-panels";
import {
  readCachedTrendAuxiliary,
  writeCachedTrendAuxiliary,
} from "@/lib/market/trend-auxiliary-cache";
import type {
  SavedBacktestFolder,
  SavedBacktestRecord,
} from "@/lib/analysis/saved-backtests";
import type { ValidatedCycleStrategy } from "@/lib/analysis/validated-cycle-strategy";
import {
  promoteValidatedCycleRules,
  readValidatedCycles,
  subscribeValidatedCycles,
  syncPortableValidatedCycles,
} from "@/lib/analysis/validated-cycle-strategy-store";
import { requestValidatedCyclePreview } from "@/lib/analysis/validated-cycle-preview-client";
import { validatedCycleRulesMatch } from "@/lib/analysis/validated-cycle-preview";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "@/lib/analysis/sma-position-overlay";
import { buildV5OptChartAreas } from "@/lib/analysis/context-chart";
import { completedContextSeries } from "@/lib/analysis/market-context";
import { buildV5OptContext } from "@/lib/analysis/v5-opt-context";
import { setLiveSkewAndIgCreditObservations } from "@/lib/analysis/vol-derivatives-risk";
import type { MarketBar } from "@/lib/market/types";

const AUTO_REFRESH_CHECK_INTERVAL_MS = 60 * 1_000;
const AUXILIARY_REFRESH_INTERVAL_MS = 15 * 60_000;

export interface WorkspaceValidatedCyclesState {
  records: ValidatedCycleStrategy[];
  error: boolean;
  ready: boolean;
  upgrading: boolean;
}

const EMPTY_VALIDATED_CYCLES: WorkspaceValidatedCyclesState = {
  records: [],
  error: false,
  ready: false,
  upgrading: false,
};

const Context = createContext<{
  series: MarketSeries | null; nikkei: MarketSeries | null;
  completedNikkei: MarketSeries | null;
  nikkeiLoading: boolean; nikkeiError: boolean;
  auxiliary: TrendAuxiliary | null; auxiliaryLoading: boolean;
  validatedCycles: WorkspaceValidatedCyclesState;
  savedBacktests: SavedBacktestRecord[];
  savedBacktestFolders: SavedBacktestFolder[];
  savedBacktestsReady: boolean;
  savedBacktestsLoading: boolean;
  savedBacktestsError: boolean;
  publish: (series: MarketSeries) => void;
  refreshNikkei: (options?: { force?: boolean }) => void;
  reloadAuxiliary: () => void;
  refreshSavedBacktests: (options?: { force?: boolean; signal?: AbortSignal }) => Promise<void>;
  setSavedBacktestsCache: (records: SavedBacktestRecord[], folders?: SavedBacktestFolder[]) => void;
}>({
  series: null, nikkei: null, completedNikkei: null, nikkeiLoading: false, nikkeiError: false,
  auxiliary: null, auxiliaryLoading: false,
  validatedCycles: EMPTY_VALIDATED_CYCLES,
  savedBacktests: [],
  savedBacktestFolders: [],
  savedBacktestsReady: false,
  savedBacktestsLoading: false,
  savedBacktestsError: false,
  publish: () => {}, refreshNikkei: () => {}, reloadAuxiliary: () => {},
  refreshSavedBacktests: async () => {},
  setSavedBacktestsCache: () => {},
});

export function WorkspaceMarketProvider({ children }: { children: ReactNode }) {
  const [series, setSeries] = useState<MarketSeries | null>(null);
  const [nikkei, setNikkei] = useState<MarketSeries | null>(null);
  const [nikkeiLoading, setNikkeiLoading] = useState(false);
  const [nikkeiError, setNikkeiError] = useState(false);
  const [auxiliary, setAuxiliary] = useState<TrendAuxiliary | null>(null);
  const [auxiliaryLoading, setAuxiliaryLoading] = useState(true);
  const [auxiliaryRevision, setAuxiliaryRevision] = useState(0);
  const [validatedCycleRecords, setValidatedCycleRecords] = useState<ValidatedCycleStrategy[]>([]);
  const [validatedCyclesError, setValidatedCyclesError] = useState(false);
  const [validatedCyclesReady, setValidatedCyclesReady] = useState(false);
  const [savedBacktests, setSavedBacktests] = useState<SavedBacktestRecord[]>([]);
  const [savedBacktestFolders, setSavedBacktestFolders] = useState<SavedBacktestFolder[]>([]);
  const [savedBacktestsReady, setSavedBacktestsReady] = useState(false);
  const [savedBacktestsLoading, setSavedBacktestsLoading] = useState(false);
  const [savedBacktestsError, setSavedBacktestsError] = useState(false);
  const savedBacktestsReadyRef = useRef(false);
  const savedBacktestsInflightRef = useRef<Promise<void> | null>(null);
  const nikkeiRef = useRef<MarketSeries | null>(null);
  const auxiliaryIdentityRef = useRef<string | null>(null);
  const inflightRef = useRef<AbortController | null>(null);
  const lastAttemptAtRef = useRef(0);
  const failureRef = useRef({ count: 0, retryAfter: 0 });

  useEffect(() => {
    nikkeiRef.current = nikkei;
  }, [nikkei]);

  const reloadAuxiliary = useCallback(() => setAuxiliaryRevision(value => value + 1), []);

  useEffect(() => {
    let disposed = false;
    let controller: AbortController | null = null;
    let attemptedAt = 0;
    const refresh = (force = false) => {
      if (disposed || controller || (!force && Date.now() - attemptedAt < AUXILIARY_REFRESH_INTERVAL_MS)) return;
      const request = new AbortController();
      controller = request;
      attemptedAt = Date.now();
      setAuxiliaryLoading(true);
      const headers: HeadersInit = !force && auxiliaryIdentityRef.current
        ? { "If-None-Match": `"${auxiliaryIdentityRef.current}"` }
        : {};
      void fetch(force ? "/api/trend-auxiliary?refresh=1" : "/api/trend-auxiliary", {
        signal: request.signal, cache: "no-store", headers,
      })
      .then(async response => {
        if (response.status === 304) return;
        if (!response.ok) throw new Error("Trend auxiliary data unavailable");
        const value = await response.json() as TrendAuxiliary;
        if (value.metadata?.model !== "trend-auxiliary-snapshot-v1" || !Array.isArray(value.credit))
          throw new Error("Invalid trend auxiliary data");
        if (!request.signal.aborted && !disposed) {
          const identity = response.headers.get("X-Trend-Auxiliary-Identity")?.trim() || null;
          auxiliaryIdentityRef.current = identity;
          setLiveSkewAndIgCreditObservations(value.skew, value.igCredit, value.vvix);
          void writeCachedTrendAuxiliary(value, identity);
          setAuxiliary(value);
        }
      }).catch((error: unknown) => {
        if (!request.signal.aborted && !disposed) console.warn("Trend auxiliary refresh failed", error);
      }).finally(() => {
        controller = null;
        if (!request.signal.aborted && !disposed) setAuxiliaryLoading(false);
      });
    };
    const refreshVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    void readCachedTrendAuxiliary()
      .then((cached) => {
        if (disposed) return;
        if (cached) {
          auxiliaryIdentityRef.current = cached.identity;
          setLiveSkewAndIgCreditObservations(cached.value.skew, cached.value.igCredit, cached.value.vvix);
          setAuxiliary(current => current ?? cached.value);
        }
      })
      .finally(() => {
        if (!disposed) refresh(auxiliaryRevision > 0);
      });
    const timer = window.setInterval(refreshVisible, AUTO_REFRESH_CHECK_INTERVAL_MS);
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    return () => {
      disposed = true;
      controller?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
    };
  }, [auxiliaryRevision]);

  const publish = useCallback((incoming: MarketSeries) => {
    if (!incoming.bars.length || incoming.interval !== "1d") return;
    setSeries(current => preferWorkspaceSeries(current, incoming));
    if (canonicalMarketInstrumentKey(incoming.instrument) === "index:N225") {
      setNikkei(current => {
        const next = preferWorkspaceSeries(current, incoming);
        nikkeiRef.current = next;
        return next;
      });
      setNikkeiError(false);
      failureRef.current = { count: 0, retryAfter: 0 };
      const fetchedAtMs = Date.parse(incoming.fetchedAt);
      if (Number.isFinite(fetchedAtMs)) {
        lastAttemptAtRef.current = Math.max(lastAttemptAtRef.current, fetchedAtMs);
      }
    }
  }, []);

  const refreshNikkei = useCallback((options?: { force?: boolean }) => {
    const force = options?.force === true;
    const now = Date.now();
    if (!force && now < failureRef.current.retryAfter) return;
    if (!force && isWorkspaceSeriesFresh(nikkeiRef.current, new Date(now))) return;
    if (inflightRef.current) {
      if (!force) return;
      inflightRef.current.abort();
    }
    const controller = new AbortController();
    inflightRef.current = controller;
    lastAttemptAtRef.current = now;
    if (force || !nikkeiRef.current) setNikkeiLoading(true);
    setNikkeiError(false);
    void loadWorkspaceMarketSeries(WORKSPACE_DEFAULT_INSTRUMENT, controller.signal, true)
      .then((loaded) => {
        if (controller.signal.aborted) return;
        publish(loaded);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted || (caught as Error)?.name === "AbortError") return;
        const count = failureRef.current.count + 1;
        failureRef.current = { count, retryAfter: Date.now() + marketRefreshFailureBackoffMs(count) };
        setNikkeiError(true);
      })
      .finally(() => {
        if (inflightRef.current === controller) {
          inflightRef.current = null;
          setNikkeiLoading(false);
        }
      });
  }, [publish]);

  useEffect(() => {
    let active = true;
    void readCanonicalMarketSeriesEntry(WORKSPACE_DEFAULT_INSTRUMENT, "1d").then((cached) => {
      if (!active) return;
      if (cached?.series.bars.length) publish(cached.series);
      if (!isWorkspaceSeriesFresh(nikkeiRef.current)) refreshNikkei();
    }).catch(() => {
      if (active && !isWorkspaceSeriesFresh(nikkeiRef.current)) refreshNikkei();
    });
    const maybeAutoRefresh = (explicitInteraction = false) => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now < failureRef.current.retryAfter) return;
      const policy = resolveMarketAutoRefreshPolicy(WORKSPACE_DEFAULT_INSTRUMENT, new Date(now));
      const allowClosedRefresh = explicitInteraction && !isWorkspaceSeriesFresh(nikkeiRef.current, new Date(now));
      if (!policy.enabled && !allowClosedRefresh) return;
      if (now - lastAttemptAtRef.current < policy.minimumIntervalMs && !allowClosedRefresh) return;
      refreshNikkei();
    };
    const timer = window.setInterval(() => maybeAutoRefresh(false), AUTO_REFRESH_CHECK_INTERVAL_MS);
    const onFocus = () => maybeAutoRefresh(true);
    const onVisibility = () => { if (document.visibilityState === "visible") maybeAutoRefresh(true); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      inflightRef.current?.abort();
      inflightRef.current = null;
    };
  }, [publish, refreshNikkei]);

  useEffect(() => {
    let disposed = false;
    let request = 0;
    let upgrade: AbortController | null = null;
    let portableSynced = false;
    const refresh = () => {
      const current = ++request;
      upgrade?.abort();
      const controller = new AbortController();
      upgrade = controller;
      void readValidatedCycles().then(async (value) => {
        if (!disposed && request === current) {
          setValidatedCycleRecords(value);
          setValidatedCyclesError(false);
          setValidatedCyclesReady(true);
          for (const record of value) {
            if (record.series?.bars.length) publish(record.series);
          }
        }
        if (!portableSynced) {
          portableSynced = true;
          void syncPortableValidatedCycles().catch(() => {});
        }
        for (const record of value) {
          if (disposed || request !== current || controller.signal.aborted) return;
          if (validatedCycleRulesMatch(record, CYCLE_POSITION_OVERLAY_OPTIONS)) continue;
          const preview = await requestValidatedCyclePreview(record, CYCLE_POSITION_OVERLAY_OPTIONS, controller.signal);
          if (disposed || request !== current || controller.signal.aborted) return;
          const updated = await promoteValidatedCycleRules(record, CYCLE_POSITION_OVERLAY_OPTIONS, preview);
          if (!updated && request === current) { refresh(); return; }
        }
      }).catch(() => {
        if (!disposed && request === current) {
          setValidatedCyclesError(true);
          setValidatedCyclesReady(true);
        }
      });
    };
    refresh();
    const unsubscribe = subscribeValidatedCycles(refresh);
    return () => { disposed = true; upgrade?.abort(); unsubscribe(); };
  }, [publish]);

  const setSavedBacktestsCache = useCallback(
    (records: SavedBacktestRecord[], folders?: SavedBacktestFolder[]) => {
      setSavedBacktests(records);
      if (folders !== undefined) setSavedBacktestFolders(folders);
      savedBacktestsReadyRef.current = true;
      setSavedBacktestsReady(true);
      setSavedBacktestsError(false);
    },
    [],
  );

  const refreshSavedBacktests = useCallback(
    async (options?: { force?: boolean; signal?: AbortSignal }) => {
      const force = options?.force === true;
      if (!force && savedBacktestsReadyRef.current) return;
      if (!force && savedBacktestsInflightRef.current) {
        return savedBacktestsInflightRef.current;
      }
      setSavedBacktestsLoading(true);
      setSavedBacktestsError(false);
      let task!: Promise<void>;
      task = (async () => {
        try {
          const response = await fetch("/api/saved-backtests", {
            signal: options?.signal,
            cache: "no-store",
          });
          const payload = (await response.json()) as {
            savedBacktests?: SavedBacktestRecord[];
            savedBacktestFolders?: SavedBacktestFolder[];
          };
          if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
          if (!options?.signal?.aborted) {
            setSavedBacktests(payload.savedBacktests ?? []);
            setSavedBacktestFolders(payload.savedBacktestFolders ?? []);
            savedBacktestsReadyRef.current = true;
            setSavedBacktestsReady(true);
          }
        } catch (error) {
          if ((error as Error).name !== "AbortError") {
            setSavedBacktestsError(true);
            setSavedBacktestsReady(true);
          }
        } finally {
          if (!options?.signal?.aborted) setSavedBacktestsLoading(false);
          if (savedBacktestsInflightRef.current === task) {
            savedBacktestsInflightRef.current = null;
          }
        }
      })();
      savedBacktestsInflightRef.current = task;
      return task;
    },
    [],
  );

  const validatedCycles = useMemo<WorkspaceValidatedCyclesState>(() => ({
    records: validatedCycleRecords,
    error: validatedCyclesError,
    ready: validatedCyclesReady,
    upgrading: validatedCycleRecords.some(
      (record) => !validatedCycleRulesMatch(record, CYCLE_POSITION_OVERLAY_OPTIONS),
    ),
  }), [validatedCycleRecords, validatedCyclesError, validatedCyclesReady]);

  const completedNikkei = useMemo(
    () => (nikkei ? completedContextSeries(nikkei) : null),
    [nikkei],
  );
  const value = useMemo(() => ({
    series, nikkei, completedNikkei, nikkeiLoading, nikkeiError, auxiliary, auxiliaryLoading,
    validatedCycles, savedBacktests, savedBacktestFolders, savedBacktestsReady,
    savedBacktestsLoading, savedBacktestsError,
    publish, refreshNikkei, reloadAuxiliary, refreshSavedBacktests, setSavedBacktestsCache,
  }), [
    series, nikkei, completedNikkei, nikkeiLoading, nikkeiError, auxiliary, auxiliaryLoading,
    validatedCycles, savedBacktests, savedBacktestFolders, savedBacktestsReady,
    savedBacktestsLoading, savedBacktestsError,
    publish, refreshNikkei, reloadAuxiliary, refreshSavedBacktests, setSavedBacktestsCache,
  ]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useWorkspaceMarket = () => useContext(Context);
export function useV5OptContext(bars: readonly MarketBar[] | undefined) {
  const { auxiliary } = useWorkspaceMarket();
  return useMemo(() => {
    if (!bars?.length || !auxiliary) return { observations: [], error: false };
    try { return { observations: buildV5OptContext(bars, auxiliary), error: false }; }
    catch { return { observations: [], error: true }; }
  }, [bars, auxiliary]);
}
export function useNikkeiCloseTargetChart(
  visibleBars: readonly MarketBar[],
  fallbackBars: readonly MarketBar[] | undefined,
  { useSharedHistory = true }: { useSharedHistory?: boolean } = {},
) {
  const { completedNikkei } = useWorkspaceMarket();
  const history = useSharedHistory && fallbackBars && completedNikkei
    ? completedNikkei.bars
    : fallbackBars;
  const { observations } = useV5OptContext(history);
  const areas = useMemo(
    () => buildV5OptChartAreas(observations, visibleBars.map(bar => bar.time), "target"),
    [observations, visibleBars],
  );
  return { observations, areas };
}
export function PublishWorkspaceSeries({ series }: { series: MarketSeries | null }) {
  const { publish } = useWorkspaceMarket();
  useEffect(() => { if (series) publish(series); }, [publish, series]);
  return null;
}
