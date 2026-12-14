import { SmaPositionOverlayControls } from "../components/SmaPositionOverlayControls";
import { Activity, BarChart3, ShieldAlert, Sparkles, Square } from "lucide-react";
import { CommittedNumberInput } from "../components/CommittedNumberInput";
import { zhCN as copy } from "../i18n/zh-CN";
import { SCREENING_OBJECTIVES, type ScreeningObjective } from "@/lib/analysis/screening";
import { resolveTacticalAllocationMode, type StrategySlot } from "@/lib/analysis/strategy-combinations";
import { SCREENING_VALIDATION_MODES, type ScreeningValidationMode } from "@/lib/analysis/screening-validation";
import { combinationScreeningResultPlan as combinationResultPlan } from "@/lib/analysis/screening-plan";
import { evaluateRecentStrategyEffectiveness } from "@/lib/analysis/strategy-shortlist";
import { resolveScreeningResultChartWindows } from "@/lib/analysis/screening-chart";
import {
  defaultMultiRangeWindows, INTRADAY_INTERVAL, workspaceTimeInputValue, marketTimeFromInput,
  formatScreeningDuration, formatPercent, formatNumber, strategyPlanPresentation,
  formatMovingAverageSlopeFilter, shortcutMatchTitle, shortcutMatchLabel, recentValidationTitle,
  recentValidationLabel, combinationResultKey,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useStrategyActions } from "./useStrategyActions";
import type { useScreeningActions } from "./useScreeningActions";
import type { useResearchResults } from "./useResearchResults";

interface Props {
  researchState: ReturnType<typeof useResearchState>;
  strategyActions: ReturnType<typeof useStrategyActions>;
  screeningActions: ReturnType<typeof useScreeningActions>;
  researchResults: ReturnType<typeof useResearchResults>;
}

