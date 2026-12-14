import {
  CandlestickChart, ChevronDown, Eye, EyeOff, LineChart, RotateCcw, Star,
} from "lucide-react";
import { CommittedNumberInput } from "../components/CommittedNumberInput";
import { zhCN as copy } from "../i18n/zh-CN";
import {
  INDICATOR_CATEGORIES, getIndicator, getIndicatorsByCategory,
} from "@/lib/analysis/indicator-registry";
import { formatDatetimeLocalValue } from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useStrategyActions } from "./useStrategyActions";

interface Props {
  researchState: ReturnType<typeof useResearchState>;
  strategyActions: ReturnType<typeof useStrategyActions>;
}

export function IndicatorToolbar({ researchState, strategyActions }: Props) {
  const {
    chartType, setChartType, indicatorMenusRef, openIndicatorCategory, setOpenIndicatorCategory,
    favoriteIndicatorIds, focusedIndicator, focusedIndicatorVolumeUnavailable, activeIndicator,
    indicatorParameters, focusedIndicatorVisible,
  } = researchState;
  const {
    renderIndicatorMenuItem, renderIndicatorControl, updateIndicatorParameter,
    toggleIndicatorFavorite, toggleFocusedIndicator, resetIndicator,
  } = strategyActions;
  return (
    <>
      <section className="chart-toolbar">
        <div className="chart-toolbar-menu-row">
          <span className="interval-workspace-badge">
            {copy.chart.dailyWorkspace}
          </span>
          <span className="toolbar-divider" />
          <div className="toolbar-group chart-type-tabs">
            <button
              type="button"
              className={chartType === "candlestick" ? "active" : ""}
              onClick={() => setChartType("candlestick")}
            >
              <CandlestickChart size={15} />
              {copy.chart.candlestick}
            </button>
            <button
              type="button"
              className={chartType === "line" ? "active" : ""}
              onClick={() => setChartType("line")}
            >
              <LineChart size={15} />
              {copy.chart.line}
            </button>
          </div>
          <span className="toolbar-divider" />
          <div className="indicator-menu-system" ref={indicatorMenusRef}>
            <div
              className="indicator-category-menus"
              aria-label={copy.indicatorSettings.menus}
            >
              {INDICATOR_CATEGORIES.map((category) => {
                const open = openIndicatorCategory === category;
                const menuId = `indicator-category-${category}`;
                return (
                  <div
                    className={`indicator-category-menu ${open ? "open" : ""}`}
                    key={category}
                  >
                    <button
                      className="indicator-category-trigger"
                      type="button"
                      aria-expanded={open}
                      aria-controls={menuId}
                      onClick={() =>
                        setOpenIndicatorCategory((current) =>
                          current === category ? null : category,
                        )
                      }
                    >
                      {copy.indicatorCategories[category]}
                      <ChevronDown size={12} aria-hidden="true" />
                    </button>
                    <div
                      id={menuId}
                      className="indicator-controls indicator-category-items"
                      hidden={!open}
                    >
                      {getIndicatorsByCategory(category).map((item) =>
                        renderIndicatorMenuItem(item, category),
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div
          className="indicator-controls indicator-favorites"
          role="group"
          aria-label={copy.indicatorSettings.favorites}
        >
          <span className="indicator-menu-label">
            <Star size={12} aria-hidden="true" />
            {copy.indicatorSettings.favorites}
          </span>
          {favoriteIndicatorIds.map((id) =>
            renderIndicatorControl(getIndicator(id), "favorite"),
          )}
        </div>
      </section>

      <section
        id="indicator-settings-panel"
        className="indicator-settings-bar"
        aria-label={copy.indicatorSettings.title}
      >
        <div className="indicator-settings-title">
          <span>{copy.indicatorSettings.eyebrow}</span>
          <strong title={focusedIndicator === "rsi10PriceSpeed" ? copy.indicators.rsi10PriceSpeed.description : undefined}>
            {copy.indicators[focusedIndicator].name}
          </strong>
        </div>
        {focusedIndicatorVolumeUnavailable ? (
          <span className="indicator-volume-warning" role="status">
            {copy.indicatorSettings.volumeUnavailable}
          </span>
        ) : null}
        {activeIndicator.parameters.length > 0 ? (
          <div className="indicator-parameter-controls">
            {activeIndicator.parameters.map((parameter) => (
              <label key={parameter.key}>
                <span>
                  {copy.parameters[
                    parameter.key as keyof typeof copy.parameters
                  ]}
                </span>
                {parameter.kind === "datetime" ? (
                  <input
                    name={`indicator-${parameter.key}`}
                    type="datetime-local"
                    value={formatDatetimeLocalValue(indicatorParameters[parameter.key])}
                    onChange={(event) =>
                      updateIndicatorParameter(
                        parameter.key,
                        event.target.value ? new Date(event.target.value).getTime() : 0,
                      )
                    }
                  />
                ) : (
                  <CommittedNumberInput
                    name={`indicator-${parameter.key}`}
                    value={indicatorParameters[parameter.key]}
                    min={parameter.minimum}
                    step={parameter.step}
                    integer={parameter.step >= 1}
                    onCommit={(value) =>
                      updateIndicatorParameter(
                        parameter.key,
                        value,
                      )
                    }
                  />
                )}
              </label>
            ))}
          </div>
        ) : (
          <span className="indicator-no-parameters">
            {copy.indicatorSettings.noParameters}
          </span>
        )}
        <button
          className={`indicator-favorite-button ${
            favoriteIndicatorIds.includes(focusedIndicator) ? "favorite" : ""
          }`}
          type="button"
          onClick={() => toggleIndicatorFavorite(focusedIndicator)}
          aria-pressed={favoriteIndicatorIds.includes(focusedIndicator)}
          aria-label={`${
            favoriteIndicatorIds.includes(focusedIndicator)
              ? copy.indicatorSettings.removeFavorite
              : copy.indicatorSettings.addFavorite
          } ${copy.indicators[focusedIndicator].name}`}
        >
          <Star
            size={13}
            fill={
              favoriteIndicatorIds.includes(focusedIndicator)
                ? "currentColor"
                : "none"
            }
          />
          {favoriteIndicatorIds.includes(focusedIndicator)
            ? copy.indicatorSettings.removeFavorite
            : copy.indicatorSettings.addFavorite}
        </button>
        <button
          className={`indicator-visibility-button ${
            focusedIndicatorVisible ? "visible" : ""
          }`}
          type="button"
          onClick={toggleFocusedIndicator}
          disabled={focusedIndicatorVolumeUnavailable}
          aria-pressed={focusedIndicatorVisible}
          aria-label={`${
            focusedIndicatorVisible
              ? copy.indicatorSettings.hide
              : copy.indicatorSettings.show
          } ${copy.indicators[focusedIndicator].name}`}
        >
          {focusedIndicatorVisible ? (
            <EyeOff size={13} aria-hidden="true" />
          ) : (
            <Eye size={13} aria-hidden="true" />
          )}
          {focusedIndicatorVisible
            ? copy.indicatorSettings.hide
            : copy.indicatorSettings.show}
        </button>
        {activeIndicator.parameters.length > 0 ? (
          <button
            className="indicator-reset-button"
            type="button"
            onClick={resetIndicator}
          >
            <RotateCcw size={13} />
            {copy.indicatorSettings.reset}
          </button>
        ) : null}
      </section>
    </>
  );
}
