import { isNikkeiCycleInstrument } from "@/lib/analysis/strategy-cycle-validation";
import { ChevronDown, ChevronUp, LoaderCircle, ShieldAlert } from "lucide-react";
import { Suspense } from "react";
import { zhCN as copy } from "../i18n/zh-CN";
import {
  PriceChart, EMPTY_PRICE_CHART_TRADES, EMPTY_STRATEGY_CONFIGURATIONS, priceChartLabels,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useResearchEffects } from "./useResearchEffects";
import type { useStrategyAnalysis } from "./useStrategyAnalysis";
import type { useResearchResults } from "./useResearchResults";

interface Props {
  researchState: ReturnType<typeof useResearchState>;
  researchEffects: ReturnType<typeof useResearchEffects>;
  strategyAnalysis: ReturnType<typeof useStrategyAnalysis>;
  researchResults: ReturnType<typeof useResearchResults>;
}

export function ResearchChart({ researchState, researchEffects, strategyAnalysis, researchResults }: Props) {
  const {
    chartSectionRef, chartIndicators, series, sourceHealth, loading, errorCode, researchInterval,
    activeValidated, validatedChartOpenRevision, appliedChartRange, savedChartOpenRevision,
    chartType,
  } = researchState;
  const {
    requestImmediateMarketRefresh,
  } = researchEffects;
  const {
    sourceHealthSummary, credentialIssueCount, lastUpdated, appliedBacktest,
    activeValidatedTradeMarkers, appliedTradeMarkers, appliedChartFocusRange,
    strategyConfigurations, cachedPreviewTime,
  } = strategyAnalysis;
  const {
    appliedStrategyPresentation, appliedStrategySummary, activeInstrument,
    selectedChartResultGroup, selectedChartResult, availableChartResultGroups, applyChartResult,
    selectedChartResultIndex, selectedChartResultTitle, selectedChartResultName,
  } = researchResults;
  return (
    <section className="chart-card panel" ref={chartSectionRef}>
      <div className="panel-heading chart-heading">
        <div>
          <span className="eyebrow">{copy.chart.title}</span>
          <strong>
            <span>
              {copy.indicatorSettings.visibleIndicators}{" "}
              {copy.common.separator}{" "}
              {chartIndicators.length > 0
                ? chartIndicators
                    .map((indicator) => copy.indicators[indicator.id].short)
                    .join(" / ")
                : copy.indicatorSettings.none}
            </span>
            <small title={appliedStrategyPresentation?.fullName}>
              {copy.indicatorSettings.activeStrategy}{" "}
              {copy.common.separator}{" "}
              {appliedStrategySummary || copy.lab.noStrategy}
            </small>
          </strong>
        </div>
        <div className="chart-heading-side">
          <div
            className="chart-direction-legend"
            aria-label={copy.chart.directionLegend}
          >
            <span>
              <i className="rise" />
              {copy.chart.rise}
            </span>
            <span>
              <i className="fall" />
              {copy.chart.fall}
            </span>
          </div>
          <div
            className="chart-meta"
            title={`${copy.chart.priceAdjustment.label}: ${copy.chart.priceAdjustment["corporate-action-adjusted"]} / ${copy.chart.priceAdjustment.raw}`}
            data-supported-price-adjustments={`corporate-action-adjusted=${copy.chart.priceAdjustment["corporate-action-adjusted"]}|raw=${copy.chart.priceAdjustment.raw}`}
          >
            <span>
              {copy.chart.priceAdjustment.label}{" "}
              {copy.common.separator}{" "}
              {series
                ? copy.chart.priceAdjustment[series.priceAdjustment]
                : copy.common.unavailable}
            </span>
            {series && (
              <>
                <span>
                  {series.bars.length} {copy.chart.bars}
                </span>
                 <span>
                   {copy.chart.canonicalSource}{" "}
                   {copy.sources[series.source]}
                 </span>
                 {series.bars.some((bar) => bar.ohlcSource?.provider === "nikkei") && <span>
                   {copy.chart.officialSupplement.replace("{count}", String(series.bars.filter((bar) => bar.ohlcSource?.provider === "nikkei").length))}
                 </span>}
                 <span
                   title={
                     sourceHealthSummary ||
                     copy.chart.sourceHealthUnavailable
                   }
                 >
                   {copy.chart.sourceHealth} {sourceHealth.length}
                 </span>
                 {credentialIssueCount > 0 && (
                   <span
                     className="source-credential-warning"
                     title={
                       copy.errors.PROVIDER_CREDENTIAL_INVALID
                     }
                   >
                     {copy.chart.credentialIssues}{" "}
                     {credentialIssueCount}
                   </span>
                 )}
                 <span>
                   {copy.chart.latestBarStatus[series.latestBarStatus]}
                 </span>
                 <span>
                  {copy.marketStats.asOf} {lastUpdated}
                </span>
                <span>
                  {copy.liveGuidance.autoRefresh}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="chart-stage" title={copy.chart.zoomHint}>
        {loading && !series && (
          <div className="chart-state">
            <LoaderCircle className="spin" size={22} />
            <span>{copy.loading}</span>
          </div>
        )}
        {errorCode && !series && (
          <div className="chart-state error-state">
            <ShieldAlert size={24} />
            <strong>
              {copy.errors[errorCode as keyof typeof copy.errors] ??
                copy.errors.UNKNOWN}
            </strong>
            <button
              type="button"
              onClick={requestImmediateMarketRefresh}
            >
              {copy.retry}
            </button>
          </div>
        )}
         {series && (
          <>
          <Suspense fallback={<div className="chart-state" />}>
           <PriceChart
            bars={series.bars}
            latestBarStatus={series.latestBarStatus}
            contextSeries={isNikkeiCycleInstrument(series.instrument) ? series : undefined}
            interval={researchInterval}
            trades={
              !activeValidated && appliedBacktest && "trades" in appliedBacktest
                ? appliedBacktest.trades
                : EMPTY_PRICE_CHART_TRADES
            }
            tradeMarkers={activeValidated ? activeValidatedTradeMarkers : appliedTradeMarkers}
            dayDiagnostics={activeValidated?.report.dayDiagnostics}
            dataKey={activeValidated ? `validated:${activeValidated.key}:${validatedChartOpenRevision}` : `${activeInstrument.provider}:${activeInstrument.secid}:${researchInterval}${appliedChartRange.kind === "saved-recent" ? `:shortcut:${savedChartOpenRevision}` : ""}`}
            focusRange={appliedChartFocusRange}
            chartType={chartType}
            visibleIndicators={chartIndicators}
            strategyConfigurations={activeValidated ? EMPTY_STRATEGY_CONFIGURATIONS : strategyConfigurations}
            ariaLabel={copy.chart.aria}
            labels={priceChartLabels}
           />
          </Suspense>
          </>
         )}
         {errorCode && series && (
           <div className="chart-refresh-warning" role="status">
             <ShieldAlert size={14} />
             <span>
               {copy.errors[
                 errorCode as keyof typeof copy.errors
               ] ?? copy.errors.UNKNOWN}
               {cachedPreviewTime
                 ? ` ${copy.common.separator} ${copy.chart.cacheTime}${copy.common.colon}${cachedPreviewTime}`
                 : ""}
             </span>
           </div>
         )}
       </div>
      {!activeValidated && selectedChartResultGroup && selectedChartResult && (
        <nav
          className="chart-result-navigator"
          aria-label={copy.screening.resultNavigator}
        >
          <div className="chart-result-group-selector">
            <label>
              <span>{copy.screening.resultGroup}</span>
              <select
                value={selectedChartResultGroup.key}
                onChange={(event) => {
                  const group = availableChartResultGroups.find(
                    (candidate) => candidate.key === event.target.value,
                  );
                  if (group) applyChartResult(group, 0);
                }}
              >
                {availableChartResultGroups.map((group) => (
                  <option key={group.key} value={group.key}>
                    {group.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="chart-result-item-selector">
            <button
            type="button"
            disabled={selectedChartResultIndex === 0}
            onClick={() =>
              applyChartResult(
                selectedChartResultGroup,
                selectedChartResultIndex - 1,
              )
            }
            aria-label={copy.screening.previousResult}
            title={copy.screening.previousResult}
          >
            <ChevronUp size={15} />
            </button>
          <strong title={selectedChartResultTitle}>
            {selectedChartResultName} · #{selectedChartResultIndex + 1}
          </strong>
          <span>
            {selectedChartResultIndex + 1}/
            {selectedChartResultGroup.results.length}
          </span>
            <button
            type="button"
            disabled={
              selectedChartResultIndex >=
              selectedChartResultGroup.results.length - 1
            }
            onClick={() =>
              applyChartResult(
                selectedChartResultGroup,
                selectedChartResultIndex + 1,
              )
            }
            aria-label={copy.screening.nextResult}
            title={copy.screening.nextResult}
          >
            <ChevronDown size={15} />
            </button>
          </div>
        </nav>
      )}
    </section>
  );
}
