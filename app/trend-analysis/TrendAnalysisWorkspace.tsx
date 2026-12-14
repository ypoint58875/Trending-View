"use client";
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useWorkspaceMarket } from "../components/WorkspaceMarketProvider";
import { MarketContextMonitor } from "../components/ValidatedCycleShortcuts";
import { IndicatorTabs } from "../components/IndicatorTabs";
import { DEFAULT_CHART_VISIBLE_SESSIONS } from "../components/EChart";
import { VISIBLE_TREND_TABS, type TrendTab } from "@/lib/analysis/trend-panels";
import { TrendAnalysisChart } from "./TrendAnalysisChart";
import { auxiliaryGaps } from "@/lib/market/trend-freshness";
import { zhCN } from "../i18n/zh-CN";

const TREND_WINDOWS = [DEFAULT_CHART_VISIBLE_SESSIONS, 250, 500, 1000, 10000];

export function TrendAnalysisWorkspace() {
  const L = zhCN.trendAnalysis;
  const { completedNikkei: series, nikkeiLoading, nikkeiError, refreshNikkei, auxiliary, auxiliaryLoading, reloadAuxiliary } = useWorkspaceMarket();
  const [tab, setTab] = useState<TrendTab>("v5");
  const [candles, setCandles] = useState(true);
  const [window, setWindow] = useState(DEFAULT_CHART_VISIBLE_SESSIONS);
  const [windowVersion, setWindowVersion] = useState(0);
  useEffect(() => {
    refreshNikkei();
  }, [refreshNikkei]);
  const showLoading = nikkeiLoading && !series;
  const auxiliaryDates = auxiliary ? [auxiliary.breadth.at(-1)?.date, auxiliary.vi.at(-1)?.date, auxiliary.vix.at(-1)?.date, auxiliary.rates.at(-1)?.date, auxiliary.credit.at(-1)?.date, auxiliary.vvix?.at(-1)?.date, auxiliary.vix3m?.at(-1)?.date, auxiliary.move?.at(-1)?.date, auxiliary.skew?.at(-1)?.date, auxiliary.igCredit?.at(-1)?.date] : [];
  const feedNames = {breadth:L.tabs.breadth,vi:L.tabs.vi,rates:L.tabs.spread,vix:L.tabs.vix,credit:"HYG/IEF",vvix:"VVIX",vix3m:"VIX3M",skew:"SKEW",igCredit:"LQD/IEF",move:"MOVE"};
  const gaps = auxiliary ? auxiliaryGaps(auxiliary,series?.bars ?? [],new Date()) : [];
  const showTab = (key: string) => setTab(key as TrendTab);
  return (
    <main className="trend-analysis-shell" aria-label={L.title}>
      <div className="workspace-grid trend-analysis-layout">
        <section className="chart-card panel trend-overview-panel">
          <div className="panel-heading trend-chart-heading">
            <div><span className="eyebrow">{series?.instrument.name ?? L.title}</span><strong>{L.chartTitle}</strong></div>
            <IndicatorTabs tabs={[{ key: "daily", label: L.candles }, { key: "close", label: L.close }]} value={candles ? "daily" : "close"}
              onChange={value => setCandles(value === "daily")} label={L.chartView} />
          </div>
          <div className="trend-analysis-toolbar">
            {TREND_WINDOWS.map(size => <button key={size} type="button" aria-pressed={window === size}
              onClick={() => { setWindow(size); setWindowVersion(n => n + 1); }}>{size === 10000 ? L.all : size + L.bars}</button>)}
            {showLoading && <span role="status">{L.loading}</span>}
            <button className="trend-refresh" type="button" disabled={nikkeiLoading || auxiliaryLoading}
              onClick={() => { refreshNikkei({ force: true }); reloadAuxiliary(); }}>
              <RefreshCw size={15} />{L.retry}
            </button>
          </div>
          {nikkeiError && <p role="alert">{L.error}</p>}
          <div className="trend-analysis-chart">
            {series?.bars.length ? <TrendAnalysisChart series={series} auxiliary={auxiliary} tab={tab} candles={candles}
              window={window} windowVersion={windowVersion} /> : <p>{zhCN.marketContext.unavailable}</p>}
            <section className="trend-panel-selector">
              <IndicatorTabs tabs={VISIBLE_TREND_TABS.map(key => ({key,label:L.tabs[key]}))} value={tab} onChange={showTab} label={L.chartTitle} />
            </section>
          </div>
        </section>
        <aside className="saved-shortcuts-panel panel trend-monitor-panel">
          <div className="panel-heading"><div><span className="eyebrow">{series?.instrument.name ?? L.title}</span><strong>{zhCN.marketContext.title}</strong></div></div>
          <div className="trend-monitor-content">
            {series ? <MarketContextMonitor series={series} /> : <p>{zhCN.marketContext.unavailable}</p>}
            {series && <section className="trend-source-details">
              <h2>{L.source}</h2>
              <dl><dt>{L.source}</dt><dd>{series.source}</dd><dt>{L.end}</dt><dd>{series.bars.at(-1)?.time ?? "—"}</dd>
                <dt>{L.history}</dt><dd>{series.bars[0]?.time} — {series.bars.at(-1)?.time}</dd><dt>{L.historyCount}</dt><dd>{series.bars.length}</dd></dl>
            </section>}
            <details className="trend-rule-details" open><summary>{L.details}</summary><p>{L.note}</p><p>{L.timing}</p></details>
            <section className="trend-source-details">
              <h2>{L.auxiliaryEnd}</h2>
              {auxiliary && <dl><dt>{L.tabs.breadth}</dt><dd>{auxiliaryDates[0]}</dd><dt>{L.tabs.vi}</dt><dd>{auxiliaryDates[1]}</dd>
                <dt>{L.tabs.vix}</dt><dd>{auxiliaryDates[2]}</dd><dt>{L.tabs.rate}</dt><dd>{auxiliaryDates[3]}</dd>
                <dt>HYG/IEF</dt><dd>{auxiliaryDates[4]}</dd><dt>VVIX</dt><dd>{auxiliaryDates[5] ?? "—"}</dd>
                <dt>VIX3M</dt><dd>{auxiliaryDates[6] ?? "—"}</dd><dt>MOVE</dt><dd>{auxiliaryDates[7] ?? "—"}</dd>
                <dt>SKEW</dt><dd>{auxiliaryDates[8] ?? "—"}</dd><dt>LQD/IEF</dt><dd>{auxiliaryDates[9] ?? "—"}</dd></dl>}
              {!!gaps.length && <p role="status">{L.pendingNote} · {gaps.map(gap=>L.pendingFeed(feedNames[gap.key],gap.date,gap.count)).join(" / ")}</p>}
              <p>{L.auxiliaryNote}</p><p>{L.historicalAux}</p>
            </section>
          </div>
        </aside>
      </div>
    </main>
  );
}
