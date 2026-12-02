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
import { buildV5OptChartAreas } from "@/lib/analysis/context-chart";
import { completedContextSeries } from "@/lib/analysis/market-context";
import { buildV5OptContext } from "@/lib/analysis/v5-opt-context";
import { setLiveSkewAndIgCreditObservations } from "@/lib/analysis/vol-derivatives-risk";
import type { MarketBar } from "@/lib/market/types";

const AUTO_REFRESH_CHECK_INTERVAL_MS = 60 * 1_000;
const AUXILIARY_REFRESH_INTERVAL_MS = 15 * 60_000;
const AUXILIARY_RISK_CACHE_KEY = "quantscope.trend-auxiliary-risk.v1";

function readCachedAuxiliaryRisk(): TrendAuxiliary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUXILIARY_RISK_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TrendAuxiliary>;
    if (
      parsed?.metadata?.model !== "trend-auxiliary-snapshot-v1" ||
      !Array.isArray(parsed.vix) ||
      !Array.isArray(parsed.credit)
    ) {
      return null;
    }
    return {
      metadata: parsed.metadata,
      breadth: [],
      vi: [],
      rates: [],
      vix: parsed.vix,
      credit: parsed.credit,
      ...(Array.isArray(parsed.vvix) ? { vvix: parsed.vvix } : {}),
      ...(Array.isArray(parsed.vix3m) ? { vix3m: parsed.vix3m } : {}),
      ...(Array.isArray(parsed.skew) ? { skew: parsed.skew } : {}),
      ...(Array.isArray(parsed.igCredit) ? { igCredit: parsed.igCredit } : {}),
      ...(Array.isArray(parsed.move) ? { move: parsed.move } : {}),
    };
  } catch {
    return null;
  }
}

function writeCachedAuxiliaryRisk(value: TrendAuxiliary): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      AUXILIARY_RISK_CACHE_KEY,
      JSON.stringify({
        metadata: value.metadata,
        vix: value.vix,
        credit: value.credit,
        ...(Array.isArray(value.vvix) ? { vvix: value.vvix } : {}),
        ...(Array.isArray(value.vix3m) ? { vix3m: value.vix3m } : {}),
        ...(Array.isArray(value.skew) ? { skew: value.skew } : {}),
        ...(Array.isArray(value.igCredit) ? { igCredit: value.igCredit } : {}),
        ...(Array.isArray(value.move) ? { move: value.move } : {}),
      }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

const Context = createContext<{
  series: MarketSeries | null; nikkei: MarketSeries | null;
  nikkeiLoading: boolean; nikkeiError: boolean;
  auxiliary: TrendAuxiliary | null; auxiliaryLoading: boolean;
  publish: (series: MarketSeries) => void;
  refreshNikkei: (options?: { force?: boolean }) => void;
  reloadAuxiliary: () => void;
}>({
  series: null, nikkei: null, nikkeiLoading: false, nikkeiError: false,
  auxiliary: null, auxiliaryLoading: false,
  publish: () => {}, refreshNikkei: () => {}, reloadAuxiliary: () => {},
});

export function WorkspaceMarketProvider({ children }: { children: ReactNode }) {
  const [series, setSeries] = useState<MarketSeries | null>(null);
  const [nikkei, setNikkei] = useState<MarketSeries | null>(null);
  const [nikkeiLoading, setNikkeiLoading] = useState(false);
  const [nikkeiError, setNikkeiError] = useState(false);
  const [auxiliary, setAuxiliary] = useState<TrendAuxiliary | null>(null);
  const [auxiliaryLoading, setAuxiliaryLoading] = useState(true);
  const [auxiliaryRevision, setAuxiliaryRevision] = useState(0);
  const nikkeiRef = useRef<MarketSeries | null>(null);
  const inflightRef = useRef<AbortController | null>(null);
  const lastAttemptAtRef = useRef(0);
  const failureRef = useRef({ count: 0, retryAfter: 0 });

  useEffect(() => {
    nikkeiRef.current = nikkei;
  }, [nikkei]);

  const reloadAuxiliary = useCallback(() => setAuxiliaryRevision(value => value + 1), []);

  useEffect(() => {
    let controller: AbortController | null = null;
    let attemptedAt = 0;
    const cachedRisk = readCachedAuxiliaryRisk();
    if (cachedRisk) {
      setLiveSkewAndIgCreditObservations(cachedRisk.skew, cachedRisk.igCredit, cachedRisk.vvix);
      setAuxiliary(current => current ?? cachedRisk);
    }
    const refresh = (force = false) => {
      if (controller || (!force && Date.now() - attemptedAt < AUXILIARY_REFRESH_INTERVAL_MS)) return;
      const request = new AbortController();
      controller = request;
      attemptedAt = Date.now();
      setAuxiliaryLoading(true);
      void fetch(force ? "/api/trend-auxiliary?refresh=1" : "/api/trend-auxiliary", {
        signal: request.signal, cache: "no-store",
      })
      .then(async response => {
        if (!response.ok) throw new Error("Trend auxiliary data unavailable");
        const value = await response.json() as TrendAuxiliary;
        if (value.metadata?.model !== "trend-auxiliary-snapshot-v1" || !Array.isArray(value.credit))
          throw new Error("Invalid trend auxiliary data");
        if (!request.signal.aborted) {
          setLiveSkewAndIgCreditObservations(value.skew, value.igCredit, value.vvix);
          writeCachedAuxiliaryRisk(value);
          setAuxiliary(value);
        }
      }).catch((error: unknown) => {
        if (!request.signal.aborted) console.warn("Trend auxiliary refresh failed", error);
      }).finally(() => {
        controller = null;
        if (!request.signal.aborted) setAuxiliaryLoading(false);
      });
    };
    const refreshVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    refresh(auxiliaryRevision > 0);
    const timer = window.setInterval(refreshVisible, AUTO_REFRESH_CHECK_INTERVAL_MS);
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    return () => {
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

  const value = useMemo(() => ({
    series, nikkei, nikkeiLoading, nikkeiError, auxiliary, auxiliaryLoading,
    publish, refreshNikkei, reloadAuxiliary,
  }), [series, nikkei, nikkeiLoading, nikkeiError, auxiliary, auxiliaryLoading, publish, refreshNikkei, reloadAuxiliary]);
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
  const { nikkei } = useWorkspaceMarket();
  const sharedSeries = useSharedHistory && fallbackBars ? nikkei : null;
  const history = useMemo(
    () => sharedSeries ? completedContextSeries(sharedSeries).bars : fallbackBars,
    [sharedSeries, fallbackBars],
  );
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
