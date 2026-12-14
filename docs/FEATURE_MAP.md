# Feature Map

## 2026-12-13 Archived v10 and v11 cycle regression tests

tests/range-position-policy.test.ts and tests/same-close-bias-position-policy.test.ts
use tests/helpers/frozen-nikkei-cycle.ts with the pinned Nikkei cycle fixture
under tests/fixtures. The independent v10 and v11 models still compare
historical fills, targets, totals and serialized resumes. No research
directory, local account, production module or network setup is required
to load the fixture. See DATA_SOURCES.md and DEBUGGING.md for recovery.

## 2026-12-13 Candidate verification

Research only. research/nikkei-recovery/study.ts exposes volatility
warning starts and optional cutoff perturbations. weight-validation.ts
checks fused V5 signals, recovery schedules and saved layered cycle
allocations against weights.json. See README.md and weight-validation.json
in that directory. No UI, configuration or production dependency changes.

## 2026-12-13 Isolated exposure research

research/nikkei-recovery/export.mjs and audit.ts accept --weights for a
separate read-only account copy. weights.ts and weights.json cover layered
cycle allocation, published tiers, V5 warning reasons and entry confidence.
See the local README for the replay contract. No production linkage.

## 2026-12-13 V5-Opt recovery fusion

| Feature | Implementation | Checks |
| --- | --- | --- |
| Weekly recovery heat and deep joint hold | lib/analysis/v5-opt-context.ts uses sma200-risk, weekly-market-context and vol-derivatives-risk. WorkspaceMarketProvider supplies the existing seven feeds. ValidatedCycleShortcuts and app/i18n/zh-CN.ts show decisions and missing inputs across desktop monitors. | tests/v5-opt-context.test.ts and tests/vol-derivatives-risk.test.ts verify source independence, timing, cache revisions, exposure and history bounds. |
| Independent model checks | research/nikkei-recovery/study.ts, fusion.ts, fusion.json and README.md | Old reference parity, 300 jobs, three causal prefixes and full production parity. No runtime or test imports from research. |

## 2026-12-13 Historical quote review and deep recovery research

- Cycle Validation links lib/market/nikkei-freshness.ts, cycle-validation-service,
  validated-cycle-strategy and its store, StrategyValidationWorkspace and
  app/i18n/zh-CN.ts. The oldest disputed OHLC extends verification during
  continuation, restoration and seeding. The task card distinguishes errors
  from saved progress. Regression coverage is in nikkei-freshness,
  cycle-validation-service, validated-cycle-strategy, store and rendered-html tests.
- Trend Analysis research is isolated in research/nikkei-recovery/deep-risk.ts,
  deep-risk.json and README.md. No model, protocol, settings or trading changes.

## 2026-12-13 Offline Nikkei reconciliation and V5 recovery research

| Study | Implementation | Evidence and verification |
| --- | --- | --- |
| Ten-session V19 reconciliation | research/nikkei-recovery/export.mjs and audit.ts use a read-only Edge copy, official OHLC checks, account alignment, schedule, rule locks and the production rolling report | results.json audit and verify.ts cover frozen history, three lock extensions, volume repairs and a separate task sensitivity. The old task digest is unresolved. |
| Historical release and weekly recovery | research/nikkei-recovery/study.ts compares V5-Opt, weekly confirmation, gated staging, execution caps, ablations and pruning | README.md, results.json and verify.ts cover causal prefixes, next-open allocations, stress and resume. No runtime dependency, trading change or UI change. |

| Feature | Implementation | Contract | Verification |
| --- | --- | --- | --- |
| Risk feed refresh, missing-data guard, volume backfill & cycle subtask bar | `lib/market/trend-risk-inputs.ts`, `lib/analysis/vol-derivatives-risk.ts`, `WorkspaceMarketProvider.tsx`, `ValidatedCycleShortcuts.tsx`, `lib/market/{quality,series,workspace-series,shortcut-refresh}.ts`, `screening-local-engine-{protocol,client}.ts`, `scripts/screening-engine-coordinator.mjs`, `cycle-validation-service.ts`, `StrategyValidationWorkspace.tsx`, `zh-CN.ts` | Eliminate Workerd zombie background refresh promises; auto-backfill stale risk feeds via `?refresh=1`; withhold V5-Opt conclusion when required latest risk feeds are missing; trigger full-window volume repair when completed bars lack volume; expose per-subtask live progress bars (`第 X 个子任务`) in Cycle Validation. | `npm test` (576 unit + build + 6 rendered-html), live `/api/trend-auxiliary?refresh=1` backfill through 2026-12-11, and `research/v5-opt-stale-release-ablation/` |
| Risk snapshot and preview version | app/api/trend-auxiliary/route.ts, lib/market/fingerprint.ts and trend-auxiliary-cache.ts, WorkspaceMarketProvider, vol-derivatives-risk, v5-opt-context, sma-position-overlay, validated-cycle-preview, its client and Worker | Digest all seven feeds, compare same-date values and send the risk snapshot to preview workers. Preserve published history. | vol-derivatives-risk, validated-cycle-preview and rendered-html tests |
| Research desktop | app/MarketWorkspace.tsx, app/research hooks, panels and workspace-shared.tsx | Retain daily chart, indicator, strategy, screening and saved shortcut behavior. | rendered-html and screening-parameter-library tests |
| Shared saved backtests | WorkspaceMarketProvider, useSavedBacktests, saved-backtests-client, useResearchState, useResearchEffects, useScreeningActions and StrategyValidationWorkspace | One shared list and folder cache, bounded read and stale-response guard. | saved-backtests-client tests and desktop navigation smoke |
| Cycle scheduling | StrategyValidationWorkspace, cycle-validation-service, strategy-cycle-validation-store, screening-local-engine-client and screening-worker-client | Preserve the Nikkei policy, acknowledged IDs, resume signatures, pending limit and ordered completion. | cycle-validation-service, strategy-cycle-validation, screening-engine-coordinator and rendered-html tests |
| Engine modules | lib/analysis/strategy-combinations.ts, combination-model, combination-timeline, combination-execution, combination-candidates, combination-ranking, combination-optimizer, backtest.ts, backtest-model, backtest-allocation, backtest-execution and backtest-performance | Stable public imports, ordering, fees, fill timing, accounting and checkpoint formats. | analysis, screening-exact-performance, screening-validation and strategy-cycle-validation tests |
| Research RSI10 / price speed ratio | `indicators.ts`, `indicator-registry.ts`, `PriceChart.tsx`, `EChart.tsx`, `MarketWorkspace.tsx`, `zh-CN.ts` | Optional momentum pane compares the signed, 252-session normalized RSI10 and price moves over a configurable window. It excludes opposing moves, negligible price changes, and the unconfirmed tail. Reference lines at ±1 show equal speed. | Registry, causal ratio and chart tests, plus the independent RSI10 event study |
| Cycle Validation Nikkei OHLC verification | `nikkei-freshness.ts`, `shortcut-refresh.ts`, `/api/market`, Cycle Validation and Research workspaces, validated cycle history and stores, `zh-CN.ts` | Require official OHLC for historical sessions in the latest 32-session review or longer account interval. Today's completed session uses a fresh Yahoo daily response retrieved at or after 14:31 UTC+8. Later official corrections rescreen the affected suffix. A Research winner cannot publish with mismatched prices. Same-date sync ranks revisions before selection counts. | Official 2026-11-12 regression, 14:31 Yahoo cutoff, historical coverage guard, next-day reconciliation |

## 2026-12-02 V5-Opt Plan B vol-derivatives gate & Cycle Validation v18 SKEW/VVIX + IG credit pause

| Feature | Implementation | Rule and scope | Verification |
|---|---|---|---|
| Multi-source risk input failover | `lib/market/trend-risk-inputs.ts`, `scripts/market-relay.mjs`, `app/api/trend-auxiliary/route.ts`, `data/processed/v5-opt-vol-derivatives.json`, `scripts/sync-vol-derivatives-snapshot.py` | Ordered failover for all 7 risk feeds: `vix`/`vvix`/`vix3m` try Cboe official CSV (via proxy-aware local relay) then Yahoo Finance (`query1`/`query2` failover); `skew` tries Yahoo `^SKEW` then Cboe `SKEW_History.csv`; `move` tries Yahoo `^MOVE` (`query1`/`query2`); `credit` tries Yahoo `HYG/IEF` then overlap-scaled `JNK/IEF`; `igCredit` tries Yahoo `LQD/IEF` then overlap-scaled `VCIT/IEF`; all fall back to D1 `trend_risk_cache` and verified local snapshots. | `tests/vol-derivatives-risk.test.ts` and `DATA_SOURCES.md` |
| V5-Opt Plan B vol-derivatives & MOVE bond-vol hold gates | `lib/analysis/vol-derivatives-risk.ts`, `lib/analysis/v5-opt-context.ts`, `WorkspaceMarketProvider.tsx`, `TrendAnalysisWorkspace.tsx`, `ValidatedCycleShortcuts.tsx`, `zh-CN.ts` | Strictly causal `prior VVIX / SMA60 >= 1.20 AND prior VIX / prior VIX3M >= 1.00` (`vol-derivatives-hold`) and `prior MOVE / SMA60 >= 1.20` (`move-vol-hold`) block V5-Opt exposure increases (parallel to `sma200-hold`) without blocking reductions; redundant `trendRecovery` removed; missing/stale > 7d falls back permissively. | `tests/vol-derivatives-risk.test.ts`, `tests/v5-opt-context.test.ts` |
| Cycle Validation v19 decoupled 1-day ordinary-cut buffer | `lib/analysis/sma-position-overlay.ts`, `lib/analysis/validated-cycle-preview.ts`, `app/i18n/zh-CN.ts` | `nikkei-cycle-defer-cut-v19` keeps the inner v18 state machine unchanged (including SKEW/VVIX + LQD/IEF macro pause and pruned `atr-shock`) and adds a decoupled execution-layer buffer that defers fresh non-risk ordinary reductions by strictly 1 trading day while executing `early-stop` and `skew-ig-exit` immediately; archives v18 as `SKEW_IG_POSITION_OVERLAY_MODEL`. | `tests/vol-derivatives-risk.test.ts`, `tests/validated-cycle-strategy.test.ts`, `research/rsi-price-speed/output/decoupled-1d-buffer-audit.json` |
| Cycle Validation v18 SKEW/VVIX + IG credit pause | `lib/analysis/sma-position-overlay.ts`, `lib/analysis/vol-derivatives-risk.ts`, `lib/analysis/validated-cycle-preview.ts`, `lib/analysis/strategy-cycle-validation.ts`, `WorkspaceMarketProvider.tsx`, `PriceChart.tsx`, `zh-CN.ts` | `nikkei-cycle-skew-ig-v18` temporarily parks executed allocation at `0%` when `((prior SKEW >= 145) OR (prior VVIX / SMA60 >= 1.20)) AND prior LQD/IEF < SMA63` and auto-resumes when cleared without mutating inner v17 state; disables counterproductive `atr-shock` in v18 while retaining `early-stop` and `recovery` (archives v17 as `NO_REBOUND_POSITION_OVERLAY_MODEL`). | `tests/vol-derivatives-risk.test.ts`, `tests/validated-cycle-strategy.test.ts` |

Continue Validation supplies saved history anchor dates to the shared market
refresh. Missing anchors trigger a full-history request before screening and
replay. The market canonical tests cover anchor recovery and backup retention.

## Cycle validation preferences

| Feature | Implementation | Rule and scope | Verification |
|---|---|---|---|
| Remember screening parameters and grow evaluation history | `StrategyValidationWorkspace.tsx`, `lib/analysis/cycle-validation-preferences.ts`, `DEBUGGING.md` | Store exact screening start, end, and step per browser origin. Grow the requested evaluation history by completed Nikkei sessions after the saved end date. A legacy task can seed these settings. A running task retains its resume parameters. | `tests/cycle-validation-preferences.test.ts` covers round trips, repeated refreshes, manual rebasing, and missing history. `tests/rendered-html.test.mjs` checks route and form integration. |

## 2026-11-22: Cycle continuation search

| Feature | Implementation | Rule and scope | Verification |
|---|---|---|---|
| Bounded pair replay | `lib/analysis/strategy-combinations.ts` | Use a completed core-inactive close to restore exact two-leg state before the scoring window | Screening exact performance tests and full-result digest comparison |
| Versioned cycle parameter profile | `lib/analysis/cycle-parameter-profile.ts`, `StrategyValidationWorkspace.tsx`, screening worker and local protocol, cycle validation store | Trim four grid tails only for new qualifying Nikkei cycle decisions after calibration. Preserve compatible historical accounts and distinguish new job and checkpoint identities. | Profile scope, engine execution, checkpoint identity and legacy-account tests |

## 2026-11-19: History recovery and cycle report captions

| Nikkei history recovery | `canonical.ts`, `series.ts`, `shortcut-refresh.ts`, `workspace-series.ts`, `MarketWorkspace.tsx` | Short Nikkei caches request full history; adjustment replacement cannot truncate stored history; validated-account checks remain strict | `market-canonical` tests |

Cycle report cards and chart omit five explanatory captions; titles, legends, dates and returns remain visible.

## V5-Opt Nikkei trend context

| Feature | Implementation | Rule and scope | Verification |
|---|---|---|---|
| V5-Opt enhanced risk replay | `lib/analysis/v5-opt-context.ts`, `sma200-risk.ts`, `weekly-market-context.ts` | 0/10/40/100 completed-close targets take effect next open. A realized-volatility warning from full exposure uses 10% (orange). VIX spikes take precedence at 40%. Neither warning opens from flat. VIX exhaustion requires close > SMA20. Stale/missing VIX blocks normal recovery below SMA20. Inclusive BIAS200 ±6% gates increases. | `tests/v5-opt-context.test.ts` and independent daily comparison |
| Shared risk presentation | `WorkspaceMarketProvider`, `ValidatedCycleShortcuts`, `PriceChart`, `StrategyCycleRollingChart`, `TrendAnalysisChart`, `TrendAnalysisWorkspace`, `context-chart.ts`, `zh-CN.ts` | The side monitor shows the latest close target and flags stale VIX or credit. Chart bands use the allocation timing documented below. | `market-context`, `strategy-cycle-rolling-chart`, and `rendered-html` tests |
| Trend price and indicator views | `TrendAnalysisWorkspace`, `TrendAnalysisChart`, `trend-panels.ts`, `zh-CN.ts` | Daily candles by default with a daily close line option. V5-Opt, six 20/60/200-session BIAS and slope indicators, and four auxiliary tabs share the daily axis; non-V5 panels compute lazily via `buildTrendPanel`. Single-line continuous tabs (BIAS, slope, ATR, VIX, spread, etc.) display rolling 3-year causal P5/P10/P90/P95 quantile lines, keeping missing auxiliary intervals blank. | `weekly-market-context`, `strategy-cycle-rolling-chart`, and `rendered-html` tests |
| Shared Nikkei auto-sync & SPA navigation | `AppNavigation.tsx`, `WorkspaceMarketProvider`, `trend-auxiliary-cache.ts`, `workspace-series.ts`, `TrendAnalysisWorkspace`, `StrategyValidationWorkspace`, `ValidatedCycleShortcuts`, `app/api/trend-auxiliary/route.ts` | Bottom tabs use Next.js `<Link prefetch={false}>` client navigation so `WorkspaceMarketProvider` retains Nikkei history, memoized `completedNikkei`, `validatedCycles`, `savedBacktests`, and IndexedDB-backed auxiliary risk snapshots (`ETag`/`304`) across workspace switches without full reloads; runs session-aware 5-minute auto-refresh during JPX trading and post-close windows. | `weekly-market-context`, `local-launcher`, and `rendered-html` tests |
| Shortcut monitors | `ValidatedCycleShortcuts`, `zh-CN.ts` | Research and cycle shortcut cards show the model title, close target, and latest completed session date. Trend Analysis shows the detailed monitor. | `market-context` test |
| V5-Opt candle bands | `context-chart.ts`, `useNikkeiCloseTargetChart`, the three chart consumers | Research, Cycle Validation, and Trend Analysis shade each candle by the shared Nikkei close target. The Trend Analysis subplot shows the same target. | V5-Opt target-date and zoomed SVG tests |
| BIAS and slope comparison | `TrendAnalysisChart`, `trend-panels.ts`, `zh-CN.ts` | Six BIAS and slope tabs display raw and smoothed daily lines with quantiles based on the smoothed line. | `weekly-market-context` |
| Default chart windows | `EChart.tsx`, `PriceChart.tsx`, `StrategyCycleRollingChart.tsx`, `TrendAnalysisWorkspace.tsx` | Research, the cycle report, and Trend Analysis open at the latest 128 available sessions. Trend Analysis can return to 128 with its range preset. Earlier bars stay available through pan and zoom. | `chart-config`, `strategy-cycle-rolling-chart`, and `rendered-html` tests |
| Workspace headers | `TrendAnalysisWorkspace`, `StrategyValidationWorkspace`, `globals.css`, `zh-CN.ts` | Both workspaces open directly into their panels. Trend refresh is in the chart toolbar. | `rendered-html` and browser smoke check |
| Auxiliary coverage & portable cycle state | `/api/trend-auxiliary`, `/api/portable-cycle-state`, `trend-risk-inputs.ts`, `portable-cycle-state.ts`, D1 `trend_risk_cache`, `WorkspaceMarketProvider`, `validated-cycle-strategy-store.ts`, `strategy-cycle-validation-store.ts` | Non-blocking local hydration returns seeded/cached VIX and HYG/IEF immediately on startup while refreshing upstream in the background; validated cycle profiles and latest task mirror bidirectionally to D1 so copying the project folder across machines preserves recent validation data. | Auxiliary route smoke check, portable profile import tests, and as-of join tests; `DATA_SOURCES.md` |
| Rule-locked cycle screening skip | `sma-position-overlay.ts`, `strategy-cycle-validation.ts`, `validated-cycle-strategy.ts`, `screening-local-engine-client.ts`, `StrategyValidationWorkspace.tsx`, `zh-CN.ts` | Skips the 1.4M-candidate screening optimizer on scheduled decision dates where `SmaPositionOverlay` post-bar allocation and internal state are 100% invariant to screening (`wma-gate`, `stop-wait`, `early-stop`, `atr-shock`), resolving pre-queue prefixes, cancelling newly unlocked chains in the local engine, and fast-forwarding daily continuation via `advanceRuleLockedValidatedCycle`. | `tests/validated-cycle-strategy.test.ts` (all 4 lock reasons, daily continuation fast-forward, and local engine batch skip callback) |

