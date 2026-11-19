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
import { buildV5OptContext } from "@/lib/analysis/v5-opt-context";
import type { MarketBar } from "@/lib/market/types";

const AUTO_REFRESH_CHECK_INTERVAL_MS = 60 * 1_000;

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

  const reloadAuxiliary = useCallback(() => {
    setAuxiliaryLoading(true);
    setAuxiliaryRevision(value => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/trend-auxiliary", { signal: controller.signal, cache: "no-cache" })
      .then(async response => {
        if (!response.ok) throw new Error("Trend auxiliary data unavailable");
        const value = await response.json() as TrendAuxiliary;
        if (value.metadata?.model !== "trend-auxiliary-snapshot-v1" || !Array.isArray(value.credit))
          throw new Error("Invalid trend auxiliary data");
        if (!controller.signal.aborted) setAuxiliary(value);
      }).catch(() => {
        if (!controller.signal.aborted) setAuxiliary(null);
      }).finally(() => {
        if (!controller.signal.aborted) setAuxiliaryLoading(false);
      });
    return () => controller.abort();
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
export function PublishWorkspaceSeries({ series }: { series: MarketSeries | null }) {
  const { publish } = useWorkspaceMarket();
  useEffect(() => { if (series) publish(series); }, [publish, series]);
  return null;
}
