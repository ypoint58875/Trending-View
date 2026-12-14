"use client";

import { useMemo } from "react";
import { completedContextSeries } from "@/lib/analysis/market-context";
import type { MarketSeries } from "@/lib/market/types";
import { resolveCanonicalMarketProfile } from "@/lib/market/canonical";
import { validatedCycleRulesMatch } from "@/lib/analysis/validated-cycle-preview";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "@/lib/analysis/sma-position-overlay";
import type { ValidatedCycleStrategy } from "@/lib/analysis/validated-cycle-strategy";
import { zhCN } from "../i18n/zh-CN";
import { useV5OptContext, useWorkspaceMarket } from "./WorkspaceMarketProvider";

export function useValidatedCycles() {
  return useWorkspaceMarket().validatedCycles;
}

export function MarketContextMonitor({ series, compact = false }: { series: MarketSeries; compact?: boolean }) {
  const text = zhCN.marketContext;
  const shared = useWorkspaceMarket();
  const completed = useMemo(() => {
    if (shared.completedNikkei && (series === shared.completedNikkei || series === shared.nikkei)) {
      return shared.completedNikkei.bars;
    }
    try { return completedContextSeries(series).bars; }
    catch { return null; }
  }, [series, shared.completedNikkei, shared.nikkei]);
  const result = useV5OptContext(completed ?? undefined);
  const observation = result.observations.at(-1);
  const target = observation?.target ?? null;
  const unavailable = !completed || result.error ? text.invalid : shared.auxiliaryLoading ? text.loading
    : !shared.auxiliary ? text.auxiliaryUnavailable : completed.length ? text.warmup : text.unavailable;
  const missingRiskData = Boolean(
    observation &&
    (observation.vix === null || observation.credit === null || observation.vvix === null ||
      observation.vix3m === null || observation.move === null || observation.jointDataMissing),
  );
  const missingNotice = missingRiskData && observation
    ? [
      observation.vix === null ? text.vixMissing : "",
      observation.credit === null ? text.creditMissing : "",
      (observation.vvix === null || observation.vix3m === null) ? text.volDerivativesMissing : "",
      observation.move === null ? text.moveMissing : "",
      observation.jointDataMissing ? text.jointMissing : "",
    ].filter(Boolean).join(" · ")
    : "";
  const title = missingNotice ? `${text.rule} ${text.note} ${missingNotice}` : `${text.rule} ${text.note}`;
  const stateClass = missingRiskData
    ? "context-warning"
    : target === 100
      ? "context-up"
      : target === 0
        ? "context-down"
        : target === 40
          ? "context-warning"
          : target === 10 ? "context-reduced" : "";
  const stateLabel = missingRiskData
    ? (shared.auxiliaryLoading ? text.missingDataBackfilling : text.missingDataBlocked)
    : target === null
      ? unavailable
      : `${text.target} ${target}%`;
  return <span className="market-context-monitor" title={title}>
    <strong>{text.title}</strong>
    <span className={`context-state ${stateClass}`}>
      {stateLabel}
    </span>
    <span>{text.basis} {completed?.at(-1)?.time ?? "—"}</span>
    {!compact && <>
      {!missingRiskData && observation?.effective != null && <span>{text.effective} {observation.effective}%</span>}
      {!missingRiskData && observation?.reason && <span>{text.reasons[observation.reason]}</span>}
      {!missingRiskData && observation?.changedAt && <span>{text.changed} {observation.changedAt}</span>}
      {missingNotice && <span role="alert">{missingNotice}</span>}
      {missingRiskData && <button type="button" disabled={shared.auxiliaryLoading} onClick={() => shared.reloadAuxiliary()}>{text.backfillAction}</button>}
    </>}
  </span>;
}

export function ValidatedCycleShortcuts({ records, error, activeKey, onOpen, embedded = false, marketSeriesForRecord }: {
  records: ValidatedCycleStrategy[]; error: boolean; activeKey?: string | null;
  onOpen?: (record: ValidatedCycleStrategy) => void;
  embedded?: boolean;
  marketSeriesForRecord?: (record: ValidatedCycleStrategy) => MarketSeries;
}) {
  const text = zhCN.validatedCycle;
  if (!records.length && !error) return null;
  const contextSeries = new Map<string, MarketSeries>();
  for (const record of records) {
    const candidate = marketSeriesForRecord?.(record) ?? record.series;
    const key = resolveCanonicalMarketProfile(candidate.instrument).key;
    const previous = contextSeries.get(key);
    const date = candidate.bars.at(-1)?.time ?? "";
    const previousDate = previous?.bars.at(-1)?.time ?? "";
    if (!previous || date > previousDate || (date === previousDate && candidate.bars.length > previous.bars.length)) {
      contextSeries.set(key, candidate);
    }
  }
  return <div className="validated-cycle-shortcuts" aria-label={text.title}>
    {!embedded && <strong>{text.title}</strong>}
    {error && <span role="alert">{records.some((record) => !validatedCycleRulesMatch(record, CYCLE_POSITION_OVERLAY_OPTIONS)) ? text.errors.rules : text.errors.storage}</span>}
    {[...contextSeries].map(([key, series]) => <div className="market-context-card" key={key}>
      <MarketContextMonitor series={series} compact />
    </div>)}
    {records.map((record) => <button type="button" key={record.key}
      className={record.key === activeKey ? "active" : ""}
      onClick={() => onOpen?.(record)} disabled={!onOpen || !validatedCycleRulesMatch(record, CYCLE_POSITION_OVERLAY_OPTIONS)}>
      <strong>{record.screeningWindow}{text.nameSuffix}</strong>
      <span>{embedded ? "" : `${record.series.instrument.name} · `}{record.report.evaluationEndTime}</span>
      <span>{text.rulesVersion} {record.settings.positionOverlay?.model?.split("-").at(-1) ?? "legacy"}
        {!validatedCycleRulesMatch(record, CYCLE_POSITION_OVERLAY_OPTIONS) ? ` · ${text.rulesUpdating}` : ""}</span>
      <span>{text.position} {Math.round((record.report.rebalances.at(-1)?.targetAllocation ?? 0) * 100)}%
        {record.pending ? ` · ${text.pending}` : ""}</span>
    </button>)}
  </div>;
}
