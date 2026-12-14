import { setEntrySwitchPreference } from "@/lib/analysis/workspace-switch-preferences";
import { FlaskConical, LineChart } from "lucide-react";
import { Suspense } from "react";
import { CommittedNumberInput } from "../components/CommittedNumberInput";
import { zhCN as copy } from "../i18n/zh-CN";
import {
  areStrategiesEquivalent, strategyRequiresVolume, type StrategyId,
} from "@/lib/analysis/strategies";
import { TACTICAL_ALLOCATION_MODES, type TacticalAllocationMode } from "@/lib/analysis/strategy-combinations";
import {
  StrategyParameterFields, MovingAverageSlopeFilterFields, INTRADAY_INTERVAL,
  TRIPLE_ALLOCATION_OPTIONS, STRATEGY_ALLOCATION_OPTIONS, workspaceTimeInputValue,
  marketTimeFromInput, formatPercent, formatNumber, formatStabilityEvidenceReason, BacktestChart,
  backtestChartLabels,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useStrategyAnalysis } from "./useStrategyAnalysis";
import type { useStrategyActions } from "./useStrategyActions";
import type { useResearchResults } from "./useResearchResults";

interface Props {
  researchState: ReturnType<typeof useResearchState>;
  strategyAnalysis: ReturnType<typeof useStrategyAnalysis>;
  strategyActions: ReturnType<typeof useStrategyActions>;
  researchResults: ReturnType<typeof useResearchResults>;
}