export function ScreeningPanel({ researchState, strategyActions, screeningActions, researchResults }: Props) {
  const {
    screeningObjective, setScreeningObjective, screeningValidationMode,
    setScreeningValidationMode, series, screeningMultiRanges, setScreeningMultiRanges, startDate,
    endDate, researchInterval, screeningCustomRange, setScreeningCustomRange, rollingWindowYears,
    setRollingWindowYears, shortcutBatchProgress, screening, savedBacktestsLoading,
    savedBacktestGroups, screeningBlockedByVolume, reliableVolume, screeningError,
    screenProgress, validationProgress, screenEngineStatus, validationReport, screenResults,
    combinationResults,
  } = researchState;
  const {
    applyShortlistEntry, applySingleStrategy, applyCombinationResult,
  } = strategyActions;
  const {
    runShortcutBatchScreening, stopScreening, startScreening,
  } = screeningActions;
  const {
    screeningBusy, maxDate, maximumSharedRangeSessions, sharedRangeSessions,
    updateSharedRangeFromSessions, screeningRangeSessions, shortcutBatchSessions,
    screeningStageLabel, screeningProgressBar, shortcutBatchContinuousProgress,
    selectedValidationCandidateName, strategyConsensus, strategyShortlist,
    strategyShortlistNeedsIndependentDeputies, screeningResultShortcutMatch,
    combinationResultsByCount,
  } = researchResults;
  return (
  <section className="screening-panel panel">
    <div className="screening-intro">
      <div className="screening-intro-main">
        <div className="screening-title">
          <span className="eyebrow">{copy.screening.eyebrow}</span>
          <h2>
            <Sparkles size={21} />
            {copy.screening.title}
          </h2>
        </div>
        <div className="screening-config">
          <fieldset className="screening-config-group screening-optimization-group">
            <legend>{copy.screening.optimizationGroup}</legend>
            <div className="screening-optimization-grid">
              <label className="screening-control-field">
                <span>{copy.screening.objective}</span>
                <select
                  name="strategy-screening-objective"
                  value={screeningObjective}
                  disabled={screeningBusy}
                  onChange={(event) => {
                    setScreeningObjective(
                      event.target.value as ScreeningObjective,
                    );
                  }}
                >
                  {SCREENING_OBJECTIVES.map((value) => (
                    <option value={value} key={value}>
                      {copy.screening.objectives[value]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>
          <fieldset className="screening-config-group screening-validation-group">
            <legend>{copy.screening.validationGroup}</legend>
            <label className="screening-control-field screening-validation-mode">
              <span>{copy.screening.validationMode}</span>
              <select
                name="strategy-screening-validation"
                value={screeningValidationMode}
                disabled={screeningBusy}
                onChange={(event) => {
                  const nextMode =
                    event.target.value as ScreeningValidationMode;
                  setScreeningValidationMode(nextMode);
                  if (
                    nextMode === "multi-range" &&
                    series?.bars.length &&
                    screeningMultiRanges.every(
                      (range) => !range.startTime && !range.endTime,
                    )
                  ) {
                    setScreeningMultiRanges(
                      defaultMultiRangeWindows(
                        series.bars,
                        startDate,
                        endDate || maxDate,
                      ),
                    );
                  }
                }}
              >
                {SCREENING_VALIDATION_MODES.map((value) => (
                  <option
                    value={value}
                    key={value}
                    disabled={
                      researchInterval === INTRADAY_INTERVAL &&
                      value === "rolling"
                    }
                  >
                    {copy.screening.validationModes[value]}
                  </option>
                ))}
              </select>
            </label>
          {screeningValidationMode === "sample" && (
              <label className="screening-control-field screening-sample-period-field">
                <span>
                  {copy.screening.samplePeriodsTitle} · {" "}
                  {researchInterval === INTRADAY_INTERVAL
                    ? copy.screening.samplePeriodBars
                    : copy.screening.samplePeriodSessions}
                </span>
                <CommittedNumberInput
                  name="strategy-sample-period-sessions"
                  min={3}
                  max={maximumSharedRangeSessions}
                  step={1}
                  value={sharedRangeSessions}
                  disabled={screeningBusy}
                  integer
                  onCommit={updateSharedRangeFromSessions}
                />
              </label>
          )}
          {screeningValidationMode === "multi-range" && (
            <fieldset className="screening-date-windows multi-range">
              <legend>{copy.screening.multiRangeValidationTitle}</legend>
              {screeningMultiRanges.map((range, rangeIndex) => (
                <div className="screening-date-window" key={rangeIndex}>
                  <strong className="screening-period-label">
                    {copy.screening.multiRangePeriod} {rangeIndex + 1}
                  </strong>
                  <label>
                    <span>
                      {researchInterval === INTRADAY_INTERVAL
                        ? copy.lab.startTime
                        : copy.lab.start}
                    </span>
                    <input
                      name={`strategy-screening-multi-range-${rangeIndex}-start`}
                      type={
                        researchInterval === INTRADAY_INTERVAL
                          ? "datetime-local"
                          : "date"
                      }
                      value={workspaceTimeInputValue(
                        range.startTime,
                        researchInterval,
                      )}
                      disabled={screeningBusy}
                      onChange={(event) => {
                        const startTime = marketTimeFromInput(
                          event.target.value,
                        );
                        setScreeningMultiRanges((current) =>
                          current.map((item, index) =>
                            index === rangeIndex
                              ? { ...item, startTime }
                              : item,
                          ),
                        );
                      }}
                    />
                  </label>
                  <label>
                    <span>
                      {researchInterval === INTRADAY_INTERVAL
                        ? copy.lab.endTime
                        : copy.lab.end}
                    </span>
                    <input
                      name={`strategy-screening-multi-range-${rangeIndex}-end`}
                      type={
                        researchInterval === INTRADAY_INTERVAL
                          ? "datetime-local"
                          : "date"
                      }
                      value={workspaceTimeInputValue(
                        range.endTime,
                        researchInterval,
                      )}
                      disabled={screeningBusy}
                      onChange={(event) => {
                        const endTime = marketTimeFromInput(
                          event.target.value,
                        );
                        setScreeningMultiRanges((current) =>
                          current.map((item, index) =>
                            index === rangeIndex
                              ? { ...item, endTime }
                              : item,
                          ),
                        );
                      }}
                    />
                  </label>
                  {rangeIndex === screeningMultiRanges.length - 1 && (
                    <div className="screening-multi-range-actions">
                      <button
                        type="button"
                        aria-label={copy.screening.multiRangeAdd}
                        title={copy.screening.multiRangeAdd}
                        disabled={screeningBusy || screeningMultiRanges.length >= 8}
                        onClick={() =>
                          setScreeningMultiRanges((current) => [
                            ...current,
                            { startTime: "", endTime: "" },
                          ])
                        }
                      >
                        +
                      </button>
                      <button
                        type="button"
                        aria-label={copy.screening.multiRangeRemove}
                        title={copy.screening.multiRangeRemove}
                        disabled={screeningBusy || screeningMultiRanges.length <= 2}
                        onClick={() =>
                          setScreeningMultiRanges((current) =>
                            current.slice(0, -1),
                          )
                        }
                      >
                        −
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>
          )}
          {(screeningValidationMode === "range" ||
            screeningValidationMode === "rolling") && (
            <fieldset
              className={`screening-date-windows ${
                screeningValidationMode === "rolling"
                  ? "rolling-range"
                  : "single-range"
              }`}
            >
              <legend>
                {screeningValidationMode === "rolling"
                  ? copy.screening.rollingRangeTitle
                  : copy.screening.rangeValidationTitle}
              </legend>
              <div className="screening-date-window">
                <label>
                  <span>
                    {researchInterval === INTRADAY_INTERVAL
                      ? copy.lab.startTime
                      : copy.lab.start}
                  </span>
                  <input
                    name="strategy-screening-range-start"
                    type={
                      researchInterval === INTRADAY_INTERVAL
                        ? "datetime-local"
                        : "date"
                    }
                    value={workspaceTimeInputValue(
                      screeningCustomRange.startTime || startDate,
                      researchInterval,
                    )}
                    disabled={screeningBusy}
                    onChange={(event) => {
                      setScreeningCustomRange((current) => ({
                        ...current,
                        startTime: marketTimeFromInput(event.target.value),
                      }));
                    }}
                  />
                </label>
                <label>
                  <span>
                    {researchInterval === INTRADAY_INTERVAL
                      ? copy.lab.endTime
                      : copy.lab.end}
                  </span>
                  <input
                    name="strategy-screening-range-end"
                    type={
                      researchInterval === INTRADAY_INTERVAL
                        ? "datetime-local"
                        : "date"
                    }
                    value={workspaceTimeInputValue(
                      screeningCustomRange.endTime ||
                        endDate ||
                        maxDate,
                      researchInterval,
                    )}
                    disabled={screeningBusy}
                    onChange={(event) => {
                      setScreeningCustomRange((current) => ({
                        ...current,
                        endTime: marketTimeFromInput(event.target.value),
                      }));
                    }}
                  />
                </label>
                <div className="screening-range-session-count">
                  <span>
                    {researchInterval === INTRADAY_INTERVAL
                      ? copy.screening.rangeBars
                      : copy.screening.rangeSessions}
                  </span>
                  <output>
                    {screeningRangeSessions > 0
                      ? screeningRangeSessions
                      : copy.common.unavailable}
                  </output>
                </div>
              </div>
              {screeningValidationMode === "rolling" && (
                <label className="screening-control-field screening-rolling-window">
                  <span>{copy.screening.rollingWindowYears}</span>
                  <CommittedNumberInput
                    name="strategy-rolling-window-years"
                    min={1}
                    max={30}
                    step={1}
                    value={rollingWindowYears}
                    disabled={screeningBusy}
                    integer
                    onCommit={setRollingWindowYears}
                  />
                </label>
              )}
            </fieldset>
          )}
          </fieldset>
          <fieldset className="screening-config-group screening-entry-group">
            <legend>{copy.screening.entryGroup}</legend>
            <SmaPositionOverlayControls />
          </fieldset>
        </div>
        <div className="screening-action-field">
          <div className="screening-action-buttons">
            <button
              type="button"
              className={`primary-action batch ${
                shortcutBatchProgress.status === "running" ? "stop" : ""
              }`}
              disabled={
                screening ||
                savedBacktestsLoading ||
                savedBacktestGroups.length === 0
              }
              onClick={() => void runShortcutBatchScreening()}
            >
              {shortcutBatchProgress.status === "running" ? (
                <Square size={14} fill="currentColor" />
              ) : (
                <Sparkles size={16} />
              )}
              {shortcutBatchProgress.status === "running"
                ? copy.screening.batchStop
                : copy.screening.batchAction.replace(
                    "{sessions}",
                    String(shortcutBatchSessions),
                  )}
            </button>
            <button
              type="button"
              className={`primary-action ${screening ? "stop" : ""}`}
              disabled={
                !series ||
                screeningBlockedByVolume ||
                shortcutBatchProgress.status === "running"
              }
              onClick={() =>
                screening ? stopScreening() : void startScreening()
              }
            >
              {screening ? (
                <Square size={14} fill="currentColor" />
              ) : (
                <Sparkles size={16} />
              )}
              {screening ? copy.screening.stop : copy.screening.action}
            </button>
          </div>
          {!reliableVolume ? (
            <small className="screening-volume-notice" role="status">
              {copy.screening.volumeLimited}
            </small>
          ) : null}
        </div>
      </div>
      {screeningError && (
        <div className="screening-run-error" role="alert">
          <ShieldAlert size={14} />
          <span>
            {copy.screening.validationErrors[screeningError]}
          </span>
        </div>
      )}
      {(shortcutBatchProgress.status !== "idle" ||
        screenProgress.total > 0) && (
        <div
          className={`screening-progress ${
            shortcutBatchProgress.status !== "idle" ? "batch" : ""
          }`}
          aria-live="polite"
        >
          <div>
            <span>
              {shortcutBatchProgress.status !== "idle"
                ? `${copy.screening.batchAction.replace(
                    "{sessions}",
                    String(shortcutBatchSessions),
                  )}${
                    shortcutBatchProgress.currentInstrument
                      ? ` ${copy.common.separator} ${shortcutBatchProgress.currentInstrument}${
                          screenProgress.total > 0
                            ? ` ${copy.common.separator} ${screeningStageLabel}`
                            : ""
                        }`
                      : ""
                  }`
                : screening
                ? validationProgress
                  ? `${
                    validationProgress.mode === "rolling"
                      ? `${copy.screening.rollingWindow} ${
                          validationProgress.foldIndex + 1
                        } / ${validationProgress.foldCount} ${copy.common.separator} `
                      : validationProgress.mode === "sample" &&
                          validationProgress.phase === "selection"
                        ? `${copy.screening.sampleWindow} ${
                            validationProgress.foldIndex + 1
                          } / ${validationProgress.foldCount} ${copy.common.separator} `
                      : ""
                    }${
                      validationProgress.phase === "optimization"
                        ? screeningStageLabel
                        : copy.screening.runningValidation
                    }`
                  : screeningStageLabel
                : screenProgress.completed < screenProgress.total
                  ? copy.screening.stopped
                : copy.screening.completed}
            </span>
            <strong>
              {shortcutBatchProgress.status !== "idle"
                ? copy.screening.batchProgress
                    .replace(
                      "{completed}",
                      String(shortcutBatchProgress.completed),
                    )
                    .replace("{total}", String(shortcutBatchProgress.total))
                    .replace("{saved}", String(shortcutBatchProgress.saved))
                    .replace("{failed}", String(shortcutBatchProgress.failed))
                : `${
                    validationProgress &&
                    validationProgress.phase !== "optimization"
                      ? validationProgress.completed
                      : screenProgress.stageCompleted
                  } / ${
                    validationProgress &&
                    validationProgress.phase !== "optimization"
                      ? validationProgress.total
                      : screenProgress.stageTotal
                  }${
                    screenProgress.failed > 0
                      ? ` · ${screenProgress.failed} ${copy.screening.skipped}`
                      : ""
                  }`}
            </strong>
          </div>
          <progress
            max={
              shortcutBatchProgress.status !== "idle"
                ? Math.max(shortcutBatchProgress.total, 1)
                : screeningProgressBar.maximum
            }
            value={
              shortcutBatchProgress.status !== "idle"
                ? shortcutBatchContinuousProgress
                : screeningProgressBar.value
            }
          />
          {(screening || shortcutBatchProgress.status === "running") &&
            screenEngineStatus && (
            <small className="screening-engine-status">
              <span>
                {copy.screening.engineSpeed}{copy.common.colon}
                {Math.round(screenEngineStatus.evaluationsPerSecond)} /s
              </span>
              <span>
                {copy.screening.engineEta}{copy.common.colon}
                {formatScreeningDuration(
                  screenEngineStatus.estimatedRemainingSeconds,
                )}
              </span>
              <span>
                {copy.screening.engineMemory}{copy.common.colon}
                {(screenEngineStatus.residentBytes / 1_048_576).toFixed(0)} MB
              </span>
              <span>
                {copy.screening.engineRestarts}{copy.common.colon}
                {screenEngineStatus.restartCount}
              </span>
              {screenEngineStatus.checkpointWriteMilliseconds !== undefined && (
                <span>
                  {copy.screening.engineCheckpoint}{copy.common.colon}
                  {(screenEngineStatus.checkpointBytes! / 1_048_576).toFixed(1)} MB /{" "}
                  {screenEngineStatus.checkpointWriteMilliseconds.toFixed(0)} ms
                </span>
              )}
            </small>
          )}
        </div>
      )}
    </div>

    {validationReport && validationReport.mode !== "sample" && (
      <section className="screening-validation-report">
        <div className="screening-validation-report-heading">
          <div>
            <ShieldAlert size={16} />
            <strong>
              {
                copy.screening.validationReportTitles[
                  validationReport.mode
                ]
              }
            </strong>
          </div>
          <p>
            {
              copy.screening.validationResultRules[
                validationReport.mode
              ]
            }
          </p>
        </div>
        {validationReport.mode === "range" ? (
          <>
            <div className="screening-validation-windows">
              <div>
                <span>{copy.screening.rangeWindow}</span>
                <strong>
                  {validationReport.range.startTime} —{" "}
                  {validationReport.range.endTime}
                </strong>
              </div>
            </div>
            <div className="screening-validation-summary">
              <div>
                <span>{copy.screening.selectedCandidate}</span>
                <strong>
                  {selectedValidationCandidateName(
                    validationReport.selected,
                  )}
                </strong>
              </div>
              <div>
                <span>{copy.screening.rangeReturn}</span>
                <strong
                  className={
                    validationReport.performance.totalReturn >= 0
                      ? "positive"
                      : "negative"
                  }
                >
                  {formatPercent(
                    validationReport.performance.totalReturn,
                    true,
                  )}
                </strong>
              </div>
              <div>
                <span>{copy.screening.drawdown}</span>
                <strong className="negative">
                  {formatPercent(
                    validationReport.performance.maxDrawdown,
                  )}
                </strong>
              </div>
              <div>
                <span>{copy.screening.sharpe}</span>
                <strong>
                  {formatNumber(
                    validationReport.performance.sharpe,
                  )}
                </strong>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="screening-validation-summary rolling">
              <div>
                <span>{copy.screening.selectedCandidate}</span>
                <strong>
                  {selectedValidationCandidateName(
                    validationReport.selected,
                  )}
                </strong>
              </div>
              <div>
                <span>{copy.screening.completedWindows}</span>
                <strong>{validationReport.folds.length}</strong>
              </div>
              <div>
                <span>{copy.screening.positiveWindows}</span>
                <strong>
                  {validationReport.positiveFoldCount} /{" "}
                  {validationReport.folds.length}
                </strong>
              </div>
              <div>
                <span>{copy.screening.averageReturn}</span>
                <strong
                  className={
                    validationReport.averageReturn >= 0
                      ? "positive"
                      : "negative"
                  }
                >
                  {formatPercent(
                    validationReport.averageReturn,
                    true,
                  )}
                </strong>
              </div>
              <div>
                <span>{copy.screening.worstDrawdown}</span>
                <strong className="negative">
                  {formatPercent(validationReport.worstDrawdown)}
                </strong>
              </div>
            </div>
            <details className="screening-fold-details">
              <summary>{copy.screening.viewRollingDetails}</summary>
              <div className="results-table-wrap">
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>{copy.screening.rollingWindow}</th>
                      <th>{copy.screening.return}</th>
                      <th>{copy.screening.drawdown}</th>
                      <th>{copy.screening.sharpe}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {validationReport.folds.map((fold) => (
                      <tr
                        key={`${fold.window.startTime}-${fold.window.endTime}`}
                      >
                        <td>
                          {fold.window.startTime} —{" "}
                          {fold.window.endTime}
                          {fold.partial
                            ? ` ${copy.screening.partialWindow}`
                            : ""}
                        </td>
                        <td
                          className={
                            fold.performance.totalReturn >= 0
                              ? "positive"
                              : "negative"
                          }
                        >
                          {formatPercent(
                            fold.performance.totalReturn,
                            true,
                          )}
                        </td>
                        <td className="negative">
                          {formatPercent(
                            fold.performance.maxDrawdown,
                          )}
                        </td>
                        <td>
                          {formatNumber(fold.performance.sharpe)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </section>
    )}

    {strategyConsensus && (
      <section
        className="strategy-consensus"
        aria-labelledby="strategy-consensus-title"
      >
        <div className="strategy-shortlist-heading">
          <div>
            <Sparkles size={17} />
            <strong id="strategy-consensus-title">
              {copy.consensus.title}
            </strong>
          </div>
          <p>{copy.consensus.description}</p>
        </div>
        <div className={`strategy-consensus-card ${strategyConsensus.action}`}>
          <span>
            <small>{copy.consensus.advice}</small>
            <strong>{copy.consensus.actions[strategyConsensus.action]}</strong>
          </span>
          <span>
            <small>{copy.consensus.targetPosition}</small>
            <strong>{Math.round(strategyConsensus.targetAllocation * 100)}%</strong>
          </span>
          <span>
            <small>{copy.consensus.confidence}</small>
            <strong>{copy.consensus.confidenceLevels[strategyConsensus.confidence]}</strong>
          </span>
          <span>
            <small>{copy.consensus.agreement}</small>
            <strong>{Math.round(strategyConsensus.agreement * 100)}%</strong>
          </span>
          <p>
            {copy.consensus.evidence.replace(
              "{count}",
              String(strategyConsensus.evidenceCount),
            )}{" "}
            {copy.common.separator}{" "}
            {copy.consensus.bullish.replace(
              "{count}",
              String(strategyConsensus.bullishCount),
            )}{" "}
            {copy.common.separator}{" "}
            {copy.consensus.bearish.replace(
              "{count}",
              String(strategyConsensus.bearishCount),
            )}
          </p>
        </div>
      </section>
    )}

    {strategyShortlist.length > 0 && (
      <section
        className="strategy-shortlist"
        aria-labelledby="strategy-shortlist-title"
      >
        <div className="strategy-shortlist-heading">
          <div>
            <ShieldAlert size={17} />
            <strong id="strategy-shortlist-title">
              {copy.shortlist.title}
            </strong>
          </div>
          <p>{copy.shortlist.description}</p>
        </div>
        <div className="strategy-shortlist-grid">
          {strategyShortlist.map((entry) => {
            const strategyPresentation =
              entry.kind === "combination"
                ? strategyPlanPresentation(
                    entry.plan,
                    entry.result.relativeLongStrategy,
                  )
                : null;
            const strategyName =
              entry.kind === "single"
                ? copy.strategies[entry.result.strategyId].name
                : strategyPresentation!.shortName;
            const strategyFullName =
              strategyPresentation?.fullName ?? strategyName;
            const recentExcess = entry.recentReview.recentExcessReturn;
            return (
              <button
                className={`strategy-shortlist-card ${entry.role}`}
                key={entry.key}
                type="button"
                aria-label={`${copy.screening.applyToChart}: ${strategyFullName}`}
                onClick={() => applyShortlistEntry(entry)}
              >
                <span className="strategy-shortlist-card-topline">
                  <b>
                    {entry.role === "primary"
                      ? copy.shortlist.primary
                      : entry.role === "secondary"
                        ? `${copy.shortlist.secondary} ${entry.roleIndex}`
                        : `${copy.shortlist.alternative} ${entry.roleIndex}`}
                  </b>
                  <small>
                    {entry.kind === "single"
                      ? copy.shortlist.single
                      : copy.shortlist.combination}
                  </small>
                </span>
                <strong
                  className="strategy-shortlist-name"
                  title={strategyFullName}
                >
                  {strategyName}
                </strong>
                <span className="strategy-shortlist-detail">
                  {entry.kind === "single"
                    ? Object.entries(entry.result.parameters)
                        .map(([key, value]) => `${key} ${value}`)
                        .join(` ${copy.common.separator} `)
                    : `A ${Math.round(
                        entry.result.strategyAAllocation * 100,
                      )}% + B ${Math.round(
                        entry.result.strategyBAllocation * 100,
                      )}%${
                        entry.result.strategyCId
                          ? ` + C ${Math.round(
                              (entry.result.strategyCAllocation ?? 0) * 100,
                            )}%`
                          : ""
                      } ${copy.common.separator} ${
                        copy.lab.tacticalModes[
                          resolveTacticalAllocationMode(
                            entry.result.tacticalMode,
                          )
                        ]
                      }`}
                </span>
                <dl className="strategy-shortlist-metrics">
                  <div>
                    <dt>{copy.screening.return}</dt>
                    <dd
                      className={
                        entry.result.totalReturn >= 0
                          ? "positive"
                          : "negative"
                      }
                    >
                      {formatPercent(entry.result.totalReturn, true)}
                    </dd>
                  </div>
                  <div>
                    <dt>{copy.screening.drawdown}</dt>
                    <dd className="negative">
                      {formatPercent(entry.result.maxDrawdown)}
                    </dd>
                  </div>
                  <div>
                    <dt>{copy.screening.sharpe}</dt>
                    <dd>{formatNumber(entry.result.sharpe)}</dd>
                  </div>
                  <div>
                    <dt>{copy.screening.trades}</dt>
                    <dd>{entry.result.tradeCount}</dd>
                  </div>
                </dl>
                <span className="strategy-shortlist-review">
                  <b
                    className={`review-${entry.recentReview.status}`}
                  >
                    {
                      copy.shortlist.reviewStatuses[
                        entry.recentReview.status
                      ]
                    }
                  </b>
                  <small>
                    {copy.shortlist.recentExcess}{" "}
                    {recentExcess === null
                      ? copy.common.unavailable
                      : formatPercent(recentExcess, true)}
                  </small>
                </span>
                {entry.role !== "primary" && (
                  <span className="strategy-shortlist-similarity">
                    {copy.shortlist.similarity}{" "}
                    <b>
                      {copy.shortlist.similarityLevels[entry.similarity]}
                    </b>
                    {entry.maxCorrelationToSelected !== null && (
                      <small>
                        {copy.shortlist.correlation}{" "}
                        {formatNumber(
                          entry.maxCorrelationToSelected,
                          2,
                        )}
                      </small>
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {strategyShortlistNeedsIndependentDeputies && (
          <p className="strategy-shortlist-independent-warning">
            <ShieldAlert size={14} />
            {copy.shortlist.insufficientDeputies}
          </p>
        )}
        <p className="strategy-shortlist-note">
          <ShieldAlert size={14} />
          {copy.shortlist.note}
        </p>
      </section>
    )}

    <div className="screening-results-stack">
      <details
        className="screening-result-column screening-results"
        open
      >
      <summary className="results-heading">
        <div>
          <Activity size={17} />
          <strong id="single-strategy-results-title">
            {copy.screening.singleResultsTitle}
          </strong>
        </div>
        {screenResults.length > 0 && (
          <span>
            {screenResults.length} {copy.screening.bestResults}
            {" "}
            {copy.common.separator} {screenProgress.completed}{" "}
            {copy.screening.backtests}
          </span>
        )}
      </summary>

      {screenResults.length === 0 ? (
        <div className="screening-empty">
          <BarChart3 size={27} />
          <p>{copy.screening.empty}</p>
        </div>
      ) : (
        <div className="results-table-wrap">
          <table className="results-table">
            <thead>
              <tr>
                <th>{copy.screening.rank}</th>
                <th>{copy.screening.strategy}</th>
                <th>{copy.screening.return}</th>
                <th>{copy.screening.drawdown}</th>
                <th>{copy.screening.sharpe}</th>
                <th>{copy.screening.trades}</th>
                <th>{copy.screening.validationPrompt}</th>
              </tr>
            </thead>
            <tbody>
              {screenResults.map((result, resultIndex) => {
                const recentReview = evaluateRecentStrategyEffectiveness(
                  result,
                  series?.bars ?? [],
                );
                const shortcutMatch =
                  screeningResultShortcutMatch(result);
                return (
                <tr
                  className="clickable-result-row"
                  key={`${result.strategyId}-${JSON.stringify(result.parameters)}`}
                  tabIndex={0}
                  title={copy.screening.applyToChart}
                  aria-label={`${copy.screening.applyToChart}: ${
                    copy.strategies[result.strategyId].name
                  }`}
                  onClick={() =>
                    applySingleStrategy(
                      result.strategyId,
                      result.parameters,
                      result.entryFilter,
                      resolveScreeningResultChartWindows(
                        result,
                        validationReport,
                      ),
                      true,
                      result.positionOverlay ?? {},
                    )
                  }
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    applySingleStrategy(
                      result.strategyId,
                      result.parameters,
                      result.entryFilter,
                      resolveScreeningResultChartWindows(
                        result,
                        validationReport,
                      ),
                      true,
                      result.positionOverlay ?? {},
                    );
                  }}
                >
                  <td>
                    <span className={`rank rank-${resultIndex + 1}`}>
                      {resultIndex + 1}
                    </span>
                  </td>
                  <td>
                    <div className="strategy-cell">
                      <div className="strategy-name-line">
                        <strong>
                          {copy.strategies[result.strategyId].name}
                        </strong>
                      </div>
                      <small>
                        {Object.entries(result.parameters)
                          .map(([key, value]) => `${key} ${value}`)
                          .join(` ${copy.common.separator} `)}
                      </small>
                      {result.entryFilter && (
                        <small className="result-entry-filter">
                          {formatMovingAverageSlopeFilter(
                            result.entryFilter,
                          )}
                        </small>
                      )}
                      {shortcutMatch && (
                        <small
                          className={`shortcut-match-badge ${shortcutMatch.kind}`}
                          title={shortcutMatchTitle(shortcutMatch)}
                        >
                          {shortcutMatchLabel(shortcutMatch)}
                        </small>
                      )}
                    </div>
                  </td>
                  <td
                    className={
                      result.totalReturn >= 0 ? "positive" : "negative"
                    }
                  >
                    {formatPercent(result.totalReturn, true)}
                  </td>
                  <td className="negative">
                    {formatPercent(result.maxDrawdown)}
                  </td>
                  <td>{formatNumber(result.sharpe)}</td>
                  <td>{result.tradeCount}</td>
                  <td>
                    <span
                          className={`fit-badge review-${recentReview.status}`}
                          title={recentValidationTitle(recentReview)}
                        >
                          {recentValidationLabel(recentReview)}
                    </span>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      </details>

    {[
      {
        key: "dual",
        title: copy.screening.dualResultsTitle,
        results: combinationResultsByCount.get(2) ?? [],
        strategyCount: 2,
      },
      {
        key: "triple",
        title: copy.screening.tripleResultsTitle,
        results: combinationResultsByCount.get(3) ?? [],
        strategyCount: 3,
      },
      {
        key: "quadruple",
        title: copy.screening.quadrupleResultsTitle,
        results: combinationResultsByCount.get(4) ?? [],
        strategyCount: 4,
      },
      {
        key: "quintuple",
        title: copy.screening.quintupleResultsTitle,
        results: combinationResultsByCount.get(5) ?? [],
        strategyCount: 5,
      },
      {
        key: "sextuple",
        title: copy.screening.sextupleResultsTitle,
        results: combinationResultsByCount.get(6) ?? [],
        strategyCount: 6,
      },
    ].map((resultGroup) => (
      <details
        className={`screening-result-column combination-results ${resultGroup.key}-strategy-results`}
        key={resultGroup.key}
        open
      >
        <summary className="results-heading">
          <div>
            <Activity size={17} />
            <strong id={`${resultGroup.key}-strategy-results-title`}>
              {resultGroup.title}
            </strong>
          </div>
          {resultGroup.results.length > 0 && (
            <span>
              {resultGroup.results.length}{" "}
              {copy.combinationScreening.bestResults}
              {" · "}
              {screenProgress.completed}{" "}
              {copy.screening.backtests}
            </span>
          )}
        </summary>

        {resultGroup.results.length === 0 ? (
          <div className="screening-empty combination-empty">
            <BarChart3 size={27} />
            <p>{copy.combinationScreening.empty}</p>
          </div>
        ) : (
          <>
            <div className="results-table-wrap">
              <table className="results-table combination-table">
                <thead>
                  <tr>
                    <th>{copy.screening.rank}</th>
                    {resultGroup.strategyCount === 2 ? (
                      <>
                        <th>{copy.combinationScreening.strategyA}</th>
                        <th>{copy.combinationScreening.strategyB}</th>
                      </>
                    ) : (
                      <th>{copy.combinationScreening.strategyGroup}</th>
                    )}
                    <th>
                      {resultGroup.strategyCount >= 3
                        ? copy.combinationScreening.decisionWeights
                        : copy.combinationScreening.allocationPlan}
                    </th>
                    <th>{copy.screening.return}</th>
                    <th>{copy.screening.drawdown}</th>
                    <th>{copy.screening.sharpe}</th>
                    <th>{copy.combinationScreening.rebalances}</th>
                    <th>{copy.screening.validationPrompt}</th>
                  </tr>
                </thead>
                <tbody>
                  {resultGroup.results.map((result, resultIndex) => {
                    const recentReview =
                      evaluateRecentStrategyEffectiveness(
                        result,
                        series?.bars ?? [],
                      );
                    const shortcutMatch =
                      screeningResultShortcutMatch(result);
                    const resultPresentation = strategyPlanPresentation(
                      combinationResultPlan(result),
                      result.relativeLongStrategy,
                    );
                    const strategyRoleLabel = (slot: StrategySlot) =>
                      resultGroup.strategyCount >= 3
                        ? result.relativeLongStrategy === slot
                          ? copy.combinationScreening.primarySignal
                          : copy.combinationScreening.supportingSignal
                        : result.relativeLongStrategy === slot
                          ? copy.strategyHorizons.long
                          : copy.strategyHorizons.short;
                    return (
                    <tr
                      className="clickable-result-row"
                      key={combinationResultKey(result)}
                      tabIndex={0}
                      title={copy.screening.applyToChart}
                      aria-label={`${copy.screening.applyToChart}: ${resultPresentation.fullName}`}
                      onClick={() =>
                        applyCombinationResult(
                          result,
                          resolveScreeningResultChartWindows(
                            result,
                            validationReport,
                          ),
                        )
                      }
                      onKeyDown={(event) => {
                        if (
                          event.key !== "Enter" &&
                          event.key !== " "
                        ) {
                          return;
                        }
                        event.preventDefault();
                        applyCombinationResult(
                          result,
                          resolveScreeningResultChartWindows(
                            result,
                            validationReport,
                          ),
                        );
                      }}
                    >
                      <td>
                        <span className={`rank rank-${resultIndex + 1}`}>
                          {resultIndex + 1}
                        </span>
                      </td>
                      {resultGroup.strategyCount === 2 ? (
                        <>
                      <td>
                        <div className="strategy-cell">
                          <div className="strategy-name-line">
                            <strong>
                              {copy.strategies[result.strategyAId].name}
                            </strong>
                            <span
                              className={`horizon-badge ${
                                result.relativeLongStrategy === "strategyA"
                                  ? "long"
                                  : "short"
                              }`}
                            >
                              {strategyRoleLabel("strategyA")}
                            </span>
                          </div>
                          <small>
                            {Object.entries(result.strategyAParameters)
                              .map(
                                ([key, value]) => `${key} ${value}`,
                              )
                              .join(` ${copy.common.separator} `)}
                          </small>
                          {result.strategyAEntryFilter && (
                            <small className="result-entry-filter">
                              {formatMovingAverageSlopeFilter(
                                result.strategyAEntryFilter,
                              )}
                            </small>
                          )}
                          {shortcutMatch && (
                            <small
                              className={`shortcut-match-badge ${shortcutMatch.kind}`}
                              title={shortcutMatchTitle(shortcutMatch)}
                            >
                              {shortcutMatchLabel(shortcutMatch)}
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="strategy-cell">
                          <div className="strategy-name-line">
                            <strong>
                              {copy.strategies[result.strategyBId].name}
                            </strong>
                            <span
                              className={`horizon-badge ${
                                result.relativeLongStrategy === "strategyB"
                                  ? "long"
                                  : "short"
                              }`}
                            >
                              {strategyRoleLabel("strategyB")}
                            </span>
                          </div>
                          <small>
                            {Object.entries(result.strategyBParameters)
                              .map(
                                ([key, value]) => `${key} ${value}`,
                              )
                              .join(` ${copy.common.separator} `)}
                          </small>
                          {result.strategyBEntryFilter && (
                            <small className="result-entry-filter">
                              {formatMovingAverageSlopeFilter(
                                result.strategyBEntryFilter,
                              )}
                            </small>
                          )}
                        </div>
                      </td>
                        </>
                      ) : (
                        <td className="multi-strategy-summary-cell">
                          <div className="strategy-cell">
                            <div className="strategy-name-line">
                              <strong title={resultPresentation.fullName}>
                                {resultPresentation.shortName}
                              </strong>
                            </div>
                            <small
                              className="multi-strategy-other-names"
                              title={resultPresentation.fullName}
                            >
                              {copy.combinationScreening.otherStrategies}
                              {copy.common.colon}
                              {resultPresentation.otherNames.join(
                                ` ${copy.common.separator} `,
                              )}
                            </small>
                            {shortcutMatch && (
                              <small
                                className={`shortcut-match-badge ${shortcutMatch.kind}`}
                                title={shortcutMatchTitle(shortcutMatch)}
                              >
                                {shortcutMatchLabel(shortcutMatch)}
                              </small>
                            )}
                          </div>
                        </td>
                      )}
                      <td>
                        <div className="allocation-plan-cell">
                          <strong>
                            {resultGroup.strategyCount >= 3 ? (
                              <>
                                A {Math.round(result.strategyAAllocation * 100)}%
                                {` ${copy.common.separator} `}
                                {copy.combinationScreening.otherAllocation}{" "}
                                {Math.round((1 - result.strategyAAllocation) * 100)}%
                              </>
                            ) : (
                              <>
                                A {Math.round(result.strategyAAllocation * 100)}%
                                {" + "}B {Math.round(result.strategyBAllocation * 100)}%
                              </>
                            )}
                          </strong>
                          <small>
                            {resultGroup.strategyCount >= 3
                              ? copy.combinationScreening.consensusPosition
                              : `${copy.combinationScreening.maximumHolding} ${Math.round(
                                  (result.strategyAAllocation +
                                    result.strategyBAllocation) * 100,
                                )}%`}
                          </small>
                          <small>
                            {resultGroup.strategyCount >= 3
                              ? copy.combinationScreening.weightedConsensus
                              :
                              copy.lab.tacticalModes[
                                resolveTacticalAllocationMode(
                                  result.tacticalMode,
                                )
                              ]
                            }
                          </small>
                        </div>
                      </td>
                      <td
                        className={
                          result.totalReturn >= 0
                            ? "positive"
                            : "negative"
                        }
                      >
                        {formatPercent(result.totalReturn, true)}
                      </td>
                      <td className="negative">
                        {formatPercent(result.maxDrawdown)}
                      </td>
                      <td>{formatNumber(result.sharpe)}</td>
                      <td>{result.tradeCount}</td>
                      <td>
                        <span
                          className={`fit-badge review-${recentReview.status}`}
                          title={recentValidationTitle(recentReview)}
                        >
                          {recentValidationLabel(recentReview)}
                        </span>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </>
        )}
      </details>
    ))}
    </div>
    {(screenResults.length > 0 || combinationResults.length > 0) && (
      <p className="screening-results-note">
        <ShieldAlert size={14} />
        {copy.screening.validationNote}
      </p>
    )}
  </section>
  );
}
