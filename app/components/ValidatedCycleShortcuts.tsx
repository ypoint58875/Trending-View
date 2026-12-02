"use client";

import { useEffect, useMemo, useState } from "react";
import { completedContextSeries } from "@/lib/analysis/market-context";
import type { MarketSeries } from "@/lib/market/types";
import { resolveCanonicalMarketProfile } from "@/lib/market/canonical";
import {
  readValidatedCycles,
  subscribeValidatedCycles,
  promoteValidatedCycleRules,
  syncPortableValidatedCycles,
} from "@/lib/analysis/validated-cycle-strategy-store";
import { requestValidatedCyclePreview } from "@/lib/analysis/validated-cycle-preview-client";
import { validatedCycleRulesMatch } from "@/lib/analysis/validated-cycle-preview";
import { CYCLE_POSITION_OVERLAY_OPTIONS } from "@/lib/analysis/sma-position-overlay";
import type { ValidatedCycleStrategy } from "@/lib/analysis/validated-cycle-strategy";
import { zhCN } from "../i18n/zh-CN";
import { useV5OptContext, useWorkspaceMarket } from "./WorkspaceMarketProvider";

export function useValidatedCycles() {
  const { publish } = useWorkspaceMarket();
  const [records, setRecords] = useState<ValidatedCycleStrategy[]>([]);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);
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
          setRecords(value);
          setError(false);
          setReady(true);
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
      }).catch(() => { if (!disposed && request === current) { setError(true); setReady(true); } });
    };
    refresh();
    const unsubscribe = subscribeValidatedCycles(refresh);
    return () => { disposed = true; upgrade?.abort(); unsubscribe(); };
  }, [publish]);
  return { records, error, ready, upgrading: records.some((record) => !validatedCycleRulesMatch(record, CYCLE_POSITION_OVERLAY_OPTIONS)) };
}

export function MarketContextMonitor({ series, compact = false }: { series: MarketSeries; compact?: boolean }) {
  const text = zhCN.marketContext;
  const shared = useWorkspaceMarket();
  const completed = useMemo(() => {
    try { return completedContextSeries(series).bars; }
    catch { return null; }
  }, [series]);
  const result = useV5OptContext(completed ?? undefined);
  const observation = result.observations.at(-1);
  const target = observation?.target ?? null;
  const unavailable = !completed || result.error ? text.invalid : shared.auxiliaryLoading ? text.loading
    : !shared.auxiliary ? text.auxiliaryUnavailable : completed.length ? text.warmup : text.unavailable;
  const missingNotice = observation && (observation.vix === null || observation.credit === null || observation.vvix === null || observation.vix3m === null || observation.move === null)
    ? [
      observation.vix === null ? text.vixMissing : "",
      observation.credit === null ? text.creditMissing : "",
      (observation.vvix === null || observation.vix3m === null) ? text.volDerivativesMissing : "",
      observation.move === null ? text.moveMissing : "",
    ].filter(Boolean).join(" · ")
    : "";
  const title = missingNotice ? `${text.rule} ${text.note} ${missingNotice}` : `${text.rule} ${text.note}`;
  return <span className="market-context-monitor" title={title}>
    <strong>{text.title}</strong>
    <span className={`context-state ${target === 100 ? "context-up" : target === 0 ? "context-down" : target === 40 ? "context-warning" : ""}`}>
      {target === null ? unavailable : `${text.target} ${target}%`}
    </span>
    <span>{text.basis} {completed?.at(-1)?.time ?? "—"}</span>
    {!compact && <>
      {observation?.effective != null && <span>{text.effective} {observation.effective}%</span>}
      {observation?.reason && <span>{text.reasons[observation.reason]}</span>}
      {observation?.changedAt && <span>{text.changed} {observation.changedAt}</span>}
      {missingNotice && <span>{missingNotice}</span>}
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