Older weekly display entries below describe the original integration. The
weekly signal remains an internal input and independent BIAS/slope indicators
remain registered.

## Holding-dependent full-screen backtest (complete)

Cycle v17 (`nikkei-cycle-no-rebound-v17`) removes the v16 flat first-entry
SMA200 gate and the flat rebound entry from active Cycle Validation, and runs
on the regular trend-filtered screening calendar without extra bearish-day
holding rescreening. Upgrading a saved cycle account to v17 prunes extra
holding-rescreen snapshots and retains a prior-rule backup. Archived v16
(`WEAK_FIRST_ENTRY_POSITION_OVERLAY_OPTIONS`) and general Research default v15
(`DEFAULT_POSITION_OVERLAY_OPTIONS`) remain preserved.

Cycle v16 blocks an ordinary flat-account buy when raw BIAS200 is between
-6% and zero, the close is below SMA20, and SMA200 is lower than 20 sessions
earlier. The cycle workspace, research shortcut upgrades, and task seeding
use `CYCLE_POSITION_OVERLAY_OPTIONS`. The controller checks the rule before
applying any buy-side state mutations. Candle diagnostics expose the blocker
for a flat ordinary buy. The optimizer, ordinary research default, and archived
v15 replay use their prior policies. Saved cycles upgrade from their stored
winners with a previous-rule backup. See the order, tooltip and preview tests.

Default v15 shares the RSI10 series between entry E and shape
liquidation in `sma-position-overlay.ts`. The localized rule copy uses
the same entry lookback, threshold, and period constants. The existing
validated-cycle preview upgrades saved v14 accounts with their stored
winners and retains a v14 rollback copy.

Default v14 removes the two-session reversal extension from
`sma-position-overlay.ts` and retains v13 in archived plans. The
validated cycle replay attaches point-in-time rule diagnostics,
screening winner and signal, and actual target to each evaluated date.
`validated-cycle-preview.ts` upgrades old or incomplete reports with
stored winners. `PriceChart.tsx` renders the compact tooltip from this
report, with labels in `app/i18n/zh-CN.ts`. The tooltip selects entry or
exit signals using the pre-decision position and shows only detected
signals and relevant blockers. Tests cover rollback, archived behavior,
quiet days, and blocker selection.

Default v13 links hard-risk ordering, risk attribution and the flat
reversal entry in `sma-position-overlay.ts` to close-proxy and next-open
execution, chart labels and localized rules. Risk reason is optional on
fills so archived reports still render. The shared validated-cycle upgrade
uses stored winners and a rollback backup. The v12 research remains pinned
to its original overlay. Regression coverage lives in
`tests/risk-reversal-position-policy.test.ts`.

The research-only `priority-study.ts` crosses v12 post-stop eligibility,
flat-entry precedence, pending-clear handling, and risk attribution.
It reuses the frozen calendar or recalculates each variant's eligibility
with exact cached winners. The 103-case comparison and 17 daily traces
link to `research/nikkei-holding-rescreen/PRIORITY_RESULTS.md`.

The user adopted the SMA11-only ordinary full-clear gate as default overlay
v12. `sma-position-overlay.ts` preserves archived v11 behavior, both partial
reduction checks and independent protections. The existing shared-account
upgrade replays saved winners and retains a rollback backup; it does not
re-screen historical dates. Locale copy and full-clear tests cover v12.

`exit-timing.ts --slope` uses the research-only `clear-slope.ts` hook to
compare 24 full-clear slope gates. Partial reductions and other native guards
are preserved. `audit-clear-slope.py` checks the 26 replays, metrics and
control ledgers in `exit-slope`. No production rule changed.

The same research runner also supports `--delay` and `--candle`. Fixed delays
and candle/close-dependent submission use the native exit policy, a bounded
one-to-three-session wait, and cached point-in-time screening results.

Research-only supplemental exit timing: `exit-timing.ts` compares same-close,
next-close acceleration and strict next-close confirmation. The research
Stepper allows a forced close without changing the production overlay. Only
full-clear signals from newly screened holding dates qualify. The five
replays use cached point-in-time winners and export full/500/250-session
metrics and daily fills under `exit-timing`. No policy was adopted.

The cycle validation workspace now adopts the audited policy. Its regular
calendar remains the batchable minimum; `selectHoldingCycleWinners` in
`lib/analysis/strategy-cycle-validation.ts` resolves extra bearish dates
using actual units from the preceding close for each window. The workspace
persists completed winners through the existing task store, and
`validated-cycle-strategy.ts` replays the accepted calendar. Published dates
remain frozen and the Chinese status copy describes the holding exception.
Tests cover first-candle screening, clearing, cached winners and frozen dates.

`research/nikkei-holding-rescreen/plot-divergences.py` adds a local chart album
with one vertically stacked comparison per contiguous target divergence and
a trailing 500/250-session return table. It reads completed artifacts only
and verifies date/target alignment and the existing 500-session summary.

All 2,000 sessions passed the independent audit. The study reused 1,293
original winners and added 149 full screens. The rescreen returned 408.63%
vs 463.09% for baseline, with 15.64% vs 10.88% maximum drawdown. Five same-state
target changes include one direct clear and four canceled pending clears.
The full paths differ on 32 target dates. `RESULTS.md` and the outputs indexed
by `output/latest.json` contain the report, attribution, and charts. The notes
below record interim checkpoints; no production policy was adopted.

CPU expansion:prefetch.ts/prefetch-pool.ts and tests add5independent future-date
children beside the existing main child (6total on8logical CPUs). Main run.ts
and its model/source identity are unchanged.32candidate lookahead,free-memory
reserve,RSS bounds,exact-request publication and main-directory priority preserve
chronological actual-holding eligibility. Some flat dates may be precomputed but
are never accepted. Existing jobs/progress remain. Runtime sample:CPU80%,5extra
children1.7GiB,no errors;66committed days/3extra accepted winners audited. The
background launcher starts this sidecar on later resumes. See research README,
MODULE_PATTERNS,TECH_RESEARCH,DATA_PIPELINE,CACHE_POLICY and CODEX_STATE.

Latest continuation identity9e9fc2eb97a74df1c0d049848007af3ab03220378168ecefe210c433b17dd8c6;
65days/two extra winners committed at handoff. A source-verified one-time report
initialization migration preserved completed optimizer work. Three study/report
tests (plus21cycle tests) pass,including complete zero-difference report/plot
self-comparison and exact reproduction of the existing carried-only diagnostic.
User requested detailed post-completion attribution;report.ts/plot.py now cover
same-state new/old/no-screen comparisons,first divergence,additive daily/monthly/
annual/500-session contributions,dominant months and standalone charts. Active
30-minute app heartbeat follows this chat quietly until completion/failure;
then verifies and analyzes real outputs and pauses. No new production policy.

User confirmed restoring complete new-winner screening on normally skipped
downtrend bearish candles when the alternative account actually holds units.
research/nikkei-holding-rescreen/model,run,model.test and README link the gate,
full production optimizer,original-winner reuse,continuous v11 account,atomic
daily progress and isolated child checkpoints. Original calendar and strong-up
skips stay;flat accounts keep original filtering. No application/account policy
adoption. Fresh npm test passes513unit/build/5HTML,plus23focused checks,typecheck
and scoped lint. Original optimizer winner parity passes;Python independently
verifies the committed partial prefix. Full computation and final production
parity/performance remain pending;output/latest.json is the live status source.
report.ts and audit.py verify causal eligibility,fee/slippage account arithmetic
and same-state extra-screen exit attribution. run-background.ps1 continues the
durable job and runs both reports/audits;no service or scheduler is installed.
TECH_RESEARCH,DATA_SOURCES,DATA_PIPELINE,CACHE_POLICY and CODEX_STATE document
the incremental choice,local frozen source,recovery and retention boundaries.


## Confirmed holding-bearish current-strategy backtest

User-selected scope reuses research/nikkei-downtrend-signal-review holding-
downtrend replay: original decisions OR actual holding with close below open.
No new winner screening;native v11,two-bar resolution and all other dates stay.
Fresh full replay gives350.59114%/DD12.61744%/141fills versus baseline463.09228%/
DD10.87532%/128fills,with149 additional checks. Exact requested-mask identity
holds on all2000 days;25 tests,typecheck,lint,production parity,12 prefix/resume
checks and independent8000-observation audit pass. Original frozen source ends
2026-10-26. Link:FINDINGS,README,existing outputs and CODEX_STATE. Research only;
formal app/account/filter rules unchanged. No shared pattern or source update.

## 2026-11-10 shared regions and switch-memory linkage

| Feature | Implementation | Verification / persistence |
| --- | --- | --- |
| Context region projection | analysis/context-chart; TrendAnalysisChart; PriceChart; StrategyCycleRollingChart | Same colors/retained states; inherited full-history first visible state; causal prefixes |
| Cycle result background | StrategyValidationWorkspace contextHistoryBars in fresh/saved paths | Existing candles/fills/tooltip outputs unchanged; controlled cached-profile browser preview |
| Research overlay switch | PriceChart contextSeries; MarketWorkspace; i18n/globals.css | Default on;right-side control strip;toggle/reload;does not affect trade results |
| Remembered switches | workspace-switch-preferences; useWorkspaceSwitchPreferences; MarketWorkspace | Versioned4096-character localStorage;context flag and A/B/C filter drafts;no new tab preference |
| Single trend worksheet strip | VISIBLE_TREND_TABS; TrendAnalysisWorkspace; IndicatorTabs |11 retained choices;research-identical size;centered footer;desktop-only policy |


## 2026-11-10 desktop worksheet layout update

| Feature | Linked files | Behavior / checks |
| --- | --- | --- |
| Shared worksheet tabs | components/AppNavigation; components/IndicatorTabs; globals.css | Footer,research indicators,trend indicators and chart mode share flat tab styling; selected underline; overflow scroll |
| Desktop trend layout | trend-analysis/TrendAnalysisWorkspace; i18n/zh-CN; globals.css | Left six-line overview,right monitor/source panel; weekly/close tabs in chart heading;18 indicator tabs stay in reserved lower band |
| Navigation cleanup | MarketWorkspace; strategy-validation/StrategyValidationWorkspace | Removed redundant top cycle link and upper-left research-back link; footer routes remain |
| Desktop-only scope | AGENTS; README; globals.css; rendered-html tests | No independent mobile app exists; seven phone/tablet width branches removed; minimum1180px;desktop accessibility retained |


## 2026-11-10 integrated trend feature linkage

| Feature | Implementation | UI / rules | Verification / data |
| --- | --- | --- | --- |
| Three native pages | app/layout.tsx; components/AppNavigation; trend-analysis/page/workspace | Footer links use browser document navigation between Research, Cycle Validation, and Trend Analysis. `zh-CN.ts` supplies labels and `aria-current` marks the active route. | Rendered link targets and active route; desktop navigation from a completed cycle report. |
| Unified price identity | market/workspace-series; WorkspaceMarketProvider; MarketWorkspace; StrategyValidationWorkspace | canonical Nikkei profile/cache; complete closes; anchor checks | weekly-market-context tests; existing canonical/refresh/cycle suites |
| Weekly six-line display and monitors | context-replay; weekly-market-context; market-context; PriceChart; ValidatedCycleShortcuts |4/12/40 developing weeks,3 daily smooth/confirm, retain on disagreement | full6570-date reference parity; causal prefix/close/limit tests |
|18 indicator panes | trend-panels; TrendAnalysisChart; IndicatorTabs; EChart; globals.css | compact two-row card inside reserved indicator lower band; overflow arrows | browser18 tabs/no-overlap/mobile; panel/null/lag tests |
| Historical auxiliary snapshot | import-trend-auxiliary script; API trend-auxiliary | visible per-source dates, no auxiliary direction gating | processed JSON, raw backups, source registry, DATA_SOURCES |


## Strict screening-skip safety audit (research only)

`research/nikkei-screening-skip-audit` links the frozen full-screen source to
same-state actual/omitted decision branches, cash/fill/risk identity, carried
plan identity and normalized-signal counterexamples. It retains production
nondecision semantics and does not add daily old-winner checks. Of 1,293 dates,
1,247 preserve fills, 949 preserve full account/risk and 157 also preserve the
plan after observing the winner. No pre-screen rule-only skip is certified.
The 157-date combined hindsight replay is exact but is not a deployable gate.
Tests: three audit plus 21 cycle tests, typecheck/lint, production parity,
serialized probes, causal prefix, actual restart and independent Python audit.
Artifacts: raw/progress in ignored data/<identity>, summary/branches/date CSV
in output/<identity>. Docs: README/FINDINGS, CODEX_STATE, DEBUGGING,
TECH_RESEARCH and DATA_SOURCES. No production behavior or shared pattern change.

## Downtrend continuation signal review (research only)

research/nikkei-downtrend-signal-review/model/run/model.test/audit.py and
README/FINDINGS/RESULTS link the existing full-screen2000-session source to
current v11 production-baseline parity,additional current-winner two-bar checks,
actual inherited holdings,three declared continuation scopes,protected/pending
exits and same-state no-request attribution. No new winner screening or UI change.
Frozen sample ends2026-10-26,not current browser state. Narrow body-run2 checks
have no sells;close-run4 checks alter one target;broader holding-down checks
materially worsen this sample. MA2 trigger differs from simple body sign flips.
25 focused tests,typecheck,lint,12 prefix/resume checks,actual extraction restart
and independent8000-observation audit pass. Checkpoints/raw provenance in ignored
data/<identity>,daily results in output/<identity>. Links:CODEX_STATE,DEBUGGING,
TECH_RESEARCH,DATA_SOURCES. No adoption or shared pattern change.

