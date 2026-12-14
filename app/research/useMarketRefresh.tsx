import { useCallback, useEffect } from "react";
import {
  resolveTradingSessionRange, resolveTrailingTradingSessionRange,
} from "@/lib/analysis/screening-validation";
import { fingerprintMarketSeries } from "@/lib/analysis/screening-runs";
import { savedBacktestInstrumentKey } from "@/lib/analysis/saved-backtests";
import type {
  MarketInstrument, MarketReferenceSeries, MarketSeries, MarketTemporaryQuote,
} from "@/lib/market/types";
import { DAILY_HISTORY_LIMIT } from "@/lib/market/history";
import { supplementNikkeiMissingBars } from "@/lib/market/nikkei-freshness";
import {
  mergeCanonicalMarketSeries, mergePreferredTemporaryQuote, selectCanonicalFallbackSeries,
  temporaryQuoteFromMarketSeries, type CanonicalFallbackCandidate,
} from "@/lib/market/series";
import {
  canonicalSeriesNeedsFullHistoryReplacement, resolveCanonicalMarketProfile,
  type CanonicalMarketSourceDefinition,
} from "@/lib/market/canonical";
import {
  readCanonicalMarketSeriesEntry, readMarketSourceHealth, recordMarketSourceAttempt,
  writeCanonicalMarketSeries, writeMarketReferenceSnapshot, writeMarketSourceSnapshot,
} from "@/lib/market/canonical-cache";
import { readCachedMarketSeriesEntry } from "@/lib/market/client-cache";
import {
  measureMarketReferenceQuality, measureMarketSeriesQuality, missingPublishedVolumeRepairKey,
} from "@/lib/market/quality";
import {
  INTRADAY_MARKET_REFRESH_INTERVAL_MS, marketRefreshFailureBackoffMs,
  resolveMarketAutoRefreshPolicy, UNKNOWN_MARKET_REFRESH_INTERVAL_MS,
} from "@/lib/market/session";
import {
  orderMarketRecoveryDefinitions, selectMarketSourceByRollingHealth,
} from "@/lib/market/source-health";
import {
  DAILY_INTERVAL, INTRADAY_HISTORY_LIMIT, isMarketReferenceSeries, isMarketSeries,
  INTRADAY_INTERVAL, BACKUP_SOURCE_AUDIT_INTERVAL_MS, AUTO_REFRESH_POLICY_CHECK_INTERVAL_MS,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";

// Persist audit/credential cooldowns across workspace tab switches so returning
// to Research does not repeatedly re-audit slow/unconfigured backup providers.
const sharedAuditedHistoryKeys = new Set<string>();
const sharedLatestAuditAtByKey = new Map<string, number>();
const sharedCredentialRetryAfter = new Map<string, number>();

export function useMarketRefresh(
  researchState: ReturnType<typeof useResearchState>,
) {
  const {
    temporaryQuoteRef, setTemporaryQuote, automaticRefreshBackoffRef,
    lastMarketRefreshAttemptAtRef, setLoading, setErrorCode, instrument, researchInterval,
    primaryBackoffRef, canonicalSeriesRef, marketSeriesRef, currentSeriesKeyRef,
    latestSeriesDateRef, volumeRepairAttemptKeyRef, setSeries, sharedRangeRef,
    sharedRangeSessionsRef, setStartDate, setEndDate, setSampleValidationPeriods,
    cachedSeriesActiveRef, setCachedPreviewAt, setSourceHealth, credentialAuditRetryAfterRef,
    sourceHistoryAuditKeyRef, latestSourceAuditAtRef, refreshVersion, setRefreshVersion,
    setShortcutRefreshRequestVersion,
  } = researchState;
  const applyTemporaryQuote = useCallback(
    (quote: MarketTemporaryQuote | null) => {
      temporaryQuoteRef.current = quote;
      setTemporaryQuote(quote);
    },
    [setTemporaryQuote, temporaryQuoteRef],
  );
  const markMarketRefreshSuccess = useCallback(() => {
    automaticRefreshBackoffRef.current = {
      failures: 0,
      retryAfter: 0,
    };
  }, [automaticRefreshBackoffRef]);
  const markMarketRefreshFailure = useCallback(() => {
    const failures = Math.min(
      automaticRefreshBackoffRef.current.failures + 1,
      3,
    );
    automaticRefreshBackoffRef.current = {
      failures,
      retryAfter:
        Date.now() + marketRefreshFailureBackoffMs(failures),
    };
  }, [automaticRefreshBackoffRef]);

  const fetchMarket = useCallback(
    async (signal: AbortSignal) => {
      lastMarketRefreshAttemptAtRef.current = Date.now();
      setLoading(true);
      setErrorCode("");
      const profile = resolveCanonicalMarketProfile(instrument);
      const profileBackoffKey = `${profile.key}:${researchInterval}`;
      const sourceHealthKey =
        researchInterval === DAILY_INTERVAL
          ? profile.key
          : `${profile.key}:${researchInterval}`;
      if (
        primaryBackoffRef.current.instrumentKey !== profileBackoffKey
      ) {
        primaryBackoffRef.current = {
          instrumentKey: profileBackoffKey,
          failures: 0,
          retryAfter: 0,
        };
      }
      const seriesKey = `${profile.key}:${researchInterval}`;
      const seriesLimit =
        researchInterval === DAILY_INTERVAL
          ? DAILY_HISTORY_LIMIT
          : INTRADAY_HISTORY_LIMIT;
      const loadSeries = async (
        requestInstrument: MarketInstrument,
        mode: "history" | "latest",
        limit: number,
        audit = false,
      ) => {
        const params = new URLSearchParams({
          secid: requestInstrument.secid,
          code: requestInstrument.code,
          name: requestInstrument.name,
          exchange: requestInstrument.exchange,
          provider: requestInstrument.provider,
          assetType: requestInstrument.assetType,
          interval: researchInterval,
          limit: String(limit),
          mode,
          strictProvider: "1",
        });
        if (audit) params.set("audit", "1");
        const response = await fetch(`/api/market?${params}`, {
          signal,
          cache: mode === "latest" ? "no-store" : "no-cache",
        });
        const payload = (await response.json()) as MarketSeries & {
          error?: string;
        };
        if (!response.ok || payload.error) {
          throw new Error(payload.error || "UNKNOWN");
        }
        return payload;
      };
      const loadReference = async (
        mode: "history" | "latest",
        limit: number,
      ) => {
        const params = new URLSearchParams({
          provider: "fred",
          code: "N225",
          mode,
          limit: String(limit),
          audit: "1",
        });
        const response = await fetch(`/api/market/reference?${params}`, {
          signal,
          cache: mode === "latest" ? "no-store" : "default",
        });
        const payload = (await response.json()) as MarketReferenceSeries & {
          error?: string;
        };
        if (
          !response.ok ||
          payload.error ||
          !isMarketReferenceSeries(payload)
        ) {
          throw new Error(payload.error || "UNKNOWN");
        }
        return payload;
      };

      try {
        let currentSeries = isMarketSeries(canonicalSeriesRef.current)
          ? canonicalSeriesRef.current
          : null;
        if (
          currentSeries &&
          (savedBacktestInstrumentKey(currentSeries.instrument) !==
            profile.key ||
            currentSeries.interval !== researchInterval)
        ) {
          currentSeries = null;
        }
        if (currentSeries === null && marketSeriesRef.current !== null) {
          marketSeriesRef.current = null;
          canonicalSeriesRef.current = null;
          currentSeriesKeyRef.current = "";
          latestSeriesDateRef.current = "";
        }
        const missingVolumeKeyFor = (targetSeries: MarketSeries | null) => {
          if (!targetSeries) return "";
          const missingDates = missingPublishedVolumeRepairKey(
            targetSeries.bars,
            undefined,
            targetSeries.latestBarStatus === "complete",
          );
          return missingDates
            ? `${seriesKey}:${targetSeries.source}:${missingDates}`
            : "";
        };
        const initialVolumeRepairAttemptKey = missingVolumeKeyFor(currentSeries);
        let repairsMissingVolume =
          initialVolumeRepairAttemptKey !== "" &&
          volumeRepairAttemptKeyRef.current !== initialVolumeRepairAttemptKey;
        if (repairsMissingVolume) {
          volumeRepairAttemptKeyRef.current = initialVolumeRepairAttemptKey;
        }
        const refreshesLatestOnly =
          currentSeries !== null &&
          currentSeries.bars.length >= 120 &&
          currentSeriesKeyRef.current === seriesKey &&
          !canonicalSeriesNeedsFullHistoryReplacement(
            profile,
            currentSeries,
          ) &&
          !repairsMissingVolume;
        const applyLoadedSeries = (
          payload: MarketSeries,
          canonicalPayload = payload,
        ) => {
          marketSeriesRef.current = payload;
          canonicalSeriesRef.current = canonicalPayload;
          setSeries(payload);

          if (!payload.bars.length) return;
          const sameSeries = currentSeriesKeyRef.current === seriesKey;
          const previousLatestDate = latestSeriesDateRef.current;
          const firstTime = payload.bars[0].time;
          const lastTime = payload.bars[payload.bars.length - 1].time;
          const currentRange = sharedRangeRef.current;
          const followsLatest =
            sameSeries &&
            (!currentRange.endDate ||
              currentRange.endDate === previousLatestDate ||
              currentRange.endDate > lastTime);
          const keepsHistoricalRange =
            sameSeries &&
            !followsLatest &&
            currentRange.startDate >= firstTime &&
            currentRange.endDate <= lastTime;
          const nextRange = keepsHistoricalRange
            ? resolveTradingSessionRange(
                payload.bars,
                currentRange.startDate,
                currentRange.endDate,
              )
            : researchInterval === INTRADAY_INTERVAL
              ? resolveTradingSessionRange(
                  payload.bars,
                  firstTime,
                  lastTime,
                )
              : resolveTrailingTradingSessionRange(
                  payload.bars,
                  sharedRangeSessionsRef.current,
                  lastTime,
                );
          if (nextRange) {
            sharedRangeRef.current = {
              startDate: nextRange.startTime,
              endDate: nextRange.endTime,
            };
            sharedRangeSessionsRef.current = nextRange.sessions;
            setStartDate(nextRange.startTime);
            setEndDate(nextRange.endTime);
            setSampleValidationPeriods([
              { sessions: nextRange.sessions, weight: 100 },
            ]);
          }
          currentSeriesKeyRef.current = seriesKey;
          latestSeriesDateRef.current = lastTime;
        };

        if (!refreshesLatestOnly) {
          let cached = await readCanonicalMarketSeriesEntry(
            profile.primary.instrument,
            researchInterval,
          );
          if (!cached) {
            const legacyCandidates = [
              profile.primary.instrument,
              instrument,
            ].filter(
              (candidate, index, candidates) =>
                candidates.findIndex(
                  (item) =>
                    item.provider === candidate.provider &&
                    item.secid === candidate.secid,
                ) === index,
            );
            for (const candidate of legacyCandidates) {
              const legacy = await readCachedMarketSeriesEntry(
                candidate,
                researchInterval,
              );
              if (
                legacy &&
                legacy.series.bars.length >= 120 &&
                savedBacktestInstrumentKey(legacy.series.instrument) ===
                  profile.key
              ) {
                const migrated =
                  legacy.series.source === profile.primary.provider
                    ? mergeCanonicalMarketSeries(
                        null,
                        legacy.series,
                        seriesLimit,
                        profile,
                      )
                    : {
                        ...legacy.series,
                        instrument: profile.primary.instrument,
                        bars: legacy.series.bars.slice(-seriesLimit),
                      };
                cached = {
                  ...legacy,
                  fingerprint: await fingerprintMarketSeries(migrated),
                  series: migrated,
                };
                await writeCanonicalMarketSeries(migrated, profile);
                break;
              }
            }
          }
          if (signal.aborted) return;
          if (cached) {
            currentSeries = cached.series;
            applyLoadedSeries(cached.series);
            cachedSeriesActiveRef.current = true;
            setCachedPreviewAt(cached.cachedAt);
            setErrorCode("CACHED_PREVIEW");
            const cachedVolumeRepairKey = missingVolumeKeyFor(currentSeries);
            if (
              cachedVolumeRepairKey !== "" &&
              volumeRepairAttemptKeyRef.current !== cachedVolumeRepairKey
            ) {
              volumeRepairAttemptKeyRef.current = cachedVolumeRepairKey;
              repairsMissingVolume = true;
            }
          }
        }

        let knownSourceHealth = await readMarketSourceHealth(sourceHealthKey);
        if (!signal.aborted) setSourceHealth(knownSourceHealth);
        const updateSourceHealth = async () => {
          const health = await readMarketSourceHealth(sourceHealthKey);
          knownSourceHealth = health;
          if (!signal.aborted) setSourceHealth(health);
        };
        const loadTrackedSeries = async (
          definition: CanonicalMarketSourceDefinition & {
            instrument: MarketInstrument;
          },
          mode: "history" | "latest",
          limit: number,
          canonical: MarketSeries | null,
          audit = false,
        ) => {
          const startedAt = performance.now();
          try {
            const source = await loadSeries(
              definition.instrument,
              mode,
              limit,
              audit,
            );
            const latencyMs = performance.now() - startedAt;
            await writeMarketSourceSnapshot(source, profile, mode);
            await recordMarketSourceAttempt({
              instrumentKey: sourceHealthKey,
              provider: definition.provider,
              success: true,
              latencyMs,
              quality: measureMarketSeriesQuality(
                canonical,
                source,
                definition,
                latencyMs,
              ),
            });
            credentialAuditRetryAfterRef.current.delete(
              definition.provider,
            );
            return source;
          } catch (error) {
            if ((error as Error).name !== "AbortError") {
              if (
                definition.networkRoute === "credentialed" &&
                ((error as Error).message === "PROVIDER_CREDENTIAL_INVALID" ||
                  (error as Error).message === "PROVIDER_NOT_CONFIGURED")
              ) {
                const retryAfter = Date.now() + 24 * 60 * 60 * 1_000;
                credentialAuditRetryAfterRef.current.set(
                  definition.provider,
                  retryAfter,
                );
                sharedCredentialRetryAfter.set(definition.provider, retryAfter);
              }
              await recordMarketSourceAttempt({
                instrumentKey: sourceHealthKey,
                provider: definition.provider,
                success: false,
                latencyMs: performance.now() - startedAt,
                errorCode: (error as Error).message || "UNKNOWN",
              });
            }
            throw error;
          }
        };
        const auditBackupSources = async (
          mode: "history" | "latest",
          limit: number,
          canonical: MarketSeries | null,
        ): Promise<{
          candidates: CanonicalFallbackCandidate[];
          quotes: MarketTemporaryQuote[];
        }> => {
          const backupResults = await Promise.all(
            profile.backups
              .filter((definition) => {
                if (definition.networkRoute !== "credentialed") {
                  return true;
                }
                if (
                  instrument.assetType !== "commodity" ||
                  !["fmp", "alltick"].includes(definition.provider)
                ) {
                  return false;
                }
                return (
                  Date.now() >=
                  (credentialAuditRetryAfterRef.current.get(
                    definition.provider,
                  ) ?? 0)
                );
              })
              .map(async (definition) => {
              try {
                const source = await loadTrackedSeries(
                  definition,
                  mode,
                  limit,
                  canonical,
                  true,
                );
                return {
                  definition,
                  source,
                  quote: canonical
                    ? temporaryQuoteFromMarketSeries(
                        source,
                        canonical,
                        profile,
                      )
                    : null,
                };
              } catch (error) {
                if ((error as Error).name === "AbortError") throw error;
                return null;
              }
              }),
          );
          await Promise.all(
            profile.references.map(async (definition) => {
              const startedAt = performance.now();
              try {
                const reference = await loadReference(mode, limit);
                const latencyMs = performance.now() - startedAt;
                await writeMarketReferenceSnapshot(reference, mode);
                await recordMarketSourceAttempt({
                  instrumentKey: sourceHealthKey,
                  provider: definition.provider,
                  success: true,
                  latencyMs,
                  quality: measureMarketReferenceQuality(
                    canonical,
                    reference,
                    definition,
                    latencyMs,
                  ),
                });
              } catch (error) {
                if ((error as Error).name === "AbortError") throw error;
                await recordMarketSourceAttempt({
                  instrumentKey: sourceHealthKey,
                  provider: definition.provider,
                  success: false,
                  latencyMs: performance.now() - startedAt,
                  errorCode: (error as Error).message || "UNKNOWN",
                });
              }
            }),
          );
          await updateSourceHealth();
          const successful = backupResults.filter(
            (
              result,
            ): result is NonNullable<typeof result> => result !== null,
          );
          return {
            candidates: successful.map(({ definition, source }) => ({
              definition,
              series: source,
            })),
            quotes: successful
              .map(({ quote }) => quote)
              .filter(
                (quote): quote is MarketTemporaryQuote => quote !== null,
              )
            .sort(
              (left, right) =>
                right.time.localeCompare(left.time) ||
                right.fetchedAt.localeCompare(left.fetchedAt),
            ),
          };
        };
        const recoverFromBackupSources = async (
          mode: "history" | "latest",
          limit: number,
          canonical: MarketSeries | null,
        ): Promise<{
          promoted: MarketSeries | null;
          quote: MarketTemporaryQuote | null;
        }> => {
          const quotes: MarketTemporaryQuote[] = [];
          const candidates: CanonicalFallbackCandidate[] = [];
          const recoveryDefinitions =
            researchInterval === DAILY_INTERVAL
              ? orderMarketRecoveryDefinitions(profile, knownSourceHealth)
              : [];
          for (const definition of recoveryDefinitions) {
            if (
              definition.networkRoute === "credentialed" &&
              Date.now() <
                Math.max(
                  credentialAuditRetryAfterRef.current.get(
                    definition.provider,
                  ) ?? 0,
                  sharedCredentialRetryAfter.get(definition.provider) ?? 0,
                )
            ) {
              continue;
            }
            if (
              definition.provider === "juhe" &&
              (!canonical || quotes.length > 0)
            ) {
              continue;
            }
            try {
              const source = await loadTrackedSeries(
                definition,
                mode,
                limit,
                canonical,
                true,
              );
              candidates.push({ definition, series: source });
              const quote = canonical
                ? temporaryQuoteFromMarketSeries(
                    source,
                    canonical,
                    profile,
                  )
                : null;
              if (quote) quotes.push(quote);
            } catch (error) {
              if ((error as Error).name === "AbortError") throw error;
            }
          }
          await updateSourceHealth();
          const promoted = selectCanonicalFallbackSeries(
            canonical,
            candidates,
            seriesLimit,
            profile,
          );
          quotes.sort(
            (left, right) =>
              right.time.localeCompare(left.time) ||
              right.fetchedAt.localeCompare(left.fetchedAt),
          );
          return {
            promoted,
            quote: quotes[0] ?? null,
          };
        };

        const needsPrimaryVolumeRepair =
          repairsMissingVolume || missingVolumeKeyFor(currentSeries) !== "";
        const effectiveRefreshesLatestOnly =
          refreshesLatestOnly && !needsPrimaryVolumeRepair;
        const primaryMode = effectiveRefreshesLatestOnly ? "latest" : "history";
        const primaryLimit = effectiveRefreshesLatestOnly ? 5 : seriesLimit;
        const replacesCanonicalHistory = currentSeries
          ? canonicalSeriesNeedsFullHistoryReplacement(
              profile,
              currentSeries,
            )
          : false;
        const initialSourceSelection =
          selectMarketSourceByRollingHealth(
            profile,
            knownSourceHealth,
          );
        const primaryRequiredForRepair =
          needsPrimaryVolumeRepair ||
          replacesCanonicalHistory ||
          (profile.key === "index:N225" &&
            currentSeries !== null &&
            currentSeries.source !== profile.primary.provider);
        const rollingHealthSkipsPrimary =
          researchInterval === DAILY_INTERVAL &&
          !primaryRequiredForRepair &&
          initialSourceSelection.configuredPrimaryDegraded &&
          !initialSourceSelection.shouldProbeConfiguredPrimary;
        if (
          Date.now() < primaryBackoffRef.current.retryAfter ||
          rollingHealthSkipsPrimary
        ) {
          const backup = await recoverFromBackupSources(
            currentSeries && !replacesCanonicalHistory
              ? "latest"
              : "history",
            currentSeries && !replacesCanonicalHistory
              ? 10
              : seriesLimit,
            currentSeries,
          );
          if (backup.promoted) {
            const displayed = mergePreferredTemporaryQuote(
              backup.promoted,
              [backup.quote, temporaryQuoteRef.current],
              seriesLimit,
            );
            applyLoadedSeries(displayed.series, backup.promoted);
            cachedSeriesActiveRef.current = false;
            setCachedPreviewAt(null);
            applyTemporaryQuote(displayed.quote);
            setErrorCode(
              displayed.quote
                ? "PRIMARY_SOURCE_TEMPORARY_QUOTE"
                : "VERIFIED_BACKUP_ACTIVE",
            );
            await writeCanonicalMarketSeries(backup.promoted, profile);
            markMarketRefreshSuccess();
          } else {
            const displayed = currentSeries
              ? mergePreferredTemporaryQuote(
                  currentSeries,
                  [backup.quote, temporaryQuoteRef.current],
                  seriesLimit,
                )
              : null;
            if (displayed && currentSeries) {
              applyLoadedSeries(displayed.series, currentSeries);
            }
            applyTemporaryQuote(displayed?.quote ?? null);
            setErrorCode(
              displayed?.quote
                ? "PRIMARY_SOURCE_TEMPORARY_QUOTE"
                : "PRIMARY_SOURCE_UNAVAILABLE",
            );
            if (backup.quote) {
              markMarketRefreshSuccess();
            } else {
              markMarketRefreshFailure();
            }
          }
          return;
        }
        try {
          const realtimeQuoteDefinition =
            researchInterval === DAILY_INTERVAL
              ? orderMarketRecoveryDefinitions(
                  profile,
                  knownSourceHealth,
                ).find((definition) => definition.provider === "tencent")
              : undefined;
          const realtimeQuoteSourcePromise = realtimeQuoteDefinition
            ? loadTrackedSeries(
                realtimeQuoteDefinition,
                "latest",
                10,
                currentSeries,
                true,
              ).catch(() => null)
            : Promise.resolve(null);
          let primary = await loadTrackedSeries(
            profile.primary,
            primaryMode,
            primaryLimit,
            currentSeries,
          );
          if (currentSeries && primaryMode === "latest" && currentSeries.priceAdjustment !== primary.priceAdjustment) {
            primary = await loadTrackedSeries(profile.primary, "history", seriesLimit, currentSeries);
          }
          let payload = mergeCanonicalMarketSeries(
            currentSeries,
            primary,
            seriesLimit,
            profile,
          );
          const official = profile.backups.find((definition) => definition.provider === "nikkei");
          if (official) payload = await supplementNikkeiMissingBars(payload, () =>
            loadTrackedSeries(official, "latest", 10, payload, true));
          applyLoadedSeries(payload);
          cachedSeriesActiveRef.current = false;
          primaryBackoffRef.current = {
            instrumentKey: profileBackoffKey,
            failures: 0,
            retryAfter: 0,
          };
          setCachedPreviewAt(null);
          applyTemporaryQuote(null);
          setErrorCode("");
          await writeCanonicalMarketSeries(payload, profile);
          const realtimeQuoteSource = await realtimeQuoteSourcePromise;
          if (realtimeQuoteSource && !signal.aborted) {
            const realtimeQuote = temporaryQuoteFromMarketSeries(
              realtimeQuoteSource,
              payload,
              profile,
            );
            if (realtimeQuote) {
              const displayed = mergePreferredTemporaryQuote(
                payload,
                [realtimeQuote, temporaryQuoteRef.current],
                seriesLimit,
              );
              applyLoadedSeries(displayed.series, payload);
              applyTemporaryQuote(displayed.quote);
            }
          }
          await updateSourceHealth();
          markMarketRefreshSuccess();

          const now = Date.now();
          const lastAuditAt = Math.max(
            latestSourceAuditAtRef.current,
            sharedLatestAuditAtByKey.get(profile.key) ?? 0,
          );
          const auditsHistory =
            researchInterval === DAILY_INTERVAL &&
            sourceHistoryAuditKeyRef.current !== profile.key &&
            !sharedAuditedHistoryKeys.has(profile.key);
          const auditsLatest =
            researchInterval === DAILY_INTERVAL &&
            now - lastAuditAt >=
            BACKUP_SOURCE_AUDIT_INTERVAL_MS;
          if (auditsHistory || auditsLatest) {
            sourceHistoryAuditKeyRef.current = profile.key;
            latestSourceAuditAtRef.current = now;
            sharedAuditedHistoryKeys.add(profile.key);
            sharedLatestAuditAtByKey.set(profile.key, now);
            void auditBackupSources(
              auditsHistory ? "history" : "latest",
              auditsHistory ? seriesLimit : 10,
              payload,
            ).catch(() => {
              // An aborted or failed audit never changes the canonical chart.
            });
          }
        } catch (error) {
          if ((error as Error).name === "AbortError") throw error;
          const failures = Math.min(
            primaryBackoffRef.current.failures + 1,
            3,
          );
          primaryBackoffRef.current = {
            instrumentKey: profileBackoffKey,
            failures,
            retryAfter:
              Date.now() + marketRefreshFailureBackoffMs(failures),
          };
          const retained = currentSeries;
          const replacesRetainedHistory = retained
            ? canonicalSeriesNeedsFullHistoryReplacement(
                profile,
                retained,
              )
            : false;
          const backup = await recoverFromBackupSources(
            retained && !replacesRetainedHistory
              ? "latest"
              : "history",
            retained && !replacesRetainedHistory ? 10 : seriesLimit,
            retained,
          );
          if (backup.promoted) {
            const displayed = mergePreferredTemporaryQuote(
              backup.promoted,
              [backup.quote, temporaryQuoteRef.current],
              seriesLimit,
            );
            applyLoadedSeries(displayed.series, backup.promoted);
            cachedSeriesActiveRef.current = false;
            setCachedPreviewAt(null);
            applyTemporaryQuote(displayed.quote);
            setErrorCode(
              displayed.quote
                ? "PRIMARY_SOURCE_TEMPORARY_QUOTE"
                : "VERIFIED_BACKUP_ACTIVE",
            );
            await writeCanonicalMarketSeries(
              backup.promoted,
              profile,
            );
            markMarketRefreshSuccess();
            return;
          }
          if (!retained) {
            applyTemporaryQuote(null);
            setErrorCode("PRIMARY_SOURCE_UNAVAILABLE");
            throw error;
          }
          const displayed = mergePreferredTemporaryQuote(
            retained,
            [backup.quote, temporaryQuoteRef.current],
            seriesLimit,
          );
          applyLoadedSeries(displayed.series, retained);
          applyTemporaryQuote(displayed.quote);
          setErrorCode(
            displayed.quote
              ? "PRIMARY_SOURCE_TEMPORARY_QUOTE"
              : "PRIMARY_SOURCE_UNAVAILABLE",
          );
          if (backup.quote) {
            markMarketRefreshSuccess();
          } else {
            markMarketRefreshFailure();
          }
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          markMarketRefreshFailure();
          setErrorCode((current) =>
            current || (error as Error).message || "UNKNOWN",
          );
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    [
      applyTemporaryQuote,
      cachedSeriesActiveRef,
      canonicalSeriesRef,
      credentialAuditRetryAfterRef,
      currentSeriesKeyRef,
      instrument,
      lastMarketRefreshAttemptAtRef,
      latestSeriesDateRef,
      latestSourceAuditAtRef,
      markMarketRefreshFailure,
      markMarketRefreshSuccess,
      marketSeriesRef,
      primaryBackoffRef,
      researchInterval,
      setCachedPreviewAt,
      setEndDate,
      setErrorCode,
      setLoading,
      setSampleValidationPeriods,
      setSeries,
      setSourceHealth,
      setStartDate,
      sharedRangeRef,
      sharedRangeSessionsRef,
      sourceHistoryAuditKeyRef,
      temporaryQuoteRef,
      volumeRepairAttemptKeyRef,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void fetchMarket(controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [fetchMarket, refreshVersion]);

  useEffect(() => {
    const refreshVisibleMarket = (isExplicitUserInteraction = false) => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now < automaticRefreshBackoffRef.current.retryAfter) return;
      const policy = resolveMarketAutoRefreshPolicy(
        instrument,
        new Date(now),
      );
      const minInterval = policy.enabled
        ? researchInterval === INTRADAY_INTERVAL
          ? Math.min(
              policy.minimumIntervalMs,
              INTRADAY_MARKET_REFRESH_INTERVAL_MS,
            )
          : policy.minimumIntervalMs
        : researchInterval === INTRADAY_INTERVAL
          ? INTRADAY_MARKET_REFRESH_INTERVAL_MS
          : UNKNOWN_MARKET_REFRESH_INTERVAL_MS;
      const allowClosedRefresh =
        isExplicitUserInteraction &&
        marketSeriesRef.current?.latestBarStatus !== "complete";
      if (!policy.enabled && !allowClosedRefresh) {
        return;
      }
      if (now - lastMarketRefreshAttemptAtRef.current < minInterval) {
        return;
      }
      lastMarketRefreshAttemptAtRef.current = now;
      setRefreshVersion((value) => value + 1);
      if (researchInterval === DAILY_INTERVAL) {
        setShortcutRefreshRequestVersion((value) => value + 1);
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") refreshVisibleMarket(true);
    };
    const handleFocus = () => {
      refreshVisibleMarket(true);
    };
    const refreshTimer = window.setInterval(
      () => refreshVisibleMarket(false),
      AUTO_REFRESH_POLICY_CHECK_INTERVAL_MS,
    );
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [
    automaticRefreshBackoffRef,
    instrument,
    lastMarketRefreshAttemptAtRef,
    marketSeriesRef,
    researchInterval,
    setRefreshVersion,
    setShortcutRefreshRequestVersion,
  ]);

  return {
    applyTemporaryQuote,
  };
}
