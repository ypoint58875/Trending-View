"use client";

import { PublishWorkspaceSeries } from "./components/WorkspaceMarketProvider";
import { zhCN as copy } from "./i18n/zh-CN";
import { useResearchState } from "./research/useResearchState";
import { useMarketRefresh } from "./research/useMarketRefresh";
import { useResearchEffects } from "./research/useResearchEffects";
import { useStrategyAnalysis } from "./research/useStrategyAnalysis";
import { useStrategyActions } from "./research/useStrategyActions";
import { useShortcutActions } from "./research/useShortcutActions";
import { useScreeningActions } from "./research/useScreeningActions";
import { useResearchResults } from "./research/useResearchResults";
import { MarketHeader } from "./research/MarketHeader";
import { IndicatorToolbar } from "./research/IndicatorToolbar";
import { ResearchChart } from "./research/ResearchChart";
import { SavedShortcuts } from "./research/SavedShortcuts";
import { StrategyPanel } from "./research/StrategyPanel";
import { ScreeningPanel } from "./research/ScreeningPanel";

export function MarketWorkspace() {
  const researchState = useResearchState();
  const marketRefresh = useMarketRefresh(researchState);
  const researchEffects = useResearchEffects(researchState);
  const strategyAnalysis = useStrategyAnalysis(researchState);
  const strategyActions = useStrategyActions(researchState, marketRefresh, strategyAnalysis);
  const shortcutActions = useShortcutActions(researchState, researchEffects, strategyActions);
  const screeningActions = useScreeningActions(researchState, researchEffects, strategyActions);
  const researchResults = useResearchResults(researchState, strategyAnalysis, strategyActions, screeningActions);

  return (
    <main className="workspace-shell">
      <PublishWorkspaceSeries series={researchState.series} />
      <MarketHeader
        researchState={researchState}
        researchEffects={researchEffects}
        strategyAnalysis={strategyAnalysis}
        screeningActions={screeningActions}
        researchResults={researchResults}
      />

      <IndicatorToolbar
        researchState={researchState}
        strategyActions={strategyActions}
      />

      <div className="workspace-grid">
        <ResearchChart
          researchState={researchState}
          researchEffects={researchEffects}
          strategyAnalysis={strategyAnalysis}
          researchResults={researchResults}
        />

        <SavedShortcuts
          researchState={researchState}
          strategyAnalysis={strategyAnalysis}
          strategyActions={strategyActions}
          shortcutActions={shortcutActions}
          researchResults={researchResults}
        />
      </div>

      <section className="research-lab-grid">
        <StrategyPanel
          researchState={researchState}
          strategyAnalysis={strategyAnalysis}
          strategyActions={strategyActions}
          researchResults={researchResults}
        />

        <ScreeningPanel
          researchState={researchState}
          strategyActions={strategyActions}
          screeningActions={screeningActions}
          researchResults={researchResults}
        />
      </section>

      <footer className="app-footer">
        <span>{copy.footer}</span>
        <strong>{copy.researchOnly}</strong>
      </footer>
    </main>
  );
}