## Adopted v11 BIAS-only same-day holding-add restriction

- Core:sma-position-overlay.ts adds current v11,current-close gate index and
  RANGE model/options archivev10. Range3,actual-fill costs,risk/partial priority
  and entry conditions remain.
- Cycle:strategy-cycle-validation.ts retains archived lag context;both v11
  controllers use today's completed BIAS at the existing close proxy. Ordinary
  next-open orders still use completed signal-day data only.
- UI:zh-CN entryRules/executionNote state same-day onset/release,no SMA20 slope
  condition,holding-add-only scope and ordinary next-open execution.
- Persistence:existing preview/promotion,current-rule sync,revision CAS,
  cancellable worker,atomic upgrade and one old-rule backup. Staticv10 stays.
- Tests:new same-close-bias suite;range tests pinnedv10;archived bias/rebound,
  store v9/v10->v11 and rendered wording. Research v10 imports pinned in
  nikkei-bias-six-sizing model/run/gate-model/gate-model.test.
- Docs:README,ARCHITECTURE,FUNCTIONS,DEBUGGING,CODEX_STATE,TECH_RESEARCH.
  No provider,data,secret,protocol or shared architecture pattern change.

## Isolated same-day holding-add gate comparison (no adoption)

- Code: research/nikkei-bias-six-sizing/gate-{model,run}.ts;3 model tests and
  independent gate-audit.py. Retains actual v10 controller,with clone-isolated
  research-only gate injection. Current/same-close native parity and zero
  shared-feature leakage are verified.
- Rules:current next-session BIAS,off,same-day BIAS/slope-turn/AND/OR;current
  plus slope/AND are separate additive controls. Only invested holding adds
  change;flat entries,reductions,risk/range3 rules retained.
- Outcome:BIAS/OR463.09% tie,slope/AND455.65%,current458.46%;allfinal50099.85%,
  DD10.88%. Additive459.04% is not replacement AND. Timing sensitivity weakens
  the small BIAS advantage. No production adoption.
- Verification:8 focused tests/typecheck/lint,8 prefix/resume paths,8 masks/
  16000 daily equities/all fills independently audited;2-case stop/6 resume.
- Docs:GATE_DESIGN,GATE_RESULTS,README,CODEX_STATE,DEBUGGING,TECH_RESEARCH.
  No source/provider/account/production/API/shared-pattern change.

## BIAS double-condition and retained-six sizing research (no adoption)

- Implementation: research/nikkei-bias-six-sizing/{model,run}.ts; reuses
  market-context six curves/retained3-day confirmation and current v10 actual
  fill replay. Frozen winners are not rescreened.
- Rules: strict BIAS20 SMA3 down3 AND first SMA20 slope SMA3 downturn; additive
  holding-add veto,half/clear sleeves with both recovery semantics; weak-state
  original-target multipliers75/50/25/0%. Same-close BIAS-only timing diagnostic
  and broader falling-condition cases are separately identified.
- Verification:5 model tests; independent audit.py checks15 cases/30000 daily
  equities/all fills/context formulas;3 native serialized resumes and causal
  prefixes,13 sleeve prefixes; actual case-boundary stop/resume.
- Docs: research DESIGN/README/RESULTS; CODEX_STATE,DEBUGGING,TECH_RESEARCH,
  DATA_SOURCES. No UI,production,account,protocol or shared-pattern change.
- Outcome: no evidence supporting blanket weak-state cuts or double-condition
  half/clear. Single additional add veto has insufficient, timing-sensitive
  benefit. Native shadow sleeves do not establish integrated-controller parity.

## Adopted v10 range3 ordinary full-exit protection

- Core: sma-position-overlay.ts versions v10/archive v9, actual-fill episode,
  daily request/partial checkpoint, full-exit protection and risk bypass.
- Execution: backtest.ts allocation/single/summary paths and cycle-validation.ts
  both accounts notify actual fills; next-open and Nikkei-close timing retained.
- UI: zh-CN positionOverlay priority/exitRules/executionNote disclose overriding
  original ordinary clears, preserved partial/risk exits and actual entry cost.
- Persistence: existing validated-cycle-preview/store promotion, revision CAS,
  cancellable worker and one old-rule backup; no new DB schema. New checkpoints
  retain only bounded range/request state and reject incompatible old context.
- Tests: range-position-policy, archived bias-add/rebound, validated-cycle store
  v9->v10 backup/idempotence, rendered rule count/copy and historical458.46% path.
- Archives: context-entry adoption integration, small-move and range-integration
  source/test imports pin v9 explicitly. Native v8 archives remain unchanged.
- Memory: README,ARCHITECTURE,FUNCTIONS,DEBUGGING,CODEX_STATE,MODULE_PATTERNS,
  TECH_RESEARCH,DATA_SOURCES,DECISIONS. No credentials/provider/protocol changes.

## Range3/range10 signal-priority integration research (no adoption)

research/nikkei-range-exit-integration DESIGN/model/report/run/tests/audit/README/
RESULTS link current v9 production controller and real cycle report with frozen
original decisions and prior small-move replay. Five cases distinguish blanket
ordinary full-exit protection from explicit base-clear/necessary pending-clear
priority; accepted base partial sells are preserved in priority controls.
Same-state probes and lineage serialize with controller/cash/episode; deferred
spells track cancellation, eventual risk/ordinary exit and post-age5 losses.
Exact prior3-path and actual baseline fill parity;22 combined tests,5 fresh
audits,10 prefix/resume pairs,80 independent metric groups/10000 trace checks.
No production/UI/account/config changes; results require preserving the chosen
priority contract. Memory links: CODEX_STATE,FUNCTIONS,MODULE_PATTERNS,
TECH_RESEARCH,DATA_SOURCES,DEBUGGING.

## Cycle holding-coverage removal and priority wording (2026-11-06)

Supersedes older entries retaining a read-only coverage display. Validation UI
no longer renders holding-coverage ranges or reads their localStorage setting.
Linked files: app/strategy-validation/StrategyValidationWorkspace.tsx,
app/i18n/zh-CN.ts, tests/rendered-html.test.mjs, docs/CODEX_STATE.md.
The pure strategy-cycle-monitoring helper and its research/test consumers remain;
no saved preferences, account history, task state or backup is deleted.
The existing page source contract now rejects any monitoring display/read path.

Base-strategy priority refers to the currently selected strategy relative to
supplemental/shape rules. Incoming-versus-previous screening-winner conflict
priority remains incoming-current-signals-on-conflict-v1. UI label clarifies
this distinction; report.updateReturn and report.rebalances remain unchanged.
No shared module, protocol, provider or execution policy changes.

## Small-move ordinary full-exit research (no adoption)

research/nikkei-small-move-exit links DESIGN/model/run/9 tests/audit/README and
v8/v9 reports to frozen full-screen-6-15 decisions, production controller,
shared risk probe/economic ledgers. Actual first-entry cost/causal extrema
serialize with account. Full-exit protection retains pending0; partial/risk
sales pass. Each version gets same21 cases, model-scoped atomic progress and
independent audits. V9 cycle uses lag1; no timing/model mixing.25 combined tests,
42 fresh cases,84 prefix/resume pairs,672 independent cash metric groups and
5289 live episode checks pass. No current-v9 qualification/adoption. Range2/3
remain sparse historical diagnostics. Linked memory: CODEX_STATE,FUNCTIONS,
MODULE_PATTERNS,TECH_RESEARCH,DATA_SOURCES,DEBUGGING. No production/UI/account edits.

## Adopted v9 BIAS20 next-session holding-add gate

- Core/version: lib/analysis/sma-position-overlay.ts adds v9 and archived v8
  constants/options, causal SMA3 BIAS decline features and request-time add veto.
- Execution linkage: strategy-cycle-validation.ts passes holdingAddDecisionLag1
  to both cycle controllers; ordinary backtest callers retain default0 because
  their completed signal index already targets next open.
- UI: app/i18n/zh-CN.ts entryRules/executionNote describe next-session scope,
  strict3 declines, release, no automatic rebuy, and unchanged cycle close fills.
- Compatibility: existing validated-cycle-preview/store promotion and one-rule
  backup, saved plan parsing and checkpoint identity need no schema change.
- Tests: bias-add-position-policy, archived rsi-shape-position-policy and
  validated-cycle-strategy-store; frozen adoption-check/integration research.
- Historical research models/runners/tests in bias90-exit, chop-filter,
  context-entry-gates, rebound-gate-review, switch-turnover, reduction-cooldown,
  and overlay-stability RSI studies now import explicit archived v8 options.
- Documentation: README, ARCHITECTURE, FUNCTIONS, MODULE_PATTERNS, DEBUGGING,
  TECH_RESEARCH, DATA_SOURCES and CODEX_STATE. No provider/protocol changes.

## Post-reduction increase cooldown research (no adoption)

research/nikkei-reduction-cooldown DESIGN/model/run/9 tests/audit/README/RESULTS
link frozen full-screen-6-15 decisions with production controller and allocation
ledger. X0/1/2/3/5/7/10 starts only from actual sales; covers all buy/reentry
sources, preserves risk exits, pending semantics and real holding age. Serializes
controller, sale clock, cash/units and planned targets. Source/design/code keyed
checkpoints and outputs stay ignored. Every policy matches economic fills, native
baseline, prefixes/resumes and independent Python accounting. No case qualifies;
no product/UI/account/ranking change. Memory links: CODEX_STATE,FUNCTIONS,
MODULE_PATTERNS,TECH_RESEARCH,DATA_SOURCES,DEBUGGING.

## Declining six-curve increase gates (research only)

research/nikkei-context-entry-gates links production raw/SMA3 context curves,
SmaPositionOverlay checkpoints, frozen original signals and both backtest timing
engines. DESIGN freezes190 cases; model/run/model.test/README/RESULTS link onset
versus ongoing states and entry/add/all scopes. Atomic case checkpoints and
latest.json support bounded resume. Narrow holding-add candidates show small
historical improvements with few events and no final500 gain; no registry/UI/
account adoption. User's final onset means the smoothed speed curve turning
down, not the underlying moving average beginning a negative-speed phase.

## Strategy replacement turnover research (no production adoption)

research/nikkei-switch-turnover links DESIGN/README/RESULTS with model.ts,
run.ts, independent audit.py, seven research tests and four existing v8 integration tests. Read-only
dependencies: frozen full-screen-6-15 input/signals, strategyCyclePlanKey,
same-current-date native two-bar signals, production controller checkpoints and
close/next-open allocation ledgers. Seven cases compare old-on-conflict,
switch-only direction consensus and positive allocation-delta gates. Same-state
probes and pending-origin records link actual fills to local signal mechanisms;
future reversal labels are diagnostic-only. Raw backups/checkpoints and derived
ledgers/manifests stay ignored and identity-scoped. No candidate qualifies;
product incoming-winner policy remains unchanged. Linked memory: CODEX_STATE,
FUNCTIONS, MODULE_PATTERNS, TECH_RESEARCH, DATA_SOURCES and DEBUGGING.

## Weighted BIAS90 exit contribution (research only)

The existing BIAS90 research now links weightedPolicies/scoreDecision, the
--weighted runner,18 matched point-ablation pairs, WEIGHTED_DESIGN and generated
WEIGHTED_RESULTS. Tests cover additive contribution, original increase priority,
scope/threshold boundaries and37-case resume/prefix behavior. Native-intent
and executed-partial-reduction scopes reuse production state rather than
precomputed baseline masks. No production scoring or UI linkage/adoption.

## BIAS20 P90 speed-decline exit research (no adoption)

research/nikkei-bias90-exit links production market-context raw/smoothed curves
and causal quantiles with SmaPositionOverlay checkpoint/request/release APIs,
frozen full-screen-6-15 original decisions, close-proxy and next-open backtests.
DESIGN/README link model, runner, five research tests and both generated reports.
Twelve initial plus23 combination replays distinguish raw/smoothed speed,
same-day/armed triggers, native guards, extra confirmations and half reductions.
No production signal, chart, registry or saved-account changes. No candidate
passes the declared historical screening conditions under both timings.

## Current-v8 rebound gate review (research only)

research/nikkei-rebound-gate-review links DESIGN.md, model.ts, run.ts,
model.test.ts, README.md and RESULTS.md to the existing frozen overlay input,
production SmaPositionOverlay checkpoint contract and both close-proxy and
next-open backtests. Nine variants alter only the below-SMA20 rebound fallback.
Baseline target/final-state identity and all-case prefix/resume checks protect
the linked native entry/risk behavior. No application or registry adoption.
WMA14 history and current WMA7 flat-entry scope are documented in README;
existing-position adds remain outside that gate. See CODEX_STATE for results.

## Frozen-v8 whipsaw parameter research (no production adoption)

research/nikkei-chop-filter contains the declared153-case design, pure filters,
production-controller accepted-state replay, bounded resumable grid runner,
independent fresh-grid audit, tests and compact results. Sources are frozen
nikkei-overlay-stability/data/full-screen-6-15 input/signals. Production
SmaPositionOverlay checkpoints/restore and shared close/next-open backtest APIs
are read-only dependencies. Filtered trades cannot leave phantom entry/stop
state; ordinary pending reductions persist; hard exits always bypass filters.

Coverage:7 research tests plus4 existing rsi-shape-integration tests,153 fresh
target/metric replays, risk/zero-filter/prefix/resume checks. Data/output remain
local ignored artifacts; RESULTS.md and design are project memory. Related
records: TECH_RESEARCH, DATA_SOURCES, DEBUGGING, MODULE_PATTERNS, FUNCTIONS,
CODEX_STATE. All candidate families fail predeclared eligibility; none deployed.

## Six independent context tabs and disagreement outcome study

- UI: app/components/PriceChart.tsx, app/i18n/zh-CN.ts, app/globals.css. Six
 independent period tabs, raw/SMA3 lines, raw-BIAS P5/P10/P90/P95 and scrollable
 left-accessible controls; existing zoom/overlays/pane-local legends remain.
- Shared core/metadata: lib/analysis/market-context.ts and indicator-registry.ts
 add raw construction, causal quantiles and optional grouped paneCount.
 Existing six-smoothed-curve monitoring and account rules are unchanged.
- Tests: tests/market-context.test.ts (raw/quantile warmup, leap cutoff,
 exclusion of today, selected/grouped axes, bounded 10000-bar input);
 tests/market-context-research.test.ts (first single/multiple departures,
 stage deduplication, six-on-one-day is not confirmation, censoring, next-open
 timing and deterministic replay). Existing chart/registry coverage retained.
- Research: research/nikkei-context-disagreement/{study.ts,analyze.ts,
 verify_reference.py,README.md,RESULTS.md,.gitignore}; local raw/normalized
 data and output tables are ignored reproducibility artifacts.
- Docs: ARCHITECTURE, FUNCTIONS, MODULE_PATTERNS, DEBUGGING, TECH_RESEARCH,
 DATA_SOURCES and CODEX_STATE. No new provider, secret, engine protocol,
 strategy execution, persisted account schema or automated trade rule.

## Six-curve chart tabs and validated-shortcut monitoring

- Core: lib/analysis/market-context.ts; fixed 20/60/200 BIAS and SMA daily
  differences, trailing SMA3, strict adjacent directions and three-day state.
- Registry/chart: lib/analysis/indicator-registry.ts;
  app/components/PriceChart.tsx preserves overlays/zoom and places each pane's
  legend above its own plot, with bottom metric tabs. EChart.tsx replaces
  obsolete legends along with variable grids and series.
- UI: app/components/ValidatedCycleShortcuts.tsx consumes matching live/full
  series from app/MarketWorkspace.tsx, falling back to dated stored bars.
  A single independent per-instrument card precedes all X-day strategy buttons.
  app/i18n/zh-CN.ts owns copy; app/globals.css emphasizes confirmed states.
- Tests: tests/market-context.test.ts and tests/indicator-registry.test.ts;
  tests/chart-config.test.ts verifies shared layout/zoom contracts and
  tests/community-analysis.test.ts retains the total indicator-count contract.
  The full-gate coordinator fixture uses explicit concurrency acknowledgement
  in tests/screening-engine-coordinator.test.ts (see DEBUGGING).