export function StrategyPanel({ researchState, strategyAnalysis, strategyActions, researchResults }: Props) {
  const {
    strategyAId, strategyBId, strategyCId, archivedStrategyOption, availableStrategies,
    reliableVolume, strategyAParameters, setStrategyAParameters, strategyAEntryFilterDraft,
    setStrategyAEntryFilterDraft, researchInterval, strategyBParameters, setStrategyBParameters,
    strategyBEntryFilterDraft, setStrategyBEntryFilterDraft, strategyCParameters,
    setStrategyCParameters, strategyCEntryFilterDraft, setStrategyCEntryFilterDraft,
    tacticalAllocationMode, setTacticalAllocationMode, startDate, endDate, initialCash,
    setInitialCash, commissionPercent, setCommissionPercent, slippagePercent, setSlippagePercent,
  } = researchState;
  const {
    relativeLongStrategy, strategyPlanVolumeUnavailable, strategyPlan, backtest, liveGuidance,
    stabilityState, stability, stabilityNearby, usesSingleFullAllocation,
  } = strategyAnalysis;
  const {
    applyCurrentStrategyToChart, selectStrategyA, selectStrategyB, selectStrategyC,
    selectStrategyAAllocation, selectStrategyBAllocation, selectStrategyCAllocation,
  } = strategyActions;
  const {
    selectedStrategySummary, minDate, maxDate, updateSharedRangeFromDates,
  } = researchResults;
  return (
    <aside className="strategy-panel panel">
      <div className="panel-heading strategy-panel-heading">
        <div>
          <span className="eyebrow">{copy.lab.title}</span>
          <div className="strategy-title-line">
            <strong>
              {selectedStrategySummary || copy.lab.noStrategy}
            </strong>
          </div>
        </div>
        <div className="strategy-heading-controls">
          <div className="strategy-horizon-badges">
            {relativeLongStrategy &&
              [
                ["strategyA", "A", strategyAId],
                ["strategyB", "B", strategyBId],
                ["strategyC", "C", strategyCId],
              ].map(([slot, label, strategyId]) =>
                strategyId ? (
                  <span
                    key={slot}
                    className={`horizon-badge ${
                      relativeLongStrategy === slot ? "long" : "short"
                    }`}
                  >
                    {label} ·{" "}
                    {relativeLongStrategy === slot
                      ? copy.lab.relativeLong
                      : copy.lab.relativeShort}
                  </span>
                ) : null,
              )}
          </div>
          <div className="lab-heading-actions">
            <button
              className="apply-current-strategy-button"
              type="button"
              onClick={applyCurrentStrategyToChart}
              disabled={strategyPlanVolumeUnavailable}
              aria-label={copy.lab.applyToChart}
              title={copy.lab.applyToChart}
            >
              <LineChart size={14} />
              <span>{copy.lab.apply}</span>
            </button>
            <FlaskConical size={19} />
          </div>
        </div>
      </div>
      <div className="strategy-selector-grid">
        <div className="strategy-selector-card">
          <label className="field-label">
            <span>{copy.lab.strategyA}</span>
            <select
              name="strategy-a"
              value={strategyAId}
              onChange={(event) =>
                selectStrategyA(
                  event.target.value as StrategyId | "",
                )
              }
            >
              <option value="">{copy.lab.noStrategyA}</option>
              {archivedStrategyOption(strategyAId)}
              {availableStrategies.map((strategy) => (
                <option
                  key={strategy.id}
                  value={strategy.id}
                  disabled={
                    (!reliableVolume &&
                      strategyRequiresVolume(strategy.id)) ||
                    (strategyBId
                      ? areStrategiesEquivalent(strategy.id, strategyBId)
                      : false) ||
                    (strategyCId
                      ? areStrategiesEquivalent(strategy.id, strategyCId)
                      : false)
                  }
                >
                  {copy.strategies[strategy.id].name}
                  {!reliableVolume &&
                  strategyRequiresVolume(strategy.id)
                    ? ` (${copy.lab.volumeRequiredSuffix})`
                    : ""}
                </option>
              ))}
            </select>
          </label>
          {strategyAId && (
            <>
              <StrategyParameterFields
                heading={copy.lab.strategyAParameters}
                namePrefix="strategy-a"
                parameters={strategyAParameters}
                onChange={setStrategyAParameters}
              />
              <MovingAverageSlopeFilterFields
                namePrefix="strategy-a-entry-filter"
                draft={strategyAEntryFilterDraft}
                onChange={draft => { setStrategyAEntryFilterDraft(draft); setEntrySwitchPreference("A", draft); }}
                intraday={researchInterval === INTRADAY_INTERVAL}
              />
            </>
          )}
        </div>
        <div className="strategy-selector-card">
          <label className="field-label">
            <span>{copy.lab.strategyB}</span>
            <select
              name="strategy-b"
              value={strategyBId}
              onChange={(event) =>
                selectStrategyB(
                  event.target.value as StrategyId | "",
                )
              }
            >
              <option value="">{copy.lab.noStrategyB}</option>
              {archivedStrategyOption(strategyBId)}
              {availableStrategies.map((strategy) => (
                <option
                  key={strategy.id}
                  value={strategy.id}
                  disabled={
                    (!reliableVolume &&
                      strategyRequiresVolume(strategy.id)) ||
                    (strategyAId
                      ? areStrategiesEquivalent(strategy.id, strategyAId)
                      : false) ||
                    (strategyCId
                      ? areStrategiesEquivalent(strategy.id, strategyCId)
                      : false)
                  }
                >
                  {copy.strategies[strategy.id].name}
                  {!reliableVolume &&
                  strategyRequiresVolume(strategy.id)
                    ? ` (${copy.lab.volumeRequiredSuffix})`
                    : ""}
                </option>
              ))}
            </select>
          </label>
          {strategyBId && (
            <>
              <StrategyParameterFields
                heading={copy.lab.strategyBParameters}
                namePrefix="strategy-b"
                parameters={strategyBParameters}
                onChange={setStrategyBParameters}
              />
              <MovingAverageSlopeFilterFields
                namePrefix="strategy-b-entry-filter"
                draft={strategyBEntryFilterDraft}
                onChange={draft => { setStrategyBEntryFilterDraft(draft); setEntrySwitchPreference("B", draft); }}
                intraday={researchInterval === INTRADAY_INTERVAL}
              />
            </>
          )}
        </div>
        <div className="strategy-selector-card">
          <label className="field-label">
            <span>{copy.lab.strategyC}</span>
            <select
              name="strategy-c"
              value={strategyCId}
              onChange={(event) =>
                selectStrategyC(event.target.value as StrategyId | "")
              }
            >
              <option value="">{copy.lab.noStrategyC}</option>
              {archivedStrategyOption(strategyCId)}
              {availableStrategies.map((strategy) => (
                <option
                  key={strategy.id}
                  value={strategy.id}
                  disabled={
                    (!reliableVolume &&
                      strategyRequiresVolume(strategy.id)) ||
                    (strategyAId
                      ? areStrategiesEquivalent(strategy.id, strategyAId)
                      : false) ||
                    (strategyBId
                      ? areStrategiesEquivalent(strategy.id, strategyBId)
                      : false)
                  }
                >
                  {copy.strategies[strategy.id].name}
                  {!reliableVolume && strategyRequiresVolume(strategy.id)
                    ? ` (${copy.lab.volumeRequiredSuffix})`
                    : ""}
                </option>
              ))}
            </select>
          </label>
          {strategyCId && (
            <>
              <StrategyParameterFields
                heading={copy.lab.strategyCParameters}
                namePrefix="strategy-c"
                parameters={strategyCParameters}
                onChange={setStrategyCParameters}
              />
              <MovingAverageSlopeFilterFields
                namePrefix="strategy-c-entry-filter"
                draft={strategyCEntryFilterDraft}
                onChange={draft => { setStrategyCEntryFilterDraft(draft); setEntrySwitchPreference("C", draft); }}
                intraday={researchInterval === INTRADAY_INTERVAL}
              />
            </>
          )}
        </div>
      </div>

      <div className="allocation-grid">
        <label className="field-label">
          <span>{copy.lab.strategyAAllocation}</span>
          <select
            name="strategy-a-allocation"
            value={
              strategyPlan?.strategyA
                ? Math.round(strategyPlan.strategyAAllocation * 100)
                : 0
            }
            disabled={
              [strategyAId, strategyBId, strategyCId].filter(Boolean)
                .length <= 1
            }
            onChange={(event) =>
              selectStrategyAAllocation(Number(event.target.value))
            }
          >
            {!strategyAId ? (
              <option value={0}>0%</option>
            ) : [strategyAId, strategyBId, strategyCId].filter(Boolean)
                .length === 1 ? (
              <option value={100}>100%</option>
            ) : (
              (strategyAId && strategyBId && strategyCId
                ? TRIPLE_ALLOCATION_OPTIONS
                : STRATEGY_ALLOCATION_OPTIONS
              ).map((allocation) => (
                <option key={allocation} value={allocation}>
                  {allocation}%
                </option>
              ))
            )}
          </select>
        </label>
        <label className="field-label">
          <span>{copy.lab.strategyBAllocation}</span>
          <select
            name="strategy-b-allocation"
            value={
              strategyPlan?.strategyB
                ? Math.round(strategyPlan.strategyBAllocation * 100)
                : 0
            }
            disabled={
              [strategyAId, strategyBId, strategyCId].filter(Boolean)
                .length <= 1
            }
            onChange={(event) =>
              selectStrategyBAllocation(Number(event.target.value))
            }
          >
            {!strategyBId ? (
              <option value={0}>0%</option>
            ) : [strategyAId, strategyBId, strategyCId].filter(Boolean)
                .length === 1 ? (
              <option value={100}>100%</option>
            ) : (
              (strategyAId && strategyBId && strategyCId
                ? TRIPLE_ALLOCATION_OPTIONS
                : STRATEGY_ALLOCATION_OPTIONS
              ).map((allocation) => (
                <option key={allocation} value={allocation}>
                  {allocation}%
                </option>
              ))
            )}
          </select>
        </label>
        <label className="field-label">
          <span>{copy.lab.strategyCAllocation}</span>
          <select
            name="strategy-c-allocation"
            value={
              strategyPlan?.strategyC
                ? Math.round((strategyPlan.strategyCAllocation ?? 0) * 100)
                : 0
            }
            disabled={
              [strategyAId, strategyBId, strategyCId].filter(Boolean)
                .length <= 1
            }
            onChange={(event) =>
              selectStrategyCAllocation(Number(event.target.value))
            }
          >
            {!strategyCId ? (
              <option value={0}>0%</option>
            ) : [strategyAId, strategyBId, strategyCId].filter(Boolean)
                .length === 1 ? (
              <option value={100}>100%</option>
            ) : (
              (strategyAId && strategyBId && strategyCId
                ? TRIPLE_ALLOCATION_OPTIONS
                : STRATEGY_ALLOCATION_OPTIONS
              ).map((allocation) => (
                <option key={allocation} value={allocation}>
                  {allocation}%
                </option>
              ))
            )}
          </select>
        </label>
        <label className="field-label tactical-allocation-mode">
          <span>{copy.lab.tacticalMode}</span>
          <select
            name="tactical-allocation-mode"
            value={tacticalAllocationMode}
            disabled={
              [strategyAId, strategyBId, strategyCId].filter(Boolean)
                .length <= 1
            }
            onChange={(event) =>
              setTacticalAllocationMode(
                event.target.value as TacticalAllocationMode,
              )
            }
          >
            {TACTICAL_ALLOCATION_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {copy.lab.tacticalModes[mode]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="date-grid">
        <label className="field-label">
          <span>
            {researchInterval === INTRADAY_INTERVAL
              ? copy.lab.startTime
              : copy.lab.start}
          </span>
          <input
            type={
              researchInterval === INTRADAY_INTERVAL
                ? "datetime-local"
                : "date"
            }
            value={workspaceTimeInputValue(startDate, researchInterval)}
            min={workspaceTimeInputValue(minDate, researchInterval)}
            max={workspaceTimeInputValue(
              endDate || maxDate,
              researchInterval,
            )}
            onChange={(event) => {
              updateSharedRangeFromDates(
                marketTimeFromInput(event.target.value),
                endDate,
              );
            }}
          />
        </label>
        <label className="field-label">
          <span>
            {researchInterval === INTRADAY_INTERVAL
              ? copy.lab.endTime
              : copy.lab.end}
          </span>
          <input
            type={
              researchInterval === INTRADAY_INTERVAL
                ? "datetime-local"
                : "date"
            }
            value={workspaceTimeInputValue(endDate, researchInterval)}
            min={workspaceTimeInputValue(
              startDate || minDate,
              researchInterval,
            )}
            max={workspaceTimeInputValue(maxDate, researchInterval)}
            onChange={(event) => {
              updateSharedRangeFromDates(
                startDate,
                marketTimeFromInput(event.target.value),
              );
            }}
          />
        </label>
      </div>

      <div className="settings-grid">
        <label className="field-label">
          <span>{copy.lab.initialCash}</span>
          <CommittedNumberInput
            value={initialCash}
            min={1000}
            step={10000}
            onCommit={setInitialCash}
          />
        </label>
        <label className="field-label">
          <span>{copy.lab.commission} %</span>
          <CommittedNumberInput
            value={commissionPercent}
            min={0}
            step={0.01}
            onCommit={setCommissionPercent}
          />
        </label>
        <label className="field-label">
          <span>{copy.lab.slippage} %</span>
          <CommittedNumberInput
            value={slippagePercent}
            min={0}
            step={0.01}
            onCommit={setSlippagePercent}
          />
        </label>
      </div>

      <div className="backtest-summary-grid">
        {backtest ? (
          <div className="metric-grid">
            {[
              [
                copy.metrics.totalReturn,
                formatPercent(backtest.totalReturn, true),
                backtest.totalReturn >= 0,
              ],
              [
                copy.metrics.maxDrawdown,
                formatPercent(backtest.maxDrawdown),
                false,
              ],
              [
                copy.metrics.sharpe,
                formatNumber(backtest.sharpe),
                backtest.sharpe >= 0,
              ],
              ...("winRate" in backtest
                ? [
                    [
                      copy.metrics.winRate,
                      formatPercent(backtest.winRate),
                      backtest.winRate >= 50,
                    ],
                  ]
                : [
                    [
                      copy.metrics.targetAllocation,
                      formatPercent(
                        (liveGuidance?.targetAllocation ?? 0) * 100,
                      ),
                      (liveGuidance?.targetAllocation ?? 0) > 0,
                    ],
                  ]),
              [
                "rebalances" in backtest
                  ? copy.metrics.rebalances
                  : copy.metrics.trades,
                String(backtest.tradeCount),
                true,
              ],
              [
                copy.metrics.benchmarkReturn,
                formatPercent(backtest.benchmarkReturn, true),
                backtest.totalReturn >= backtest.benchmarkReturn,
              ],
            ].map(([label, value, good]) => (
              <div className="metric" key={String(label)}>
                <span>{label}</span>
                <strong className={good ? "positive" : ""}>{value}</strong>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-result">{copy.lab.noResult}</div>
        )}

        <section
          className={`stability-card ${stabilityState}`}
          aria-labelledby="stability-card-title"
        >
          <div className="stability-card-heading">
            <div>
              <span className="eyebrow">{copy.stability.eyebrow}</span>
              <strong id="stability-card-title">
                {copy.stability.title}
              </strong>
            </div>
            <span className="stability-status">
              {stabilityState === "stable"
                ? copy.stability.stable
                : stabilityState === "sensitive"
                  ? copy.stability.sensitive
                  : stabilityState === "insufficient"
                    ? copy.stability.insufficientEvidence
                    : copy.common.unavailable}
            </span>
          </div>
          {stability && !stability.evidence.sufficient && (
            <div className="stability-evidence" role="status">
              <strong>{copy.stability.insufficientEvidence}</strong>
              <ul>
                {stability.evidence.reasons.map((reason) => (
                  <li key={reason}>
                    {formatStabilityEvidenceReason(
                      reason,
                      stability.evidence,
                      researchInterval,
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {stability && stabilityNearby ? (
            <>
              <dl className="stability-stat-grid">
                <div>
                  <dt>{copy.stability.nearbyVariants}</dt>
                  <dd>{stability.variantResults.length}</dd>
                </div>
                <div>
                  <dt>{copy.stability.signAgreement}</dt>
                  <dd>
                    {formatPercent(
                      stabilityNearby.signAgreement.ratio * 100,
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{copy.stability.totalReturnRange}</dt>
                  <dd>
                    {formatPercent(
                      stabilityNearby.totalReturnRange.minimum,
                      true,
                    )}{" "}
                    {copy.stability.rangeSeparator}{" "}
                    {formatPercent(
                      stabilityNearby.totalReturnRange.maximum,
                      true,
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{copy.stability.drawdownRange}</dt>
                  <dd>
                    {formatPercent(
                      stabilityNearby.drawdownRange.minimum,
                    )}{" "}
                    {copy.stability.rangeSeparator}{" "}
                    {formatPercent(
                      stabilityNearby.drawdownRange.maximum,
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{copy.stability.tradeCountRange}</dt>
                  <dd>
                    {stabilityNearby.tradeCountRange.minimum}{" "}
                    {copy.stability.rangeSeparator}{" "}
                    {stabilityNearby.tradeCountRange.maximum}
                  </dd>
                </div>
              </dl>

              <div className="stability-regime-block">
                <span>{copy.stability.regimes}</span>
                <dl className="stability-regime-grid">
                  {(["up", "sideways", "down"] as const).map((regime) => {
                    const summary = stability.regimes[regime];
                    return (
                      <div key={regime}>
                        <dt>{copy.stability[regime]}</dt>
                        <dd>
                          <strong>
                            {summary.returnPercent === null
                              ? copy.common.unavailable
                              : formatPercent(
                                  summary.returnPercent,
                                  true,
                                )}
                          </strong>
                          <small>
                            {summary.periodCount} {copy.stability.periods}
                          </small>
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </>
          ) : !stability &&
            (!strategyPlan || usesSingleFullAllocation) ? (
            <div className="stability-unavailable">
              {copy.stability.unavailable}
            </div>
          ) : null}
        </section>
      </div>

      {backtest ? (
        <Suspense fallback={<div className="chart-state" />}>
        <BacktestChart
          result={backtest}
          ariaLabel={copy.chart.backtestAria}
          labels={backtestChartLabels}
        />
        </Suspense>
      ) : null}
    </aside>
  );
}
