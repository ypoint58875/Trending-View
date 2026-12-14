import { Activity, LoaderCircle, RefreshCw, Search } from "lucide-react";
import { zhCN as copy } from "../i18n/zh-CN";
import { formatNumber, formatPercent, compactFormatter } from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useResearchEffects } from "./useResearchEffects";
import type { useStrategyAnalysis } from "./useStrategyAnalysis";
import type { useScreeningActions } from "./useScreeningActions";
import type { useResearchResults } from "./useResearchResults";

interface Props {
  researchState: ReturnType<typeof useResearchState>;
  researchEffects: ReturnType<typeof useResearchEffects>;
  strategyAnalysis: ReturnType<typeof useStrategyAnalysis>;
  screeningActions: ReturnType<typeof useScreeningActions>;
  researchResults: ReturnType<typeof useResearchResults>;
}

export function MarketHeader({ researchState, researchEffects, strategyAnalysis, screeningActions, researchResults }: Props) {
  const {
    searchContainerRef, query, searching, searchResults, temporaryQuote, reliableVolume,
    refreshingSavedMarkets, shortcutRefreshCoolingDown, loading,
  } = researchState;
  const {
    requestImmediateMarketRefresh,
  } = researchEffects;
  const {
    displayedPrice, priceChange, priceChangePercent, latest,
  } = strategyAnalysis;
  const {
    updateQuery, chooseInstrument,
  } = screeningActions;
  const {
    activeInstrument, refreshActionLabel,
  } = researchResults;
  return (
    <>
      <header className="topbar">
        <div className="brand-lockup" aria-label={copy.appName}>
          <span className="brand-mark">
            <Activity size={17} strokeWidth={2.4} />
          </span>
          <span>
            <strong>{copy.appName}</strong>
            <small>{copy.appTagline}</small>
          </span>
        </div>

        <div className="market-search" ref={searchContainerRef}>
          <Search size={16} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
          />
          {searching && (
            <LoaderCircle className="spin" size={15} aria-hidden="true" />
          )}
          {(searchResults.length > 0 || (query && !searching)) && (
            <div className="search-popover">
              <div className="search-popover-label">{copy.searchHint}</div>
              {searchResults.map((result) => (
                <button
                  key={result.secid}
                  type="button"
                  onClick={() => chooseInstrument(result)}
                >
                  <span>
                    <strong>{result.name}</strong>
                    <small>{copy.assetTypes[result.assetType]}</small>
                  </span>
                  <span className="search-code">
                    {result.exchange}:{result.code}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="topbar-actions">
          <div className="source-pill">
            <span className="live-dot" />
            {copy.marketDelayed}
          </div>
        </div>
      </header>

      <section className="instrument-strip">
        <div className="instrument-identity">
          <span className="exchange-badge">{activeInstrument.exchange}</span>
          <div>
            <h1>{activeInstrument.name}</h1>
            <p>
              {activeInstrument.exchange}:{activeInstrument.code}{" "}
              {copy.common.separator}{" "}
              {copy.assetTypes[activeInstrument.assetType]}
            </p>
          </div>
        </div>

        <div className="price-block">
          <strong>
            {displayedPrice !== undefined
              ? formatNumber(displayedPrice)
              : copy.common.unavailable}
          </strong>
          <span className={priceChange >= 0 ? "positive" : "negative"}>
            {priceChange >= 0 ? "+" : ""}
            {formatNumber(priceChange)} {copy.common.separator}{" "}
            {formatPercent(priceChangePercent, true)}
          </span>
          {temporaryQuote ? (
            <small>
              {copy.chart.temporaryQuote}{" "}
              {copy.sources[temporaryQuote.provider]}{" "}
              {copy.common.separator} {temporaryQuote.time}
            </small>
          ) : null}
          {activeInstrument.assetType === "commodity" ? (
            <small className="commodity-proxy-note">
              {copy.lab.commodityProxyDisclosure}
            </small>
          ) : null}
        </div>

        <div className="market-stat-row">
          {[
            [copy.marketStats.open, latest?.open],
            [copy.marketStats.high, latest?.high],
            [copy.marketStats.low, latest?.low],
            [
              copy.marketStats.volume,
              reliableVolume && latest?.volume
                ? compactFormatter.format(latest.volume)
                : copy.marketStats.volumeUnavailable,
            ],
            [
              copy.marketStats.amount,
              latest?.amount
                ? compactFormatter.format(latest.amount)
                : undefined,
            ],
          ].map(([label, value]) => (
            <div className="market-stat" key={String(label)}>
              <span>{label}</span>
              <strong>
                {typeof value === "number"
                  ? formatNumber(value)
                  : value ?? copy.common.unavailable}
              </strong>
            </div>
          ))}
        </div>

        <button
          className="icon-button"
          type="button"
          onClick={requestImmediateMarketRefresh}
          disabled={
            refreshingSavedMarkets || shortcutRefreshCoolingDown
          }
          aria-label={refreshActionLabel}
          title={refreshActionLabel}
        >
          <RefreshCw
            size={16}
            className={
              loading || refreshingSavedMarkets ? "spin" : ""
            }
          />
        </button>
      </section>
    </>
  );
}