- Recovery: deterministic replay from canonical cache or stored account series;
  no new service, persisted schema, credentials or trading-state change.
- Related records: ARCHITECTURE, FUNCTIONS, MODULE_PATTERNS, DEBUGGING,
  TECH_RESEARCH, DATA_SOURCES and CODEX_STATE.

## Validated-cycle shortcut page position

MarketWorkspace.openValidatedCycle selects the dynamic account and advances its
chart-open revision without requesting a page scroll. The latest 128-session
chart reset and other strategy actions retain their existing behavior. Linked
state: CODEX_STATE.md.

## Validated-cycle history and published volume enrichment

validated-cycle-strategy.ts accepts canonical zero-to-positive volume backfill
while retaining frozen bars for account replay/repair. assertValidatedCycleHistory
returns anchored inputs used by StrategyValidationWorkspace before screening.
Nikkei prices match when all four OHLC values agree after rounding to two
decimal places and the other history fields are compatible. The account
keeps its original bars and does not replay the matched day.
MarketWorkspace and the cycle page share localized date/field error formatting
from zh-CN.ts. Real price/volume corrections, missing dates and incompatible
models remain blocked. Tests: validated-cycle-strategy.test.ts with existing
preview/store suites. Links: CODEX_STATE and DEBUGGING. No protocol/storage
schema/source change; canonical chart volume can enrich without rewriting the
validated ledger or its historical performance.


## All strategy-shortcut128-session focus

MarketWorkspace uses its existing saved-recent128-session range for chart focus
as well as replay, and advances savedChartOpenRevision on every ordinary shortcut
click. Dynamic validated shortcuts reset to the latest available Research
market sessions (up to 128), sharing the chart and V5-Opt monitor input.
Saved reports supply the strategy markers and daily diagnostics. The
validated-cycle strategy test covers a market series ahead of the report.
PriceChart's generic default, clean instrument-group views, saved plans, history,
signals, costs and performance calculations remain unchanged. Tests link
chart-config.test.ts weekday-gap/short-history focus and rendered-html.test.mjs
saved-click reset/range wiring; docs CODEX_STATE, ARCHITECTURE and FUNCTIONS.

## Portfolio allocation marker semantics

lib/analysis/trade-markers.ts classifies allocation events from actual from/target
allocation, not component signal names. PriceChart's optional increasePosition/
reducePosition labels and workspace locale mapping display portfolio actions;
signals remain provenance. Existing cycle chart already uses actual allocation.
Tests: allocation-marker-actions.test.ts, analysis.test.ts and chart-config.test.ts.
No stored report, account upgrade, ranking, return or data-source change. Links:
CODEX_STATE, FUNCTIONS, DEBUGGING and MODULE_PATTERNS.

## Synchronized dynamic-account rules and128-session shortcuts

- Shared entry: useValidatedCycles in ValidatedCycleShortcuts.tsx hydrates and
  synchronizes from either workspace. Preview/client/worker compute current rules;
  promoteValidatedCycleProfile and store promoteValidatedCycleRules commit the
  complete account version/report with a single prior-rule backup and revision CAS.
- StrategyValidationWorkspace consumes the same stored report as MarketWorkspace
  shortcuts/markers. Pending data and future appends use synchronized settings;
  static saved strategies remain unchanged. UI copy identifies synchronization
  and failures, rather than presenting a v7 shortcut beside a v8-only report.
- MarketWorkspace removes the entire validated chart banner/exit action and uses
  a per-open chart revision to reset each shortcut click to validatedCycleFocusRange
  (latest128 sessions). History and all signals remain available by zoom/pan.
- Tests: preview promotion/immutability, atomic store failure/concurrent promotion,
  backup/idempotence/continuation, rendered source and browser two-page equality/
  banner absence/repeated128-bar reset. Linked docs: README, CODEX_STATE,
  ARCHITECTURE, FUNCTIONS, MODULE_PATTERNS, DEBUGGING, TECH_RESEARCH,
  DATA_PIPELINE and CACHE_POLICY. No protocol or market-source changes.

## Fast cycle hydration and current-rule execution preview

- StrategyValidationWorkspace restores local tasks independently of static API
  refresh and derives instruments from saved task/accounts. Shared useValidatedCycles
  readiness avoids duplicate replay. Form renders before background shortcut sync.
- validated-cycle-preview.ts holds pure current-overlay replay/cache identity;
  validated-cycle-preview-client.ts and .worker.ts keep replay off the UI thread.
  validated-cycle-strategy.ts optionally holds one derived preview; its store
  checks identity inside an atomic metadata write without changing account revision.
- Current-page stats/chart use the same preview; archived shortcuts/confirmed
  accounts remain unchanged and version-labelled. StrategyCycleRollingChart uses
  content-direction dragging; zh-CN distinguishes canvas dragging from slider.
- Tests: validated-cycle-preview, validated-cycle-strategy-store, chart-config,
  rendered-html and frozen rsi-shape-integration; isolated pending/503 browser smoke.
- Links: README, CODEX_STATE, ARCHITECTURE, FUNCTIONS, MODULE_PATTERNS,
  DEBUGGING, TECH_RESEARCH, DATA_PIPELINE and CACHE_POLICY. No protocol/source change.

## RSI10 first overbought pullback research

Research-only rsi-first-pullback.ts/test.ts and RSI_FIRST_PULLBACK_DESIGN/RESULTS
reuse current v8, shared RSI and existing cycle/ordinary replay. Explicit one-shot
arming, three triggers/priorities, thresholds65/70/75 and two scopes produce55
rows including baseline. Atomic hash-traced output includes next-open metrics,
events and omissions. No production rule/UI/registry/account/protocol change.
Links: CODEX_STATE, TECH_RESEARCH, DATA_PIPELINE, CACHE_POLICY and DATA_SOURCES.

## Adopted RSI shape overlay v8

- Core: sma-position-overlay.ts version registry, causal RSI7/10 feature cache,
  last fallback E, guarded pending reduction and native-buy veto. backtest.ts
  passes intrabar buy intent without weakening existing hard risk exits.
- UI: SmaPositionOverlayControls.tsx and app/i18n/zh-CN.ts distinguish entry,
  exit, priority and exact RSI/lookback definitions; ValidatedCycleShortcuts.tsx
  displays each retained account model version. New default calculations use v8;
  explicit saved plans and inherited validated accounts keep their model.
- Tests: rsi-shape-position-policy.test.ts covers gates, priority, recovery,
  boundaries and next-open causality. rsi-shape-integration.test.ts checks frozen
  research targets/returns and actual cycle report. ATR/research baselines pin v7.
- Links: README, CODEX_STATE, ARCHITECTURE, FUNCTIONS, MODULE_PATTERNS,
  TECH_RESEARCH, CACHE_POLICY and DATA_PIPELINE. No protocol or data source change.

## RSI period and threshold research

Research-only ShapeRsiSettings/ShapeContext cache in shape-priority.ts links to
rsi-parameter.ts/test, rsi-parameter-audit.ts and RSI_PARAMETER_DESIGN/RESULTS.
Independent entry/exit periods7..20, strength/extreme thresholds and historical
windows feed existing added shape rules without changing native signals.
28621 singles plus64 shortlisted combinations use bounded hash-checked chunks
and atomic manifests. Audit checks legacy parity, matched neighbors, omissions
and execution sensitivity. No production registry, UI, model, optimizer or live
validated-account change; apparent historical gains remain exploratory.

## Descending OHLC research extension

Research-only optional sequence policy in shape-priority.ts, shared strict
comparator, descending-sequence.ts/test and DESCENDING_SEQUENCE_DESIGN/RESULTS
cover3..6 observations of OHLC with3 priorities and4 RSI filters.193 policies,
legacy opens4/highs4 parity, causal close timing, event omission and next-open
sensitivity. Uses unchanged production dependencies and frozen input; no UI,
optimizer, protocol, registered strategy or validated-account update.

## Shape priority research boundary

research/nikkei-overlay-stability/SHAPE_PRIORITY_DESIGN.md, SHAPE_PRIORITY_RESULTS.md,
shape-priority.ts and shape-priority.test.ts define an isolated829-policy study.
Link production SmaPositionOverlay, shared RSI/WMA, cycle-close and ordinary
next-open replay only as unchanged dependencies. Checkpoints live in data/
shape-priority/<identity>/; results in output/shape-priority/. No production
strategy registration, UI rule, screening-limit or validated-profile update.

## Dynamic validated-cycle shortcuts and gap repair

- Core: lib/analysis/validated-cycle-strategy.ts retains one inherited account
  and uses strategy-cycle-validation.ts explicit decision-calendar replay.
- Persistence: validated-cycle-strategy-store.ts, separate revisioned IndexedDB
  registry, completed-task bootstrap, atomic retry and cross-page notifications.
- UI: app/components/ValidatedCycleShortcuts.tsx and MarketWorkspace.tsx show
  X-day validated strategies with full-history markers and current position;
  shortcuts sit under their matching instrument group and initial chart focus
  covers the latest128 sessions without trimming any stored history;
  ordinary and shortcut-batch screening append the same-window actual winner.
- StrategyValidationWorkspace.tsx publishes complete reports, restores registry
  updates, reuses frozen selections during repair and computes only missing
  decisions. Its queue ceiling applies to pending work rather than cached units.
- Text/style: app/i18n/zh-CN.ts validatedCycle and app/globals.css.
- Coverage: tests/validated-cycle-strategy.test.ts and
  tests/validated-cycle-strategy-store.test.ts cover inherited account parity,
  provisional replacement, close boundary, idempotence, gaps, repair, source
  correction rejection, explicit calendar, rendering, CAS retries, capacity,
  durable reload and failed-write recovery. Existing optimizer ranking, static
  shortcut server schema, engine protocol and ordinary execution are unchanged.

## Bounded cycle queue submission and completed-result reuse

Linked implementation: lib/analysis/screening-local-engine-client.ts,
scripts/screening-engine-coordinator.mjs, app/strategy-validation/
StrategyValidationWorkspace.tsx and app/i18n/zh-CN.ts. All uploads use64-unit
chunks with immediate durable acknowledgement mapping, detailed HTTP errors,
once-per-batch maintenance and completed-result reuse on explicit resubmission.
Shared config/screening-engine-protocol.json, protocol/bar transport, relay,
child, launcher and maintenance consumers were inspected; wire schema and
version are unchanged. Coverage: screening-local-engine-client and
screening-engine-coordinator tests plus existing child/launcher/rendered tests.
Live1294-job/21-chunk identity parity and both health contracts verified;
full424 unit/4 rendered tests plus latest targeted persistence tests pass.

## Six-leg versus five-leg local decision audit

`research/nikkei-overlay-stability/{SIX_VS_FIVE_DESIGN.md,six-vs-five.ts,six-vs-five.test.ts}`
links frozen six-leg dates, original request identities, max5/exactly5 winners,
ordered two-bar intents and same-baseline-state v7 targets. Shared production
screening/plan/signal/account APIs are reused without runtime edits. Seven
completed-job checkpoints live in data/six-vs-five/; derived results live in
output/six-vs-five/. This is not a complete max5 historical backtest.

## Selected combination-count audit

`research/nikkei-overlay-stability/output/COMBINATION_COUNTS.md` links frozen
full-screen-6-15 input/signals, source/bar hash checks, selected positive-leg
counts and duration-weighted full2000/final500/recent distributions. Distinguish
max-leg and family-finalist axes. Archived max3 coverage is incomplete and
ranking-model mismatched; no old3x3 performance gain is asserted. The proposed
matched2x2 search is not launched. No runtime feature or queue change.

## Adopted priorATR2 shock exit (v7)

User-authorized default: `lib/analysis/sma-position-overlay.ts` adds close<EMA7
and close-to-close decline>=2*previous WilderATR14 to v6, retaining archived
REBOUND_POSITION_OVERLAY_MODEL/OPTIONS. Shared ordinary/cycle/screening callers
and model-aware saved-plan parsing/checkpoint identities consume it unchanged.
`app/components/SmaPositionOverlayControls.tsx` and `app/i18n/zh-CN.ts` split
entry and exit explanations with risk-first priority, native4% simultaneous-
stop precedence and ATR timing. Coverage: tests/atr-position-policy.test.ts,
tests/rebound-position-policy.test.ts, tests/rendered-html.test.mjs and frozen
research/nikkei-overlay-stability/rebound-integration.test.ts. No RSI, entry
change, age10 stop extension, new ATR recovery or additional wait is adopted.
The historical contribution-study.ts v6 cases explicitly use archived v6
options. Verification: full npm test421 unit/4 rendered tests, typecheck/build,
and175 separate research tests pass.

## Earlier-risk exit robustness diagnostics

`research/nikkei-overlay-stability/{RISK_EXIT_VALIDATION_DESIGN.md,risk-exit-validation.ts,risk-exit-validation.test.ts}`
links the shared native ExitPriorityAccount/evidence, four frozen entry models,
292 loss-age/threshold/priorATR/wait/combination cases, exact prior-anchor parity,
episode suppression and common-state chronological deployment. Derived state:
`data/risk-exit-validation/grid.json`; outputs: `output/risk-exit-validation/`.
This research imports no new production behavior. Both-return improvement is
absent; the anchor gains concentrate in one December2022 episode. Regression
coverage checks ordered checkpoint compatibility, cleanup, causal prefixes,
deployment timing and evaluator-only suppression.

## Original-liquidation priority and earlier-risk exit comparison

`research/nikkei-overlay-stability/{EXIT_PRIORITY_DESIGN.md,exit-priority-study.ts,exit-priority-study.test.ts}`
links causal pending-zero origins, shared FilterAccount/native parity and212
frozen configurations to conditional priority and independent risk exits.
Preserve original-buy cancellation, partial-sell semantics, native stop
authority, cleanup and wait0/5. Atomic data/exit-priority progress and matching
outputs retain all scalar failures, selected blocked-day/event ledgers,
drawdown dates, development-only choices and cost/next-open sensitivities.
`exit-priority-audit.ts`/output/exit-priority-audit verify event concentration
and unchanged final500 targets. Age10 extension improves EMA3 full396.08%/
DD10.90% with unchanged final50098.14%, but only one extra2022-12-20 exit.
ATR2 gives393.14%/98.14%/DD10.88% with six correlated events. Ordinary sell
priority cases hurt full returns. Ten new tests cover guards, ATR/age bounds,
cleanup/waits, no same-bar entry exit, native authority and212 prefixes. No
production/model/default, data source, UI or protocol changes.

## Rolling5..20 peak-window extension

`research/nikkei-overlay-stability/{PEAK_WINDOW_DESIGN.md,peak-window-study.ts,peak-window-study.test.ts}`
links the unchanged PeakLiquidationAccount to644 cases across four previously
specified models, all integer5..20 windows, X2..6% and wait0/5. Shared policy
type widens to number only; original164 ordered menu/runtime behavior remain.
Separate data/peak-window progress and output/peak-window GRID/REPORT/COMPARISON
retain all cases, active-policy best-return/min-DD selections, first1500-only
selection and matched sensitivities.44 overlapping old target hashes reconcile.
Some shorter-window cases reduce close-proxy DD but none improve either return
metric; EMA3 N6/X6% yields354.77%/91.96%/DD10.90%, with DD advantage absent at
next-open. Four tests cover complete menu, window expiry,644 causal prefixes,
control parity and drift. No production/UI/default changes or new market data.

## Peak-liquidation comparison on four requested models

`research/nikkei-overlay-stability/{PEAK_LIQUIDATION_DESIGN.md,peak-liquidation-study.ts,peak-liquidation-study.test.ts}`
links frozen source/signals and existing FilterAccount to native v5/turn4/RSI/
daily4-ema3 additive peak exits,164 declared cases. Actual account resets,
native-entry reentry, wait0/5 and held episode/rolling20 peaks stay linked.
Atomic data/peak-liquidation/grid.json holds strict scalar progress; matching
outputs retain every failure, target paths, development-only selection and
selected close/next-open/double-cost ledgers. Supplementary
`peak-liquidation-audit.ts` and output/peak-liquidation-audit show actual4/6/8%
effects instead of only selecting the unchanged baseline. Seven tests cover
menu, native parity, prefix causality, cleanup/waits, pre-entry exclusion and
partial-add peak preservation. All112 affected cases lower total return;
none improves full drawdown. No production, UI, protocol or optimizer changes.

