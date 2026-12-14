import { useCallback, useEffect } from "react";
import {
  INDICATOR_PREFERENCES_STORAGE_KEY, parseIndicatorWorkspacePreferences,
} from "@/lib/analysis/indicator-registry";
import {
  SCREENING_VALIDATION_MODES, type ScreeningDateWindow, type ScreeningValidationMode,
} from "@/lib/analysis/screening-validation";
import { readLatestScreeningResult } from "@/lib/analysis/screening-result-cache";
import { savedBacktestInstrumentKey } from "@/lib/analysis/saved-backtests";
import type { MarketInstrument } from "@/lib/market/types";
import { refreshShortcutMarketInstrument } from "@/lib/market/shortcut-refresh";
import { canonicalMarketInstrumentKey } from "@/lib/market/canonical";
import {
  canonicalizeSearchQuery, SCREENING_PREFERENCES_STORAGE_KEY, SHORTCUT_REFRESH_COOLDOWN_MS,
  INTRADAY_INTERVAL,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";

export function useResearchEffects(
  researchState: ReturnType<typeof useResearchState>,
) {
  const {
    query, setSearchResults, setSearching, searchContainerRef, openIndicatorCategory,
    indicatorMenusRef, setOpenIndicatorCategory, screeningAbortRef, shortcutBatchAbortRef,
    shortcutRefreshAbortRef, shortcutRefreshCooldownTimerRef, setFocusedIndicator,
    setVisibleIndicatorIds, setFavoriteIndicatorIds, setIndicatorSettings,
    setIndicatorPreferencesReady, indicatorPreferencesReady, focusedIndicator,
    visibleIndicatorIds, favoriteIndicatorIds, indicatorSettings, setScreeningValidationMode,
    setScreeningMultiRanges, setScreeningPreferencesReady, screeningPreferencesReady,
    screeningValidationMode, screeningMultiRanges, series, screening, researchInterval,
    screeningCacheRestoreKeyRef, setScreenResults, setCombinationResults,
    setScreenResultsObjective, setValidationReport, setScreenProgress, setScreeningError,
    screenProgressRef, screenProgress, sharedMarket, savedBacktests, setShortcutRefreshCoolingDown,
    setShortcutRefreshProgress, refreshingSavedMarkets, shortcutRefreshCoolingDown,
    reloadTrendRiskInputs, primaryBackoffRef, automaticRefreshBackoffRef, setRefreshVersion,
    instrument, setRefreshingSavedMarkets, refreshedShortcutMarketsRef,
    setRefreshedShortcutMarkets, shortcutRefreshRequestVersion,
    handledShortcutRefreshRequestVersionRef,
  } = researchState;
  useEffect(() => {
    const controller = new AbortController();
    const normalizedQuery = canonicalizeSearchQuery(query);
    if (normalizedQuery.length < 1) {
      setSearchResults([]);
      setSearching(false);
      return () => controller.abort();
    }
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(normalizedQuery)}`,
          { signal: controller.signal },
        );
        const payload = (await response.json()) as {
          results?: MarketInstrument[];
        };
        setSearchResults(payload.results ?? []);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setSearchResults([]);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, setSearchResults, setSearching]);

  useEffect(() => {
    const closeSearch = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchResults([]);
      }
    };
    document.addEventListener("mousedown", closeSearch);
    return () => document.removeEventListener("mousedown", closeSearch);
  }, [searchContainerRef, setSearchResults]);

  useEffect(() => {
    if (!openIndicatorCategory) return;

    const closeIndicatorMenu = (event: MouseEvent) => {
      if (
        indicatorMenusRef.current &&
        !indicatorMenusRef.current.contains(event.target as Node)
      ) {
        setOpenIndicatorCategory(null);
      }
    };
    const closeIndicatorMenuOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndicatorCategory(null);
    };

    document.addEventListener("mousedown", closeIndicatorMenu);
    document.addEventListener("keydown", closeIndicatorMenuOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeIndicatorMenu);
      document.removeEventListener("keydown", closeIndicatorMenuOnEscape);
    };
  }, [indicatorMenusRef, openIndicatorCategory, setOpenIndicatorCategory]);

  useEffect(
    () => () => {
      screeningAbortRef.current?.abort();
      shortcutBatchAbortRef.current?.abort();
      shortcutRefreshAbortRef.current?.abort();
      if (shortcutRefreshCooldownTimerRef.current !== null) {
        window.clearTimeout(shortcutRefreshCooldownTimerRef.current);
      }
    },
    [
      screeningAbortRef,
      shortcutBatchAbortRef,
      shortcutRefreshAbortRef,
      shortcutRefreshCooldownTimerRef,
    ],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(
          INDICATOR_PREFERENCES_STORAGE_KEY,
        );
        if (stored) {
          const preferences = parseIndicatorWorkspacePreferences(
            JSON.parse(stored) as unknown,
          );
          if (preferences) {
            setFocusedIndicator(preferences.focusedIndicator);
            setVisibleIndicatorIds(preferences.visibleIndicatorIds);
            setFavoriteIndicatorIds(preferences.favoriteIndicatorIds);
            setIndicatorSettings(preferences.settings);
          } else {
            window.localStorage.removeItem(INDICATOR_PREFERENCES_STORAGE_KEY);
          }
        }
      } catch {
        // Indicator preferences remain at safe defaults when storage is blocked.
      } finally {
        setIndicatorPreferencesReady(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    setFavoriteIndicatorIds,
    setFocusedIndicator,
    setIndicatorPreferencesReady,
    setIndicatorSettings,
    setVisibleIndicatorIds,
  ]);

  useEffect(() => {
    if (!indicatorPreferencesReady) return;
    try {
      window.localStorage.setItem(
        INDICATOR_PREFERENCES_STORAGE_KEY,
        JSON.stringify({
          focusedIndicator,
          visibleIndicatorIds,
          favoriteIndicatorIds,
          settings: indicatorSettings,
        }),
      );
    } catch {
      // Indicator preferences remain available for the current page session.
    }
  }, [
    focusedIndicator,
    favoriteIndicatorIds,
    indicatorPreferencesReady,
    indicatorSettings,
    visibleIndicatorIds,
  ]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(
        SCREENING_PREFERENCES_STORAGE_KEY,
      );
      if (stored) {
        const parsed = JSON.parse(stored) as {
          mode?: unknown;
          ranges?: unknown;
        };
        if (
          typeof parsed.mode === "string" &&
          SCREENING_VALIDATION_MODES.includes(
            parsed.mode as ScreeningValidationMode,
          )
        ) {
          setScreeningValidationMode(parsed.mode as ScreeningValidationMode);
        }
        if (
          Array.isArray(parsed.ranges) &&
          parsed.ranges.length >= 2 &&
          parsed.ranges.every(
            (range) =>
              typeof range === "object" &&
              range !== null &&
              typeof (range as ScreeningDateWindow).startTime === "string" &&
              typeof (range as ScreeningDateWindow).endTime === "string",
          )
        ) {
          setScreeningMultiRanges(
            (parsed.ranges as ScreeningDateWindow[]).map((range) => ({
              ...range,
            })),
          );
        }
      }
    } catch {
      // Screening preferences remain at safe defaults when storage is blocked.
    } finally {
      setScreeningPreferencesReady(true);
    }
  }, [setScreeningMultiRanges, setScreeningPreferencesReady, setScreeningValidationMode]);

  useEffect(() => {
    if (!screeningPreferencesReady) return;
    try {
      window.localStorage.setItem(
        SCREENING_PREFERENCES_STORAGE_KEY,
        JSON.stringify({
          mode: screeningValidationMode,
          ranges: screeningMultiRanges,
        }),
      );
    } catch {
      // Screening preferences remain available for the current page session.
    }
  }, [
    screeningMultiRanges,
    screeningPreferencesReady,
    screeningValidationMode,
  ]);

  useEffect(() => {
    if (!series?.bars.length || screening) return;
    const instrumentKey = canonicalMarketInstrumentKey(series.instrument);
    const restoreKey = `${instrumentKey}:${researchInterval}`;
    if (screeningCacheRestoreKeyRef.current === restoreKey) return;
    screeningCacheRestoreKeyRef.current = restoreKey;
    let cancelled = false;
    void readLatestScreeningResult().then((cached) => {
      if (
        cancelled ||
        !cached ||
        cached.instrumentKey !== instrumentKey ||
        cached.interval !== researchInterval ||
        !Array.isArray(cached.singleResults) ||
        !Array.isArray(cached.combinationResults)
      ) {
        return;
      }
      setScreenResults(cached.singleResults);
      setCombinationResults(cached.combinationResults);
      setScreenResultsObjective(cached.objective);
      setValidationReport(cached.validationReport);
      setScreenProgress(cached.progress);
      setScreeningError("");
    });
    return () => {
      cancelled = true;
    };
  }, [
    researchInterval,
    screening,
    screeningCacheRestoreKeyRef,
    series,
    setCombinationResults,
    setScreenProgress,
    setScreenResults,
    setScreenResultsObjective,
    setScreeningError,
    setValidationReport,
  ]);

  useEffect(() => {
    screenProgressRef.current = screenProgress;
  }, [screenProgress, screenProgressRef]);

  const { refreshSavedBacktests } = sharedMarket;
  useEffect(() => {
    void refreshSavedBacktests();
  }, [refreshSavedBacktests]);
  const loadSavedBacktests = useCallback(() => refreshSavedBacktests(true), [refreshSavedBacktests]);

  const startShortcutRefreshCooldown = useCallback(() => {
    if (shortcutRefreshCooldownTimerRef.current !== null) {
      window.clearTimeout(shortcutRefreshCooldownTimerRef.current);
    }
    setShortcutRefreshCoolingDown(true);
    shortcutRefreshCooldownTimerRef.current = window.setTimeout(() => {
      shortcutRefreshCooldownTimerRef.current = null;
      setShortcutRefreshCoolingDown(false);
      setShortcutRefreshProgress(null);
    }, SHORTCUT_REFRESH_COOLDOWN_MS);
  }, [
    setShortcutRefreshCoolingDown,
    setShortcutRefreshProgress,
    shortcutRefreshCooldownTimerRef,
  ]);

  const startSavedMarketRefresh = useCallback((refreshActive: boolean) => {
    if (
      refreshingSavedMarkets ||
      shortcutRefreshCoolingDown ||
      shortcutRefreshAbortRef.current !== null ||
      shortcutRefreshCooldownTimerRef.current !== null
    ) {
      return false;
    }
    reloadTrendRiskInputs();
    if (refreshActive) {
      primaryBackoffRef.current = {
        instrumentKey: "",
        failures: 0,
        retryAfter: 0,
      };
      automaticRefreshBackoffRef.current = {
        failures: 0,
        retryAfter: 0,
      };
      setRefreshVersion((value) => value + 1);
    }
    const controller = new AbortController();
    shortcutRefreshAbortRef.current = controller;
    const activeKey = savedBacktestInstrumentKey(
      series?.instrument ?? instrument,
    );
    const instruments = new Map<string, MarketInstrument>();
    for (const saved of savedBacktests) {
      const key = savedBacktestInstrumentKey(saved.instrument);
      if (key !== activeKey && !instruments.has(key)) {
        instruments.set(key, saved.instrument);
      }
    }
    if (instruments.size === 0) {
      shortcutRefreshAbortRef.current = null;
      setRefreshingSavedMarkets(false);
      setShortcutRefreshProgress({
        completed: 0,
        total: 0,
        updated: 0,
        retained: 0,
      });
      startShortcutRefreshCooldown();
      return true;
    }
    setRefreshingSavedMarkets(true);
    setShortcutRefreshProgress({
      completed: 0,
      total: instruments.size,
      updated: 0,
      retained: 0,
    });
    void (async () => {
      for (const [key, savedInstrument] of instruments) {
        if (controller.signal.aborted) return;
        let updated = false;
        try {
          const result = await refreshShortcutMarketInstrument(
            savedInstrument,
            {
              signal: controller.signal,
              previousTemporaryQuote:
                refreshedShortcutMarketsRef.current.get(key)
                  ?.temporaryQuote ?? null,
            },
          );
          if (controller.signal.aborted) return;
          if (result) {
            updated = result.status !== "retained";
            refreshedShortcutMarketsRef.current = new Map(
              refreshedShortcutMarketsRef.current,
            ).set(key, result);
            setRefreshedShortcutMarkets(
              new Map(refreshedShortcutMarketsRef.current),
            );
          }
        } catch (error) {
          if ((error as Error).name === "AbortError") throw error;
        } finally {
          if (!controller.signal.aborted) {
            setShortcutRefreshProgress((current) => ({
              completed: (current?.completed ?? 0) + 1,
              total: current?.total ?? instruments.size,
              updated: (current?.updated ?? 0) + Number(updated),
              retained:
                (current?.retained ?? 0) + Number(!updated),
            }));
          }
        }
      }
    })()
      .catch((error) => {
        if ((error as Error).name !== "AbortError") {
          console.error("Shortcut market refresh failed", {
            message:
              error instanceof Error ? error.message : "Unknown error",
          });
        }
      })
      .finally(() => {
        if (shortcutRefreshAbortRef.current === controller) {
          shortcutRefreshAbortRef.current = null;
          setRefreshingSavedMarkets(false);
          startShortcutRefreshCooldown();
        }
      });
    return true;
  }, [
    automaticRefreshBackoffRef,
    instrument,
    primaryBackoffRef,
    refreshedShortcutMarketsRef,
    refreshingSavedMarkets,
    reloadTrendRiskInputs,
    savedBacktests,
    series,
    setRefreshVersion,
    setRefreshedShortcutMarkets,
    setRefreshingSavedMarkets,
    setShortcutRefreshProgress,
    shortcutRefreshAbortRef,
    shortcutRefreshCooldownTimerRef,
    shortcutRefreshCoolingDown,
    startShortcutRefreshCooldown,
  ]);

  const requestImmediateMarketRefresh = useCallback(() => {
    if (researchInterval === INTRADAY_INTERVAL) {
      reloadTrendRiskInputs();
      primaryBackoffRef.current = {
        instrumentKey: "",
        failures: 0,
        retryAfter: 0,
      };
      automaticRefreshBackoffRef.current = {
        failures: 0,
        retryAfter: 0,
      };
      setRefreshVersion((value) => value + 1);
      return;
    }
    startSavedMarketRefresh(true);
  }, [
    automaticRefreshBackoffRef,
    primaryBackoffRef,
    reloadTrendRiskInputs,
    researchInterval,
    setRefreshVersion,
    startSavedMarketRefresh,
  ]);

  useEffect(() => {
    if (
      shortcutRefreshRequestVersion === 0 ||
      shortcutRefreshRequestVersion <=
        handledShortcutRefreshRequestVersionRef.current
    ) {
      return;
    }
    if (startSavedMarketRefresh(false)) {
      handledShortcutRefreshRequestVersionRef.current =
        shortcutRefreshRequestVersion;
    }
  }, [
    handledShortcutRefreshRequestVersionRef,
    shortcutRefreshRequestVersion,
    startSavedMarketRefresh,
  ]);

  return {
    loadSavedBacktests, requestImmediateMarketRefresh,
  };
}