## Actual entry/liquidation source attribution

`research/nikkei-overlay-stability/{SIGNAL_SHARE_DESIGN.md,signal-share-study.ts,signal-share-study.test.ts}`
links frozen prices/signals, research DualAccount and exact production/contribution
target parity to actual entry/full-exit events. Causal pending-zero-request
tracking distinguishes immediate original exits, deferred original exits and
independent hard stops; original increases cancel pending origin, repeated zero
requests retain the first date. Partial changes and raw signal days use separate
denominators. Atomic output/signal-share summary/events/report retain full,
final500 and recent-window counts without resetting inherited state. Five tests
cover action classification, pending repetitions/cancellation, conflict holds,
stop precedence and window boundaries. Full entry source original20/rules37;
exit intention original56/stop1, with49 original exits delayed by rules. No
product changes, new fetches, optimizer changes or checkpoint migration.

## Screening versus overlay conditional contribution

`research/nikkei-overlay-stability/{CONTRIBUTION_DESIGN.md,contribution-study.ts,contribution-study.test.ts}`
links frozen full-screen prices/winners/signals and current production v6 to
nine raw/covered/fixed/overlay-only/buy-hold actual-account controls. First-known
winner and predetermined SMA10/30 retain the same decision calendar and two-bar
semantics. Source/code-identified signal prefixes persist separately under
data/contribution; output/contribution holds all ledgers, cost/next-open checks,
target parity, behavioral diagnostics and2x2 interaction/accounting results.
Full dynamic raw33.38% versus covered388.55%, fixed covered207.39..212.06%, and
overlay-only174.25% demonstrate strong interaction, not independent additive
alpha. Counts include recovery entries and sell-request deferral days. Five
new tests cover account sequence/prefix, arithmetic and progress drift. No
production rules, optimizer ranking, UI, sources or protocol changes.

## Adopted no-RSI dual-return candidate

User selected daily4-ema3-baseline, not the RSI-filtered438.34% candidate.
Shared `lib/analysis/sma-position-overlay.ts` exposes versioned v6 defaults with
an additional daily empty-account decline5%/rebound4% entry: preceding10 actual
flat closes, peak10 strictly before the latest equal low, EMA7 rising three
sessions, WMA7>=0 and close<=SMA20. Native original/turn/engulf/recovery priority,
pending reduction/cooldown vetoes, hold7 and exits remain unchanged. No RSI or
Bollinger conditions. `ENGULF_POSITION_OVERLAY_MODEL` and options archive v5;
saved parsing/model-aware identities already consume the shared model list.
Both page hooks use new defaults; old saved charts keep explicit versions.
Locale/shared controls now show nine rules and exact rebound details, covered
by rendered-route assertions and `tests/rebound-position-policy.test.ts`.
`research/nikkei-overlay-stability/rebound-integration.test.ts` validates source
identity and exact2000-target parity for archived v5 and selected v6, plus
close-proxy metrics388.5473%/final50098.1439%/DD12.0187% and next-open parity.
Earlier v5 research scripts/tests pin archived options; their existing hashed
checkpoints remain untouched and reject implementation drift on rerun.
This adoption supersedes earlier not-adopted/current-v5 status notes below,
not their frozen historical findings. Sparse-event and recent-period risks
remain; accepting this model does not imply independent validation.

## RSI/Bollinger empty-account alternatives and rebound filters

`research/nikkei-overlay-stability/{OSCILLATOR_ENTRY_DESIGN.md,oscillator-entry-study.ts,oscillator-entry-study.test.ts}`
links existing Wilder RSI14/Bollinger20/2 to61 causal flat-only recovery cases,
native priority/parity, strict full/final500 acceptance and separate atomic
data/oscillator-entry/grid.json progress/output/oscillator-entry ledgers.
`OSCILLATOR_FILTER_DESIGN.md` and `oscillator-filter-study.ts` add23 separately
declared filter/control cases through unchanged DualAccount rebound branches,
with independent data/oscillator-filter/grid.json and output/oscillator-filter.
`oscillator-filter-audit.ts` links selected target-hash parity, whole-account
episode omissions, one-date interventions, common-final500-state attribution
and dated drawdowns to output/oscillator-filter-audit. Tests cover17 oscillator
causality/priority/control/progress/omission cases; no live indicator/UI changes.
Independent oscillator entries fail the dual goal. RSI35-to40 rebound filtering
improves full438.3372%/final50099.8490% versus native382.6997%/95.5087% and
unfiltered435.7026%/86.1901%; Bollinger AND has identical targets. Five-event
concentration, July31 dependency, worse recentDD and failed chronological
selection remain mandatory limitations. Research candidate only, not adopted.

## Hard dual-return rebound continuation

`research/nikkei-overlay-stability/{DUAL_RETURN_DESIGN.md,dual-return-study.ts,dual-return-study.test.ts}`
links unchanged inherited fallback/native accounts to91 fixed entrance/exit
profiles, exact full/final500 acceptance, production/reference parity and
first1500-only selection. Scoped local exits have explicit tag transfer,
observed-close triggers, cooldown and no synthetic recovery; original entries
remain authoritative. `DUAL_RETURN_EXTENSION_DESIGN.md` and
`dual-return-extension.ts` add54 separately declared scope variants without
changing the first91 or their checkpoint. Preserve atomic91/55-row state under
data/dual-return and data/dual-return-extension, selected ledgers and combined
report under matching output paths, execution/cost/common-state diagnostics
and actual-account episode omissions. Combined145 cases yield16 goals but
only3 distinct paths; the simple EMA3 fallback improves both metrics with
unchanged DD but only3 additions/one final500 contributor and no postJuly21
improvement. This is research evidence, not an adopted model/default/UI change.

## SMA20 replacement and causal low-rebound research

`research/nikkei-overlay-stability/{SMA20_FALLBACK_DESIGN.md,sma20-fallback.ts,sma20-fallback.test.ts,sma20-fallback-audit.ts}`
links frozen full-screen prices/signals, isolated ResearchAccount feature
facades and2000-bar production parity. Twenty frozen policies compare faster
price gates, turn-only SMA20 OR rebound exceptions and independent empty-
account fallbacks. Causal flat lows/pre-low peaks, native-entry priority,
all-original-signal vetoes, existing holding/stops/recovery and zero-only
scope stay linked. Six separately labelled weaker-background audits and
single-event unlock/whole-account omission replays expose hindsight and
entry-versus-exit risks. Atomic outputs under output/sma20-fallback and
output/sma20-fallback-audit include all cases, ledgers, source/code identities,
flat intervals, blocked turns, MFE/MAE, cost/next-open/common-state results
and dated drawdowns. Hybrid-x4 improves full/recent return but worsens full/
recent DD and final500 return; not adopted. No live model, UI or default changes.

## Explicit-mode independent supplemental proposal

`research/nikkei-overlay-stability/{SUPPLEMENTAL_REPAIR_DESIGN.md,supplemental-repair.ts,supplemental-repair.test.ts,supplemental-repair-audit.ts}`
links frozen prices/signals, original v5 controller parity,577 declared policies
and one actual combined portfolio. Positive main targets remain exact. Explicit
range/wide-range confirmation, hysteresis, residence/shock exits and next-bar
eligibility gate only new sleeves; entry queues, cancellations, rearming,
main priority and sleeve exits have separate causal state. Persist20-case
scalar checkpoints under data/supplemental-repair and reject identity drift.
Output/supplemental-repair contains full comparisons, selected actual ledgers,
cost/next-open/common-state diagnostics, exact mode-intervals.csv, omission
attribution and RECOMMENDATION.md. Fifty-percent candidate improves full/recent
history but has only3 episodes and loses chronological selection; do not adopt.
No live indicator, strategy registry, chart UI, model or default is changed.

## MA/ATR segmentation and EMA20 derivative research

`research/nikkei-overlay-stability/{SEGMENTATION_DESIGN.md,ma-atr-segmentation.ts,ma-atr-segmentation.test.ts,ma-atr-segmentation-plot.py}`
links all6566 frozen bars to12 fixed MA/confirmation descriptions. Preserve
initial observed/confirmed/next-bar labels and separate shock events; initial
205-segment last2000 primary has turning-point lag, retained as a comparison.
`MA_DERIVATIVE_DESIGN.md`, `ma-derivative-study.ts`, its test and plotting script
add8 backward-only EMA20 slope/curvature/efficiency comparisons. Store broad
background and rapid sub-move segments separately, with observed-close versus
next-bar timing and censored forward evaluation restricted to warning diagnostics.
Atomic JSON/CSV/reports and all-history/last2000/recent PNGs live separately
under output/ma-atr-segmentation and output/ma-derivatives. No live indicators,
strategy registries, chart UI, saved models or trading defaults change.

## Supplemental episode sizing and attribution research

`research/nikkei-overlay-stability/{REGIME_SIZING_DESIGN.md,regime-sizing.ts,regime-sizing.test.ts}`
links current-v5 account behavior to321 predeclared actual partial-allocation
policies. Compare wide/weak-wide entry detection, EMA/all-supplement scope,
turn/pending3 entries, fixed/ATR budgets, optional confirmation restoration
and baseline/WMA/EMA/ATR-giveback exits. Preserve ordinary absolute targets,
entry ages, cooldown and actual stopped-allocation recovery. Atomic20-case
scalar progress lives in data/regime-sizing/grid.json; full grid, selected
ledgers and execution sensitivities live under output/regime-sizing.
`REGIME_SIZING_REVIEW_DESIGN.md`, `regime-sizing-review.ts` and its test add321
common-state forks to distinguish pre-cutoff path dependence from local rules.
Forks are retrospective diagnostics, never live date-based switches. Outputs
remain separate under output/regime-sizing-review. No default/model changes.

## Market-characteristic diagnosis and causal tuning

`research/nikkei-overlay-stability/{REGIME_TUNING_DESIGN.md,regime-tuning.ts,regime-tuning.test.ts}`
links frozen full-screen prices/signals, existing current-v5 ResearchAccount
and2000-target production parity. Describe the post-July21 interval and30
nonoverlapping historical64-session blocks; nearest-five analogues use only
market features. Runtime detection instead uses lagged ER20/Wilder14 ATR ranks,
two-day confirmation and hysteresis. Thirteen declared policies keep one account
and preserve pending reductions/entry/cooldown state across regime changes.
Atomic bounded ledgers/report/summary live under output/regime-tuning, with
first1500 selection,252-session comparisons and cost/next-open sensitivity.
No live indicator, provider, saved-plan, protocol or default-policy changes.

## SMA14..20 supplemental-entry diagnosis

`research/nikkei-overlay-stability/{SMA_ENTRY_DESIGN.md,sma-entry-study.ts,sma-entry-study.test.ts}`
links the immutable full-screen input/signals with existing Context/ResearchAccount
and current-v5 production parity. Compare28 SMA14..20/turn-window cases without
changing original entries, exits, reversals or live defaults. Atomic per-case
ledgers and summary/report live in output/sma-entry-14-20. Report inherited
post2026-07-21 returns, baseline holding, pre-cutoff choice, costs and next-open
sensitivity. Short bounded reruns regenerate derived artifacts; no new persistent
cache, scheduling or source fetch. Technical research and state record findings.

## Intentional price-chart zoom

`app/components/PriceChart.tsx` uses direct native inside wheel zoom without a
modifier key, per user preference. `MarketWorkspace.tsx`
uses localized chart-stage hover guidance; slider zoom is unchanged. Chart
configuration tests cover modifier-free wheel zoom and unchanged slider behavior.
The interaction is independent of market-refresh/session state; earlier browser
investigations remain historical context. No quote-data changes.

## Archived v5 hold7 and bullish reversal policy

Archived shared overlay v5 implements the user-selected hold7 plus >=5% decline /
bullish body engulfing variant. Daily cached reversal features connect
`lib/analysis/sma-position-overlay.ts`, saved version membership, both pages,
`app/components/SmaPositionOverlayControls.tsx`, locale and styles. Historical
v4 remains fixed hold5/no reversal; research comparisons and v4 tests explicitly
pin that version. Dedicated v5 tests verify gate exemption, signal/cooldown
priority, hold7 versus early5, emergency exits, next-open and prefix causality.
All2000 targets match the selected research ledger:382.6996508%/-12.0186696%.
Shared concise copy has eight rules, expandable exact reversal definition and
execution note. Cycle rules follow task actions; research settings use compact
optimization/validation row then full-width two-column rules, stacking on mobile.

## Missed V-bottom entry research

`research/nikkei-overlay-stability/{V_RECOVERY_DESIGN.md,v-recovery-study.ts,v-recovery-study.test.ts}`
links frozen full-screen source, shared Account/Features and exact current-v4
parity to386 confirmed entry/hold/exit/risk-recovery candidates. V signals
use only completed OHLC, chronological decline and flat/no-original-signal
entry; optional average exemptions apply only to additional V entries.
Atomic resumable scalar metrics live in data/v-recovery-confirmed/grid.json;
selected ledgers, diagnostics and REPORT.md live in output/v-recovery-confirmed.
Earlier exploratory directories remain intact. No live UI/model changes.

## Additive six-percent held-peak exit research

`research/nikkei-overlay-stability/{TRAILING_STOP_DESIGN.md,trailing-stop-six.ts,trailing-stop-six.test.ts}`
reuses frozen full-screen input/decisions, ExpandedAccount and current v4
production parity. Compare current rules, additional6% trailing close exit,
replacement-only6% and additive5/7% neighbors, all with wait5/recovery.
Per-case ledgers and summary are atomically stored under
`output/trailing-stop-six/`; no UI, saved model or production rule changes.
Small bounded five-case deterministic reruns need no additional checkpoint.

## Fixed default SMA20/WMA confirmation/early cumulative-stop policy

New research/cycle calculations use immutable v4 options from
`sma-position-overlay.ts`: SMA20-gated EMA7 supplement, WMA7 flat-entry/sell
confirmation, SMA11 protection, hold5, early cumulative4% stop, wait5 and
trend recovery. `SmaPositionOverlayControls.tsx` now renders a seven-item
localized list with no checkboxes or persistence; both workspace call sites
use it directly. Old preference reads/writes and setters are removed because
current policy is always enabled, while old stored preferences remain intact.
Saved-plan parser accepts all four models and preserves archived identities;
old hold5 tests/research are pinned to v3. Cached daily features and bounded
episode/cooldown state remain within the shared controller used by ordinary,
native-order and cycle ledgers. Dedicated policy tests and rendered contracts
cover order priority, gates, protection, early-stop scope, cooldown/recovery,
next-open timing, prefix causality and old-model compatibility. Production
2000-day targets reconcile with the328.0321%/-12.0187% research variant.

## Cumulative stop-loss threshold research

`research/nikkei-overlay-stability/{CUMULATIVE_STOP_DESIGN.md,cumulative-stop-study.ts,cumulative-stop-study.test.ts}`
links the immutable full-screen source and ExpandedAccount to1368 cumulative
entry/peak and daily-control stop rules. Preserve original sequencing and hold5
unless an explicit research stop fires; stops use observed closes, cooldown
blocks all buys, and recovery uses causal trends. Full grids, threshold-neighbor
rows, development/final500 comparisons, selected ledgers and execution/cost
sensitivity live under `output/cumulative-stops/`. Atomic50-row identity-checked
progress lives separately under `data/cumulative-stops/`. State, methodology,
pipeline and retention docs record limits and concentrated-event caveats.
Production continues with hold5 only.

## Expanded simultaneous return/drawdown research

`research/nikkei-overlay-stability/{DRAWDOWN_EXPANSION_DESIGN.md,drawdown-expansion.ts,drawdown-expansion.test.ts}`
links the frozen full-screen source to975 supplemental quality, pending-sell
confirmation and risk/recovery variants. Eligibility explicitly preserves
hold5 baseline return while lowering drawdown. Source/design-checked atomic
50-row metric checkpoints, full CSV, selected ledgers, cost/next-open replay,
development selection and final500 comparison stay linked under the isolated
data/output directories. Tests cover causal prefixes and risk-state transitions.
Methods, limitations, state and retention are documented; production enables
only the separately authorized hold5 rule.

## Supplemental five-bar protection and drawdown research

`sma-position-overlay.ts` adds v3 supplemental entry-age protection; page
preferences and localized checkbox copy use the current model. Saved-plan
parsing retains v1/v2/v3 identities; historical research scripts stay on v2.
Controller and rendered tests cover age, original entries, pending minima and
cancellation. Existing cycle winners/queues remain intact. Research files
`research/nikkei-overlay-stability/{DRAWDOWN_DESIGN.md,drawdown-study.ts,drawdown-study.test.ts}`
reuse frozen inputs for39 risk experiments, production hold5 parity,
first1500-only selection and final500 checks. Results are isolated under
`output/drawdown-hold5/`; experimental risk rules are not enabled in production.

## Bounded entry/exit condition research

`research/nikkei-overlay-stability/{RULE_VARIANTS_DESIGN.md,rule-variants.ts,rule-variants.test.ts}`
links the immutable full-screen input to 96 event/state entry, pending-sell
confirmation and supplemental holding-period variants. A feature-view adapter
reuses the shared account; pending minima, original priority and cancellation
remain unchanged. Production baseline parity, prefix causality and state tests
support fixed-grid, first1500 selection, subsequent500 and inherited expanding
deployment comparisons. Complete grid, selected ledgers, cost sensitivity and
source/code identities live in `output/rule-variants/`. Technical research and
project state record methodology, limitations and bounded resource assessment.
No production setting, source price, screening winner or queue changes.

## WMA7-turn and delayed-EMA entry research

`research/nikkei-overlay-stability/{WMA_TURN_DESIGN.md,wma-turn-study.ts,wma-turn-study.test.ts}`
links the existing immutable full-screen source to delayed blocked-EMA and
independent WMA7-turn entry variants. Both reuse the shared research account
and production close ledger, preserve pending sells and original-signal
priority, and compare full-period and four 500-session blocks with current
production baseline. Focused state/cancellation/crossing tests and baseline
production parity guard semantics. Outputs, August-2021 diagnostics and source
hashes are isolated under `output/wma-turn/`; project state records results
and the bounded short-run/no-new-checkpoint assessment. Production is unchanged.

## Research screening entry panel without EMA family refinement

`app/MarketWorkspace.tsx`, `app/globals.css`, `app/i18n/zh-CN.ts` and
`tests/rendered-html.test.mjs` link the new screening `Entry filter` fieldset
to the shared EMA7/SMA11/WMA7 controls. Remove the old screening slope-filter
UI, draft and interval snapshot field; ordinary and shortcut-batch requests
send a null base filter and omit optional EMA5..8 candidate filters. Preserve
checkbox preferences, account overlays, manual per-leg filters and historical
plan replay. Shortcut batch signatures use false for the obsolete filter
flag. Render/source checks cover grouping, removed controls and both request
paths. Architecture and project state describe the reduced computation scope.

## EMA7 turn or five-open rebound research

`research/nikkei-overlay-stability/{REBOUND_DESIGN.md,rebound-study.ts,rebound-study.test.ts}`
links the existing full-screen frozen input/signals with seven 2..5% rebound
thresholds, independent ledgers, trigger attribution and block returns under
`output/rebound-2-5/`. Rebound uses current close and the latest five opens,
including today. Shared `Account` retains original signal priority, flat-only
supplementation, WMA gate, SMA pending reductions and EMA positive-turn events.
Tests cover causal window expiry, inclusive thresholds, OR behavior, blocked
entries, inherited state and baseline parity. Project state documents the
bounded short-run/no-new-checkpoint assessment; no production feature changes.

## Completed full-screen overlay parameter comparison

`research/nikkei-overlay-stability/{full-screen-grid.ts,FULL_SCREEN_DESIGN.md}`
links batch-specific frozen full-screen input, causal signals, 8000 independent
6..15 period/0.025%..0.2% threshold combinations, ranked CSV, complete selected
ledgers and four continuous 500-session blocks. It reuses `Account`, `Features`
and atomic identity-checked research persistence, with production flag-path
parity and summary/full-history ledger checks. Data, sources, cache policy and
project state document this separate full-screen source; the previous quick
experiments remain unchanged. No product settings or controls change.

## Compact cycle validation settings

`StrategyValidationWorkspace.tsx` and its locale remove the monitoring-range
editor, long calculation hint and maximum-combination control. New cycle runs
always pass the fixed six-strategy ceiling through signatures, saved tasks,
batch jobs and Worker requests. Historical reports and stored monitoring
coverage remain readable. A running historical task with a different ceiling
is not automatically replaced; an explicit start follows the existing task-
signature replacement behavior. Rendered/source checks cover the removed
controls, fixed ceiling and preserved coverage/legacy guard.

## Exact screening performance

`lib/analysis/strategy-combinations.ts` links lazy proven-reset summary replay
and direct checkpoint stage/row seeking for every screening consumer. Keep
candidate grids, six finalists, all eligible families, deterministic ranking,
weight grids, entry filters and causal execution linked and unchanged.
`tests/screening-exact-performance.test.ts` and the frozen synthetic
`tests/fixtures/screening-exact-selection.json` compare complete pre-change
selection outputs and stage-interior/boundary recovery, ties, failed counts,
repeated interruption and all weight-grid cursor offsets. Existing validation,
local-engine and coordinator tests retain orchestration/disk recovery coverage.
`tests/rendered-html.test.mjs` checks the ordered subsequent-candidate slice
and row-seek structure rather than requiring the obsolete scalar loop syntax.
Architecture, functions, module patterns, data pipeline, technical research and
project state document the same behavior. No UI, wire/checkpoint schema,
search-result version, data source or cache identity change is involved.

## Canonical equivalent strategy catalog

`lib/analysis/strategies.ts` exposes 54 active strategies through `STRATEGIES`
and its horizon/interval selectors. `LEGACY_STRATEGY_ALIASES` retires
`macd-momentum` in favor of `tv-macd`, and `supertrend-trend` in favor of
`tv-supertrend`. OutSide Bar is retired from new selections and screening.
Historical lookup, locale names, parameter validation, charting and saved-plan
parsing retain all three IDs using `KNOWN_STRATEGY_IDS` in `saved-backtests.ts` and
`screening-runs.ts`. Result-model versioning invalidates old search/task/cache
identities without deleting archived plans. Linked tests cover signal equality,
active grid exclusion, retained canonical grids, legacy plans and catalog counts.

Current screening is full-only: six execution finalists per eligible family,
100% family participation and up to6 x6 pair crossings. Link both workspaces,
neutral shared overlay controls/CSS, locale, `strategy-combinations.ts`,
validation, Worker/local transports, child checkpoint metadata and cycle task
store. Result-model identity isolates old search/task/cache records. Reusable
parameter-library modules and quick expansion are removed; only explicit
legacy rejection remains. The preserved former library test file now checks
full-only policy, removal, actual pair coverage and restart compatibility.
Historical research below remains evidence about the previous implementation.

Expanded block calibration links `BLOCK_DESIGN.md`, `block-study.ts`,
`block-study.test.ts`, `block-report.ts`, `block-ui-text.ts`, `block-plot.py`
and `output/blocks-5-16/` under `research/nikkei-overlay-stability/`. Shared
production-parity-tested account and production local-slice ledgers execute
13824-configuration optimization across eleven equal train/deploy lengths.
Development-only segment-length choice, inherited live state, bounded atomic
window caches, tied optima, frozen-parameter lifetimes and complete subsequent
fold returns remain linked. No UI or production settings are changed. Reports
retain quick-screen-library limitations and separate full-sample winners from
forward deployment; research state, methods, pipeline and retention docs update
together.

2000-session overlay-stability research links
`research/nikkei-overlay-stability/{DESIGN.md,analyze.ts,analyze.test.ts,report.ts,ui-text.ts,plot.py,README.md}`
and its local frozen data, exact source registry, grid checkpoints, reports,
charts and CSVs. It reuses actual quick-screen winners, production causal
two-bar signals, shared average features and close/next-open ledgers. All8
current flag combinations reconcile against `SmaPositionOverlay`. Four500-day
blocks,5839 fixed configurations,70 chronological update policies and frozen
parameter-age cohorts address parameter robustness without changing product
controls or task identity. Post-hoc EMA8-only diagnostics are explicitly
separate from the primary declared menu's policy selection. Documentation
links `TECH_RESEARCH.md`, `CODEX_STATE.md`, `MODULE_PATTERNS.md`,
`DATA_SOURCES.md`, `DATA_PIPELINE.md` and `CACHE_POLICY.md`.

EMA8..14 fallback research links `ema-fallback-entry.ts`,
`ema-fallback-entry.test.ts` and `EMA_FALLBACK_ENTRY_DESIGN.md` in the rally
study. A research adapter queues only rejected EMA7 turns, compares explicit
backup timing/invalidation policies and delegates pending sells to the shared
production controller. Full control fills reconcile; current UI/rules stay intact.

Deferred EMA7 entry research links `deferred-ema-entry.ts`,
`deferred-ema-entry.test.ts` and `DEFERRED_EMA_ENTRY_DESIGN.md` in the rally
study. The production mixed controller handles all original intents and exits;
a research adapter remembers vetoed supplemental turns with explicit persistence
or cancellation policy. Full control fills reconcile; production settings and
active screening tasks stay unchanged.

WMA3 exit assistance links `wma-exit-assist.ts`, `wma-exit-assist.test.ts` and
`WMA_EXIT_ASSIST_DESIGN.md` in the rally study. Shared causal indicators compare
release of pending original sells with independent crossing clears, retaining
current entry semantics. Primary and prior EMA-priority control ledgers reconcile;
production controls, preferences and queues remain unchanged.

EMA7 priority research links `ema-entry-priority.ts`,
`ema-entry-priority.test.ts` and `EMA_ENTRY_PRIORITY_DESIGN.md` in the rally
study. The production mixed controller selectively bypasses the WMA gate for
supplements while a research adapter retains it for original buys. Source,
metrics and complete baseline fills reconcile; production defaults stay intact.

Downturn diagnostics link `downturn-signals.ts`, `downturn-signals.test.ts`
and `DOWNTURN_SIGNALS_DESIGN.md` in the rally study. Existing causal average
features produce confirmation/weakening signals; separate future-only peak
labels evaluate delay, coverage and subsequent returns. Current production
exit protection and entry gate remain unchanged.
The final user-directed menu is3..12 periods across all three average types;
the final summary path includes `downturn-signals-3-12` to retain the earlier
7..15 output separately.

Mixed-overlay timing review links `timing-review.ts`, `timing-review.test.ts`
and `TIMING_REVIEW_DESIGN.md` in the rally study. Shared research features
compare matched shorter gates/guards and higher thresholds; the production
controller tests a positive-EMA / recovering-WMA supplemental entry. Frozen
control fills reconcile; production UI/defaults and queues are unchanged.

WMA14 all-increase scope research links `wma-add-gate.ts`,
`wma-add-gate.test.ts` and `WMA_ADD_GATE_DESIGN.md` in the rally study. It uses
the production mixed-model controller and frozen cycle10 replay to test blocking
existing-position adds while retaining pending-sell semantics. Outputs and
controls reconcile independently; production controls and queues remain unchanged.

Current page rules use explicit `ema7-sma11-wma7-sma20-hold5-stop4-v4` as
described above, with immutable defaults and a shared rule list. Historical
v1/v2/v3 and unversioned plans retain their original formulas; saved parsing
and checkpoint identities distinguish all four explicit versions. Link the
shared controller, both page memo dependencies, locale, saved-plan parser,
backtest/cycle/native/live consumers, fixed-policy/historical overlay tests
and rendered contracts. `HOLD5_POSITION_OVERLAY_MODEL` retains v3;
`PREVIOUS_POSITION_OVERLAY_MODEL` retains v2 without the lock.
Frozen historical 91.4477%/45-fill ledger ties out via
`research/nikkei-cycle-rallies/verify-mixed-overlay.ts`.

Positive accelerating SMA12 entry research links `accelerating-entry.ts`,
`accelerating-entry.test.ts` and `ACCELERATING_ENTRY_DESIGN.md` in the rally
study. It reuses the production overlay controller and shared study inputs,
metrics and atomic outputs, testing the user-proposed additional flat-entry
condition without changing production controls or screening selections.

Overlay average-type research links `ma-type.ts`, `ma-type.test.ts`,
`ma-threshold-grid.ts`, `ma-threshold-grid.test.ts`, `MA_TYPE_DESIGN.md` and
`MA_THRESHOLD_GRID_DESIGN.md` in `research/nikkei-cycle-rallies/`. It reuses
the indicator implementations, frozen source/signal cache, close replay and
monitoring coverage helpers. All three periods 7..15, three average types
and eight exit thresholds yield 157464 historical configurations. Compact
chunk/threshold summaries and selected full ledgers are separate from raw
inputs. Production SMA controls, optimizer identity and live queues are unchanged.

The legacy unversioned SMA controls introduced `entrySlopeGate` (SMA11
slope <0 blocks flat entries) alongside the two existing options. Core state,
ordinary/native execution, cycle replay, saved-plan validation, settings keys,
page memo dependencies and persisted preferences use the same flag. The user-
requested explanation paragraph and research parameter-traversal display are
removed. Focused tests cover zero slope, original/supplemental/native orders,
existing-position adds, persistence, library isolation and rendered defaults.

Negative-slope flat-entry research links `entry-slope-gate.ts`, its tests and
`ENTRY_SLOPE_GATE_DESIGN.md` under `research/nikkei-cycle-rallies/`. It uses
the production account controller, frozen signal cache, shared close ledger and
monitoring coverage helper, comparing X=3..12 on original and combined cycle10
accounts. Outputs include all variants and rejected attempts. No production
checkbox, ranking, task identity or queue behavior changes.

Trade legend proportions link `PriceChart.tsx`'s series-aware legend builder
and `tests/chart-config.test.ts`: square up/down triangle and diamond paths
preserve aspect independently of the wider indicator legend line samples.

Production SMA12 overlays link `lib/analysis/sma-position-overlay.ts`,
`backtest.ts`, `strategy-cycle-validation.ts`, `strategy-combinations.ts`,
`screening-plan.ts`, `strategy-shortlist.ts`, `saved-backtests.ts`,
`screening-runs.ts`, `screening-worker-client.ts`, shared
`app/components/SmaPositionOverlayControls.tsx`, both workspace pages,
`app/i18n/zh-CN.ts` and shared CSS. Independent, default-checked controls
participate in ordinary research ranking/application/saving; cycle controls
replay existing selections only. Their page preferences, saved configuration,
cache identity, actual fills and guidance remain linked. Validation covers
independent flags, causal native fills, pending next-open versus cycle-close
execution, no-signal entry, saved-plan roundtrip, library isolation, rendered
defaults, frozen 74.6273% reconciliation and full `npm test`.

The SMA12 deferred-exit experiment is research-only: `exit-guard.ts`,
`exit-guard.test.ts` and `EXIT_GUARD_DESIGN.md` in
`research/nikkei-cycle-rallies/` share the frozen signal cache, original cycle
resolver, close ledger and production coverage helper. Current guards use
SMA7..12 only; retain deferred sell targets until protection fails or a new
original increase cancels them. Output summary/CSV link full-period risk,
four range diagnostics, subperiods and next-open sensitivity. No production
configuration, strategy behavior, live queue or UI is changed.

The user-requested SMA7..12 supplemental-entry comparison is research-only:
`research/nikkei-cycle-rallies/sma-flat-entry.ts`, its tests and design record
reuse the original causal selected plans, cycle signal resolver, close ledger,
and production monitoring coverage function. Empty/no-signal positive slope
turns enter once; original later signals manage the same holding. The source-
verified comparison includes baseline, holding and prior 40/80 prototype.
No UI, queue, screening identity or production strategy changes are made.

Cycle monitoring ranges link `lib/analysis/strategy-cycle-monitoring.ts`,
`app/strategy-validation/StrategyValidationWorkspace.tsx`, `app/globals.css`,
`app/i18n/zh-CN.ts`, and `tests/strategy-cycle-monitoring.test.ts`.
Previously saved zero-to-many inclusive ranges remain a separate local
preference, read without rewriting by the now read-only coverage display.
The settings editor is removed. Coverage is the share
of available evaluation trading dates with an executed positive holding after
the close; counts and actual intersecting dates expose partial data coverage.
The four requested 2025/2026 ranges are initial defaults. No-data, invalid input,
overlaps, partial holdings, inherited positions and actual close fills are tested.
See `CODEX_STATE.md` for persistence and resource scope.

The missed-rally research in `research/nikkei-cycle-rallies/` links frozen
cycle winners, shared ranking/execution ledgers, bounded causal longer-window
selection, joint strategy/indicator evidence, all-variant comparisons, and a
504-row single-account decision CSV. Earlier capital blends/fixed switches are
retained research only, superseded by the user's joint-judgment objective.
It changes no product feature. See its README and CODEX_STATE.

Cycle validation now uses completed Nikkei-only daily inputs and same-day close
proxy fills. `tests/strategy-cycle-validation.test.ts` covers completion gates,
current-close timing, final-day execution, no retroactive returns, yesterday's
signal catch-up, sequence exceptions, deduplication, and fixed conflict policies.
The page retains full-period charts. The selected execution account follows
the incoming winner's current signals on conflict, and its return and arrows
remain linked; previous-winner returns are internal research only. Delay/three-bar
confirmation is research-only. Task identity includes the conflict-policy key;
same-model previous-policy tasks migrate without screening again. Cycle chart
canvas and slider drags both move the date window in the drag direction.
The linked
research, frozen inputs, event outcomes, and continuous comparisons live under
`research/nikkei-cycle-conflicts/`; see its README and `CODEX_STATE.md`.

| Feature | Implementation | UI | Tests | Documentation |
| --- | --- | --- | --- | --- |
| Full-only six-finalist screening | `strategy-combinations.ts`, validation, worker/local clients, child checkpoint metadata, cycle task store and both pages | Complete grid, six execution candidates per family,100% eligible families; removed quick UI/library/expansion; model-versioned checkpoints and task compatibility | Repurposed parameter-library tests cover removal,6 x6 crossing, all-family selection, exact resume and stale-model rejection; local-engine and rendered tests | `ARCHITECTURE.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md`, `DATA_PIPELINE.md`, `CACHE_POLICY.md`, `CODEX_STATE.md` |
| Nikkei fixed-primary missing-date repair | `lib/market/nikkei-freshness.ts`, `types.ts`, `index.ts`, `shortcut-refresh.ts`, `app/MarketWorkspace.tsx`, official Nikkei adapter, canonical cache/merge modules | A stale successful Yahoo result triggers a verified official tail supplement. Primary stays Yahoo; only missing complete dates are added, existing bars remain locked, and the chart labels official supplements | `tests/nikkei-freshness.test.ts`: identity/overlap gates, tail/internal gaps, holidays, incomplete bars, idempotence, source preservation, primary catch-up volume and cancellation; full `npm test`; live API/UI date and source checks | `ARCHITECTURE.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md`, `DATA_SOURCES.md`, `DATA_PIPELINE.md`, `CACHE_POLICY.md`, `CODEX_STATE.md` |
| Executed shortcut position and venue-local daily completion | `lib/analysis/backtest.ts`, `lib/market/session.ts`, `app/MarketWorkspace.tsx`, `app/i18n/zh-CN.ts` | Original shortcut layout retained; current position uses executed allocation, while existing multi-leg action text distinguishes pending changes. Daily completion follows the venue-local trading date and close, including US sessions crossing Shanghai midnight | `tests/execution-state.test.ts`, rendered current-position and restored-layout assertions, full `npm test` | `CODEX_STATE.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md` |
| Index/ETF/commodity search | `lib/market/index-catalog.ts`, `lib/market/fund-catalog.ts`, `eastmoney.ts`, `eodhd.ts`, `twelve-data.ts`, `fmp.ts`, `yahoo.ts`, `commodities.ts`, `exchanges.ts`, `index.ts`, `app/api/search/route.ts` | Immediate deterministic major-index, verified-fund, and commodity catalog matches; `164824` resolves to the fixed Shenzhen/Tencent raw identity even from legacy `SHE`/`OTHER`, with Eastmoney retained as backup; `TOPIX`/Chinese alias resolves to the explicitly disclosed, loadable `1306.T` ETF proxy rather than unavailable Yahoo `^TOPX`; time-bounded public discovery before optional credentialed providers; normalized asset and exchange labels | Local `164824` fixed-primary identity and legacy raw replacement, local index catalog including both TOPIX aliases and proxy identity, provider filtering, Yahoo mapping boundaries, global code/venue mapping, credential/no-credential behavior, deterministic commodity catalog, live coverage script | `DATA_SOURCES.md`, `DEBUGGING.md`, `TECH_RESEARCH.md` |
| Daily research workspace | Daily-only state and range inputs in `app/MarketWorkspace.tsx`; daily chart presentation in `app/components/PriceChart.tsx`; daily-only `/api/market` interval validation; interval-aware persisted-record compatibility | One instrument at a time on daily bars; no intraday interval selector or market API access; no synthetic resampling; legacy non-daily saved records retain their stored provenance label but reopen and recalculate on daily bars | Server-rendered daily-only/no-minute control assertion, unsupported market-interval route validation, typecheck, complete tests, and build | `README.md`, `CODEX_STATE.md`, `ARCHITECTURE.md`, `MODULE_PATTERNS.md` |
| Readable responsive controls | `app/globals.css`, shared `app/components/CommittedNumberInput.tsx`, `app/MarketWorkspace.tsx`, `app/strategy-validation/StrategyValidationWorkspace.tsx`, `app/i18n/zh-CN.ts` | Functional microcopy remains readable in shortcuts, chart controls, strategy lab, screening, cycle validation, and status areas; number fields keep an editable draft, select-all on focus, permit temporary blank text, and validate/clamp only on blur or Enter; anchored VWAP uses a native date-time control; the current/all-shortcut refresh button remains visible beside the instrument header below 900 pixels | Rendered CSS/source assertions, shared numeric draft/commit source behavior, refresh interaction, and console-log inspection | `README.md`, `CODEX_STATE.md`, `DEBUGGING.md` |
| Canonical OHLCV, source isolation, adjustment, freshness, volume eligibility, and source status | `lib/market/canonical.ts`, `canonical-cache.ts`, `source-health.ts`, `fingerprint.ts`, `quality.ts`, `provider-errors.ts`, `fred.ts`, `fmp.ts`, `alltick.ts`, `tencent.ts`, `juhe.ts`, `history.ts`, `types.ts`, `exchanges.ts`, `fund-catalog.ts`, `session.ts`, `local-relay.ts`, `shortcut-refresh.ts`, provider adapters, `series.ts`, `/api/market`, `/api/market/reference`, `app/MarketWorkspace.tsx`, `scripts/market-relay.mjs` | Yahoo-first configured profiles except verified Eastmoney LOFs; legacy `SHE`/`OTHER` fund identities are repaired before source selection; incompatible short adjusted LOF caches trigger full raw-history recovery and atomic replacement; Eastmoney dual-history-host attempts and independent Tencent raw daily recovery for SSE/SZSE indexes and ETFs; explicit `Asia/Shanghai` daily identity and UI timestamps; shared aliases; rolling health and backup gates; locked completed OHLC; provider-isolated snapshots; all-shortcut refresh; safe source status | Asia-Shanghai cross-zone current-bar metadata, deterministic and legacy LOF identity, full-history cross-scale Tencent replacement, Eastmoney alternate host, Tencent raw history parsing/request bounds, trading-date order, canonical alias/profile/merge acceptance, volume repair/coverage, rolling thresholds, immutable completed OHLC, session boundaries, failure backoff, shortcut refresh, relay/route tests, and live coverage | `DATA_SOURCES.md`, `DATA_PIPELINE.md`, `CACHE_POLICY.md`, `DECISIONS.md`, `DEBUGGING.md`, `TECH_RESEARCH.md`, `MODULE_PATTERNS.md`, `SECRETS.md` |
| Chart modes, categorized indicator collection, favorites, user-controlled panes, zoom, direct pan, and trade markers | `lib/analysis/indicators.ts`, `indicator-registry.ts`, `lib/analysis/community/{registry,indicators,catalog}.ts`, `backtest.ts`, `trade-markers.ts`, `screening-chart.ts`, interval-aware presentation, visible-OHLC/indicator axis range, and synchronized focus/zoom in `app/components/PriceChart.tsx`, controlled horizontal pan and modular ECharts registration in `app/components/EChart.tsx`, device-local indicator preferences, stable empty-trade input, and empty-query startup guard in `MarketWorkspace.tsx` | Forty indicators including nineteen imported community formulas; all-hidden manual defaults; daily charts initially show the latest 128 trading sessions, including after a saved shortcut is opened. Shortcut strategy metrics and markers use their existing 128-session range; applying strategies/results/shortcuts never changes indicator panes; screening progress cannot rebuild an unchanged price chart through a fresh empty-trade reference; left-button drag follows the mouse in proportion to the current visible span, pans linked price, volume, and indicator windows without changing that span, keeps the slider synchronized, and continuously recalculates the y-axis from visible OHLC and enabled price-indicator lines; screening results replay markers only inside their exact selected window or independent multi-period windows and focus their envelope; inherited selected-range exposure is labelled `Opening position` at the first open without creating a transaction | Registry/catalog coverage, stable empty-trade source contract, 128-session default and shortcut viewport parity, screening-window proportional-speed/clamping/span and focused x/y zoom tests, visible-range axis tests, interactive controller preservation, aligned/finiteness/prefix-causality tests, pane/zoom/legend geometry, bounded resize and interaction-preserving updates, modular ECharts assertions, live N225 pan verification, and closed/open/inherited marker mapping with unchanged trade count | `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `COMMUNITY_IMPORTS.md`, `TECH_RESEARCH.md`, `CODEX_STATE.md` |
| Minute data delay disclosure | `estimateIntradayDataDelayMinutes` in `lib/market/session.ts`; active-series rendering in `app/MarketWorkspace.tsx`; localized warning in `app/i18n/zh-CN.ts` and `app/globals.css` | While the venue refresh policy is enabled, a newest-bar lag of at least three minutes is shown prominently as an estimate; normal one- or two-minute bar latency is not flagged | Delay threshold unit test, rendered source/style assertions, and live N225 15-minute-lag browser check | `CODEX_STATE.md`, `FUNCTIONS.md`, `DEBUGGING.md` |
| Bollinger and moving-average chart readability | `app/components/PriceChart.tsx`, `tests/chart-config.test.ts` | Visible enabled price-indicator lines expand the candle axis to avoid clipping; strategy lines and lower panes do not. TradingView Pine blue Bollinger boundaries and orange basis stay solid; SMA/EMA/WMA become dashed only while Bollinger is enabled, retaining their colors and calculated data. Wider legend samples show stroke styles. | Finite visible overlay range, offscreen/null exclusion, full Bollinger extent, coexistence and standalone SMA/EMA/WMA including equal periods, unchanged DEMA, existing pan/zoom and price precision regressions | `CODEX_STATE.md`, `ARCHITECTURE.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md` |
| Strategy price visuals | `lib/analysis/strategy-visuals.ts`, `app/components/PriceChart.tsx`, existing indicator and price-order helpers | Useful semantic thin 1.5-pixel dashed lines match their legend samples; all-null lines are omitted; long/short entry and exit references use four localized action labels; buy markers sit below candle lows and sell/range-exit markers above candle highs; K-line tooltips/crosshair use one decimal while shared price ticks stay integer | All-strategy declared-line coverage, exact Technical Ratings vote-line coverage, direct order-plan reuse, null-line removal, action labels, one-decimal tooltip/crosshair, integer axis, marker placement, pointer silence, zoom, and exact thin dashed chart-style tests | `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `DECISIONS.md` |
| Strategy backtest and latest guidance | `strategies.ts`, `built-in-strategies.ts`, `community/strategies.ts`, `strategy-orders.ts`, `strategy-execution.ts`, `entry-filter.ts`, `live-guidance.ts`, `backtest.ts` | Generic Strategy A/B/C panel with 54 active strategies, including twenty-three long-only community ports; saved commission preservation; optional per-leg entry filters; hybrid execution disclosure | Registry/catalog coverage, long-only targets, prefix causality, volume exclusion, final-close mark-to-market, next-open timing, price-order execution, allocation, and cost tests | `COMMUNITY_IMPORTS.md`, `DECISIONS.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md` |
| Latest strategy guidance | `strategies.ts`, `built-in-strategies.ts`, `strategy-orders.ts`, `strategy-execution.ts`, `entry-filter.ts`, `live-guidance.ts`, `strategy-combinations.ts`, `market/session.ts` | Single/dual saved shortcuts retain allocation and per-slot entry/exit guidance; three-through-nine-leg shortcuts show the current 0%/60%/80%/100% core-satellite target, non-core support, long-cycle core state, current action, and volatility risk cap | Buy/hold/sell/wait transitions, filtered new-buy suppression with sells preserved, incomplete/unknown close-signal freeze with active stop-order fills, core/tactical live-support fields, volatility-cap causality, and rendered shortcut placement | `ARCHITECTURE.md`, `FUNCTIONS.md`, `DECISIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md` |
| Strategy stability diagnostics | `lib/analysis/stability.ts`, shared parameter validator/input semantics and `buildNearbyParameterSets` in `screening.ts`, existing `runBacktest` | Evidence-insufficient reasons or stable/sensitive; factual nearby ranges and up/sideways/down summaries remain diagnostic-only | Exact-key/range/finite/integer/cross-field validation, integer UI normalization with decimal-level preservation, invalid no-run, 120-observation/two-trade evidence, zero/one/sufficient trades, prefix-safe regimes, inclusive thresholds | `README.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md`, `DECISIONS.md` |
| Strategy-cycle validation | `app/strategy-validation/StrategyValidationWorkspace.tsx`, `app/components/StrategyCycleRollingChart.tsx`, `lib/analysis/strategy-cycle-validation.ts`, `strategy-cycle-validation-store.ts`, canonical market profile/cache/merge modules, shared screening engine/plan modules, allocation backtester, `app/i18n/zh-CN.ts`, `research/nikkei-cycle-conflicts/` | Nikkei 225 complete daily bars only. Inclusive 5-to-491-session periods (default 128), integer step, two-to-six strategy ceiling, shared causal trend dates, and 2048-unit bound remain. Explicit start refreshes five latest bars over cached full history; restore reuses cache. Decisions, including the final evaluation day, simulate fills at that day's Nikkei close. Plans inherit allocation and preserve all two-bar sequence exceptions. The full-period chart and four-action main-account markers switch among completed periods. The report shows conflict count and incoming-winner execution return without an old-policy comparison. Canvas and slider right drags navigate later dates; saved same-model policy signatures migrate without rescreening. Durable queue, pause/reset, and reattachment remain; task identity includes the new Nikkei close model. Ordinary ranking stays on its historical convention. | Completion/identity gates, latest-bar refresh source contract, close-price fills and costs, no retroactive return, final-day execution, causal prefixes, all six signal sequences and clamps, fixed conflict policies, complete-period chart markers, queue recovery, route SSR, typecheck, full tests/build; research ledger equivalence and identical resumed summary | `README.md`, `CODEX_STATE.md`, `ARCHITECTURE.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md`, `DATA_SOURCES.md`, `DATA_PIPELINE.md`, `CACHE_POLICY.md`, research README |
| Unified recent-adaptive screening and validation shortlist | `screening.ts`, `strategy-combinations.ts`, `screening-validation.ts`, `screening-chart.ts`, `screening-memory-policy.ts`, Worker modules, `screening-result-cache.ts`, `strategy-shortlist.ts`, orchestration and instrument ownership in `MarketWorkspace.tsx`, shortcut matching in `saved-backtests.ts`, and `scripts/analyze-screening-rank-pruning.mjs` | Fresh research intervals default to maximum total return while balanced score and Sharpe remain selectable and restored snapshots retain their prior objective. Standalone and EMA stages remain exhaustive; after family winners are ranked, the shared all-eligible-family policy allows every eligible family to enter combinations. Combination screening crosses each eligible strategy's top six parameter finalists `6 x 6` per strategy-ID pair, then uses bounded forward expansion through six legs; every three-to-six-leg level retains up to 16 intermediate candidates per Strategy A primary for continued expansion and receives complete allocation replay, while final display independently keeps at most 30 total and three per primary; viewing another instrument or saved strategy does not cancel the original run or misapply its result; long histories and low-memory hosts use tighter exact checkpoint cadence; a compact navigator below the chart switches result groups and adjacent ranked results; multi-period screening replays candidates in persisted non-overlapping intervals and averages interval ranks equally; the latest completed full result is restored from one device-local IndexedDB record after refresh and replaced by the next run | Maximum-return default, exact standalone grid, evidence-backed percentile selection, eligible-pair crossing coverage, per-primary 16-candidate search constants, complete retained-candidate allocation replay, independent top-30 two-through-six retention, per-primary three-result display cap, chart result navigation, twelve-stage progress, multi-range aggregation/chart mapping, non-interrupting navigation source contract, shared long-history memory policy, Worker cancellation, local latest-result persistence source assertions, and responsive controls | `README.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md`, `CACHE_POLICY.md` |
| Strategy plans, hierarchical pair screening, and core-satellite multi-strategy positioning | `strategy-combinations.ts`, `strategy-consensus.ts`, `saved-backtests.ts`, `screening-runs.ts`, `strategy-shortlist.ts`, shared order replay, and `MarketWorkspace.tsx` | Optional A–I plan slots remain readable for legacy compatibility; new screening stops at A–F. One leg is direct, two legs retain core/tactical hierarchy, and three-to-six screened legs use the longest-duration strategy as a 60% core while positive 10% non-core weights manage one tactical sleeve; hysteresis and causal volatility caps produce 0%/60%/80%/100% | Pair state-machine regressions; 36/84/126/126 judgment-weight candidates for three through six legs; core-satellite/no-trade/volatility-cap regressions; staged discovery and per-category top-30 retention; archive/save parsing; progress and cancellation | `README.md`, `ARCHITECTURE.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md`, `DECISIONS.md` |
| Strategy research layout | `MarketWorkspace.tsx`, `globals.css`, localized result headings and naming template in `app/i18n/zh-CN.ts` | Screening results render as six full-width standalone through six-strategy disclosure groups stacked vertically; each group collapses independently and numbers its own engine-ordered rows from one; single/dual rows retain detailed cells, while three-to-six rows use one Strategy-A-led layered-plan name, a two-line remaining-name summary, aggregate weights, and no per-leg parameter columns or horizontal expansion | Rendered order/copy/accessibility assertions, per-category top-30 tests, and disclosure/layout checks | `ARCHITECTURE.md`, `README.md`, `CODEX_STATE.md` |
| Saved backtest shortcuts and folders | `saved-backtests.ts`, `entry-filter.ts`, `strategy-combinations.ts`, market/cache modules, legacy-compatible `db/schema.ts`, `/api/saved-backtests`, `/api/saved-backtest-folders` | Grouped shortcuts retain A–I plans and use one resolved latest-128-session range for rolling returns, current guidance, core/tactical role classification, and chart marker replay. Clicking an instrument-level group opens that instrument as a clean strategy-free chart while preserving manually selected indicators; child rows continue to restore saved strategies. Strategy rows display their current one-based folder position with high-contrast numbers; each one-click screening save is persisted at the top of its matching session folder. The button label, screening length, and folder name all follow the first sample period's trading-session input, with 128 as its default. Single/dual rows keep per-slot prices; three-through-nine rows show current dynamic position, tactical support, action, core state, and volatility cap with no per-leg price rows; old A/B and A/B/C JSON remains valid | Folder/order/delete, exact replacement, folder-top promotion, rolling-range consistency regression, clean instrument-level opening, canonical reuse, legacy and A–I parsing, multi-leg core-satellite rendering, and live shortcut/applied-position agreement | `ARCHITECTURE.md`, `FUNCTIONS.md`, `CACHE_POLICY.md`, `MODULE_PATTERNS.md` |
| Shortcut batch period screening | `lib/analysis/shortcut-batch-screening.ts`, `lib/market/shortcut-refresh.ts`, orchestration in `app/MarketWorkspace.tsx`, `/api/saved-backtests`, `/api/saved-backtest-folders` | The left period button serially screens every shortcut instrument, including indexes, ETFs, funds, and commodity proxies, using the configured session count and optimization objective, saves the global best single/combination result, and assigns it to the instrument's matching `N日` folder. Each successful save appears immediately without changing the manually arranged first-level instrument order. A failure-marked checkpoint retains the run identity and successfully saved instruments for the next click; explicit Stop clears it and makes the next batch start at zero under a new underlying screening-run identity. Nested strategy rows and folders do not swallow instrument-group drops. | Best-result comparison, versioned failure-only checkpoint parsing/resume, fresh-versus-resumed run identity, explicit-stop checkpoint clearing, nested-drop guards, stable group-order source assertions, typecheck, complete tests, build, and rendered control contract | `CODEX_STATE.md`, `MODULE_PATTERNS.md`, `DEBUGGING.md`, `TECH_RESEARCH.md` |
| All-shortcut market refresh | `lib/market/shortcut-refresh.ts`, shared provider registry in `lib/market/types.ts`, canonical/cache/quality/series modules, orchestration and rolling recalculation in `app/MarketWorkspace.tsx` | The header action and each scheduled active refresh cycle de-duplicate and serially refresh every inactive shortcut instrument without changing the visible chart; pending automatic requests survive busy/cooldown state; refreshed records use a fixed latest-128-session comparison window; returns update without adding rank events | Primary history/latest background refresh, canonical identity, pending-request consumption, rolling-return source assertions, and live grouped refresh completion | `README.md`, `FUNCTIONS.md`, `DATA_PIPELINE.md`, `CACHE_POLICY.md`, `MODULE_PATTERNS.md` |
| Screening run archive | `lib/analysis/screening-runs.ts`, `app/api/screening-runs/route.ts`, shared owner resolver, `db/schema.ts` | Backend-only reproducibility archive; completed runs insert compact candidates/configuration/report data and never update shortcut ranking; newest six rows retained | Six-run owner/instrument pruning, fingerprint determinism, parser round trip, no saved-rank side effects, and frontend-history-panel absence | `ARCHITECTURE.md`, `FUNCTIONS.md`, `CACHE_POLICY.md`, `TECH_RESEARCH.md` |
| Same-canonical shortcut market reuse | `canReuseSavedBacktestMarketSeries` in `saved-backtests.ts`; restore boundary in `MarketWorkspace.tsx` | Opening an N225 shortcut while a successful N225 series is active preserves that exact chart series across provider aliases and restores only strategy, parameters, indicators, metrics, and markers; only a different canonical instrument reloads market data | Cross-provider N225 reuse, different-instrument reload, empty-series reload, and rendered restore-source assertions | `ARCHITECTURE.md`, `FUNCTIONS.md`, `DECISIONS.md`, `DEBUGGING.md` |
| Product copy and risk disclosure | `app/i18n/zh-CN.ts` | Workspace and footer | Rendered HTML test | `README.md` |
| Windows local no-login launcher | `open-quantscope.bat`, runtime-port registry, exact-command process sweep, guarded migration and failed-start cleanup in `scripts/start-local.ps1`, `vite.config.ts`, `/api/health`, bounded request boundary in `scripts/market-relay.mjs`, `lib/market/local-relay.ts`, `wrangler.local.jsonc`, local package scripts, existing localhost owner fallback in `/api/saved-backtests` | New maximized Edge window with default-browser fallback at `127.0.0.1:3000`; strict-port Vinext startup cannot drift to another origin; the browser opens once registered port 3000 listens; a small versioned health route replaces full-workspace SSR readiness; an already-ready server is reused before D1 migration; the registry covers the application on 3000 and allowlisted loopback relay on 3001; bounded native Node health probes bypass external-request proxies; a live server that has begun listening receives one bounded 120-second cold-compile grace period after the initial 60-second readiness window; relay health includes the screening-engine protocol version so an exact-checkout legacy relay is safely replaced; every startup path probes health, releases only unhealthy or stray exact-current-checkout owners, reuses healthy services, and reports conflicting owner PIDs without stopping unrelated processes. An IPv6-only loopback listener can coexist on the same port; failed startup stops its launched tree and rechecks verified leftovers; a Wrangler no-pending-migrations terminal message receives a two-second exit grace period before its exact migration tree is recovered; a child-exit `taskkill` race is accepted only after the verified root has stopped; other timeouts and still-live roots fail startup; relay handler failures are contained per request and connection lifetimes are bounded; development defaults to the fixed relay URL; runtime screening state is excluded from Vite file watching so large cycle queues do not consume development-server watcher handles; proxy values never enter Worker bindings or logs | Versioned application-health response, strict-port source contract, runtime-state watcher exclusion, proxy-bypassing health probe, one-shot listening callback, bounded cold-compile grace, runtime-port inventory, application/relay identity, fallback-port stray cleanup, failed-start cleanup linkage, unrelated-listener preservation, IPv6 loopback coexistence, normal migration success/failure exit codes, completed-no-op hang and child-exit-race recovery, generated-command/default-relay validation, relay allowlist/bounds/failure-containment contract, live restart, readiness-before-migration ordering, HTTP readiness, saved-record round trip | `README.md`, `ARCHITECTURE.md`, `FUNCTIONS.md`, `MODULE_PATTERNS.md`, `TECH_RESEARCH.md`, `DECISIONS.md`, `DEBUGGING.md` |
# OOM-safe one-click screening and continuation

- Execution metrics and range/session reuse: `lib/analysis/backtest.ts`.
- Candidate/finalist ranking and stage checkpoints:
  `lib/analysis/strategy-combinations.ts`.
- Fold compaction and displayed-result materialization:
  `lib/analysis/screening-validation.ts`.
- Worker persistence and request identity:
  `lib/analysis/screening-checkpoint-store.ts`,
  `lib/analysis/screening.worker.ts`, `lib/analysis/screening-worker-client.ts`,
  and `lib/analysis/screening-worker-protocol.ts`.
- Workspace namespace linkage: `app/MarketWorkspace.tsx`.
- Regression coverage: `tests/analysis.test.ts` and
  `tests/screening-validation.test.ts`.
- Streaming allocation and compact finalist state:
  `lib/analysis/strategy-combinations.ts` and `lib/analysis/backtest.ts`.
- Transferable market-bar transport:
  `lib/analysis/screening-worker-bars.ts` and the Worker protocol/client.
- Automatic stage heap isolation: `lib/analysis/screening.worker.ts` and
  `lib/analysis/screening-worker-client.ts`.
- Default loopback process isolation, adaptive multi-CPU job concurrency, and disk continuation:
  `lib/analysis/screening-local-engine-{protocol,client}.ts`,
  `scripts/screening-engine-{coordinator.mjs,child.ts}`, and
  `scripts/market-relay.mjs`. Each job remains single-child, while independent
  queued jobs fill an automatically sized process pool; the browser Worker is
  retained only as a pre-start fallback. Exact core/process equivalence and
  disk-checkpoint restart are covered by `tests/screening-local-engine.test.ts`.
- Engine liveness and bounded transport: protocol version 2 stores typed
  columnar bars once, rate-limits progress IPC, exposes throughput/ETA/memory
  telemetry, checks 60-second heartbeats, and resumes an unresponsive child at
  most three consecutive times before reporting an explicit error. Exact
  traversal and shared-core equality remain covered by the same process test.
- Protocol version 3 completes browser binary upload, layered atomic
  checkpoints, persisted filter derivations, lazy result fetch, adaptive
  checkpoint/yield cadence, lazy chart chunks, and stalled-child fault
  injection in `tests/screening-engine-coordinator.test.ts`.
- Protocol version 6 retains the atomic batch queue manifest and durable
  explicit-cancellation markers, invalidates older completed jobs that may
  contain seven- or eight-strategy winners, and resumes only compatible unfinished cycle
  jobs after a loopback coordinator restart.
- Protocol version 7 aligns batch submission, status, cancellation, and lease
  endpoints with the 2048-unit strategy-cycle ceiling. The launcher replaces a
  stale v6 relay before the expanded queue is submitted.
- Protocol version 8 makes lease disconnection non-destructive. The bounded
  durable queue continues until completion or explicit cancellation, and a
  restored running browser task automatically reattaches result collection.
- Local screening protocol compatibility is one linked change unit. The single
  version source is `config/screening-engine-protocol.json`; consumers are
  `lib/analysis/screening-local-engine-protocol.ts`,
  `scripts/screening-engine-coordinator.mjs`, `scripts/start-local.ps1`, and
  protocol-aware maintenance scripts. Request/status behavior also links
  `lib/analysis/screening-local-engine-client.ts`, `scripts/market-relay.mjs`,
  `app/strategy-validation/StrategyValidationWorkspace.tsx`, and
  `app/i18n/zh-CN.ts`. Regression coverage belongs in
  `tests/screening-local-engine-client.test.ts`,
  `tests/screening-engine-coordinator.test.ts`,
  `tests/screening-local-engine.test.ts`, and `tests/local-launcher.test.ts`.
  Any protocol or endpoint edit must review this whole set. An incompatible
  status request must leave the running state with a localized restart message;
  it must not enter an unbounded polling loop.

## Strategy-cycle continuation checkpoints

The validation workspace merges matching completed task snapshots with published selections by date and window. The published report stores the closing account, benchmark, previous-winner comparison and overlay state in the same validated-cycle record. A compatible report advances through appended bars or rewinds to the last unchanged close for recent revisions. The chart and publication share the same computed report when they use the same history and execution settings. The existing history and pending-unit limits apply. Regression coverage lives in `tests/validated-cycle-strategy.test.ts`.

The same validation flow repairs recent primary-bar revisions and backfills the full missing suffix. A missing overlap with the five-bar refresh requires a verified history bridge. Tests cover two revised bars on the same terminal date, nine missing sessions, and rejection of changes outside the revision window.

## 2026-12-03 S/R Break retrospective level display

- Chart: `app/components/PriceChart.tsx`; copy: `app/i18n/zh-CN.ts`;
  regression coverage: `tests/chart-config.test.ts`.
- Confirmed support/resistance lines backpaint left by rightBars (default 15),
  retaining discontinuities and an empty shifted tail. The chart provides
  historical pivot context, not evidence of real-time availability at the pivot.
- `lib/analysis/indicators.ts` retains causal outputs; breakout/wick markers,
  strategy execution, screening and cycle validation retain their dates/rules.

## 2026-12-14 Japan chart coverage and core gate visibility
- WorkspaceMarketProvider compares breadth, VI and rates with the last completed
  Nikkei bar. The shared trend-auxiliary route uses trend-japan-inputs.ts,
  the processed Japan seed, trend_risk_cache and trend-auxiliary-cache.ts.
  TrendAnalysisWorkspace displays ten source dates with zh-CN guidance.
  See DATA_SOURCES.md, scripts/refresh-trend-japan.ts and tests/trend-japan.test.ts.
- Research useStrategyAnalysis excludes the applied relative-long slot only
  from PriceChart strategy configurations. Core execution and tactical lines
  remain intact. See tests/rendered-html.test.mjs.

### Recent auxiliary gap detection
`lib/market/trend-freshness.ts` compares the last 20 completed chart sessions
with three Japanese feeds. The API accepts optional sessions on refresh as
a bounded fetch hint only. US inputs are checked against New York weekday
close and dates shared by at least four of seven feeds. Missing dates can
trigger an earlier anchor in `lib/market/trend-risk-inputs.ts`. The shared
workspace and Trend Analysis use the same check. See tests/trend-freshness.test.ts.
