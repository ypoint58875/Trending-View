# Codex State

## 2026-12-14 Auxiliary freshness and research chart

Local production preview on 127.0.0.1:3000 serves all ten feeds through
2026-12-11, the last completed session checked. Forced refresh returned 200
with zero gaps over 20 sessions and ETag revalidation returned 304.
Added 28 breadth and MOF sessions and 23 VI sessions. The immutable snapshot
is unchanged. All 228 source checkpoints verified and replayed exactly
(97.3 MiB peak process RSS). Simulated simultaneous loss on December 8
recovered exactly. No pending seed work. Re-run npx tsx scripts/refresh-trend-japan.ts
after interruption and rebuild. See DEBUGGING.md for visibility, cache,
membership review, provider and holiday limitations.

Research chart omits core strategy price lines at configuration assembly.
Desktop Edge confirmed the breadth and spread chart tails and a Bollinger
Directed core with RSI tactical leg retained trade markers without core
legend entries. A separate saved-cycle history/version guard appeared in
the isolated session. Its rules and account records were not reset.

npm test passed 594 unit tests, production build and seven rendered tests.
The final shared-outage test was added during that run. All eight focused
tests and a separate final typecheck passed. No signal or execution rule changed.

## 2026-12-13 Restored three historical cycle tests

The required test fixture and shared loader now travel with the two
policy suites. The source hash matched the archived v10 and v11 records.
See DATA_SOURCES.md for the backup and DEBUGGING.md for the replay command.
The bounded fixture is complete and stateless. Interruptions require only a
fresh test run. The v10 and v11 reports reproduced 129 and 128 fills and
the original exact return assertions. Serialized resumes matched.

All 16 focused tests passed with a 512 MiB heap bound. Simulated missing,
changed and oversized inputs were rejected. Type checking, scoped lint,
587 unit tests and six rendered-page tests passed with no skips. The page
tests reused the existing build. No application code or accounts changed.

## 2026-12-13 V5-Opt Plan B active

- The selected five-session realized-volatility warning now reduces full
  exposure to 10% (orange) at the next open. Other warnings stay at 40%.
  Recovery holds preserve the published weight. ATR exits still clear it.
  The archived reference, cycle account and trading rules are unchanged.
- The [Plan B check](../research/nikkei-recovery/README.md) completed
  300 cases before adoption, including pause/resume after two cases.
  All metrics were identical after integration. Production matched all
  targets and effective allocations, three historical prefixes and all
  12 warning starts. Chart bands cover 129 sessions through 2026-12-11.
  The eight-stage historical validation also matched its prior results.
  For research recovery rerun the same command with LIMIT cleared.
  The app reconstructs state from at most 10,000 bars on reload.
- npm test passed type checking, 584 unit tests (three skipped), the
  production build and six rendered-page tests. Scoped lint, research
  type checks and diff checks passed. The local preview and relay are
  ready. The served trend page contains the updated rule, and all 15
  referenced script and stylesheet assets loaded. Refresh older tabs.

## 2026-12-13 Ordered candidate validation complete

All eight stages completed for frozen export bd012ed57cbf9361 through
2026-12-11. See [replay and results](../research/nikkei-recovery/README.md)
and [checkpoint recovery](DEBUGGING.md). B improved CAGR from 13.92% to
14.33% with unchanged drawdown. Flat with normal recovery reached 14.47%.
The cycle 10/50 and two-leg core reductions overlap and have no recent
500-session impact. Keep both production models unchanged.

Verified stage interruption and resume, identical report digest on
repeat, daily ledger and target comparisons, 67 focused tests, type
and lint checks. Full replay peak RSS was 362 MiB with a 512 MiB JS
heap limit. These are retrospective comparisons on saved selections.

## 2026-12-13 Weight sensitivity research

- A new read-only Edge copy matches the saved ten-session V19 task, all
  1,309 plans, 6,598 bars, 2,031 evaluation sessions and 141 fills
  through 2026-12-11. The original recovery export remains independent.
  Current cycle return is 563.21%. Current fused trend return is 1058.97%.
- research/nikkei-recovery/weights.ts and weights.json cover 780 grid jobs
  and nine extra checks. The strongest simple candidates are a smaller
  two-leg core and a smaller weight on five-session realized volatility
  warnings. Benefits are concentrated. Keep both production models intact.
- All 158 multi-leg decision batches, 780 rows and four production parity
  checks completed. Controlled stops at two decisions and three rows
  resumed. A completed replay produced an identical output digest. The
  final run peaked at 366 MiB RSS within the 512 MiB heap setting. Follow
  the local README and DEBUGGING.md to rerun or resume. No remote writes.
- All 67 relevant tests, research type checks and scoped ESLint passed.
  This research-only work made no changes to production, configuration
  or tests. The full application suite was not rerun for this study.

## 2026-12-13 V5-Opt fusion delivered

- Adopted the requested weekly-only heat restriction above +6% BIAS200
  at ATR18/close >= 1.8% and the prior SKEW or VVIX plus weak investment
  grade credit hold below -6%. The inclusive neutral band, exit precedence
  and next-open execution remain intact. Shared desktop charts use the
  same close targets. No change to the cycle model, accounts or screening.
- The pre-integration research completed 300/300 jobs, including all
  individual rule omissions, pairs, feed checks and threshold neighbors.
  A pause after two jobs resumed to completion with stable output on rerun.
  Peak RSS was 235 MiB at a 512 MiB heap limit. Follow the verification
  command in research/nikkei-recovery/README.md against the frozen report.
  The report predates integration. Regeneration with changed sources
  invalidates the old checkpoint and writes a new research fingerprint.
- Full offline production parity and three causal prefixes passed. Full
  cumulative return was 1058.97%, drawdown 20.56% and Sharpe 0.968 through
  December 11. The earlier 1007.86% preview admitted 15 warning days at
  40% from a flat execution path. Those dates now stay flat. The deep
  hold is supported by just two historical episodes, dominated by 2008.
- npm test passed with 581 unit passes, 3 skips and 6 rendered-page passes.
  Focused checks passed all 20 tests including the expanded warning and
  boundary assertions. Scoped ESLint, type checks and git diff --check
  passed. Replaced the idle stale preview after verifying broken assets.
  Both local health probes passed. The trend page serves both rules and
  all 14 script assets. Reload the existing tab for the updated monitor.

## 2026-12-13 Extended Nikkei review and deep recovery study

- Continuation, restoration and seeding now extend the normal review to the
  first disputed price across compatible saved accounts. Missing official
  coverage remains a blocking error. The status card suppresses a previous
  success during a current failure. Guards on digest, history gaps, model,
  volume, adjustment, selection completeness and revision remain in force.
- Reproduced the October 21 close mismatch offline. Two service runs over
  the real exported account resolved the 36-session suffix through December 11,
  retained all 6,594 saved bars and produced the same 1,309 decisions,
  141 fills and 563.20521% return without requesting a new screening job.
  The reconstructed digest begins 3237d26c4987. The original task digest
  remains different. No browser account or task was written by the checks.
- npm test passed with 577 unit passes, 3 skips and 6 rendered-page passes.
  Rebuilt with the local relay enabled and repeated the six page tests.
  The previous preview served an obsolete asset with HTTP 500 despite
  passing its health endpoint. Recovered the idle local preview via the
  launcher's scoped listener cleanup and npm run local:prod. Both loopback
  health checks and all 14 page scripts passed. The preview and relay run
  in the background. Reload the page and use Continue Validation to persist
  the result in the correct browser account.
- Deep-risk grid finished 67/67 batches (1,273 cases) after a controlled
  pause at two. A completed rerun reproduced the output digest. Peak RSS
  was 344 MiB or less in the final checks with a 512 MiB Node heap.
  Follow research/nikkei-recovery/README.md and docs/DEBUGGING.md to resume.
  Joint risk deferral changed only five effective sessions, all before 2016.
  No completed VIX-origin delayed recovery in the deep band was available.
  Keep the production strategy unchanged.

## 2026-12-13 Offline Nikkei account and V5 recovery audit

- Completed research/nikkei-recovery with no trading, runtime or browser
  storage changes. See README.md and results.json there. The December 7
  account's 1,306 selections reproduced all saved daily allocations and 141
  fills. Three independently verified WMA locks extend the calendar to 1,309
  decisions through December 11. Three volume repairs removed the only
  missing value in a ten-session window with a volume-dependent winner.
  Full return remains 563.21% and close-equity drawdown 7.78%.
- The December 11 task still has an unmatched history digest and 11 changed
  plans. Keep its checkpoint separate. Research uses the frozen account,
  officially checked prices and a separate volume repair layer. No complete
  optimizer rerun or account overwrite occurred. Seven older zero-volume bars
  remain. Revisit the production review horizon before any history migration.
- V5-Opt produced identical published targets on canonical and reconstructed
  bars. All 300 configurations are complete. No V5 change was adopted.
  Weekly improvements depend on four episodes. The selected combined
  candidate trailed the 2022-2026 control. The last target has no next open.
- Reuse outputs/nikkei-recovery/latest.json and run node --max-old-space-size=512
  --import tsx research/nikkei-recovery/verify.ts from the project root.
  The 2a7bc6b0c5c8c918 directory holds four completed cycle cases and
  300 completed variants with zero pending. Restart after STOP_AFTER=saved
  and LIMIT=10, deterministic output, all causal prefixes, 10,001-row
  rejection and timing assertions passed. The final verification sampled
  155 MiB heap in use. This is not peak process memory.
- Research type checks and 75 focused project tests passed. Full npm test
  passed type checking, 576 unit tests with 3 skips and zero failures,
  production build and all six rendered checks. Updated FEATURE_MAP,
  TECH_RESEARCH, DATA_SOURCES and DEBUGGING. Shared module patterns and
  external feeds remain unchanged.

## 2026-12-12 Risk-feed Workerd hang fix, missing-data guard, volume backfill, subtask progress & V5-Opt ablation

- Fixed Workerd zombie-promise hang in `lib/market/trend-risk-inputs.ts` (removed un-awaited background `void startUpstreamRefresh` in `loadTrendRiskInputs(snapshot, false)`, added 25s pending TTL/timeout guard, gave `fetchCboeCsv` direct fallback a fresh `AbortSignal.timeout(8_000)`). This resolved both the 7-feed freeze at `2026-12-02` and Edge's 6-connection pool exhaustion on `/strategy-validation`.
- Added `findStaleRiskFeeds` in `lib/analysis/vol-derivatives-risk.ts`, automatic `?refresh=1` backfill in `WorkspaceMarketProvider.tsx`, and a missing-data guard in `MarketContextMonitor` (`ValidatedCycleShortcuts.tsx`) that withholds final V5-Opt target output and offers one-click backfill whenever required latest risk inputs are missing.
- Fixed Nikkei volume backfill after `2026-12-03` by checking `missingPublishedVolumeRepairKey(..., includeLatest)` in `isWorkspaceSeriesFresh` (`workspace-series.ts`) and `refreshShortcutMarketInstrument` (`shortcut-refresh.ts`), and allowing `mergeCanonicalMarketSeries` (`series.ts`) to backfill `volume <= 0` bars from primary Yahoo data regardless of prior source.
- Added per-subtask live progress reporting (`LocalScreeningJobBatchStatus.progress` from `screening-engine-coordinator.mjs`, `onStatus` in `waitForScreeningBatchInLocalEngine`, `ActiveSubtaskProgress` in `cycle-validation-service.ts`, and `.cycle-subtasks` progress bars in `StrategyValidationWorkspace.tsx`).
- Ran mandatory full-model 11-rule leave-one-out ablation and candidate combination/pruning study in `research/v5-opt-stale-release-ablation/run.ts` (`2007-07-20`–`2026-12-11` + subperiods): all 11 active V5-Opt rules contribute positively (zero redundant/reverse rules), and all candidate deep-release blockers (`C1`–`C5`) materially degraded full-history return, Sharpe, and Calmar; V5-Opt trading rules were kept unchanged.
- Verified with full `npm test` (typecheck 0 errors, 576 unit pass / 0 fail / 3 skipped, `vinext build`, 6 rendered-html pass) and live server restart + `/api/trend-auxiliary?refresh=1` confirming all 7 feeds persisted through `2026-12-11` in 6.24s.

## 2026-12-12 Five-stage desktop refactor

- The auxiliary response has a full SHA-256 ETag. Seven independent feed
  updates and same-date revisions invalidate it. Preview workers receive
  versioned risk inputs. This change does not alter upstream append-only
  acceptance, provider priority, trading rules or historical account records.
- MarketWorkspace is an 85-line composition root for six panels, eight hooks
  and shared helpers under app/research. WorkspaceMarketProvider and
  useSavedBacktests own the saved list and folders across all three routes.
- runCycleValidation owns scheduling and checkpoint writes. Continue with
  the same origin and settings after a pause, crash or partial submission.
  Reopen the launcher first when local job IDs exist. The latest task lives
  in IndexedDB quantscope-strategy-cycle-validation/tasks and the local
  coordinator uses data/state/screening-engine. The pending limit is 2,048,
  submitted in chunks of 64. No real account or active job was modified by
  the tests. No application data migration or protocol update is needed.
- Public strategy-combinations and backtest imports remain stable. See
  ARCHITECTURE, FUNCTIONS, MODULE_PATTERNS, FEATURE_MAP, TECH_RESEARCH and
  DEBUGGING for module ownership, options and recovery.

Verification against the working tree based on 6491879

- Full npm test passed on rerun. Type checking passed. 576 tests passed,
  zero failed, three skipped due to missing local v10/v11 research fixtures.
  Production build and all six rendered checks passed. An earlier run hit
  the coordinator child-stall test timeout. It passed alone and on the full
  rerun with no timeout adjustments.
- Exact search matched 36 frozen cases. All stage resumes, ties, repeated
  interruptions and allocation cursors passed. A separate in-memory comparison
  against the original engines matched 216 complete backtests across 21,456
  equity points, including hybrid and next-open executions.
- Service tests covered pause, resume, repeat completion, interrupted submission
  after 64 acknowledged IDs and oversized work rejection. An isolated route
  probe returned 200 on individual appends and corrections for all seven risk
  inputs and 304 when unchanged. Twelve revisions at 10,000 rows per feed
  under a 256 MiB Node heap limit retained about 34 MiB after forced GC in
  the synthetic risk replay. This does not measure the whole desktop process.
- Isolated Edge smoke with synthetic market responses traversed Research,
  Cycle Validation, Trend Analysis and Research with one saved list GET.
  Two favicon requests targeted the inactive normal port 3000 while the
  test used a transient port. No live screening or broker actions were run.
- Scoped ESLint across 48 files still reports four pre-existing synchronous
  state-in-effect errors in StrategyValidationWorkspace and two pre-existing
  unused interval snapshot helpers now in useStrategyActions. No lint rules
  were disabled. The data source and secrets registers are unchanged.

## 2026-12-03 Runtime architecture optimization (launcher, ETag/IDB, shared state, chart memoization)

- **Production local runtime mode**: Added `"local:prod": "vite preview --port 3000 --host 127.0.0.1 --strictPort"` to `package.json` and updated `scripts/start-local.ps1` to default to production preview mode (`-Mode prod`, with `-Mode dev` / `QUANTSCOPE_LOCAL_MODE=dev` fallback), auto-rebuilding via `Test-QuantScopeProductionBuildFresh` only when source inputs or relay config change, and recognizing both `vinext dev` and `vite preview` in `Test-QuantScopeApplicationProcess`.
- **ETag/304 & IndexedDB auxiliary cache**: Updated `app/api/trend-auxiliary/route.ts` to emit `ETag` from `X-Trend-Auxiliary-Identity` and return `304 Not Modified` on `If-None-Match` hits; replaced synchronous ~1.5 MB `localStorage` serialization in `WorkspaceMarketProvider.tsx` with async IndexedDB storage in `lib/market/trend-auxiliary-cache.ts` (clearing legacy `localStorage` key on write).
- **Shared workspace state**: Lifted `validatedCycles` (IndexedDB load, subscription, portable sync, and rule-upgrade loop) and `savedBacktests` / `savedBacktestFolders` cache into `WorkspaceMarketProvider.tsx` so switching between Research and Cycle Validation reuses in-memory state without redundant reads or `/api/saved-backtests` fetches.
- **Chart render isolation & ECharts/SSR**: Wrapped `PriceChart`, `BacktestChart`, `StrategyCycleRollingChart`, and `TrendAnalysisChart` in `React.memo`, stabilized inline array props (`EMPTY_STRATEGY_CONFIGURATIONS`, memoized `activeValidatedTradeMarkers`, hoisted pan zoom ID constants), enabled `lazyUpdate: true` in `EChart.tsx`, and replaced dynamic `generateMetadata()` (`await headers()`) in `app/layout.tsx` with static `metadata`.
- **Verification**: `tsc --noEmit` (0 errors), `tsx --test tests/*.test.ts` (570 passed, 0 failed, 3 skipped, including new launcher production-mode test), `vinext build` (succeeded), and `node --test tests/rendered-html.test.mjs` (6 passed, 0 failed, including `/api/trend-auxiliary` `ETag`/`304` verification).

## 2026-12-03 Bottom workspace tab switching optimization

- Replaced native `<a>` anchors in `app/components/AppNavigation.tsx` with Next.js `<Link prefetch={false}>` so switching between Research, Cycle Validation, and Trend Analysis uses client-side navigation and preserves `WorkspaceMarketProvider` state instead of triggering full page reloads and repeated ~2 MB `/api/trend-auxiliary` reloads.
- Added single-panel `buildTrendPanel` in `lib/analysis/trend-panels.ts` and updated `app/trend-analysis/TrendAnalysisChart.tsx` to compute only the active trend subplot on demand rather than all 18 panels on mount.
- Memoized `completedNikkei` once inside `app/components/WorkspaceMarketProvider.tsx` and reused it in `TrendAnalysisWorkspace.tsx`, `useNikkeiCloseTargetChart`, and `MarketContextMonitor` so the `WeakMap` cache in `buildV5OptContext` hits across consumers.
- Added `buildTrendPanel` parity coverage in `tests/weekly-market-context.test.ts`; full `npm test` passed (`tsc --noEmit`, 569 unit passes / 3 skipped / 0 failed, `vinext build`, and 6 rendered HTML checks).

## 2026-12-03 Global indicator registry count regression

- Updated the global indicator count assertion from 42 to 43 to account for
  the registered `rsi10PriceSpeed` research pane. The community catalog still
  contains 19 indicators and 23 strategies. All seven focused community and
  indicator registry tests passed.
- `npm test` passed type checking, 568 unit tests (three skipped), the
  production build, and all six rendered checks.

## 2026-12-03 Nikkei cycle verification before the China close

- Cycle Validation and Research continuation use a fresh strict-provider Yahoo
  daily response for the current China date. It must contain the completed
  Nikkei 225 bar and have a retrieval timestamp at or after 14:31 UTC+8.
  Yahoo daily bar timestamps can be date labels; the cutoff uses retrieval time.
- The official Nikkei CSV verifies prior dates, including the previous session
  on the next run after its China date has passed. A historical correction still
  invalidates the affected screening suffix. Both workspaces distinguish Yahoo
  readiness from missing official historical coverage.
- Verified the shared flow via the live local market route on 2026-12-03. It
  accepted the completed Yahoo December 3 bar and officially verified through
  December 2. Regression tests exercise the 14:31 cutoff, historical coverage,
  and next-day correction. Existing task persistence and resume behavior apply.
- All 15 focused tests passed. `npm test` passed type checking and reported
  567 unit passes, three skips, and one community-catalog count failure
  (43 actual, 42 expected). The full command stopped before its build step.

## 2026-12-02 Cycle Validation v19 decoupled 1-day ordinary-cut execution buffer

- Audited the proposed RSI10/price-speed `price-led-down` ordinary-cut deferral rule on the canonical 10-session Cycle Validation account (2,024 sessions `2018-08-10 .. 2026-12-02`, 1,305 saved selections, exact `+511.47%` v18 baseline) and rejected it after native state-machine integration dropped return to `+428.60%` (MaxDD `11.34%`), tightening `band` to `1.20` fell below baseline (`+499.81%`), only 6 episodes occurred, and unconditional 1-day ordinary-cut deferral outperformed it as a placebo.
- Validated and promoted the parameter-free **decoupled 1-day ordinary-cut execution buffer** as `nikkei-cycle-defer-cut-v19` (`CYCLE_POSITION_OVERLAY_MODEL`, archiving v18 as `SKEW_IG_POSITION_OVERLAY_MODEL`): without mutating the inner v18 state machine, fresh ordinary (non-risk) reductions are held at the prior executed allocation for strictly 1 trading day, while `early-stop` and macro `skew-ig-exit` continue to execute immediately on the same day.
- Verified exact production parity on the canonical 10-day account (`+511.47% -> +563.21%`, MaxDD `8.61% -> 7.78%`, Calmar `2.937 -> 3.414`, Sharpe `1.772 -> 1.802`, fills `152 -> 141`), consistent gains across `2018-2021` (`+87.97% -> +99.04%`), `2022-2026` (`+225.31% -> +233.21%`), trailing `500/250/128` sessions, 6 of 9 calendar years, 55 episodes (`54.5%` win rate, positive mean and median), 4x stressed costs (`+393.58% -> +443.42%`), and full-model leave-one-out ablation with zero reverse rules. See `research/rsi-price-speed/output/decoupled-1d-buffer-audit.json`.

## 2026-12-02 Institutional flow candidates for Cycle Validation

- Tested CFTC leveraged-money Japanese yen futures positioning and MoF
  nonresident Japanese equity and investment-fund flow on the same
  completed 10-session account, with 1,305 saved selections across 2,024
  sessions and exact +511.47% v18 baseline parity. Both sources are weekly.
- Yen-short crowding combined with yen appreciation, used only to block
  increases, reached +520.18% with unchanged 8.61% maximum close-equity
  drawdown. A longer publication-lag sensitivity reached +513.41%.
  Only three exposure episodes changed, and the last 500/250/128 sessions
  were unchanged. Standalone spot, standalone positioning, and the MoF
  selling filters underperformed over the full interval.
- The study keeps the saved selections and v18 state fixed. No strategy
  rule was adopted. See
  `research/nikkei-institutional-flows/output/cycle-flow-audit.json`.

## 2026-12-02 RSI10 ratio marginal value in Cycle Validation

- Read the completed 10-session task from its local portable mirror and
  replayed 1,305 saved layered selections across 2,024 sessions. The
  baseline matched the saved +511.47% return and 152 fills exactly.
- At the default five-session setting, RSI-led rise entry delays cut full
  return to +454.90%. Deferring ordinary reductions during price-led
  declines raised it to +537.64% on six episodes. A one-session deferral
  reached +548.75%, while requiring a 25% speed advantage in the multi-session
  variant reduced return to +499.81%. Hard stop and macro exits were kept
  in every candidate. Full results, early/late periods, trailing 500/250/128
  sessions, cost stress, and attribution are in
  `research/rsi-price-speed/output/cycle-value.json`.
- The candidates alter executed targets after the existing v18 decisions.
  The screening selections and inner v18 state are fixed. This exploratory
  comparison provides no production strategy change or adoption decision.

## 2026-12-02 Research RSI10 / price speed indicator

- Added an optional momentum pane to the Research workspace. Its signed
  ratio uses the previous 252 sessions to normalize RSI10 and price moves,
  with a configurable comparison window that defaults to five sessions.
  The chart shows ±1 reference lines and hides an unconfirmed final close.
  No strategy settings use this indicator.
- Extended the same-direction event study to RSI10. In the 2022-2026 Nikkei
  holdout, price-led advances averaged +0.43% over 10 sessions versus -0.27%
  for RSI-led advances. Price-led declines rebounded +2.66% over 20 sessions
  versus +1.09% for RSI-led declines. The chart formula matched the research
  values for all 6,591 historical bars.

## 2026-12-02 RSI versus price speed research

- Added a direct same-direction comparison. A ratio above 1 means RSI moves
  faster in its own historical units, and a ratio below 1 means price moves
  faster. Both rising and both falling cases use the same definition.
  In the 2022-2026 holdout, price-led advances gained +0.41% on average over
  10 sessions versus -0.20% for RSI-led advances. Price-led declines
  rebounded +2.80% over 20 sessions versus +0.98% for RSI-led declines.
  Earlier periods do not consistently reproduce these differences.
  The new output tables are `same-direction-leaders.csv` and
  `same-direction-spreads.csv`.

- Ran an independent Nikkei 225 daily event study in `research/rsi-price-speed/`
  from 2007-07-20 through 2026-12-02. The script uses the shared Wilder RSI
  formula, next-open entry, and fixed development terciles. Recent OHLC
  prices come from the official Nikkei snapshot. Application strategy settings
  were untouched.
- In the 2022-2026 holdout, the normalized low and high ratio groups averaged
  +0.61% and -0.51% over 10 sessions, and +1.47% and -0.37% over 20 sessions.
  Price-matched adjusted high-minus-low differences were -2.14 percentage
  points at 10 sessions and -2.28 at 20 sessions. The 2016-2021 validation
  period had negligible matched spreads, and raw ratios lacked a stable edge.
- Verified official open and close fixtures, Wilder RSI parity against the
  application on all 6,591 input sessions, causal feature-prefix invariance,
  and next-open forward-return boundaries. Run
  `python research/rsi-price-speed/study.py` to reproduce the CSVs and chart.

## 2026-12-02 Cycle Validation official Nikkei OHLC verification

- Start and Continue verify the latest 32 completed sessions and any longer
  interval since the earliest selected account anchor against the existing
  official Nikkei OHLC CSV. Missing confirmation retains the previous report.
  Official corrections preserve primary volume and invalidate selections from
  the first changed session. Research continuation requires the screened prices
  to agree before committing a completed close.
- Verified the latest 32 sessions through 2026-12-02 against the live official
  CSV. A replay of the saved 10-day task (2,024 sessions, 1,305 decisions) returned
  +511.47% for v18 and +447.76% for v17 on the same inputs, versus +171.78% for
  the benchmark. Closing-equity maximum drawdown was 8.58% and 14.19%,
  respectively. The v18 account stayed flat on 2026-11-25 through 2026-11-27.
- Application and test type checking, 39 focused tests, the production build,
  and six rendered checks passed. The separate full unit run had 563 passes,
  three skips, and two existing v17-default assertion failures.
  `npm test` remains blocked by existing exploratory research type errors.

## 2026-12-02 Workspace page navigation

- The three footer tabs use browser document navigation. Leaving a loaded
  Cycle Validation report no longer depends on a Vinext client transition.
  Market data and completed validation reports reload from their existing
  persistent stores when the destination page starts.

## 2026-12-02 V5-Opt MOVE bond-volatility hold gate (`move-vol-hold`)

- Integrated strictly causal Treasury bond-volatility increase-hold gate (`prior MOVE / SMA60 >= 1.20`, `move-vol-hold`) into production `V5-Opt` (`lib/analysis/vol-derivatives-risk.ts`, `lib/analysis/v5-opt-context.ts`, `lib/market/trend-risk-inputs.ts`, `app/api/trend-auxiliary/route.ts`, `WorkspaceMarketProvider.tsx`, `TrendAnalysisWorkspace.tsx`, `ValidatedCycleShortcuts.tsx`, `app/i18n/zh-CN.ts`), parallel to `sma200-hold` and `vol-derivatives-hold` (never blocks reductions; permissive fallback when missing/stale > 7 days).
- Synced verified Yahoo Finance `^MOVE` historical snapshot (5,947 rows `2002-11-12 .. 2026-12-01`) via `scripts/sync-vol-derivatives-snapshot.py` into `data/processed/v5-opt-vol-derivatives.json` with raw backup in `data/raw/vol-derivatives/` and SHA-256 entry in `data/source_registry.jsonl`, plus live Yahoo `^MOVE` refresh and D1 `trend_risk_cache` persistence.
- Verified across full history (`2007-07-20 .. 2026-12-02`: `+951.05% -> +988.23%`, 20 bp stress `+780.39% -> +817.58%`, MaxDD `-21.20% -> -20.56%`, Sharpe `0.890 -> 0.925`, Calmar `0.629 -> 0.659`, trades `160 -> 154`), broad `1.18..1.22` threshold plateau, P2/P3 subperiods, and full-model leave-one-out ablation. Cycle Validation v18 remains unchanged after all 26 institutional candidates underperformed production v18.

## 2026-12-02 V5-Opt Plan B vol-derivatives hold gate, Cycle v18 SKEW/VVIX + IG credit pause, and multi-source risk failover

- Added verified Cboe official `VVIX` and `VIX3M` production snapshot (`data/processed/v5-opt-vol-derivatives.json`) and upgraded `lib/market/trend-risk-inputs.ts` + `scripts/market-relay.mjs` with ordered failover across all 4 risk feeds (`vix`/`vvix`/`vix3m`: Cboe CSV via relay -> Yahoo Finance `query1`/`query2` -> D1 cache -> local snapshot; `credit`: Yahoo `HYG/IEF` -> overlap-scaled `JNK/IEF` -> D1 cache -> local snapshot).
- Integrated Plan B (`prior VVIX / SMA60 >= 1.20 AND prior VIX / prior VIX3M >= 1.00`) into `lib/analysis/v5-opt-context.ts` via shared `lib/analysis/vol-derivatives-risk.ts` as a non-destructive increase/recovery hold gate (`vol-derivatives-hold`, parallel to `sma200-hold`, permissive fallback when missing/stale), and removed the redundant `trendRecovery` (`trend100`/`rank180`) branch after leave-one-out ablation (`+6.7%` total return, zero drawdown change).
- Added the mandatory leave-one-out ablation and combination backtest rule (including multi-strategy / multi-window Cycle Validation verification) to `AGENTS.md`.
- Upgraded Cycle Validation default overlay to `nikkei-cycle-skew-ig-v18` (`lib/analysis/sma-position-overlay.ts`), temporarily parking executed allocation at `0%` when `((prior SKEW >= 145) OR (prior VVIX / SMA60 >= 1.20)) AND prior LQD/IEF < SMA63` and auto-resuming when cleared without mutating inner v17 state, and pruned counterproductive `atr-shock` from v18 while keeping `early-stop` and `recovery` intact after full-model 14-rule leave-one-out ablation; verified on real IndexedDB multi-strategy 10-day account (`+447.76% -> +533.63%`, MaxDD `-14.19% -> -8.58%`, Calmar `1.662 -> 3.013`, 500d/250d/128d all higher). Added `skew` (`^SKEW` -> Cboe CSV) and `igCredit` (`LQD/IEF` -> `VCIT/IEF`) multi-source failover. Updated `AGENTS.md` to explicitly require full-model leave-one-out ablation and pruning/combination backtesting across all active indicators/rules (not only newly added ones).

## 2026-11-27 Shared Research chart history for validated shortcuts

- Opening a validated shortcut keeps the current Research market series for
  candles, volume, indicators, and V5-Opt. Its viewport follows the latest
  market session. Saved trade markers and diagnostics remain report-driven.

## 2026-11-25 Cycle validation settings and evaluation history

- The cycle validation page remembers the exact screening start, end, and
  step in one bounded localStorage record per browser origin. Existing tasks
  can seed missing preferences and running tasks retain their resume settings.
- Evaluation history grows by completed Nikkei sessions after its saved end
  date. Reloading computes the same count from the saved baseline, and a
  manual edit or a completed run establishes a new baseline. The existing
  checkpoint continues to own screening progress and resume behavior.
- The 55 focused cycle tests, all six rendered checks, and the production
  build passed. Application type checking passed when excluding the existing
  `research/nikkei-100-indicators/rolling_10d_nt_comparison.ts` error, which
  stops the standard `npm test` command before the test phase.
- The standalone TypeScript suite recorded 552 passes, four failures, and
  three skips. The three launcher checks and one coordinator check that
  failed in the concurrent run all passed when rerun separately.

## 2026-11-23 V5-Opt 0%->40% breakdown guard, portable cycle state, and instant context rendering

- `buildV5OptContext` in `lib/analysis/v5-opt-context.ts` now prevents the `40%`
  warning tier (`vix-spike` / `realized-volatility` / `elevated`) from increasing
  a `0%` published allocation cap (`0% -> 40%`), eliminating passive Red-to-Yellow
  increases when `BIAS200` breaks below `-6%` (including `2010-06-29`,
  `2018-12-20`, `2019-06-03`, and `2026-11-20`) while preserving all 35 oversold
  `-> 100%` recoveries below `-6%` (`818.2%` 5 bp net return, `26.18%` MaxDD,
  `0.47` Calmar, `665.4%` at 20 bp).
- `loadTrendRiskInputs` in `lib/market/trend-risk-inputs.ts` hydrates synchronously
  from the verified `2026-11-20` seed and local D1 `trend_risk_cache` and returns
  immediately on startup (`force === false`) while running Cboe VIX and Yahoo
  `HYG`/`IEF` refreshes asynchronously in the background. `WorkspaceMarketProvider`
  also caches compact `{ metadata, vix, credit }` risk inputs in `localStorage`
  (`quantscope.trend-auxiliary-risk.v1`) so `V5-Opt` Red/Yellow/Green bands render
  immediately on startup.
- Added `/api/portable-cycle-state` (`lib/market/portable-cycle-state.ts`) and
  bidirectional browser sync in `validated-cycle-strategy-store.ts`,
  `strategy-cycle-validation-store.ts`, and `ValidatedCycleShortcuts.tsx` so
  copying the project folder (including `.wrangler/state`, without `node_modules`)
  to another machine automatically restores recent validated cycle profiles,
  tasks, and confirmed Nikkei bars into the new browser's IndexedDB.
- Optimized `PriceChart.tsx`, `TrendAnalysisChart.tsx`, `market-context.ts`, and
  `v5-opt-context.ts` to memoize static indicator/candlestick/quantile series
  separately from zoom/pan and context-band updates, preserve confirmed series
  references in `completedContextSeries`, cache `buildV5OptContext` by input
  signature, and avoid per-bar `Date.UTC` allocations in `buildContextQuantiles`.
- Implemented rule-locked decision date screening-skip acceleration
  (`SmaPositionOverlay.cycleDecisionRuleLockAt`, `resolveRuleLockedCycleSnapshots`,
  and `advanceRuleLockedValidatedCycle`) across Cycle Validation (`周期验证`) and
  Daily Continuation (`日常继续验证`), skipping ~20% of full cycle screening days
  (`wma-gate`, `stop-wait`, `early-stop`, `atr-shock`) and resolving rule-locked
  continuation days instantaneously while preserving 100% identical allocations,
  rebalances, checkpoints, and returns.

## 2026-11-22 Trend chart and risk-input refresh

- Trend Analysis shows one V5-Opt line for the completed-close target on
  the signal date. Research, Cycle Validation, and Trend Analysis shade the
  shared Nikkei completed-close target by candle date. The target takes effect at the
  next session's open.
- The six daily BIAS and SMA slope tabs display both raw and smoothed
  curves. Their percentiles continue to use the smoothed series.
- Workspace refresh loads VIX and HYG/IEF through the auxiliary route.
  Apply the local D1 migrations to persist supplements across restarts.

## 2026-11-22 Cycle validation continuation performance

- Two-leg screening reuses a prior core-inactive close to bound replay. The
  full-grid benchmark produced identical serialized results in 90.79 s,
  down from 432.60 s.
- New Nikkei daily ten-session, six-strategy total-return cycle decisions
  after 2026-11-19 use a versioned profile with four trimmed parameter tails.
  The calibration covered every stored winning parameter tuple. Exact
  settings and holdout results are in `docs/TECH_RESEARCH.md`.
- The continuation store accepts compatible legacy full-grid accounts
  through the calibration cutoff. New screening jobs and checkpoints
  identify their parameter profile. Local screening protocol 9 transports it.
- `npm test` passed 549 unit tests and six rendered checks, with three
  optional local-fixture tests skipped.

## 2026-11-21 OutSide Bar retirement and local startup

- Removed OutSide Bar from the active strategy registry. New screens have 54
  eligible daily strategies and 40,087 parameter sets before volume exclusions.
  Its definition and locale remain available for archived plans.
- Screening result model 8 separates fresh jobs, checkpoints and result caches
  from the prior catalog. Published cycle accounts keep their recorded decisions.
- The launcher tests the IPv4 loopback bind on ports 3000 and 3001 and allows
  unrelated IPv6-only loopback listeners to share those ports.
- `npm test` passed with 547 unit tests and six rendered checks. Three optional
  local-fixture tests were skipped. Both local health endpoints returned HTTP 200
  while the unrelated IPv6 listener remained active.

## 2026-11-19: Preserve equivalent official and Yahoo Nikkei history

Local screening snapshots for 2026-10-30 contained official-style OHLC to
two decimals and Yahoo OHLC encoded as single-precision values. Validated
Nikkei history compares each OHLC field rounded to two decimal places and
retains the account's frozen bars for screening and replay. Dates, adjustment,
market identity, volume, and amount use separate compatibility checks.

## 2026-11-19: Restore missing cycle history anchors on resume

Continue Validation passes saved history start and end dates into the canonical
refresh. A missing date requests full history and probes the configured primary
even if its rolling health is degraded. An adjustment change from a backup
cannot discard any cached date. Saved account history checks remain in force.

## 2026-11-19: History recovery and cycle report captions

Verification: type checking and 37 focused market/freshness checks passed. The local strict Yahoo history endpoint returned 6,583 corporate-action-adjusted daily bars from 2000-01-04 through 2026-11-19 on 2026-11-19 (Asia/Shanghai). The cycle page returned HTTP 200 after duplicate imports were removed. Full `npm test` passed type checking, unit tests (three optional local-fixture checks skipped), production build, and all six rendered-page checks.

Fixed truncated Nikkei history recovery: short daily caches request full history, and adjustment changes require a full-range response before canonical replacement. Existing validated accounts remain protected by strict history checks. Removed five explanatory captions around cycle return cards and chart at user request.

## 2026-11-19: Shared Nikkei auto-refresh sync and P5/P10/P90/P95 indicator quantiles

1. **Shared Nikkei auto-sync across Research, Cycle Validation, and Trend Analysis**:
   - Added `isWorkspaceSeriesFresh` in `lib/market/workspace-series.ts` using `resolveMarketAutoRefreshPolicy`.
   - Updated `WorkspaceMarketProvider.tsx` to hydrate Nikkei from canonical cache once and run a single session-aware auto-refresh loop (5-minute interval during JPX open and 30-minute post-close grace period, plus `focus`/`visibilitychange` and exponential failure backoff).
   - Updated `TrendAnalysisWorkspace.tsx` and `StrategyValidationWorkspace.tsx` to consume the shared `nikkei` stream immediately without showing `"正在读取共享行情…"` over already-loaded charts.
2. **Rolling 3-year causal `P5 / P10 / P90 / P95` quantile lines**:
   - Added `buildTrendPanelQuantiles` in `lib/analysis/trend-panels.ts` and rendered P5/P10/P90/P95 lines in `TrendAnalysisChart.tsx` for single-line continuous panels (`bias20/60/200`, `slope20/60/200`, `atr`, `vix`, `spread`, `vi`, `rate`, `roc`, `dmi`), keeping missing/expired auxiliary intervals blank.
   - Added rolling 3-year P5/P10/P90/P95 quantile lines in `PriceChart.tsx` for Research daily single-line lower-pane indicators (`rsi`, `atr`, `cci`, `williamsR`, `roc`, `mfi`, `cmf`) when `>= 252` prior daily observations are available.

## 2026-11-19: Codify `research/` decoupling rule and evaluate V5-Opt SMA200 band variants

Added the research-workspace lifecycle rule to `AGENTS.md` and
`docs/MODULE_PATTERNS.md`: exploratory studies may run under `research/<topic>/`,
and once adopted into production, all runtime code and regression helpers must
be completely decoupled from `research/` (zero imports into `research/` from
`app/`, `lib/`, `scripts/`, or `tests/`).

Added an exploratory study in `research/v5-opt-sma200-band/study.ts` comparing
`[-6,+6]`, `[-6,+8]`, `[-8,+6]`, `[-8,+8]`, `[-10,+10]`, and 3-close SMA20 /
3-close outside-band variants on top of the updated `V5-Opt` (no `severe`,
stale-VIX guard). Production `V5-Opt` (`±6%`) was not changed.

## 2026-11-19: Decouple test helpers from `research/` and remove unused research/output artifacts

Moved the four small test-only comparator helpers (`context-disagreement-study.ts`,
`chop-filter-model.ts`, `small-move-exit-model.ts`, `bias-six-sizing-model.ts`)
into `tests/helpers/` and updated imports in `tests/market-context-research.test.ts`,
`tests/range-position-policy.test.ts`, and `tests/same-close-bias-position-policy.test.ts`.
With user approval, deleted `research/` (~1.43 GB), `outputs/` (~14.5 MB), and
legacy files in `output/` (preserving `output/QuantScope_周期验证与走势分析规则说明.docx`).
`npm test` passed type checking, 537 active unit tests (0 failures; 3 optional
frozen-JSON fixture checks skipped gracefully), `vinext build`, and all 6
rendered-HTML checks.

## 2026-11-19: Cycle v17 no-rebound regular calendar and V5-Opt stale-VIX guard

Cycle Validation now uses `nikkei-cycle-no-rebound-v17` (`CYCLE_POSITION_OVERLAY_OPTIONS`).
It removes the v16 three-condition SMA200 weak-first-entry gate and the flat
rebound supplemental entry from active cycle accounts while preserving archived
v16 (`WEAK_FIRST_ENTRY_POSITION_OVERLAY_OPTIONS`) and general Research default
v15 (`DEFAULT_POSITION_OVERLAY_OPTIONS`). Cycle Validation runs on the regular
trend-filtered screening calendar without extra holding-day bearish rescreening,
and auto-upgrading a saved cycle account to v17 prunes extra holding-rescreen
snapshots while retaining a backup of the prior rule and report. On the
2,000-session Nikkei evaluation (`2018-08-09..2026-10-26`, 5 bp per side),
v17 on the 1,293-decision regular calendar returns 495.05% (true
leave-best-episode-out 478.69%, max drawdown 8.84%, Sharpe 1.64, Calmar 2.85,
next-open sensitivity 502.49%, 20 bp stress 398.51%).

V5-Opt retains the inclusive BIAS200 [-6%, +6%] increase cap (`sma200-hold`),
removes the seven-condition `severe` branch, and blocks `normal-recovery`
from jumping to 100% below SMA20 when VIX is missing or expired (`vix === null`).
Compact `MarketContextMonitor` cards expose missing/stale auxiliary notices in
their tooltip title while preserving the four-element compact DOM structure.
Across the 4,715-bar Nikkei sample (`2007-07-20..2026-11-05`), V5-Opt net return
improves from 735.5% to 819.7% (true leave-best-episode-out 801.9%, positive across
all four 5-year subperiods) and keeps the stale-VIX tail (`2026-11-13..2026-11-17`)
at 0% instead of prematurely recovering below SMA20.

## 2026-11-18: Shorten the trend target allocation tab

The trend chart's target allocation tab uses the localized target allocation
label without the model version. The rendered-page check covers the exact
visible tab label. The tab key and V5-Opt calculations are unchanged.

## 2026-11-18: Cycle v16 first-entry gate and V5-Opt SMA200 cap

The cycle workspace now uses `nikkei-cycle-weak-first-entry-sma200-v16`.
It skips an ordinary flat-account entry when BIAS200 is in [-6%, 0%],
the close is below SMA20, and SMA200 is lower than 20 sessions earlier.
On reopening, the existing saved-cycle upgrade replays the original
winners and retains a backup of the previous account. The 2,000-session
comparison matched the archived research trades exactly. General SMA
position-overlay research continues to use v15.

V5-Opt carries forward its last published target as a cap whenever
BIAS200 is in [-6%, +6%]. Cuts still pass through, and the published target
takes effect at the next open. The underlying V5-Opt state continues to
advance each close. The published target matched an independent check over
6,581 daily bars, and the sibling PE research reproduces its six archived
outputs using the original V5-Opt reference.

`npm test` passed type checking, 537 tests, the production build, and all
six rendered-page checks.

## 2026-11-18: Narrow cycle entry filtering near SMA200

The sibling `../PE/cycle-sma200-entry.html` compares seven policy variants
and six sensitivity and attribution checks on the existing 2,000-session
dynamic calendar. Guarding only a native flat-account entry within -6% to
0% BIAS200 when the close is below SMA20 and SMA200 is below its level
20 sessions earlier yields 461.66% net versus 444.56% original. Downside
protection leaves supplements, normal adds, and exits under current v15.
The 2022-10-07 case accounts for the entire improvement. Allowing that
entry in the counterfactual yields 442.92%; no tested refinement passes
both the original pre-2022 selection screen and late return comparison.
Reproduce using `node --import tsx ../PE/cycle-sma200.mjs --cache-only
--refine`. Production and stored user accounts were not modified.

## 2026-11-18: Cycle validation with the asymmetric SMA200 entry gate

The sibling `../PE/cycle-sma200.html` compares the inclusive -6% to +8%
no-increase gate on the archived 2,000-session, 10-day v15 cycle. With
holding-dependent dates recalculated, original net return is 444.56% and
the gate returns 173.51%, while maximum drawdown changes from 8.95% to
8.84%. The fixed 1,293-winner comparison returns 484.34% and 176.21%,
respectively. The original dynamic calendar has 1,425 selections and the
filtered calendar 1,369. Exact archive winners cover all required dates.
The control, independent economic ledger, repeat-run hashes and 40
focused tests passed. Reproduce with `node --import tsx
../PE/cycle-sma200.mjs --cache-only`. No production or saved account changes.

## 2026-11-18: Asymmetric SMA200 threshold and drawdown research

The sibling `../PE/sma200-asymmetric.html` compares 338 bounds and nine
fixed-width condition controls. With the lower bound held at -6%, both
pre-2022 training families select an 8% upper bound. The no-increase variant
returns 459.17% overall and 153.71% from 2022 at 10 bp. The symmetric 6%
control returns 392.23% and 164.51%. The deepest full-period drawdown for
the unequal band is 25.23%, from 2015-11-27 to 2016-07-08, and its deepest
post-2021 drawdown is 10.16%, from 2026-06-23 to 2026-07-30. The report
and JSON preserve independent peak, trough and recovery dates and the
original archive is unchanged. Reproduce with `node --import tsx
../PE/analyze-sma200.mjs`. The production strategy is unchanged.

## 2026-11-18: Engulfing exception on the staged SMA200 restore

The sibling dual-return study tested 1.25- and 1.50-ATR same-close
engulfing exceptions on the 8% three-close SMA20 restore path. No extra
entry qualified. Two screened signals already had 40% exposure, and
one arrived with an original V5 zero target. Both costs and realized
trading paths reproduce the staged control across the three cost scenarios.
The report and JSON include each screened date. Production is unchanged.

## 2026-11-18: Dual-return SMA200 threshold sweep

The sibling `../PE/sma200-dual-return.html` compares 30 rules across symmetric
1% to 15% BIAS200 bands using the prior annual-validation interval. Only
the 8% three-close SMA20 restore to 40% improved original V5 cumulative
returns and drawdowns in both periods at all three costs. At the central
cost it returned 433.65% overall and 142.68% from 2022, versus 391.07% and
139.36% for original V5. The training-only 9% winners failed the late
return hurdle, and no swept threshold beat both strict 8% return measures.
The separate research outputs regenerate with `node --import tsx
../PE/analyze-sma200.mjs`. The production strategy is unchanged.

## 2026-11-18: Forward validation of SMA200 overlays

The sibling `../PE/sma200-validation.html` records 14 annual forward folds
and 3,387 next-open intervals. Prior five-year selection reduced drawdown
from 31.66% to 26.19% with similar net annualized return. Expanding history
selected the same +/-10% no-increase rule in each fold and reduced drawdown
to 17.56%. The +/-8% rule was selected by the rolling model from 2020 onward.
The 1.25-ATR 40%-capped exception qualified only two evaluation entries.
The validation report includes explicit calibration cutoffs, frozen cost
sensitivity, uncertainty ranges and an unmodified production baseline.
Research command: `node --import tsx ../PE/analyze-sma200.mjs`.

## 2026-11-18: SMA200 distance and engulfing research

The sibling `../PE/sma200.html` studies absolute and signed BIAS200 bands
using 4,611 next-open V5-Opt intervals. The retrospective +/-8% no-increase
overlay reduced allocation changes from 227 to 143 and maximum drawdown
from 31.66% to 21.05%. A strict 1.25-ATR engulfing exception with a 40%
entry cap qualified three additional entries. Removing the 2012 event
removed almost all of the exception's full-period return improvement.
The comparison uses the previously frozen input archive. Run
`node --import tsx ../PE/analyze-sma200.mjs` for the event and trade ledger.
Prefix, interrupted-output recovery, report links and 12 existing focused
tests passed. The production strategy and feature linkage are unchanged.

## 2026-11-18: Nikkei valuation and V5-Opt risk research

The separate sibling `../PE` study uses FY guidance, financial filings, and
Japanese Ministry of Finance ordinary profits as independent earnings evidence.
The 12-month walk-forward model improves forecasts of the P/E multiple itself
against a no-change benchmark. P/E alone and broad corporate profits alone do
not improve index direction accuracy over the always-up baseline. A full
point-in-time Nikkei constituent earnings history remains unavailable in the
study.

The read-only V5-Opt comparison keeps all rules fixed except the direction
input. Over 4,611 open-to-open observations, the weekly version had a 31.66%
maximum drawdown against 36.58% for the 20/60/200-session daily variant. The
November 17 weekly and daily close targets were 100% and 0%, respectively.
The production risk logic and feature linkage received no changes. The HTML
report, source ledger, scripts, outputs, and restart instructions are in
`../PE`. The existing `npm test` passed 533 unit tests and six rendered-page
and API tests, including type checking and the production build.

## 2026-11-16 Shared 128-session chart default

The saved research shortcut uses a 128-session view. Research, Cycle
Validation and Trend Analysis now initialize at the same count. The
terminal date focus in Research uses inclusive category indices so the
shortcut displays exactly 128 candles. Earlier history remains available
through pan and zoom. Trend Analysis exposes 128 as the first preset,
followed by 250, 500, 1,000 and full history.

The ECharts render counted 128 bars in the research default, the saved
shortcut focus and the cycle report, and all 90 bars in a shorter report.
The browser confirmed Trend Analysis starts at 128, expands to 250, and
returns to 128 via the preset. All 54 focused tests passed.
`npm test` passed type checking, 533 unit tests, the production build,
and all six rendered-page and API tests.

## 2026-11-16 Daily trend chart and compact shortcut monitors

Trend Analysis defaults to daily OHLC and offers a daily close line. Its
default price and indicator window is the latest 125 trading sessions. The
lower chart defaults to V5-Opt and offers the restored BIAS and slope
panels at 20, 60 and 200 trading sessions, using the shared trailing
three-session smoothing. ATR, breadth, VIX and the yield spread remain
available in the same tab row. The V5-Opt calculation uses its established
weekly trend input with completed daily bars.

Research and Cycle Validation shortcut monitors show three rows: the
V5-Opt heading, close target and latest completed session date. Trend
Analysis shows the full decision details and auxiliary-data status.

All 44 focused tests passed. A browser check against the local app with the
report price fixture rendered daily candles and switched from V5-Opt to the
200-session slope panel. The browser reported two local favicon HTTPS
errors. Run the usual local launcher and open Trend Analysis.

The November 16 target was checked at 07:21 UTC using 6,580 Nikkei daily
bars from the local `/api/market` Yahoo history route (N225, daily, strict
provider, 10,000-bar limit) and the served auxiliary snapshot. On November
13, the third consecutive up observation confirmed the weekly trend input.
The normal trend recovery branch set 100% at the close and it became
effective November 16 at the open. The November 16 close was below SMA20
and the existing target carried forward. Substituting the screenshot's
November 16 open and close produced the same result.

The background renderer now fills each complete candle band and clips at
the zoom viewport. The former date-to-date renderer gave a one-session
interval at the last candle zero width. ECharts SVG regression tests
verified the two adjacent colors at the right edge, and the local browser
confirmed a green November 16 band next to the previous red band.
The 4,711 post-initialization allocations still match the original HTML
report day by day. Missing VIX remains excluded from VIX-dependent rules.

Research and the Cycle Validation report share the latest 60-session
default price-chart window, with complete histories retained for zooming.
Both Trend Analysis and Cycle Validation now open directly into their main
panels. The browser confirmed both title bars were removed and the refresh
button is in the Trend Analysis chart toolbar. Type checking and all 56
focused tests passed for these edits. An ECharts render checked 60 visible
points for both price charts with different input lengths and all 30
points for a shorter cycle report. The live Trend Analysis response
confirmed the selected 125-session preset.

The latest production build and all six rendered-page and API tests passed.
The broader `npm test` run reported one timeout in the Windows launcher
migration exit-code test under parallel load. All 19 launcher tests,
including that case, passed when the launcher suite ran separately.

## 2026-11-16: V5-Opt replaces the standalone six-line trend display

Trend Analysis defaults to the V5-Opt (VIX exhaustion above SMA20) step
chart. The research chart switch, validated shortcut monitor and rolling
cycle chart reference the same 0/40/100 risk context. Its close target is
visible in the monitor; historical bands use the next-open state. The weekly
trend remains an input, and no trading or screening rules changed.

On the original report inputs, all 4,711 post-initialization trading dates
matched the opening-effective allocations in `v5_vs_six.html`. The joined
auxiliary snapshots end on 2026-11-05 (VIX) and 2026-11-13 (HYG/IEF).
The monitor marks unavailable values after seven calendar days. VIX-only
predicates are disabled for missing values; the historical snapshot is not
automatically extended.

The browser smoke check used the local auxiliary endpoint and report-price
fixture. It verified the three bands, step chart, monitor, and switching to
ATR and back. An isolated development port emitted favicon-only HTTPS
console errors; there were no chart errors. Restarting reloads the bounded
source snapshots and replays complete bars without a checkpoint or account
migration. Run the existing local launcher and open `/trend-analysis`.
`npm test` passed type checking, 531 unit tests, the production build, and
six rendered-page and API tests. The build reported a bundle-size warning.

## 2026-11-11: v15 uses RSI10 for entry E

Entry E checks the previous five sessions for RSI10 at or below 25
and compares today's RSI10 with yesterday's. Shape liquidation shares
the same RSI10 series. Archived v14 preserves the RSI7 entry.

Replaying the saved 1,297 winners through November 11 matched the
RSI10 lookback research for total return, rebalance count, and all five
entry E dates. The account finishes at 484.05% net return and a 100%
target with 129 rebalances. The upgrade retains a v14 rollback copy.

The candle tooltip now shows detected entry conditions while flat and
detected reduction or liquidation conditions while invested. It lists only
blockers relevant to those signals. Browser verification showed November 2
without rule rows and November 11 showing entry E despite skipped screening.

## 2026-11-11: v14 removes the two-session reversal and adds chart diagnostics

The default removes the greater-than-5% rebound from the recent low-open
entry. Bullish engulfing retains its flat-sell priority and the day-four
or day-five stop-wait exception. v13 remains available for archived
plans. The saved 10-day account upgrades with its existing 1,297 winners
and ends on November 11 flat, with 473.72% net return.

The validated chart tooltip shows one date, open, close, indicators,
screening result, resolved original signal, target, and satisfied or
unsatisfied rule checks. The report records each day during its normal
replay and backfills missing diagnostics through the preview worker. The
browser verification observed the new tooltip and the v14 shortcut.

The read-only audit found zero missed eligible 4% close stops across 60
holding episodes. Four positions crossed only intraday, including three
in their first five sessions. Another first crossed at the close on
session 25. The October 28 entry exited on its fifth session. The E RSI10 lookback variant returned
484.05% net, with 92.59% over the final 500 and 36.79% over the final
250 sessions. Research used the saved decision calendar and production
RSI7 remains active. Full period tables and cases are in
`output/v14-stop-rsi-comparison.md`.

## 2026-11-11: v13 hard-risk precedence and flat reversal entry

Default v13 evaluates hard exits before same-close ordinary signals. Risk
fills record the 4% or ATR reason. Simultaneous signals retain the 4%
stop's recovery target and wait. The flat reversal entry includes strict
engulfing or a rebound greater than 5% on session one or two after the
recent low open, after a decline of at least 5%. A resolved sell can yield
to the flat reversal entry. Reversal alone can enter on stop-wait days four
and five. Archived v12 remains available to saved plans and research.

The saved 10-day account's 1,297 winners replay through 2026-11-11 under
v13 with the existing v12 rollback backup. It stays flat on November 10,
records a 100% entry at the November 11 close, and labels the November 5
clear as a 4% stop. A read-only replay verified the result first. The local
validation page then completed its normal upgrade and displayed v13 at
100% allocation. See ARCHITECTURE and FEATURE_MAP.

## v12 entry and exit priority matrix

The research-only `priority-study.ts` completes 103 fixed and 103
holding-dependent calendar replays with exact cached winners. Seven
economic paths result. Shortening the early-stop wait to zero, one, or two
sessions lowers net return to 401.23% and raises drawdown to 12.51% versus
434.03%/8.95% for v12. Qualified E/recovery wait exceptions have no economic
effect in the frozen sample. Risk-first attribution restores six masked
ATR reasons without changing fills. Broad pending-clear priority loses
return. The isolated engulfing gain comes from one 2022 conflict.
See `research/nikkei-holding-rescreen/PRIORITY_RESULTS.md` for the actual
November 11 checkpoint, metrics, and reproduction.

## Flat-account rising-candle screening study

Run `node --import tsx research/nikkei-holding-rescreen/flat-rise.ts` to
compare v12 against full screening on normally skipped flat dates with
two bullish candles and a higher close. The completed 2,000-session replay
restored 85 screens. Net return fell from 434.03% to 345.17%, maximum
drawdown rose from 8.95% to 9.82%, and fills fell from 135 to 131.
The candle condition identifies 260 possible dates, 78 on the baseline
flat path. New winners are optimized and checkpointed in isolated jobs,
then accepted only according to each replay's actual prior-close units.
The study design, five rebound examples, command and outputs are in
`research/nikkei-holding-rescreen/FLAT_RISE_RESULTS.md`.

The independent engulfing-priority replay finished all 2,000 sessions
using exact cached winners with account-dependent eligibility. Moving
engulfing ahead of reductions or all original signals produced identical
paths: 460.39% net versus 434.03% for v12, 8.95% drawdown on both, and
unchanged trailing windows. The only priority conflict was 2022-02-04.
See `research/nikkei-holding-rescreen/ENGULFING_PRIORITY_RESULTS.md`.

## 2026-11-11: adopt SMA11-only full-clear confirmation

The user selected default overlay v12. Only ordinary full-clear requests
use the SMA11 daily growth check alone, with a strict +0.075% upper bound.
Partial reductions retain SMA11 and WMA7. The supplemental hold, range,
native stops, entry gates, and execution timing are unchanged. Archived v11
plans keep their rules, and the holding-rescreen research is pinned to v11.
Saved validated accounts use the existing upgrade path, replaying their
stored winners with one prior-rule backup rather than rescreening history.

A fresh decision-calendar replay of the 2,000-session sample matched the
research candidate exactly: 134 supplemental dates, 135 fills and 434.025295%
net return. This is a research parity check, not an assertion that a stored
account with a fixed historical calendar gets the same result.

Verification: the initial `npm test` found the obsolete model-count
assertion. The unchanged exact-optimizer suite passed in that run. After
updating the count and adding two v12 tests, all remaining 476 unit tests,
typecheck, scoped lint, production build and five rendered-page tests passed.

## Ordinary full-clear slope study complete

The 24-variant EMA7/SMA11/WMA7 study plus two controls passed independent
accounting for 52,000 replayed sessions. Two previously missing winners were
computed with the full causal-prefix optimizer; optional unneeded prefetch
work was stopped after the report, with checkpoints retained. Typecheck,
scoped lint, and research guard tests passed. See the study's
`CLEAR_SLOPE_DESIGN.md` and `exit-slope/summary.json`. No production change.

The best full-sample variant releases ordinary full clears when SMA11 daily
growth is below +0.075%, without the WMA7 veto. It returned 434.03% full,
108.20% last 500, and 56.52% last 250, versus 408.63%, 102.79%, and 56.37%
for standard rescreen. Drawdown fell from 15.64% to 8.95%, and pending clear
days from 644 to 584. It was the only variant with higher full-sample return.
The first-1,500-session selection instead relaxed WMA7 to +0.075% while
retaining the native SMA11 gate; its last-500 return of 96.75% lagged the
102.79% control. This is exploratory sensitivity, not an adoption decision.

## Deferred supplemental clears and candle confirmation

Run `node --import tsx research/nikkei-holding-rescreen/exit-timing.ts --delay`
for fixed delays of one, two and three sessions, or use `--candle` for four
bearish/bullish and lower/higher close combinations. Close comparison is
against the supplemental signal close. Candle policies submit by the third
subsequent session, even without a match. All variants submit to the native
exit rules, preserve independent risk exits, and cancel a deferred request
on an actionable increase or an already flat account. Repeated clear signals
do not extend the first request's deadline.

Fixed delays return 407.61%, 419.66% and 419.35% over all 2,000 sessions;
bearish/lower, bullish/lower, bearish/higher and bullish/higher return 407.61%,
419.35%, 419.66% and 419.35%. All variants match standard rescreen's trailing
500/250 returns of 102.79%/56.37% and full drawdown of 15.64%. Two-day delay
avoids the 2020-09-30 clear after a 2020-10-05 entry signal cancels the
deferred request. All winners were cached. Independent checks verified window
returns, date offsets and candle matches; typecheck passed. Outputs are
`exit-delay` and `exit-candle` within the completed study. No production change.

## Supplemental clear timing research

Run `node --import tsx research/nikkei-holding-rescreen/exit-timing.ts` against
the completed 2,000-session study. Each variant recalculates holding eligibility
from its own chronological account. All required winners were cached; no
optimizer ran. The isolated runner uses durable job checkpoints only for an
uncached winner; otherwise this short replay is safe to restart from the start.
No production rule changed.

| Policy | Full net % | Last 500 % | Last 250 % |
| --- | ---: | ---: | ---: |
| Original filter | 463.09 | 99.85 | 54.10 |
| Standard full rescreen | 408.63 | 102.79 | 56.37 |
| Force supplemental clear at signal close | 343.24 | 88.69 | 45.50 |
| Native clear plus next bearish/lower close override | 369.12 | 87.03 | 44.22 |
| Wait and require next bearish/lower close | 360.40 | 79.49 | 38.41 |

The comparison uses completed closes and existing costs. The two next-day
variants use only the immediately following trading session. The strict
variant withholds that supplemental signal on its own day and discards it
if the next close does not confirm; other exits stay active. On 2026-06-23/24
the early exits were followed by re-entry at a higher close on 2026-06-25
and another sale on 2026-06-26. Results and daily fills are in `exit-timing`
under the completed study output. Independent accounting verified 15 returns
and exact daily positions, equity and fills for both controls.

## 2026-11-11: adopt holding-dependent bearish rescreening

The user selected the audited rule: screen the first and every subsequent
strong-downtrend bearish candle when actual units at the preceding close are
positive. Flat accounts and rising-trend skips retain the original filter.
Cycle validation first screens the regular calendar, then resolves the extra
decisions in chronological order separately for each window. Saved winners and
completed optimizer jobs remain reusable, but a cached extra winner is accepted
only if its date is eligible on the current account path. Confirmed published
history remains frozen; continuing accounts use their original start and
execution settings for the eligibility check. Existing recent corrections still
replay from the affected tail. No optimizer protocol or general strategy rule
changed. The completed research inputs reproduce exactly 149 extra dates,
132 fills and 408.631264% net return under the production selector. Full
`npm test` passed: 514 unit tests, production build, and five HTML tests.

The completed holding rescreen study now includes eight vertically stacked
price and target-allocation comparisons for all 32 divergent target sessions.
Run `python research/nikkei-holding-rescreen/plot-divergences.py` to regenerate
the local chart album under the completed run's `divergence-charts` directory.
The album also compares trailing 500-session returns (99.85% original vs
102.79% rescreen) and 250-session returns (54.10% vs 56.37%). Both windows
end on 2026-10-26 and use the prior close as the starting equity; positions
carry through. The 500-session values match the existing summary. No replay,
optimizer, or production rule changed.

## 2026-11-11: holding rescreen study complete

The full 2,000-session replay and independent Python audit completed at 01:39
China time. The run reused 1,293 original winners and accepted 149 additional
full screens. Baseline versus rescreen: net return 463.092280% vs 408.631264%,
maximum drawdown 10.875317% vs 15.643071%, fills 128 vs 132, clears 57 vs 59.
Same-state checks found five immediate target changes: one direct clear on
2020-09-30 and four pending clears canceled by entry signals. The full paths
differ on 32 target dates. Annual contributions sum to the final -54.461016
percentage-point gap; both paths returned 36.537905% in 2025, so its larger
cash gap reflects the inherited equity difference. See
`research/nikkei-holding-rescreen/RESULTS.md` and `output/latest.json` in the
study directory for the report and chart locations. No production rule changed.

## Latest2026-11-10: higher-CPU holding-rescreen execution

User explicitly requested more parallel computation. Added research-only
prefetch.ts,prefetch-pool.ts and filesystem safety tests;updated README and
run-background.ps1. Main run.ts,optimizer,account rules and active identity
9e9fc2eb97a74df1c0d049848007af3ab03220378168ecefe210c433b17dd8c6 are unchanged.
No running main job was restarted or checkpoint migrated. Existing supervisor
19808/main32 continue. Sidecar8388 launched hidden with5extra children;future
launcher runs start a pool automatically (an owner marker prevents duplicates).
Pool status is data/<identity>/prefetch/status.json;current logs are
output/prefetch.stdout.log and stderr.log;future launches useprefetch-<PID> logs.

Host8logical CPUs/64GiB,initial free51.2GiB. Observed6screening children,CPU80%,
sidecar child RSS1.7GiB combined,no errors. Prefetch defaults5 (env
QUANTSCOPE_PREFETCH_WORKERS,range1..6),clamped by CPU/free memory.32future-candle
candidate lookahead,reserved current/next candidate,8GiB free-memory reserve,
1.5GiB parent and3GiB speculative-child RSS limits. Existing child checkpoints
and exit75 restarts retain recovery. Study source/code hash is verified first.

Private prefetch/jobs/<index> work uses exactly the main request,namespace and
completed causal prefix. Publish only complete successful exact-request results
by atomic directory move within the validated study root. Existing main jobs
win;stop only sidecar-owned superseded children and preserve partial state.
Main completion/failure stops prefetch. Owner markers are the only sidecar
files deleted;raw/results remain. Some dates may be computed then unused when
the chronological alternative is flat. Actual eligibility,calendar,trades and
future holding state remain solely in the sequential main. This is an execution
speed change,not a new filter or a baseline-mask approximation.

27focused study/cycle tests,typecheck,scoped ESLint,launcher syntax and diff
checks pass. Independent Python verifies79committed economic days and4extra
accepted winners after launch;five speculative workers remain active,no errors.
The original full npm test passed earlier;production code remains unchanged.
Existing completion-analysis heartbeat continues;read latest.json for current
progress rather than treating launch-time snapshots as final results.


## Latest holding-rescreen continuation and analysis handoff

Background computation is running,NOT complete. Launch-time snapshot:65/2000
days committed,two additional full-screen winners,third extra date2018-11-13
in progress. Read research/nikkei-holding-rescreen/output/latest.json for live
status. Current identity:
9e9fc2eb97a74df1c0d049848007af3ab03220378168ecefe210c433b17dd8c6.
Hidden supervisor19808 runs run-background.ps1;logs are output/background-v2.*.
Computer must stay on;after reboot rerun that script to resume. No background
child or live application process outside this study was changed.

User explicitly requested analysis of where differences occur after completion.
An active30-minute thread heartbeat named "Cycle holding rescreen difference
analysis" (tool id automation;UI name is localized) follows this chat. It stays
quiet during normal computation,recovers compatible stopped work,then verifies
reports/audits and supplies substantive Chinese findings before pausing itself.
This is an app follow-up,not a Windows scheduled task or service. Keep the Codex
desktop app running for local follow-up checks. Official source consulted:
https://learn.chatgpt.com/docs/automations?surface=app.

An end-to-end report self-comparison exposed reuse of a previously used Stepper
when initializing a SECOND account. Fixed run.ts baseline and report.ts control
to create fresh Steppers;the alternative account and optimizer were unaffected.
The test now proves zero self-comparison advantage and reproduces the existing
independent carried-strategy350.5911425933033%/141fills/149checks diagnostic.
The owned background child was stopped at a durable checkpoint. One-time
migrate-report-initialization.ts reconstructed the old source hash,proving that
the only identity change was baseline initialization. It COPIED original state
to the new identity and rebound metadata/signatures while preserving unchanged
binary optimizer sections.38days,one extra winner,original-winner parity and
the next date's completed-pair checkpoint were retained. Old artifacts remain
intact;no raw/test/assertion deletion. Migration is not a general stale-result
override. Independent Python verifies all65committed masks,plans,fee/slippage
fills and daily cash/units/equity after continuation.

24focused tests now pass (three study/report tests plus21cycle tests);typecheck
and scoped ESLint pass. Earlier fresh full npm test passed513unit/build/5HTML;
no production code changed afterward. Full2000-day parity/performance remains
pending. report.ts will independently replay carried-strategy-only policy,
compare same-pre-state new/old/no-screen requests,attribute direct clears,
identify first divergence,and export additive daily/monthly/yearly/500-session
contributions summing to the final return difference. plot.py creates standalone
equity/drawdown/advantage/target and monthly PNG/SVG charts;the end-to-end fixture
also executes chart generation successfully. User-facing conclusions must wait
for completed real outputs,not the temporary self-comparison test fixture.


## 2026-11-10 holding-dependent full-screen supplementation started

User explicitly selected full new-winner screening rather than the earlier
current-carried-strategy diagnostic,and requested a local commit before work.
Checkpoint c037d4a records171source/test/doc/research files;large local outputs,
raw backups and browser temporaries were excluded. No remote push. Existing
context-replay.ts trailing blank-line diff warning was retained without cleanup.

Research-only implementation is in research/nikkei-holding-rescreen. Keep the
original1293screen dates;add complete10-session,max6 full-screen optimization
only for normally skipped strong-down bearish days with actual alternative
pre-close holdings. Retain v11,two-bar semantics,costs and every other skip.
Frozen2000-session source ends2026-10-26. No current-browser or product edits.

Run npx tsx research/nikkei-holding-rescreen/run.ts;--limit1 pauses after one
new winner. Existing screening children run sequentially in isolated research
data/<identity>/jobs and retain sectional checkpoints across exit75 restarts.
Atomic progress commits each day after durable output;output/latest.json locates
the run. Repeat after interruption. No live queue reset or new provider call.
Original-date optimizer parity PASSED on2018-08-09;new date2018-09-07 is being
optimized after21committed evaluation days. User additionally clarified that
flat accounts retain their original filter;the implementation already does so.
Active identity37085861a3cb27628e39539a27f07517e41f83d1bf6add0a762007cee5ae901a.
output/latest.json and atomic progress are authoritative;this paragraph is a
launch-time snapshot,not a live completion claim. Hidden supervisor10288 waits
for the one-extra-winner pilot20184 to exit,then runs the unlimited continuation,
exit-attribution report and independent Python audit. It uses the background
script's OS mutex. No scheduled task/service/remote push was added. Host reboot
requires rerunning run-background.ps1;committed winners/checkpoints survive.

Fresh full npm test PASSED:513unit tests,production build,5rendered-HTML tests.
23focused checks,TypeScript and scoped ESLint also pass. Independent Python
verifies all21committed days,actual-holding masks,fill accounting,fees/slippage,
carried plans and equity. Final2000-day production parity and new-policy
performance remain pending. report.ts will compare same-state no-screen probes
on added dates,distinguishing direct clears from ordinary daily risk fills.
Full backtest results are not available yet. RESULTS.md is written only on
complete calculation;never substitute the previous350.59%old-winner diagnostic.


## 2026-11-10 confirmed holding-bearish current-strategy rerun

User explicitly chose current-carried-strategy signal checking rather than new
winner screening. Recomputed existing nikkei-downtrend-signal-review: original
decision calendar OR actual pre-decision holding with close below open. All
2,000 daily masks match; all other dates and native v11/two-bar rules stay.
Net350.5911425933033%,DD12.617443423061559%,141fills,149 extra checks;
baseline463.0922799282711%,DD10.875316695865923%,128fills. Same source ends
2026-10-26; no current browser export or new optimizer job. 56 extra signal
days include38 reduce,17 increase,one sequence hold. Eight direct reductions,
including two clears,do not improve full-period performance in this sample.

Fresh25 focused tests,typecheck,scoped ESLint,production parity,12 resume and
12 prefix checks pass. Independent Python re-verifies8000 daily ledger/mask
observations;additional exact requested-mask audit verifies2000 dates. Existing
source/model identity1601f4b0768a9c27cdfbad3cd527a56a4f98ca444a116c3dc6aedd9b59255467
is unchanged;completed signal extraction reused,all policy replays recomputed.
Atomic progress is complete322/322,pending0. Existing README recovery/bounds
apply. Research outputs/FINDINGS,CODEX_STATE and FEATURE_MAP updated only;
no production/shared pattern/source change,no full npm test rerun needed.
No out-of-plan edits;pre-existing user changes preserved. No policy adopted.

## Latest2026-11-10: desktop worksheet tabs, shared context backgrounds and remembered switches

Completed the user's successive UI instructions. Footer Research/Cycle/Trend
worksheet tabs are centered. Research's duplicate top Cycle button and Cycle's
upper-left Research-back button are removed. Trend uses the research-style
left chart/right372px monitor layout,with weekly/close worksheet tabs above
the chart. Only desktop computers are supported;AGENTS.md/README explicitly
prohibit adding or retaining phone/tablet layouts. Seven narrow-screen CSS
branches and the two removed links' unused styles were deleted. No separate
Android/iOS/native mobile application existed to delete. Desktop minimum1180px,
1800px desktop adjustment and reduced-motion accessibility remain.

Latest indicator strip is ONE row of11 tabs: six overview,BIAS4/12/40,
slope4/12/40,ATR,Nikkei breadth,VIX and JGB10Y-2Y. The seven arrow-marked UI
choices are removed;underlying general indicator/research APIs remain intact.
Tabs use the exact same common style as the research strip:12px font,34px
height,padding7px14px,flat edges and active green underline. There is no special
miniature trend-tab font. The strip stays in the reserved chart band below the
indicator and above date labels;overflow arrows appear only when necessary.

Context areas now use ONE pure context-chart projection/color definition in
TrendAnalysisChart,PriceChart and StrategyCycleRollingChart. The cycle chart
receives completed FULL history in both calculateReports and saved-profile
show paths,then aligns observations to evaluation dates. A pre-evaluation
confirmation is inherited,not warmed up again at the visible start. Only the
background changes;orders,returns,candle data,marker placement and tooltip
outputs are preserved. Cached saved-result display is explicitly covered.
The cycle-window selector also reuses worksheet tabs.

Research's Nikkei chart has an initially-on context-region switch in the
requested top-right strip,above the price plotting grid. It hides only areas,
without changing indicators,fills or zoom. Region inputs match the exact series
being charted,including saved validated-series history,and exclude unfinished
closes. Other-market context display is not silently enabled using Tokyo gating.

Switch state is device-local at quantscope.workspace-switches.v1. The new
workspace-switch-preferences module stores only known boolean/entry-filter
keys,version1,max4096 characters. The reactive useSyncExternalStore hook supports
reload,route changes and storage events. Context visibility and A/B/C entry-
filter enabled flags are remembered;associated filter parameters are retained
so an enabled switch cannot reopen with different thresholds. Entry choices
are restored into draft controls only. Explicit saved-plan application keeps
its own rules;stored accounts are not rewritten. Existing indicator visibility/
favorites already persist. No new tab/view-mode/location key is stored.
If storage is blocked,the current session still works and a bounded fallback
warns once;cross-restart persistence requires functioning browser storage.

Changed files by purpose:
- AGENTS.md/README.md: explicit desktop-only product scope and current usage.
- AppNavigation/IndicatorTabs/globals.css: common worksheet style,centered footer,
  one-row full-size trend strip,desktop columns,deleted phone/navigation CSS.
- TrendAnalysisWorkspace/i18n: left/right layout,mode tabs,reduced choices,copy.
- MarketWorkspace/StrategyValidationWorkspace: obsolete links removed;new main
  background input and saved/fresh cycle full-history state;entry-switch restore.
- context-chart.ts;TrendAnalysisChart;StrategyCycleRollingChart;PriceChart:
  shared full-history background projection and research visibility switch.
- trend-panels.ts: explicit11-entry visible-tab registry;legacy calculators kept.
- workspace-switch-preferences.ts;useWorkspaceSwitchPreferences.ts:
  bounded versioned local persistence and reactive switch consumption.
- strategy-cycle-rolling-chart/market-context/workspace-switch-preferences tests;
  rendered-html tests: inheritance,causality,unchanged markers/tooltip outputs,
  switch persistence,11 tabs and desktop route contracts.
- FEATURE_MAP/MODULE_PATTERNS/ARCHITECTURE/FUNCTIONS/DEBUGGING: new boundaries,
  UI policy,source ownership and recovery. No market-source/secret changes.

Run existing local app at http://127.0.0.1:3000;footer selects the three pages.
Verification: complete npm test PASS:513 unit tests,production build and5
rendered-HTML tests.19 focused checks are a subset,not an extra total. Typecheck,
scoped-new-module lint and git diff --check pass. Browser verifies11+2 trend
choices,research7 tabs,identical tab dimensions,centered footer,left/right layout,
no plot obstruction,removed links,and reload restoration for off region switch
and on entry-filter switch. A controlled17-day cached cycle profile in the
isolated QA browser produced the actual red/green result chart;the temporary
record was removed and original QA-browser preferences restored in finally.
No JS page errors. Pre-existing local HTTPS favicon console errors remain.

Screenshots: output/single-row-trend-desktop.png,research-context-overlay.png,
cycle-context-overlay.png. Latest report:output/cycle-context-verification.json.
Backups:worksheet-layout-backup-20261110 and cycle-context-overlay-backup-20261110.
All backup sources use .backup suffixes. No Git reset/commit,account schema or
trading-engine edit;existing user modifications remain. No feature work pending.
Existing live app/relay remain running;no new persistent service was added.
Historical mobile QA entries below are archival,not the current product scope.


## Latest2026-11-10: integrated three-page weekly-context workspace

Completed approved native integration in app/trend-analysis, with bottom
navigation Research/Cycle Validation/Trend Analysis. All18 reference tabs are
available as indicator panes. The compact two-row control card is at the
indicator lower edge,above its displaced date axis. The plotted indicator
ends7px before the card; the card ends3px before the axis. Desktop rows that
fit have no arrows;390px mobile has two overflow rows and no horizontal page
overflow. No iframe or frozen reference-price page is used.

Price source is the existing canonical index:N225 policy/cache. The research
page publishes/consumes matching shared series; cycle loading delegates to
loadWorkspaceMarketSeries; trend loads the same canonical history. Root memory
keeps at most the active series and one Nikkei reference, not a second durable
cache. Shortened/older snapshots cannot replace the latest matching series.
Current browser verification:Yahoo canonical price through2026-11-10;context
retains down confirmation2026-10-13 while the current day is mixed. Switching
all three pages and reopening trend preserves the same monitor result.

Active context indicators and all context cards use developing4/12/40 weeks,
3-session smoothing and3-session unanimous confirmation. Pure replay extracted
into context-replay; original daily helper APIs remain for research/tests.
No v11 position logic,backtest policy,optimizer,queue protocol or saved-account
schema is changed. Context monitor/trend signal input excludes unfinished bars.

Changed files and purpose:
- app/layout.tsx; components/AppNavigation.tsx; globals.css: shared root/bottom
  navigation,room for fixed footer,reserved compact-card layout.
- components/WorkspaceMarketProvider.tsx; lib/market/workspace-series.ts:
  bounded shared identity and existing canonical cache/source loader.
- app/MarketWorkspace.tsx; strategy-validation/StrategyValidationWorkspace.tsx:
  consume/publish shared series and replace duplicate cycle fetch code with the
  canonical loader while retaining close/anchor checks. Saved workflows remain.
- analysis/context-replay.ts; weekly-market-context.ts; market-context.ts:
  shared exact weekly calculation and retained-state monitoring.
- components/PriceChart.tsx; ValidatedCycleShortcuts.tsx; EChart.tsx:
  weekly context panes/cards,shared indicator tabs,MarkArea registration.
- analysis/trend-panels.ts; trend-analysis/page.tsx; workspace/chart components;
  components/IndicatorTabs.tsx:18 native panes and overflow-only controls.
- app/i18n/zh-CN.ts: all Chinese copy,weekly periods,tabs and source/date text.
- scripts/import-trend-auxiliary.mjs; api/trend-auxiliary/route.ts; normalized
  JSON/raw backups/source registry: one source-hashed historical auxiliary feed.
- tests/weekly-market-context.test.ts; market-context.test.ts;
  rendered-html.test.mjs: weekly/source/state/route contracts and legacy-source
  assertions updated for shared loading. No assertions were deleted to bypass
  behavior. README and architecture/function/linkage/pattern/research/source/
  recovery docs updated. No unplanned trading-engine edits or Git commits.

Run: existing local launcher or npm run local:dev,then open
http://127.0.0.1:3000/trend-analysis. All three pages are in the footer.
Verification: npm test was run twice;505 unit tests passed in each final
business-logic run and the production build passed. Final HTML stage initially
caught the obsolete independent-loader source assertion and a sub10px label;
both were corrected. Final npm run build plus all5 rendered-HTML tests passed.
Final typecheck/scoped-new-module lint and git diff --check pass. Total unique
suite checks505+5;focused15 are included,not additional. Reference replay
matches6570 bars/38864 finite curve values EXACTLY,max error0,state mismatch0.
Browser18 tabs/page navigation/desktop/mobile checks report no JS page errors;
final geometry proves card clear of plots and date labels. Existing loopback
HTTPS favicon console errors remain unrelated to this feature.

A local development worker returned a page500 during verification. Verified
application PID20640/project path and children were replaced with hidden
project-owned app PID10680. Market relay PID9824 was left untouched. Direct
loopback /api/health now returns200 with ready=true; localhost checks must
bypass ambient proxies. The existing app remains running for the user.
Backups: output/trend-integration-backup-20261110,original19-file hash manifest
plus EChart backup;TypeScript backup suffix is .backup. Selective recovery only.

Auxiliary snapshot identity740d7ba6e0b730b2f36616c7fc9dfe48a2309a12533cb206505d92923b8edcc2.
Breadth/JGB end2026-10-30,VI2026-11-09,VIX2026-11-05. Per-source end dates are
shown; this import does not implement unattended live auxiliary collection.
Raw inputs are retained locally and no large/private source data was committed.
Memory/recovery bounds and import commands are in DEBUGGING/DATA_SOURCES.
No queued feature work remains. Remaining limitations:auxiliary freshness,
previously studied history,existing favicon metadata origin and pre-existing
cycle-page lint rules;new modules have clean scoped lint. Existing uncommitted
user work was preserved. No unrelated process or cache was deleted.


## 2026-11-10 strict screening-skip safety audit (no adoption)

The isolated `research/nikkei-screening-skip-audit` compares all 1,293 frozen
10-session screening decisions from identical pre-day states. Omitting a screen
means the existing nondecision branch: keep the previous plan and submit no new
base signals. Current v11 baseline, final controller/account and all 128 fills
match production at 463.0922799282711% net over 2,000 sessions ending 2026-10-26.
This is not a current browser-account export.

Same fills: 1,247 dates; same full account/risk state: 949; also same carried
strategy: 157. Combined retrospective removal of those 157 preserves every
daily state and fill, leaving 1,136 dates. They depend on already computed
winners and are not a causal skip gate. Existing rule-only, before-screen
certified skips: zero. Winners replace the carried strategy on 1,113 dates;
valid signal witnesses also refute full state independence on every date.
Do not interpret no fill, cooldown or holding protection as irrelevant screening.

24 focused tests, typecheck and scoped ESLint pass. Production-state/fill parity,
1,293 serialized probes, 1,000 prefix states, 2,000 combined hindsight states,
actual 128-day stop/resume and fresh/resumed equality pass. Independent Python
verifies every branch comparison and exports the date CSV. Peak RSS 128.9MiB.
Identity: 6654c78a46edb5f8250a274da271cddda8fb3aa4657f81072c21a4187c3c2219.
Complete 2,000 days / 1,293 decisions, pending zero, attempts two. Atomic state
and raw backups live in data/<identity>; output/latest.json locates results.
Rerun run.ts after interruption; audit.py verifies results. README/FINDINGS
document bounds, recovery, categories and the hindsight limitation.

Only isolated research and CODEX_STATE, FEATURE_MAP, DEBUGGING, TECH_RESEARCH,
DATA_SOURCES changed. No app/lib/browser/optimizer change or policy adoption.
Existing dirty work preserved; no out-of-plan edits. No shared pattern changed;
MODULE_PATTERNS unchanged. Full npm test not repeated for research-only work.

## 2026-11-10 downtrend continuation signal review (no adoption)

Research-only nikkei-downtrend-signal-review preserves frozen 10-session,
maximum-six-strategy full-screen winners over 2000 sessions ending2026-10-26.
Current v11 baseline463.09228%/DD10.87532%/128 fills reproduces production and
every economic rebalance. This is not a current browser-account export.

1293 original screens,641 two-bar signal-check dates,707 skips,322 skipped
strong-down bearish dates. Baseline holdings occupy144;54 contain signals:
38 reduce,15 increase,1 sequence hold. Narrow bearish-body entry/continuation
has2 checks,both increase,no execution change. Close-down entry/continuous
declining closes has4 checks:one pending clear,one40% partial reduction,two
already-full buys. Net462.90483%,130fills,sameDD. Broad holding-down checks
give350.59114%,DD12.61744%,141fills;not adopted. Baseline94 skipped-down
dates follow bullish bodies,41 invested:current MA2 trigger is not sign-flip.

25 focused tests,typecheck,scoped lint pass;12 serialized resumes,12 causal
prefixes,actual16/322 extraction stop then306-date resume pass. Independent
Python verifies8000 daily ledger/mask/episode observations and all fills.
Extraction peak251.6MiB;bounds10000bars/2048screens/16MiB file/1.5GiB RSS.
Identity1601f4b0768a9c27cdfbad3cd527a56a4f98ca444a116c3dc6aedd9b59255467;
complete322/322,pending0. Rerun research/run.ts after interruption;atomic
data/<identity>/progress.json validates source/code,backs up input/signals;
output/latest.json locates traces and summary. README/FINDINGS document exact
definitions,limits and recovery. No provider request or browser write.

Only research files and CODEX_STATE/FEATURE_MAP/DEBUGGING/TECH_RESEARCH/
DATA_SOURCES changed by this task. No production feature/shared pattern change;
no MODULE_PATTERNS update or full npm test rerun needed. Existing dirty work
preserved,no out-of-plan changes. User has not selected a replacement policy.

## 2026-11-06 user-adopted v11 BIAS-only same-day holding-add gate

User explicitly requested A alone,current-day effect. Default v11 retains v10
range3 protection and other native rules,but reads the current completed BIAS
gate even when cycle execution passes archived lag1. Both onset and release
act at today's Nikkei close proxy. Ordinary next-open fills still use completed
signal-day state;no future close or extra lag. No slope/AND/OR condition added.

RANGE_POSITION_OVERLAY_MODEL/OPTIONS preserve exact v10 model identity and
behavior. All range/rebound/ATR/shape checks include v10+v11. Static saved
models remain archived;dynamic current-rule replay retains saved winners,
one prior-rule backup,revision CAS,atomic promotion and cancellable bounded
worker. No schema,provider,credential,protocol or account deletion changes.

Verified28 focused tests including5 new v11 tests and v9/v10->v11 promotions;
8 archived study tests also pass. Typecheck and scoped source/test ESLint pass.
Actual production cycle report463.0922799282711%/128 fills exactly matches
archived-v10 same-close research;v10 remains458.4631387547417%/129. Full report
serialized recovery,causal prefix and idempotent same-date continuation pass.
Live existing health and validation page return200 and expose same-day block,
release and no-slope wording. Full npm test PASSED with exit0:498 unit tests,
production build and4 rendered tests,zero failures/skips. Log:
output/same-close-bias-v11-npm-test.log. Final live health/validation return200
with same-day prohibition/release wording. No out-of-plan changes by this task.

Research nikkei-bias-six-sizing model/run/gate-model/gate-model.test imports
explicitly pin RANGE options;range-position tests also pin archived v10.
UI/README,architecture/functions/debugging/feature-map/research docs updated.
No shared architecture pattern or source change;MODULE_PATTERNS/DATA_SOURCES
need no update. Existing changes preserved;no out-of-plan edits. Existing
10000-bar/120s replay and constant-size gate/range state bounds remain.
Refresh the existing page for dynamic-account v11 replay,retaining v10 backup.
Frozen2000-session source endsOct26,not the newer browser account;research
return superiority is not a future guarantee.

## 2026-11-06 individual/joint same-day holding-add gate follow-up

Added research/nikkei-bias-six-sizing/gate-model,gate-run,3 gate-model tests,
gate-audit.py,GATE_DESIGN/GATE_RESULTS and README follow-up. This replaces
the current gate for isolated BIAS/slope/AND/OR,not the preceding additive-only
comparison. Research-only per-instance detached derived features retain the
actual v10 controller and are tested for no shared-cache/instance leakage.
No production,account,winner,UI,protocol or shared-pattern changes.

Frozen2000 days:current458.46%,off454.00%,same-close BIAS/OR463.09%,slope/AND
455.65%;allDD10.88%,allfinal50099.85%. Complete targets/controller/account
paths match within BIAS/OR and slope/AND. Current+same-day slope/AND both
459.04% with identical paths; do not call that replacement AND. BIAS alone
is simplest historical best but next-open496.11% trails current496.58%;
first1000also lower89.67% vs90.10%. Sparse/reused data do not warrant adoption.

Verified8 combined focused tests,typecheck,scoped lint,8 causal prefixes and
serialized resumes; actual2-case stop/6-case resume. Python independent8 masks,
16000 daily equities/all fills/split returns/DD pass. Complete8/8,pending0,
peak132.83MiB;identity9d56f7f9ecb3b8ff9651b2cff299e18e729c3ed244d209e6c93644510f0bde4b.
Commands/recovery in research README. Four project docs updated within plan;
existing changes preserved. No new data sources;DATA_SOURCES/MODULE_PATTERNS
unchanged. Full npm test not repeated for isolated research; preceding full
gate remains recorded below. Frozen source endsOct26,not newer browser account.

## 2026-11-06 BIAS double-condition and six-curve sizing research

Added isolated research/nikkei-bias-six-sizing DESIGN/model/run/5 tests/audit/
README/RESULTS/.gitignore. No production or account changes. Current v10 frozen
2000-session baseline2018-08-09..2026-10-26 reproduces458.4631387547417%/129fills
against real cycle report. Not the newer browser account endingNov5.

BIAS20 SMA3 down3 AND SMA20 point-slope SMA3 first downturn:50 events,28 with
native target exposure. Additional holding-add veto affects1 add:459.04% vs
458.46%,DD10.88% unchanged,final50099.85% unchanged; next-open sensitivity
492.93% vs496.58% reverses benefit. This is additive, not replacement gating.
Half/clear until next native increase317.02%/203.69%; immediate condition-clear
recovery447.66%/436.75%,allDD10.88%. No adoption recommended.

Retained six-curve weak multipliers75/50/25/0% return357.16/272.60/202.38/
144.32%,DD10.16/9.45/10.94/13.13%. Native strategy strong/weak daily means
.0888%/.0926%,stitched returns150.01%/123.37%; weak is profitable29/44 runs.
Lower raw index returns do not establish worse native strategy returns.
Long6570-bar price sample2000..2026 and fixed subperiods are separate evidence.

Verification:5 focused tests/scoped lint pass; independent Python verifies15
cases/30000 daily equities/all fills/all six curves and states in both samples,
weak targets/events/forward outcomes.3 native serialized resumes/prefixes and
13 sleeve prefixes pass. Actual2-case stop then13-case resume,complete15/15,
pending0,peak356.47MiB<1536MiB. Identity50427ff9eca63478f0b7e9553d612a9498a8384c5519e0984ff31a63f6fc2f34.
Run commands/recovery in research README and DEBUGGING. Source/implementation
hashes and local backups persisted atomically. Full npm test exited0:492 unit
tests,production build and4 rendered tests passed,zero failures/skips; local
log research/nikkei-bias-six-sizing/npm-test.log. Existing dirty work preserved.
Sizing sleeves keep native shadow risk/range state; integration would need
separate tests. Reused history/index-close proxy remain limits.

## 2026-11-06 user-adopted v10 range3 protection completed

User explicitly selected range<3% protection that can delay original strategy
ordinary full clears. Default v10 retains archive BIAS_ADD v9. Core runs native
holding/entry/BIAS/risk rules, then protects ordinary full exits below3%; accepted
partial reductions survive any extra native shape clear. Pending0 remains,
native buys can cancel it; early4%/ATR bypass. Actual execution callbacks supply
fee-inclusive first-entry cost and post-entry extrema in allocation/single/
summary backtests and both cycle accounts. Adds/partial sales retain range;
actual full flat resets it. Original next-open/close/price-order timing remains.

Checkpoint adds bounded episode and one pre-request/partial context, rejects
missing/malformed v10 state, clears within-day snapshot after close. No schema,
queue,network,provider or credential changes. Existing bounded worker/revision/
atomic report promotion retains one old-rule backup and is idempotent. Native
unknown carry provenance has no fabricated range until a new actual entry.

Verified exact frozen research458.4631387547417% targets/129 fills, actual cycle
report and serialized/prefix recovery. v9->v10 backup/idempotence tests pass.
Added risk,partial/order,first-entry/open/close cost and corrupt-state cases;
ordinary single/allocation next-open320 daily equity points match independently
in output/range3-v10-execution-parity.json. Scoped lint passes. Live /api/health
and /strategy-validation return200; new range/explicit original-clear copy visible.
Historical v9 research imports pin archived options; static saved models remain.

Full npm test exited0: 492 unit tests, production build and4 rendered tests
passed, with zero failures/skips (output/range3-v10-npm-test.log). Archived v9
adoption/integration compatibility:13 tests passed. Final live health and
validation page return200 and expose both new rule strings. Run npm test to
repeat verification; refresh the existing validation page to let its established
current-rule replay upgrade saved dynamic accounts, retaining one v9 backup.
Initial interrupted run retained in range3-v10-before-partial-fix.log after a synthetic partial-
before-extra-full-exit edge was corrected; frozen historical data had no such
cases. Existing generated
output/verify-speed-turn.ts had Map<unknown,unknown> blocking global typecheck;
plan explicitly expanded for a type-only annotation fix, no calculation changes.
All other edits remain within declared source/test/archive/document scope.
Pre-existing work preserved. Bounds remain10000 bars/120s worker; range state is
constant-size, no new external job. Frozen source ends2026-10-26 and does not
reproduce the newer browser account's headline. Research evidence remains reused.

## 2026-11-06 range3/range10 holding and rebalance integration rerun

User requested retesting range<3/10% with existing holding rules and actual
rebalance signals. Added isolated research/nikkei-range-exit-integration
DESIGN/model/report/run/10 tests/audit/README/RESULTS/.gitignore. Five fixed
cases separate all-ordinary exit protection from original-base-signal priority.
No app/library/account/optimizer/archive changes. Existing dirty work preserved.

Current-v9 cycle lag1 real buildStrategyCycleRollingReport baseline445.342093%
and all133 fills exactly match instrumented replay. Main all-ordinary range3/
range10 reproduce previous complete targets,state,fills:458.46%/DD10.88%/129
and482.44%/DD11.87%/89; final50099.85%/101.70%. Range3's4 vetoes are3 explicit
base clears+1 necessary base-pending clear, not controller-only exits. Keeping
base instructions' priority makes range3 EXACTLY native445.34%/133 fills.

Range10 all-ordinary vetoes128 attempts in43 spells, including21 explicit base
clear+95 necessary pending attempts. Hard exits inside band execute14 times.
Five deferred spells reach>=4% close loss after early-stop age; worst entry-cost
floating loss5.30%. These are descriptive, not additive portfolio losses.
Base-priority range10 vetoes just one controller exit2022-12-19(age6,range3.69%),
then ATR exits2022-12-20 after another2.46% price decline; entry floating loss
4.83%. Result431.94%/DD10.88%/133 fills,final50099.85%. No adoption recommended.

Priority controls preserve already accepted original partial reductions if
native close adds a full sale. Legacy blanket veto could undo those; regression
tests demonstrate distinction, but ZERO such cases occur in this frozen sample.
Pending provenance/cancellation and same-state no-pending necessity are tracked.
No extra stop/buy ban, strategy rescreening or fill timing change.

Verification:22 combined tests (10 new+9 prior range+3 v9 integration),typecheck,
scoped lint/diff check pass.5 fresh cases,10 prefixes+10 serialized controller/
episode/lineage/cash resumes; actual1-case stop/4-case resume. Independent Python
80 metric groups/all fills/10000 signal-priority-risk-state traces/6338 episode
observations/48 deferred spells agree; EMA7/ATR14 independently recomputed.
Observed RSS399.4MiB<1.5GiB,trace JSON2.87..2.94MiB<16MiB. Complete5/5,pending0;
identitye79c17a309a5b389dbdc0c9415c593e7c919507f2cdebe5459eedd4f7101bf36.
Run npx tsx research/nikkei-range-exit-integration/run.ts; README/DEBUGGING give
audit/tests and atomic restart procedure. Raw backups/checkpoint and derived
traces remain separate/ignored. No full npm test rerun for research-only scope.
Seven project-memory files updated; no out-of-plan edits by this task.
Frozen2000 days end2026-10-26, not newer2006-session browser account endingNov5.
Reused historical sample/index-close proxy/priority-contract choice remain risks.

## 2026-11-06 cycle monitoring removal and priority wording correction

User reported unwanted holding-coverage cards and ambiguous old/new strategy
priority. Git commit 27597c1 removed the range editor but deliberately retained
coverage results; this was incomplete removal, not a new feature in this patch.
Removed validation-page coverage rendering, preference read effect, state and
unused locale keys. Preserve localStorage, saved accounts, tasks, backups and
the pure monitoring helper/tests used by research. No trading changes.

Clarified that base signals belong to the currently selected strategy and take
precedence over supplemental entries/shape rules. Separately, conflicting
screening winners execute the incoming winner's current two-bar signals.
Main return reads report.updateReturn; chart uses that report's rebalances.
The archived previous-winner alternative remains research-only.

468.46% belongs to the v8 speed-turn holding-add next-open research variant,
not the adopted v9 BIAS20 decline-three-day cycle-close variant. The frozen
2000-session sample ends 2026-10-26: adopted cycle-close445.34%, next-open473.38%.
Screenshot covers2006 sessions ending2026-11-05 and displays419.65%; its exact
browser account was unavailable in connected sessions, so that number was NOT
independently reproduced or replaced. Do not change execution to chase a return.

Verification: full npm test PASSED (exit0): typecheck,481 unit tests, production
build and4 rendered/source checks. Log: output/cycle-ui-scope-npm-test.log. Live
validation route returns200 and clarified priority; final diff check passes.
Scoped lint retains three pre-existing effect-state errors and one dependency
warning, also recorded in the earlier validation lint baseline. No lint fixes
outside scope. Existing dirty work preserved; no out-of-plan source changes.
UI-only removal adds no persistence, checkpoint, queue or memory requirement;
existing replay bounds/atomic backups remain. Refresh the existing app to use.

## 2026-11-06 small-move ordinary full-exit research completed

User requested BOTH cost-distance and post-entry range across multiple amplitudes.
Added isolated research/nikkei-small-move-exit DESIGN,model/run/9 tests/audit.py,
README,RESULTS/RESULTS_V9,.gitignore. Fixed21 cases/version:baseline plus each
0.5/1/1.5/2/3/4/5/6/8/10%. Protect ordinary FULL exits only; partial sells,
native early4% and ATR hard exits pass. Actual first-buy fee-inclusive cost and
subsequent high/low persist across adds/partial sales and reset only on full flat.
Exclude entry-day pre-entry extrema. Blocked exits retain pending0/real state.
No new buy cooldown combined. No production/account/source archive edits here.

Concurrent v9 adoption triggered baseline assertion before comparisons. Pin v8
explicitly; repeat identical21 policies under v9 cycle lag1 holding-add gate.
Baselines440.980703%/445.342093% match complete native targets/state/fills.
Lag0 diagnostic444.102592% is not the cycle comparator. Concurrent edits preserved.

Current v9 cost-distance ALL worsen DD. Range2 454.81%/DD10.88%/131 fills,
range3 458.46%/10.88%/129 versus445.34%/10.88%/133; final50099.85% unchanged,
only2/4 protected exit attempts. Range5 446.80%/10.18%/113,final50099.12% and
development80.51% versus85.79%. Range10 post-hoc full482.44% has DD11.87%,
auditDD8.52% versus7.47%,development80.20%; not a validated optimum. No v9
qualification. Range2/3 miss5% development-turnover reduction, not return
comparison. V8 selection range5 gives455.16%/DD10.18%,final50099.12%; v9
interaction removes most full-return benefit. No adoption from sparse reused data.

Verification:25 combined tests (9 small-move+9 cooldown+4 v8+3 v9 integration),
typecheck/scoped lint pass.42 fresh cases,84 causal prefixes+84 serialized
controller/episode/cash resumes; actual3-case stop/18-case resume per version.
Python672 metric groups/all fills/5289 live episode criteria agree. RSS240.8MiB
v8/252.3MiB v9,ceiling1.5GiB. Each complete21/21,pending0. V8 identity
29943202bfc7b2831dd6bd4997000a98f81e4dbfc8e5b835431862a8b36ab0a6;
v9 identity57bdd392fa3566c6f513886624f14a071e18da6c6c2459cd3bdde27f5da7316e.
Run study run.ts with/without --current; README/DEBUGGING document commands,
atomic recovery and bounds. No full app gate rerun by isolated research;
concurrent v9 work owns production verification. Seven linked docs updated;
no out-of-plan edits by this task. Risks:repeat selection,rare events,index proxy.

## 2026-11-06 v9 BIAS20 next-session add gate completed

User authorized adding smoothed BIAS20 declining3 days as a next-session
holding-add restriction, and explicitly clarified that all other Nikkei cycle
fills retain the existing close proxy. User requested verification before adding.
Independent pre-implementation check passed13,132 formula/lag comparisons and
five prefix/resume paths: chosen cycle-close account445.34% vs440.98%,DD10.88%
unchanged; ordinary next-open473.38% vs465.36%. Final500 unchanged per timing.

Implemented default v9; archived v8 remains RSI_SHAPE_POSITION_OVERLAY_OPTIONS.
Core adds a derived per-bar flag, no persistent schema/state fields. Cycle
controllers use lag1 for this flag only; ordinary next-open uses signal index
and lag0. Held adds are vetoed, flat entries/reductions/exits unchanged. Native
increase intent still cancels pending reductions. A flat/rising observation
releases the next-session restriction; no automatic deferred buy. UI rules and
execution explanation updated in zh-CN. Static saved models remain archived;
existing current-rule dynamic replay/atomic promotion retains one backup.

Focused11 tests,17 archived/frozen integration tests,typecheck and scoped lint
passed. Production v9 targets AND final states exactly match both pre-adoption
paths; real rolling cycle report445.34% also matches. v8 frozen440.98% retained.
Final full npm test PASSED with exit0: typecheck,481 unit tests, production build
and4 rendered/source tests. Log: output/bias-add-npm-test.log. Two explained
test-plan expansions updated version/list counts8->9 in rebound-position-policy
and rendered-html tests; new rendered assertions verify restriction/release
copy. Earlier failures are retained in initial/before-render-count logs. Another
28 archived research model tests and their scoped lint passed. Final diff check
passed. Build retains existing proxy-environment and large-client-chunk
advisories; no new build errors. Live / and /api/health return200 with -NoProxy
after the final build; the root contains both next-session restriction and
release copy. Earlier empty503 responses came through the request proxy;
verified dev PID5284 remains healthy and was not restarted.

All linked docs updated within the declared scope. Historical v8 imports pinned
in six recent study directories (bias90,chop,context-entry,rebound,switch,
reduction-cooldown) and archived overlay-stability RSI files. No provider,
protocol, credentials or unrelated user-work changes. Existing dirty work kept.
Existing10,000-bar and120s worker bounds/revision/atomic backup recovery apply;
no new batch service or unbounded state. See DEBUGGING and ADOPTION_CHECK.md.
To use, refresh the existing local app. Dynamic accounts synchronize v9 through
the existing bounded replay/atomic backup path; static archived plans keep v8.
No Git commit/publish or unrelated source changes performed. Historical sample
is reused and sparse; reproduced metrics are not a forward-return guarantee.

## 2026-11-06 post-reduction cooldown research completed

User proposed no increases X days after reducing and confirmed full-exit reentry
is included. Added isolated research/nikkei-reduction-cooldown DESIGN/README/
RESULTS,model/run/tests,audit.py,.gitignore; no production/account/archive edits.
FreezeX=0/1/2/3/5/7/10; actual economic partial/full/risk sale resets a clock for
the NEXT X completed trading sessions. All increase sources capped; further
sales/early4%/ATR exits pass. Original buy cancellation and native holding/
recovery state preserved; no synthetic catch-up. Native stop wait remains.

Same frozen2000 sessions ending2026-10-26/current v8/winners/costs. Baseline
440.98%/DD10.88%/134 fills. X1 404.39%/11.98%/126; X2 384.82%/11.98%/120;
X3 359.26%/11.98%/115; X5 350.48%/11.98%/115; X7 282.54%/12.03%/111;
X10 216.77%/14.77%/107. No qualified train/validation case; baseline retained.
X3 blocks18 flat entries and4 holding adds; <=7-session sell-buy pairs29->9.
X7 removes those pairs but loses return. Next-open full sensitivity also favors
baseline; its clock remains the same close-derived clock, not fill-aware redesign.

Verification:13 focused tests (9 new+4 existing integrations),typecheck,scoped
ESLint pass. Exact native target/state/fill parity; fresh7-case metrics,14 causal
prefixes,14 serialized controller+clock+cash resumes; actual2-case stop/5-case
resume pass. Independent Python cash accounting matches112 metric groups and
all economic fills. Latest recheck RSS145.9MiB,ceiling1.5GiB. Complete7/7,pending0; identity
c75518b2e7b7375685a6025da4439062c2419cc59c3f587b558b67baf8ba90ca.
Run npx tsx research/nikkei-reduction-cooldown/run.ts; recovery and commands in
README/DEBUGGING. No full app suite rerun for isolated research; previous gate
473 unit+build+4 rendered remains latest. Seven linked memory docs updated;
no shared runtime,provider,secrets,architecture or out-of-plan changes.
Risks: reused sample/selection bias, missed rebounds, index close proxy. No adoption.
Concurrent v9 upgrade preserved; cooldown explicitly pins archived v8 and freshly
reproduces all seven original target hashes/metrics under that version.

## 2026-11-06 declining context increase-gate research completed

User requested six curves in falling regimes and clarified the new event as
the MA-speed trailing3 mean beginning to decline, NOT speed crossing below0.
Added research/nikkei-context-entry-gates DESIGN/model/run/tests/README/RESULTS
and .gitignore only, plus linked docs. No app/library/trading changes. Existing
dirty work, including unrelated untracked research/nikkei-switch-turnover, kept.

190 frozen cases: periods20/60/200,raw/SMA3,bias-down/speed-down/negative-speed
for1/2/3 consecutive sessions, speed-decline onset as a1-day event, scopes
flat-entry/holding-add/all-increases, plus six-smoothed-down combinations.
Speed onset is speed[t]<speed[t-1] AND speed[t-1]>=speed[t-2]. Scope uses actual
modified allocation. Blocked increases restore accepted holding/entry/risk state;
native reductions/stops pass. No automatic delayed buys or new exits.

Frozen2000 sessions2018-08-09..2026-10-26, same costs/source/v8 original winners.
Exact baseline440.980703% targets AND final controller state reproduced.
20-smooth-speed-turn-D1-add:442.59% full vs440.98%,DD10.88% unchanged;
next-open468.46% vs465.36%;2 blocks2019-02-01/2020-09-23, both30%->100% requests
kept at30%. Final500 matches baseline. Same event restricting flat entries
381.85%/DD12.65%, worse.60/200 onset add gates439.87%/441.54%;200 next-open
461.90% trails baseline. Other narrow candidates: smooth BIAS20 down3 days
add gate444.10%/next473.38%,4 blocks; raw SMA200 speed down add gate445.90%/
next474.85%,3 blocks. These all have no final500 improvement. No adoption.

31 IDs meet predeclared tolerance screening, which allows3pp development return
shortfall; only8 also improve full returns under both timings, with duplicates.
Post-hoc largest close result458.54% for raw BIAS-down flat-entry gates reverses
under next-open450.41% vs465.36%. Reused sample/rare affected events prevent
stable predictive claims. Prospective monitoring is needed before deployment.

Verification:12 focused tests (4 research+8 context),typecheck,scoped ESLint,
diff check passed. All190 frozen cases pass prefix and serialized controller
resume. Actual study stopped after5 cases, resumed185 and reused5 with matching
target hashes. Complete190/190,RSS260MiB below1.5GiB. Identity
260ca1cfeedcf287e3b0c6c0f8f3ccf5a6d8b31272f826b8af34b4bb454a9594.
Atomic per-case checkpoints and raw backups are identity-scoped; run.ts resumes
matching completed units. output/latest.json locates the current state. No full
app suite rerun for isolated research; prior production gate remains unchanged.
State/feature/functions/patterns/research/provenance/debugging docs updated within
plan; no secrets, provider, architecture or out-of-plan edits.

## 2026-11-06 strategy replacement turnover research completed

User requested a trial of switch-related churn reduction. Added isolated
research/nikkei-switch-turnover/{DESIGN,README,RESULTS}.md, model.ts, run.ts,
model.test.ts, audit.py and .gitignore. No application/library/saved-account changes;
pre-existing dirty work preserved. Reused hash-pinned full-screen-6-15 input:
6566 bars,1293 decisions, last2000 sessions2018-08-09..2026-10-26. All incoming
signals freshly match; baseline complete targets/final state and440.9807031454993%
match production.1112 actual plan replacements,45 opposing old/new signal dates.

Baseline134 fills:22 immediate switch-sensitive,31 switch-pending releases,
11 native requests,65 controller,5 risk. Of42 consecutive opposite pairs<=7
sessions,27 have a switch-sensitive leg;18 are sell-buy,14 at higher buyback
closes. Six of10 short closed rounds have a switch-sensitive leg. Local same-state
labels and overlapping pairs do not imply additive causal loss or useless trades.

Seven fixed cases: baseline440.98%/DD-10.88%/134 fills/final50099.85%;
old-on-conflict302.95%/-14.72%/141/65.84%; consensus-both221.89%/-12.62%/108/68.01%;
reduce-only377.52%/-14.67%/105/90.25%; increase-only239.84%/-11.79%/129/73.89%.
Positive10/25pp switch request bands make no changes. Equal-target buy requests
remain because they cancel pending sells; initial erroneous zero-delta gating
is superseded in a separate identity. No case passes declared train/validation
conditions; baseline retained. Next-open full results also favor baseline.

Verification:7 focused research tests and4 archived integration tests pass;
seven fresh metric audits,14 causal prefixes,14 serialized resumes, actual2-unit
stop/resume pass. Scoped ESLint passed. Observed RSS251.2MiB below1.5GiB.
Independent Python cash/units accounting matches every actual fill and112
metric groups across all seven policies, time splits and execution/cost modes.
Identity47797501a0c8f317e4086ddbe222579e63ec94a4e3487fb80b7830d882a92753.
Atomic status complete1293/1293 signals,7/7 policies; pending0. Run npx tsx
research/nikkei-switch-turnover/run.ts; focused tests in its README. Recovery
reuses hash-validated completed units after crash/cancellation; no external jobs.
Full npm test passed473 unit tests, production build and4 rendered/source tests;
build retained proxy-environment and large-client-chunk advisory warnings.
State/feature/function/pattern/research/provenance/debugging records updated.
Remaining risk: repeatedly inspected historical sample, selection bias and index
close proxy versus China-product fills. No adoption or out-of-plan changes.

## 2026-11-06 weighted BIAS90 contribution study completed

User asked whether BIAS90/deceleration can contribute one weight to other exit
conditions. Extended only research/nikkei-bias90-exit model/runner/tests/README,
added WEIGHTED_DESIGN.md and generated WEIGHTED_RESULTS.md. No production edits;
all earlier dirty files preserved. Linked project docs updated within plan.

Frozen37 cases: baseline plus raw/smooth speed x3 scopes x thresholds3/4/5 x
contextWeight0/1. Native reduce intent2, context1, EMA7 break AND WMA7 down1,
four-of-six down1; related conditions are not independent votes/probabilities.
Context is additive, not mandatory. Scopes any/native-intent/executed-partial-
reduce. Original increases retain priority.18 matched ablations isolate context.
Exact baseline440.980703% targets/final state reproduced on the same frozen
2018-08-09..2026-10-26 sample. No current-market fetch or parameter adoption.

Executed-reduce threshold4 C0/C1: full416.23%/430.12%, DD11.45%/11.45%,
final50098.99%/98.99%. Baseline440.98%,DD10.88%,final50099.85%. Raw and smooth
give identical paths here. One additional sale2020-12-11 changes native60% to0%,
reentry2020-12-14. The13.89pp whole-account difference includes later state/path,
not direct isolated-trade gain. Next-open C1470.06% vs baseline465.36%, but
DD11.24% vs9.44% and final500104.06% vs106.91%. Other paired effects vary,
including degradation. Zero non-no-op cases pass declared conditions under both
timings. Do not claim a stable incremental advantage or deploy risk scoring.

Verification:14 focused tests (6 research+8 context), scoped ESLint, typecheck
and diff check passed. All37 frozen cases pass prefix/serialized-state+arming
resume checks; synthetic regression checks also cover prior menus. Manifest
complete37/37, RSS238MiB below1.5GiB. Identity
3e420140b8ec93068909446e8b7367ab9a6c62b17a2d5dd38c7d6ce47943d486.
Recover with run.ts --weighted; atomic output/weighted reports and retained
raw backup identities. No full application suite rerun for research-only work.
No feature/API/protocol/secret changes or out-of-plan edits.

## 2026-11-06 BIAS20 P90 exit and combination research completed

User requested analysis, separate raw versus three-day-smoothed SMA20 speed,
then combinations with existing/similar rules. Added isolated
research/nikkei-bias90-exit/{DESIGN,README,RESULTS,COMBINED_RESULTS}.md,
model.ts, run.ts, model.test.ts and .gitignore. No application/library/account
or trading rule changes. All pre-existing dirty work remains preserved.

Reuse hash-pinned frozen2000 sessions2018-08-09..2026-10-26; current-v8 baseline
targets AND final state exactly reproduced. P90 reuses production prior3-year
raw BIAS distribution, excluding current day, minimum252 observations. Raw
speed=SMA20[t]-SMA20[t-1]; smooth speed=trailing3 mean. Decline compares with
yesterday, including positive speeds falling. Armed memory lasts only while
invested and resets on native flat/additional exit; no new reentry cooldown.

Initial12 cases plus user-authorized23 combination cases (32 distinct policies)
completed. With raw BIAS armed above P90: raw speed exit261.87% full,
DD-11.65%,38 sales,75.13% final500; smooth speed300.70%,DD-12.54%,38 sales,
73.70% final500. Baseline440.98%,DD-10.88%,134 fills,99.85% final500.
Same-day hot BIAS plus smooth speed427.61%,DD-11.65%,22 sales. Raw/smooth
armed sales have positive speed37/38 and38/38; subsequent20-day price means
+2.39%/+1.95%, with overlapping windows and no avoided-loss interpretation.

Combinations test two declines, EMA7/SMA20 breaks, falling SMA60 speed,
four-of-six down, two declines+EMA7, WMA7, original release guards, and half
caps. Original guards probe production request/release, preserving holding,
trend and growth protection plus original increase priority. Smooth speed,
two declines+EMA7, half cap:356.15% full,DD-9.79%,85.83% final500,19 reductions.
Its lower DD costs return, not a demonstrated improvement. Zero cases meet
declared first1500/final500 return+DD criteria under BOTH execution timings.
The dataset is reused conditional historical research, not untouched holdout.
Recommend descriptive deceleration context only, without a validated risk grade
or automatic action. Main close proxy and next-open sensitivity remain separate.

Verification:13 focused tests (5 research+8 existing context), typecheck,
scoped ESLint and diff check passed. All35 replays pass causal prefixes and
serialized controller+arming resume. Complete manifests12/12 and23/23; measured
RSS162/211MiB below1.5GiB limit. Initial identity c294ccfb5a23be41bdfeef0430b736745b05c6d1c43ede4a1aed7e534d97cd51;
combined402c59e4898afc161472ccd9863d4fc8365840c5e3f4b200ed57a810ff27b20e.
Restart by rerunning the bounded commands; atomic outputs are replaced, raw
backup identities retained. No full app suite rerun for isolated research;
prior production473 unit+build+4 rendered gate remains the latest app check.
State/feature/function/pattern/research/provenance/debugging docs updated within
plan. No secrets, provider or architecture changes; no out-of-plan changes.

## 2026-11-06 current-v8 rebound gate review completed

Research only in research/nikkei-rebound-gate-review: DESIGN, model, runner,
four tests, README and generated RESULTS. No production files changed in this
task; all pre-existing working-tree changes were preserved. The questioned
close<=SMA20 intentionally selects below-average rebound entries. Archived v1
used WMA14 for flat entries; v2 switched to WMA7 on 2026-10-26 and current v8
retains it. Original existing-position adds bypass the entry gate. Historical
WMA14 all-increase research was not deployed.

Nine fixed cases replay frozen2000 sessions2018-08-09..2026-10-26 with unchanged
v8 priorities/risk and 3bps commission plus2bps slippage. Current production
targets and final controller state match exactly. Current full return440.98%,
DD-10.88%,134 fills; above-SMA20 alternative415.85%,DD-11.38%,136 fills;
disable only rebound450.90%,DD-10.88%,132 fills. Additional previous-high or
nondeclining-SMA20 requirements equal disabled. Four EMA7 rises or extra WMA14
equal current. All cases have the same final500 return99.85%; no case improves
both full and final500 returns. Use1e-8 percentage-point comparison tolerance.
Only one nonoverlapping current fallback entry,2022-06-29..2022-07-12, net-1.84%.
This single reused-sample episode cannot establish a stable filter advantage.
Next-open sensitivity is saved separately; current465.36%,disabled467.68%.

Verification:4/4 focused tests, typecheck and scoped ESLint passed. All9 cases
pass causal-prefix and serialized-controller-resume checks. Run manifest is
complete9/9, RSS137MiB; identity997978806c83880e94b029d6fabadeea6749845937aa28fcb37d31a1d98a9919.
Atomic per-case outputs/raw backups are ignored. Restart by rerunning the
bounded9-case command; recompute is deterministic and has no external effects.
No full application test rerun for this isolated research-only task; prior
production gate remains473 unit tests plus build and4 rendered checks passed.
FEATURE_MAP, FUNCTIONS, MODULE_PATTERNS, TECH_RESEARCH, DATA_SOURCES and DEBUGGING
updated within plan. No production adoption or out-of-plan change.

## 2026-11-06 frozen-v8 whipsaw parameter research completed

User authorized parameter screening/statistics only. Added isolated
research/nikkei-chop-filter/{DESIGN.md,model.ts,run.ts,model.test.ts,audit.ts,
report.ts,README.md,RESULTS.md,.gitignore}; no production application, trading
rule, account, provider, queue or protocol was modified. Existing uncommitted
work remains intact. Planned153 candidates were frozen before result inspection.

Input: existing full-screen-6-15 JSON/signals,6566 bars and1293 frozen decisions;
evaluate last2000 sessions2018-08-09..2026-10-26. Exact v8 production target path
and440.9807031454993% close-proxy return reproduced. Development1000 sessions,
validation500 and conditional audit500, with inherited continuous account state.
The sample and v8 were previously studied; final500 is not untouched holdout.

Results:153 cases,149 distinct target paths. All152 alternatives reduce full
fills; none exceeds baseline full net return. No regime/ER-only/buffer family
passes the predeclared training+validation conditions; every family falls back
to baseline. Validation leaders: regime ER30<=.15, width rank<=.20, confirm3,
increases only:312.48% full,91.81% audit,130 fills; ER-only ER30<=.15,confirm3,
both:157.16%,45.74%,87 fills; initial-request-price buffer.25 priorATR14,both:
29.15%,14.67%,6 fills. Baseline440.98%,99.85%,134 fills. These failed candidates
are illustrations, not approved new settings. Best full-period candidate is
post-hoc329.33%,125 fills, still below baseline.

Baseline closed rounds:10 hold<=7 trading sessions,9 lose, mean net account
return-1.48%. Predeclared low-width/ER entry label identifies only1 of those10;
short holding is a future outcome and must not become an entry-time classifier.
Diagnostic screenshots lack dates, so exact screenshot intervals are unverified.
Cost, missed upward blocks, eight250-day blocks and next-open checks are in
output/summary.json and RESULTS.md. Actual costs3bps commission+2bps slippage;
zero and20bps/side stresses disclosed; next-open result is separate from proxy.

Verification:11 tests passed (7 research invariants,4 archived v8 integration),
final project typecheck and scoped ESLint passed; fresh audit recomputed all153
target hashes and every train/validation/audit/full metric. Across the grid1149
risk execution records were preserved. Zero-buffer matches baseline; three
serialized account resumes and causal-prefix comparisons pass. Actual2-case
stop then151-case resume completed. Main RSS133MiB; audit172MiB;1.5GiB ceiling.
git diff --check passed. No new production feature requires browser/full-suite
revalidation; the most recent application full gate remains473+4 passing.

Run: npx tsx research/nikkei-chop-filter/run.ts; then audit.ts and report.ts.
Tests: npx tsx --test research/nikkei-chop-filter/model.test.ts
research/nikkei-overlay-stability/rsi-shape-integration.test.ts; npm run typecheck.
Rerunning resumes source/design/implementation-keyed atomic progress under
ignored data/<identity>/progress.json. Raw input/signals are backed up separately
from ignored derived outputs. Changed identities preserve old directories;
corrupt/incompatible copied progress fails explicitly. Limits10000 bars,2048
signals,16MiB/input,153 rows,one live replay,no network or unbounded queue.
At most one unfinished candidate must replay after interruption.

Docs updated: CODEX_STATE, FEATURE_MAP, TECH_RESEARCH, DATA_SOURCES, DEBUGGING,
MODULE_PATTERNS and FUNCTIONS for research linkage and recovery. Architecture,
README and SECRETS need no production-contract changes. No out-of-plan edits.
Remaining risks: historical optimization/selection bias, transient signals
removed by confirmation or buffer, missed trends, snapshot cutoff and inability
to identify date-free screenshot intervals. No parameter deployment recommended.

## 2026-11-05 monitoring date below highlighted state

MarketContextMonitor in app/components/ValidatedCycleShortcuts.tsx now renders
its completed-bar date immediately after the highlighted state. Order: title,
state, completed-bar date, consecutive count, previous-confirmation date.
Only one JSX element moved; copy, styling, calculations and rules are unchanged.
This presentational change has no checkpoint, resume or additional memory needs.

Verification: SSR order check passed; existing eight-test context suite passed;
npm test passed typecheck,473 unit tests, production build and4 rendered tests.
Log: output/context-monitor-date-order-test.log. git diff --check passed.
Run with npm run local:dev at http://127.0.0.1:3000; verify with npm test.
Files changed for this follow-up: ValidatedCycleShortcuts.tsx (display order)
and CODEX_STATE.md (verified handoff). FEATURE_MAP and MODULE_PATTERNS do not
need updates because feature linkage and shared contracts did not change;
TECH_RESEARCH, DATA_SOURCES and SECRETS are unchanged. Existing uncommitted work
was preserved; no out-of-plan changes or new runtime/data risks.

The subsequent request about reducing low-volatility/whipsaw trades remains
proposal-only. No regime filter, threshold, execution setting, position rule
or strategy account has been changed in response to that discussion.

## 2026-11-05 six separate period tabs and single/multiple reversal research

Delivered six individual context selectors (BIAS20/60/200, SMA20/60/200 daily
slope) plus the existing-indicators selector. Each selected period has raw and
SMA3 lines; BIAS has P5/P10/P90/P95 from preceding three calendar years of raw
values, excluding today, minimum252 valid observations. Retained native grouped
registry compatibility with optional paneCount=3; chart-only contextPeriod does
not migrate saved preferences or trading settings. PriceChart pane offsets are
immutable. Narrow-view tabs start at the first control and scroll horizontally.

Browser verification: all six context selections rendered one746px chart and
one active selector. A480px viewport had392px visible controls,585px scroll
width and a zero-offset reachable first selector. Raw/mean/quantile legend
placement and bias/slope screenshots were visually verified. Final application
/ and /api/health both returned200; the existing healthy dev service was reused.
No server/process/cache/data reset was needed in this task.

Verification:
- npm test: passed typecheck,472 unit tests, production build and4 rendered tests;
  log output/context-disagreement-npm-test.log. This full run covers the chart,
  causal quantiles and original single-line research. The user requested multiple
  reversals while that gate was running; its final extension then passed the
  dedicated12-test market-context/research suite and final typecheck/ESLint.
- Full original/grouped chart/registry regression tests passed. The10000-bar
  monitor+quantile case passed; quantile null warmup, leap-year cutoff, exclusion
  of today's value, prefix causality and selected/group axes are covered.
- Independent Python:6570 bars,144 single opposite-line events,435 initial
  disagreement episodes,1664 stage-first records; zero event-identity mismatches.
  Raw/mean/quantile chart parity tolerance1e-7; six threshold-account cash-flow
  comparisons and all eight manifest output hashes passed.
- Simulated interrupted running manifest plus a truncated temporary summary:
  deterministic rerun produced all eight identical output hashes and removed
  the partial temporary file by atomic replacement. git diff --check passed.

Research output: research/nikkei-context-disagreement/RESULTS.md and ignored
output/{events,cohorts,policies,multiple-events,multiple-cohorts,
threshold-policies}.csv plus summary.json/chart-reference.json/manifest.json.
Model identity: context-disagreement-v2. Raw input, normalized bars and a bounded
append-style source register are separate ignored data artifacts. Input is the
frozen BIAS CSV through2026-10-30 (SHA in DATA_SOURCES), not the live chart tail.

Interpretation: one or more nonmatching curves reset the daily unanimity counter;
they do not automatically change the retained confirmed direction. Initial
simultaneous reversals and later escalation counts are separate research
cohorts. Six opposite curves on one day are only opposite day1. Counts2..5 do
not show a stable monotonic price/confirmation ordering. Six-way initial breaks
have higher observed10-day opposite-confirmation rates (56.25% after up,60.71%
after down) but small groups (16/28). All count/horizon/time-split outputs remain
available; no most-profitable threshold or strength grade is deployed. Synthetic
flat-case tests pass but there are no exact single-flat empirical events.

Files changed in this task:
- lib/analysis/market-context.ts: raw-series extraction and bounded causal
  calendar-window quantiles; original smoothed monitor semantics preserved.
- lib/analysis/indicator-registry.ts: optional grouped paneCount metadata.
- app/components/PriceChart.tsx: selected-period UI state, raw/smoothed/quantile
  series, independent axes and immutable pane allocation.
- app/i18n/zh-CN.ts, app/globals.css: six labels, precise copy and tab scrolling.
- tests/market-context.test.ts, tests/market-context-research.test.ts: chart,
  quantile, single/multiple episode, censoring, causal fills and replay coverage.
- research/nikkei-context-disagreement/{study.ts,analyze.ts,verify_reference.py,
  README.md,RESULTS.md,.gitignore}: reproducible bounded offline research.
- docs/{ARCHITECTURE,FUNCTIONS,FEATURE_MAP,MODULE_PATTERNS,TECH_RESEARCH,
  DATA_SOURCES,DEBUGGING,CODEX_STATE}.md: linkage, semantics, sources and recovery.

Run npm run local:dev and open http://127.0.0.1:3000; test with npm test.
Research: npx tsx research/nikkei-context-disagreement/analyze.ts;
python research/nikkei-context-disagreement/verify_reference.py.
Limits:10000 bars,4MiB CSV,128KiB source registry, fixed horizons and at most two
event records per input date. No new service, queue, permanent in-memory cache,
credentials or strategy/account schema. Interrupted studies rerun from the pinned
input rather than relying on chat or process memory. Existing monitoring still
uses the visible-page market refresh and dated cached recovery after reopening.

Scope: existing uncommitted work preserved; no application backtest, validated
account, screening-engine protocol, source provider or external BIAS-project
file changed. The CSS extension for narrow-view control access was explained;
multiple-count research follows the user's explicit added request. No other
out-of-plan changes. SECRETS needed no update. Remaining research limits:
retrospective repeated inspection, correlated/overlapping events, sparse curves
or splits, censored tail horizons and no evidence of universally valid grades.

## 2026-11-05 completed six-curve monitoring and final verification

Implemented fixed SMA3-smoothed BIAS20/60/200 and SMA20/60/200 daily first
differences (points/session). Adjacent daily direction, not zero-line sign,
drives the unanimous candidate. Day 1 reminds, day 2 waits, day 3 confirms;
disagreement/flat resets the counter and retains the prior confirmation until
three opposite unanimous observations. The first direction needs 204 completed
daily bars. Chart tabs preserve overlays and zoom; per-pane legends are scoped
to their own subplot. Dates, tabs and slider have separate vertical space.

The monitor is one independent per-canonical-instrument card above every X-day
validation strategy button, including multiple validation windows. Confirmed
states use 17px/800-weight text, colored background and left border. Browser
verification observed one card, zero nested monitors inside strategy buttons,
correct ordering, monitoring date 2026-11-05 and three-day down confirmation.
Browser fixtures were isolated to the verification browser, not the user's
existing browser account. Screenshots: output/playwright/market-context-{bias,
slope,independent}.png. Actual strategy settings, positions and trading rules
are unchanged by monitoring.

Verification completed against final code:
- npm test: exit 0; typecheck, 468 unit tests, production build and 4 rendered/
route tests passed. Log: output/market-context-final-test.log.
- Scoped ESLint: passed for changed chart/core/registry/test files, including
the coordinator fixture. git diff --check passed.
- Independent 6570-bar Python all-turn/reference replay versus TypeScript:
zero daily-direction or retained-confirmation mismatches. Frozen reference
ends 2026-10-30; source hash is in DATA_SOURCES and TECH_RESEARCH.
- 10000-bar bound/replay, prefix causality, provisional replacement, close
gating and reload equivalence passed. Representative bounded test: 171ms.
- Full test iterations exposed a pre-existing fixed-500ms concurrency-observer
race. The fake first pair now waits for an explicitly observed concurrency
acknowledgement, bounded at 10s. All assertions remain; production engine,
endpoints and protocol configuration are unchanged.

Files changed and purpose:
- lib/analysis/market-context.ts: shared curves, deterministic monitor replay
and completed Nikkei input gating with 10000-bar safety limit.
- lib/analysis/indicator-registry.ts: two fixed registered context indicators.
- app/components/PriceChart.tsx: tabs, pane-local legends and reserved spacing.
- app/components/EChart.tsx: replace obsolete legends when pane sets change.
- app/components/ValidatedCycleShortcuts.tsx: one independent dated monitor
per canonical instrument above all window buttons.
- app/MarketWorkspace.tsx: supply freshest matching full market history.
- app/i18n/zh-CN.ts and app/globals.css: isolated copy and visible state styling.
- tests/market-context.test.ts: formulas, state invariants, recovery/load and
multi-window card/axis behavior; indicator-registry/community-analysis tests
retain exact registered-indicator counts; chart-config covers legend updates.
- tests/screening-engine-coordinator.test.ts: deterministic observer handshake.
- docs/{ARCHITECTURE,FUNCTIONS,DEBUGGING,FEATURE_MAP,MODULE_PATTERNS,
TECH_RESEARCH,DATA_SOURCES,CODEX_STATE}.md: boundaries, linkage, operation,
source reference and verified handoff.

Run locally with npm run local:dev and open http://127.0.0.1:3000. Verify with
npm test; focused checks use npx tsx --test tests/market-context.test.ts.
After production builds, restart the verified current-project dev server if
vinext's development module graph returns 500; no cache/data deletion is needed.

Recovery: replay from existing canonical cache or stored full account history.
No new durable queue, timer service, monitor checkpoint, credential or schema.
Network failure retains explicitly dated cached monitoring; reopen/refresh to
catch up after closure. Existing visible-page session refresh supplies updates;
closed-page unattended notifications are not implemented. Bounded O(n) arrays,
10000-bar input ceiling, no growing monitor cache. Unsupported/malformed input
produces a localized diagnostic rather than a false live status.

Scope: existing uncommitted project work was preserved. Plan extensions for
EChart legend lifecycle, linked community count assertion and coordinator
fixture synchronization were explained before editing. No other out-of-plan
edits, secret changes, publishing or external-project edits occurred. SECRETS
needed no update. Strength grading remains unimplemented as requested;
exploratory local statistics artifacts are separate from application rules.

## 2026-11-02 validated-cycle shortcut page position

- Removed the automatic page scroll from MarketWorkspace.openValidatedCycle.
  Clicking a dynamic validated-strategy card still selects the account and
  resets its chart to the latest 128 sessions without scrolling to the chart.
- Other strategy actions, calculations, persistence and existing changes remain
  unchanged. This short UI action needs no checkpoint or memory controls.
- Verification: npm test passed (typecheck, 455 unit tests, production build,
  and 4 rendered/route tests); git diff --check passed.


## 2026-10-31 validated-cycle volume backfill compatibility

- Reproduced the user's completed 1294-selection account failing history checks
  on 2026-10-27 volume. Canonical history permits a zero-volume observation to
  acquire published positive volume; validated account alignment rejected it.
- Accept only zero-to-positive volume enrichment with identical dates, OHLC and
  amount. Preserve all frozen account bars during replay/repair and return an
  anchored series for cycle continuation screening, retaining any earlier prefix.
  Existing positive-volume corrections, price changes, missing dates, adjustment
  changes and incompatible models still stop continuation.
- History errors now expose the first affected date and localized field on both
  pages. No account/task/cache deletion, model/protocol change or new source.
  Existing bounded atomic persistence remains; this short alignment needs no
  separate progress checkpoint or additional retained state.
- Focused validation: 18 account/preview/store tests pass, including volume
  backfill, frozen-input/report preservation, repair, prefixes and strict errors.
- Full npm test passes 455 tests, typecheck, production build and 4 rendered
  checks. Core/test/locale ESLint and diff whitespace checks pass; both workspace
  files retain the same 5 errors/5 warnings verified against HEAD. Live Continue
  passes the original volume mismatch and starts the incremental 2026-10-30
  screening job with its durable checkpoint; no full-history restart.


## 2026-10-27 Git handoff

- User requests committing and pushing the completed changes on existing branch
  codex/screening-cache-performance to its origin tracking branch, without a new
  branch or force push. Include application/library changes, tests, project docs
  and top-level overlay research source/design files.
- Exclude raw market inputs, generated research data/results, output runtime logs,
  browser artifacts and local state. Preserve these locally. Selected files pass
  whitespace validation and high-confidence secret-pattern review; latest full
  npm test passed453 tests, build and4 rendered checks before this handoff.

## 2026-10-27 all saved-strategy shortcut128-session viewport

- User extends128-session default to ordinary shortcut strategies, not only
  dynamic validated accounts. Existing saved-recent replay already uses the
  shared SAVED_BACKTEST_ROLLING_SESSIONS=128; its chart focus was null and fell
  back to the generic60-bar chart default. Bind saved-recent focus to the same
  appliedChartWindows range used for replay, without changing strategy/cost data.
- Each openSavedBacktest increments a view-only savedChartOpenRevision in its
  chart reset key so reopening the same row restores128 sessions after manual
  zoom. Dynamic shortcuts retain their existing128-session reset. Unrelated
  workspace charts and clean instrument-group opening remain unchanged.
- Full bars and markers stay available; fewer than128 observations show all
  available data. Added weekday-gap/short-history focus regression and rendered
  source checks for saved range/reset wiring. No API/storage/schema migration.
- Optional isolated browser smoke script is under output/all-shortcut-128-browser.js;
  helper/browser launch was policy-blocked, so that smoke was not executed.
- Verification:27 focused chart tests, final typecheck and whitespace checks pass.
  Full npm test passes453 tests, production build and4 rendered checks, including
  ordinary saved-shortcut focus/reset wiring. Unrelated worktree changes preserved.

## 2026-10-27 allocation marker action correction

- User flags2020-06-25 and2020-07-01 as consecutive clearing labels. Frozen v8
  report confirms first fill100%->30%, second29.879988%->0%; no duplicate execution.
  trade-markers.ts incorrectly let component long-exit override actual allocation.
- Allocation markers now classify open/increase/reduce/close by portfolio state,
  retain component signals as provenance, and skip unchanged strategy allocations.
  Range-end/carry and native short-buy/short-sell marker support remain. PriceChart
  accepts optional increase/reduce locale labels and workspace supplies them;
  existing callers without them keep backward-compatible short-label fallbacks.
- No account, model, signal priority, execution timing, fees, history or returns
  changed. Existing saved reports immediately use corrected render-time markers;
  no migration/re-screen/cache invalidation. v8 frozen total remains440.980703%.
- Added allocation-marker-actions.test.ts for the exact date pair, misleading
  component names, partial increases/reductions, no-ops and range-end preservation.
  Updated two old allocation-action assertions in analysis.test.ts to the new
  portfolio labels; original signal provenance assertions are retained.
- Verification: full npm test passes452 tests, typecheck, production build and4
  rendered checks. Final focused date-pair test also checks cycle-chart group
  consistency; targeted ESLint and diff whitespace checks pass. Replayed frozen
  v8 audit confirms440.980703% and the corrected reduce/close/close actions for
  June25/July1/July10. Audit artifacts are under output/audit-2020-markers.*.

## 2026-10-27 shared rule synchronization and shortcut presentation

- User explicitly requests synchronization, superseding the earlier preview-only
  boundary. Shared useValidatedCycles now upgrades dynamic accounts to current
  overlay rules from either page. It reuses cached preview or one cancellable
  worker, then atomically promotes model/settings/report together. No re-screen,
  date/cost/native-winner change or static saved-plan migration.
- promoteValidatedCycleProfile keeps one ruleBackup with prior settings/report/
  revision/time. Store CAS requires an existing account and advances revision
  once. Failed writes leave old record intact; stale/duplicate work cannot overwrite
  newer history or recreate removed accounts. Pending native snapshots survive;
  subsequent research append uses v8 and retains the backup. Backup is bounded,
  not recursively nested. A completed upgrade clears obsolete preview metadata.
- Both pages read the identical account.report. Removed separate cycle-page worker
  and preview-only cache write to avoid split views or duplicate calculation.
  Shortcut shows synchronization status and is disabled until promotion succeeds;
  failures retain the old version and expose retry guidance. Start/resume waits
  for synchronization; local data hydration still does not await shortcut API.
- Removed the entire research chart validation banner and its unused locale copy
  per user request, including the exit button. Shortcut version remains visible.
  Each validated-shortcut click advances only a chart-open revision so an earlier
  manual zoom resets to the latest128 sessions. Full bars/signals remain stored.
- Isolated browser: upgrade from research page9220ms, subsequent cycle open2126ms;
  both show v8/440.980703% on frozen2000 ending2026-10-26, with v7/393.143023%
  backed up. Full6566 bars retained; first and repeated open show128 bars after
  manually expanding to3283. No banner. User storage untouched by smoke test.
  Screenshots: output/cycle-rule-sync-research.png and -validation.png.
- Verification: full npm test passes450 tests, typecheck, production build and4
  rendered checks. Five focused preview/store tests cover backup, atomic failure,
  concurrent/stale/idempotent promotion, missing-account protection and v8 append.
  Final targeted lint and diff whitespace checks pass. Browser confirms actual
  viewport/complete report equality, not only source labels. Temporary fixture
  helper and isolated browser were closed; unrelated worktree changes preserved.

## 2026-10-27 fast cycle restore and current-rule preview

- Removed initial Promise.all coupling between local validation task restoration
  and the static saved-backtest API. Form renders immediately; local task/profile
  supplies instrument even if the shortcut request hangs or fails. Background
  shortcut refresh has a10-second bound and cannot block existing reports.
- Both pages retain the same validated account store/hook. Added hook readiness
  prevents redundant reconstruction while the saved report is hydrating. With no
  remaining task, an existing profile opens even if its period differs from128.
- User requests current v8 execution display rather than archived v7 return.
  Added pure validated-cycle-preview, separate worker client/worker and optional
  per-account derived preview cache. Current overlay replays original snapshots,
  original start/costs and explicit decision calendar; no re-screen or ledger edit.
  Stats and arrows use the same current report and display its rule version.
- Cache key includes account revision, model/conflict policy, period/account key,
  range and costs/overlay. Atomic metadata-only writes check the latest identity;
  stale worker results cannot overwrite a newer account. Confirmed report,
  settings, selections and account revision remain unchanged. One preview/profile,
  at most32 profiles; one cancellable worker,10000-bar/snapshot bound,120s timeout.
- Cycle chart uses content panning: rightward mouse movement moves candles right
  and reveals earlier dates. Slider still advances dates when dragged right.
- Isolated browser with a hanging shortcut API: form336ms, first v7-to-v8 replay
  9042ms, cached report with HTTP503941ms. Frozen2000 ending2026-10-26 changes
  393.1430225% to440.9807031%; archived profile remains393.14%. User storage untouched.
  Screenshot and smoke scripts are local output/cycle-fast-open* artifacts.
- Verification: full npm test rerun passes448 tests, typecheck, production build
  and4 rendered checks. Final focused30 tests additionally cover worker completion,
  abort/invalid replies, cache race/immutability and pan directions;4 frozen research
  integration tests pass. Current typecheck/build/rendered checks and targeted
  lint on new preview modules, store, components and tests pass. One pre-existing
  coordinator stall/restart timing assertion failed in the first full run, then
  passed isolated and in the full rerun. Existing workspace lint retains4
  set-state-in-effect errors and2 dependency warnings; unrelated cleanup excluded.
  Isolated browser/helper stopped; original user storage and unrelated changes retained.

## 2026-10-27 RSI10 first overbought pullback research

- Research only on current v8 frozen2000 ending2026-10-26. Strict crossing above
  70 arms one first decline; rearm only on another threshold crossing. Compared
  RSI decline, closing-price decline and cross-back, thresholds65/70/75, market
  versus held scope and three priorities:54 variants plus baseline.
- First decline guarded is target-identical440.98/99.85/DD10.88; no-signal force
  320.88/88.63/DD14.82; risk-first force276.89/72.56/DD14.82. Cross-back guarded
  402.97/99.85/DD10.88. No variant improves both return windows or reduces maximum
  drawdown.
- Next-open sensitivity and event omissions also fail promotion. Guarded first
  decline has50 requests without marginal liquidation; force adds24/39 exits.
  RSI_FIRST_PULLBACK_DESIGN/RESULTS and rsi-first-pullback.ts/test link all results.
- Five focused tests, typecheck and targeted ESLint pass. Output is atomic,
  bounded55-row deterministic rerun, source/code-hashed; no new long-running job.
  Production v8, saved accounts, caches and existing research artifacts unchanged.

## 2026-10-27 adopted RSI shape overlay v8

- User adopted E plus the guarded four-decreasing-high exit with Wilder RSI10
  strictly below35. Default overlay is v8; archived ATR v7 remains available.
- E runs only after existing entries/recovery fail: flat/no native signal/no
  pending request, WMA7 nondecreasing, higher low and close above previous high,
  preceding5 RSI7 observations include <=25 and RSI7 rises today. Latest tied
  minimum close in preceding10 market bars must be >=9% below the maximum close
  in10 bars preceding that low. This low is not restricted to the flat episode.
- Shape clearing submits an ordinary reduction, retaining hold7/SMA11/WMA7
  protection. Native buy requests, including intrabar orders, veto/cancel it.
  Hard early-stop and ATR exits retain priority; E cannot override partial recovery.
- Frozen2000 ending2026-10-26 production targets exactly match adopted research:
  440.980703% total,99.849016% final500,10.875317% drawdown. Ordinary next-open
  replay gives465.362959%,106.913333%,9.442832%. These are different execution
  conventions, not interchangeable reports. Final500 event concentration persists.
- Existing saved models/dynamic validated accounts are not rewritten. Shortcut
  labels show stored rule version. Research baseline imports explicitly pin v7;
  new v8 integration tests compare full targets, economics and actual cycle report.
- Cache identity naturally includes v8 model; no engine protocol/schema bump,
  checkpoint deletion, external data refresh or validation-history migration.
- Verification: full npm test passed typecheck,447 unit/integration tests,
  production build and4 rendered-page checks.21 research tests passed including
  full target parity and actual cycle-report economics; targeted ESLint and
  git diff --check passed. Existing unrelated worktree changes were preserved.

## 2026-10-27 RSI7..20 thresholds and lookbacks

- Research-only optional per-side RSI settings and shared period cache in
  shape-priority.ts; legacy defaults preserved. RSI_PARAMETER_DESIGN/RESULTS,
  rsi-parameter.ts/test and rsi-parameter-audit.ts document/reproduce the study.
-28621 single configurations plus64 distinct-path-shortlisted combinations,
  5104 paths;85 double-improving rows represent17 paths, with3 tested combinations
  also reducing close-proxy drawdown. Frozen2000 ending2026-10-26 unchanged.
- Entry E: decline9%, higher low/previous-high break, native-flat/no-signal/WMA
  gates, recent5-sessionRSI7<=25 and rising today.427.68%/99.85%/DD10.88%.
  RSI14<=35/look5 can reproduce the same path; short RSI is not uniquely optimal.
- E plus four-high guarded exitRSI10<35:440.98%/99.85%/DD10.88%. E plus
  no-signal four-high forceRSI14<40:409.32%/99.85%/DD9.23%. Other triple
  candidates415.02%/99.85%/DD10.10% and410.63%/99.85%/DD10.01%.
- Positive final500 results depend on2026-07-31 shape entry; omitting it reduces
  final500 to94.01%, below baseline98.14%. First1500-only winner also fails
  final500. Matched neighboring settings and next-open sensitivity audited;
  no automatic production promotion or validated-account update.
- Fifteen focused tests, typecheck, targeted ESLint,193 RSI14 legacy paths and
  v7 anchor parity pass. Chunk/manifest resume reuses28621+64 rows; floating-point
  shortlist ties use1e-9 tolerance. Old identities/checkpoints preserved. Results
  and audit under output/rsi-parameter; atomic state under data/rsi-parameter/.

## 2026-10-27 descending OHLC3..6 extension

- User extends the added exit to3..6 sessions of open/close/high/low.193 policies
  (16 shapes x3 priorities x4 RSI filters plus baseline),138 target paths; no
  strict improvement in both close-proxy full2000 and final500 returns.
- Research-only optional descending metadata in shape-priority.ts preserves
  existing menu/behavior. New descending-sequence.ts/test and DESIGN/RESULTS use
  frozen2000 ending2026-10-26. No production rule/account/engine change.
- Four descending highs plus fallingRSI:303.01%/85.82%/DD8.56%, versus baseline
  393.14%/98.14%/DD10.88%. Next-open matching comparison loses that DD advantage.
- Five descending opens plus prior14-sessionRSI>=70 and falling today gives
  394.43%/98.14%/DD10.88%. Only new exit2023-07-07; omitting it delays the rolling
  trigger to2023-07-10 and lowers full return391.39%. Next-open result397.70%
  versus401.61% baseline. No production promotion on this single-episode result.
- Nine focused tests, typecheck, targeted ESLint and24 legacy-path parity checks
  pass. Resume verified all193 committed rows with identical results. State in
  data/descending-sequence/<identity>/; outputs in output/descending-sequence/.

## 2026-10-27 shape priority and RSI experiment

- Research-only SHAPE_PRIORITY_DESIGN/RESULTS and shape-priority.ts/test reuse
  frozen2000 sessions ending2026-10-26, v7 baseline393.14%/final50098.14%/DD10.88%.
  Tested829 configurations, including threshold5..10 four-close breakouts,
  priorities, WMA/scope controls, descending opens/highs, low breaks and RSI.
  No candidate improves both close-proxy returns. Production remains unchanged.
- Seven-date max5 replacement misses2023-12-15 entry until2024-01-31 (29 sessions).
  Its full return351.27%, final500 unchanged. Four-close breakout is already true
  on the missed date, but the qualifying prior decline never exceeds3.9187%
  across the gap;5..10% entries do not repair it. Not a full max5 rescreen.
- Primary5% entry306.24%/72.48%/DD13.11%; four-open risk-force exit
  216.91%/65.99%/DD10.96%. FallingRSI improves the latter drawdown to10.64%
  but returns only272.70%/74.80%. Higher-low9% candidate391.62%/86.19% is
  execution-sensitive: next-open430.76%/99.44% but DD11.93% versus baseline9.44%.
- Off-policy exact production/anchor parity and seven max5 signal regenerations
  pass. Six focused boundary/priority/causality tests pass; typecheck and targeted
  ESLint pass. Identity-versioned atomic checkpoints preserve earlier runs; same
  command resume verified. Outputs under research/nikkei-overlay-stability/output/
  shape-priority; no browser account, engine queue, raw input or rule modified.

## 2026-10-27 dynamic validated-cycle shortcuts

- Added an independent canonical instrument/window registry for completed Nikkei
  daily validation. The actual 2000-session, 1294-selection account ending
  2026-10-27 now renders as the 10-day validated shortcut, with original start
  2018-08-10, return393.14% and current target0%. Verified both pages and clicking
  the shortcut displays full-history rebalance markers on the research chart.
- Follow-up: place each dynamic shortcut inside its corresponding instrument
  group, opening that group on first hydration. The chart initially focuses on
  the latest128 sessions; full bars and all historical markers remain available.
- Research ordinary/saved-shortcut batch single-window screening can extend the
  actual winner onto this same account, without changing screening ranking or
  original execution costs/overlay. Pending daily candles replace one provisional
  candidate; completed history is immutable and repeats do not duplicate fills.
- Gaps block append with missing dates and a validation-page link. Validation
  repair reuses frozen selections, anchors the original account start and queues
  only missing scheduled decisions. No invented intermediate winners or static
  last-plan substitution. Clearing the latest task does not delete these profiles.
- Bounded IndexedDB whole-profile writes use CAS/retry, reload restoration,
  local/cross-tab notifications and explicit errors. No protocol, server schema,
  source fetcher, overlay rule or optimizer change. Existing worktree changes and
  completed engine results remain intact. Screenshot: output/validated-cycle-shortcut.jpg.
- Focused13 tests pass, including atomic concurrent writes, storage-failure retry,
  gap rejection, repair, same-day replacement and close boundary. Typecheck passes;
  targeted ESLint passes. Full npm test passes typecheck,437 unit tests, production
  build and4 rendered tests. git diff --check passes. The first full run exposed
  a source-contract focusRange assertion; retained that assertion and routed the
  new128-session focus through the existing appliedChartFocusRange binding.
  Browser reload restores the shortcut; final screenshot verifies its placement
  below Nikkei and the default128-session chart. No test assertion was removed.

## 2026-10-27 cycle queue submission recovery

- Reproduced generic submission failure on the actual2000-session1294-unit
  task. Application and relay health/protocol were compatible; durable queue
  already contained1291 completed results and3 unfinished units.
- All client batch uploads now use sequential64-unit chunks. Per-chunk
  acknowledgements persist queued IDs immediately for retries/pause recovery.
  Coordinator cleanup runs once per batch rather than per unit. Resubmitted
  cancelled jobs reconcile an existing completed result before starting a child;
  explicit cancellation semantics and protocol/endpoints remain unchanged.
- LocalScreeningEngineSubmissionError preserves HTTP status and bounded server
  detail; cycle workspace renders a localized actionable error. No new numeric
  protocol literal or version bump. Completed result/queue/checkpoint data is
  preserved; no manual data cleanup or strategy-rule change.
- Focused34 linked client/coordinator/launcher/child tests pass. Full npm test
  passes typecheck,424 unit tests, build and4 rendered tests. Latest per-chunk
  persistence/abort changes additionally pass typecheck and all4 client tests.
- Actual1294-job resubmission accepted21 chunks in2.557s with exact job IDs.
  Restarted only the verified project relay and its3 scoped checkpointed
  children; durable recovery resumes the remaining units. Application health
  restored at port3000; relay health remains compatible at3001. Original Edge
  tab disconnected/closed, so final user-side report collection needs reopening
  strategy-validation and Continue. Existing unrelated changes are untouched.

## 2026-10-27 six-leg versus same-date five-leg audit

- Research-only SIX_VS_FIVE_DESIGN and six-vs-five.ts/test isolate the seven
  six-leg winners. Original jobs retain winner-only results, so rerun exactly
  those seven prefixes with maxCombinationStrategies5 and unchanged requests.
- Retain the overall max5 winner separately from the best exactly5 plan;
  compare ordered two-bar intents and final v7 targets from the same actual
  baseline pre-decision account. Do not conflate equal targets with identical
  pending state or future paths. Two intent/count unit tests pass; initial
  typecheck passes. Completion results will be recorded after all seven jobs.
- Completed-job progress commits atomically to research/nikkei-overlay-stability/
  data/six-vs-five/rows.json. Run the same six-vs-five.ts command to resume an
  identity-compatible ordered prefix; output/six-vs-five/summary.json is final.
  Preserve inputs, active application queues and all prior research outputs.

## 2026-10-27 selected combination-count audit

- Verified the frozen full-screen source and bars hashes,1293 selections and
  2000 plan dates. Active-leg counts1..6 by selection:410,727,52,62,35,7;
  by date:659,1102,92,84,55,8. Mean1.899;4..6 occupy7.35% of dates.
- Final500 date counts165,274,36,14,10,1; higher-order share5%. These are
  selected-plan durations, not invested dates or return attribution.
- User defines old3x3 as max3 legs /3 parameter finalists per family. Do not
  substitute the different quick-screen archive. Current default/full source
  has max6 and result model7 with up to6 family finalists; existing ten-session
  max3 archive covers only48 selections under model5, not matched2000 history.
- No claim of improved returns is supported by counts alone. Preserve missing
  lower-order alternatives rather than filtering winner-only records. Report
  and a matched2x2 search design: research/nikkei-overlay-stability/output/
  COMBINATION_COUNTS.md. Read-only analysis plus documentation only; no new
  screening job, production change, source refresh or cache deletion.

## 2026-10-27 user-adopted priorATR2 risk exit v7

- User explicitly adopts close<EMA7 and yesterday-close minus today-close >=
  2*previous WilderATR14. Default v7 adds the six-exit research candidate;
  archived v6 retains its exact constant/options and target behavior.
- Risk exits bypass native holding/trend protections and ordinary signals.
  Native4% early stop retains priority on simultaneous triggers, with existing
  wait5/recovery. ATR-only exit clears pending/entry/supplement/recovery state,
  resets flat history, adds no wait or automatic recovery, and permits normal
  entrances from the next bar. Fresh same-day entries are not shock-exited.
- Shared controls now separate entry/increase and reduction/exit, with concise
  priority and previousATR14/close-difference/execution definitions in zh-CN.
- Frozen2000-bar v7 target and next-open return parity passes; archived v5/v6
  parity also passes. Research concentration/unchanged final500 caveats remain.
  Full npm test passes: typecheck,421 unit tests, production build and4 rendered
  tests. All175 research tests pass separately. Diff whitespace validation is
  clean. The new fresh-entry fixture was corrected to actually be belowEMA7
  before the successful full rerun; no production assertion was bypassed.
- Contribution-study v6 cases now explicitly import archived v6 options,
  preventing their labels from silently drifting with the default. Existing
  checkpoints/reports are preserved; incompatible code hashes remain rejected.
  Existing unrelated worktree changes remain intact.

## 2026-10-27 earlier-risk exit robustness validation

- Completed research-only RISK_EXIT_VALIDATION_DESIGN and risk-exit-validation.ts/test:
  292 cases across the four frozen models, 52 distinct paths, 20 exact prior
  anchor matches. No case increases both full and final500 returns with
  no-worse full drawdown. Production remains unchanged.
- Current EMA3 loss4% through ages7..15 has one identical extra exit and
  396.0757/98.1439/DD10.9044 versus baseline388.5473/98.1439/DD12.0187.
  Threshold4.5% at age10 duplicates it; this is one-event concentration,
  not independent robustness. Omitting additional exits during2022-12-20
  through2023-02-13 exactly restores the baseline target path.
- ATR2 produces393.1430/98.1439/DD10.8753, but omitting that episode
  gives385.6591/98.1439/DD12.0187. ATR1.75/2.25/2.5 lose full return;
  OR/AND combinations duplicate ATR2/loss4% anchors respectively.
- First1500-only return selection with a no-worse development-DD constraint
  chooses ATR1.75 for EMA3. Deployment only at the final500 boundary, inheriting
  baseline account state, returns88.4510 versus98.1439, with equal DD8.2462.
  This repeatedly inspected history is not unseen out-of-sample evidence.
- Five new tests and the combined184 research/rebound tests pass; typecheck
  passes. Exact292-row checkpoint resume verified. Reports and selected ledgers
  are under research/nikkei-overlay-stability/output/risk-exit-validation/.

## 2026-10-27 original-sell priority and independent earlier-risk exits

- Research-only EXIT_PRIORITY_DESIGN and exit-priority-study.ts/test freeze212
  cases:four specified models,26 methods, wait0/5 plus unchanged controls.
  Separate actual pending original-zero priority gates from independent trend/
  priorATR shock/extended entry-loss exits. Preserve first pending request,
  original-buy cancellation, native stops and one real inherited account.
  New exits clear pending/holding/entry/recovery state and reset flat history;
  no new automatic recovery. Main program, entries and data remain unchanged.
- Baseline EMA3 pending-zero held days600:hold7 guard103,SMA guard511,WMA491,
  overlapping, not request counts or independently harmful delays. No tested
  original-zero-sell priority method improves total return on any model.
  Immediate release EMA3 gives96.9876%/final50030.5259%/DD14.6458%; WMA-negative
  priority163.9656%/31.2566%/18.0616%. Do not remove ordinary protection by count.
- Extending existing4% entry-loss protection through age10,wait0, adds only one
  exit per model and yields native390.1380%/95.5087%/DD10.9044%, turn4 443.9578%
  /86.1901%/13.1082%, RSI446.6330%/99.8490%/10.9044%, EMA3 396.0757%/98.1439%
  /10.9044%. Unlike price-peak exits, full return improves without final500 loss,
  but final500 is unchanged, so strict dual-return goal remains unmet.
- Close<EMA7 plus daily decline>=2*prior completed WilderATR14,wait0, yields
  EMA3 393.1430%/98.1439%/DD10.8753%,6 exits; native387.2404%/95.5087%/10.8753%,
  RSI443.4014%/99.8490%/10.8753%. LowerDD/no-worse-both cases7 across models,
  but strict full/final500 improvement/no-worseDD cases0. All212 yield182 paths.
- Narrow-risk audit exit-priority-audit.ts confirms common EMA3 entry2022-12-09;
  extra age10 exit2022-12-20 at age7, close loss4.7775%, no pending original zero
  request. Risk window had expired. Changed account reenters2023-01-17; baseline
  ultimately exits2023-02-13. These diverged paths are not additive trade alpha.
  ATR2 includes that same event plus five others. Final500 targets for both
  candidates exactly match baseline. No postJuly21 gain. One-event concentration
  and repeatedly searched history preclude robust deployment claims.
- Next-open EMA3 baseline395.1418%/97.4190%/DD9.5006%, age10 400.2211%/97.4190%
  /DD9.5006% (DD advantage gone), ATR2 401.6104%/97.4190%/DD9.4428% (tiny gain).
  Age10/ATR2 doubled-cost total366.8121%/363.5885% versus360.1876% baseline.
  First1500-only native/EMA3 selector chooses ATR1.5 and fails final500; do not
  present selected historical candidates as unseen chronological validation.
- Main atomic20-case data/exit-priority/grid.json verifies212-row resume; separate
  output/exit-priority holds full scalar menu, selected ledgers/blocked days,
  sensitivities and COMPARISON. output/exit-priority-audit preserves finite
  event concentration/tail parity. All10 new tests/all179 related tests plus
  typecheck pass. Full npm test not rerun for this research-only task. No raw
  deletion, external fetch, protocol or production/default edits.

## 2026-10-27 direct wheel zoom and Bollinger/MA coexistence

- User requests direct research-chart wheel zoom without Ctrl. Shared inside
  dataZoom now sets zoomOnMouseWheel=true; slider, pan, linked axes and limits
  remain unchanged. Localized hover guidance no longer mentions Ctrl. This
  supersedes the earlier modifier-gated interaction note, not market/history data.
- User also requests EMA/WMA to follow SMA dashed styling during Bollinger
  coexistence. Shared indicatorLine applies the same dashed style to SMA/EMA/WMA
  only while Bollinger is visible; removing it restores solid lines. Preserve
  all colors, values, parameters, equal-period collapse and indicator preferences.
  Bollinger and DEMA remain unchanged. No strategy/data/overlay-rule changes.
- Chart tests cover all three MA families, equal/different periods, unchanged
  values and DEMA, modifier-free wheel configuration and synchronized locale.
  All26 focused chart tests pass. Full npm test passes typecheck,415 unit tests,
  production build and4 rendered-route tests. Nonfatal plugin-timing/chunk-size
  build notices remain. Linked feature/architecture/function/pattern/debugging
  documentation updated; unrelated worktree changes preserved.

## 2026-10-27 rolling5..20/X2..6 peak comparison

- User narrows thresholds to2/3/4/5/6% and requests every integer held-close
  peak window5..20 on the same native v5/turn4/RSI/EMA3 models. Retain wait0/5
  separately. PEAK_WINDOW_DESIGN and peak-window-study.ts/test declare644 cases,
  188 target paths. All640 additions trigger. No total/final500 improvements;
  12 cases lower fullDD at lower returns. No triple-goal case. All first1500-
  only choices are unchanged baselines. Main program/defaults unchanged.
- Highest full-return active policies choose rolling6/X6%/wait0: native349.3250%
  /final50089.4100%/DD10.9044%, turn4 384.4642%/80.3821%/13.1082%, RSI401.1157%
  /93.6149%/10.9044%, EMA3 354.7683%/91.9630%/10.9044%. EMA3 window7 ties6.
  Shorter windows can lower DD, unlike the previous episode/20-day scan, but
  still lose return. Do not carry forward the older no-DD-improvement claim
  to this expanded window domain.
- EMA3 highest-full wait0 selections by X:2%/N5 full152.7664%,3%/N6 259.3579%,
  4%/N5-or6 302.1911%,5%/N5 346.9426%,6%/N6-or7 354.7683%. Baseline388.5473%.
  Lowest close-proxy DD atN5/X2%/wait5 costs full144.3321%,final50023.3491%
  forDD10.1242%. These are retrospective selections, not validated optima.
- EMA3 N6/X6% loses33.7790 full-return pp and6.1809 final500 pp for1.1142pp
  lower close-proxy DD. Next-open sensitivity gives370.0600%/90.8489%/DD9.5006%
  versus395.1418%/97.4190%/DD9.5006%: DD advantage disappears. Doubled-cost
  selected returns also remain lower. Do not recommend production adoption.
- Shared PeakPolicy.window type alone widened from0|20 to number; no runtime
  account logic changed. Preserve old164-row state/output; its source hash
  checks correctly reject changed-code resume. New44 baseline/rolling20 target
  hashes exactly match old frozen results. Separate atomic20-case
  data/peak-window/grid.json resumes all644 rows; output/peak-window retains
  all scalar cases, full GRID, selected ledgers/sensitivities and COMPARISON.
- Four new tests and all169 related tests plus typecheck pass. No product code,
  new data fetch, raw cleanup or protocol changes. Full npm test not rerun for
  this research-only extension.

## 2026-10-27 additive peak liquidation on four specified models

- User corrected scope to four unique historical models: native v5, unfiltered
  turn4, RSI35-to40 turn4 and adopted daily4-ema3. Do not use the contribution
  study's raw/fixed/overlay-only controls. PEAK_LIQUIDATION_DESIGN and
  peak-liquidation-study.ts/test freeze164 cases:4 unchanged controls plus
  40/model from episode/rolling20 held-close peaks, thresholds2/3/4/5/6/7/8/10/
  12/15%, and wait0/5. No pre-entry highs, profit prerequisite or new recovery.
- Actual forced exits bypass hold protection and clear pending sells/entry/
  recovery state in the same inherited account; causal flat boundary resets.
  Wait0 permits native entries next bar, wait5 on sixth subsequent bar. Keep
  native early4% stops/recovery unchanged. Main Nikkei-close proxy/costs/data
  remain frozen; no intraday threshold fill or shadow-target masking.
- All164 cases complete,57 distinct target paths. Each model has28 actually
  affected policies, all lower full return, and12 inactive10/12/15% policies.
  No tested addition improves full return, final500 return or full/final500 DD.
  First1500-only selection also chooses unchanged baseline for every model.
- Episode6%/wait0 results full/final500/DD: native338.1578/89.4100/12.3376;
  turn4 372.4227/80.3821/13.1082; RSI388.6604/93.6149/12.3376;
  ema3 343.4649/91.9630/12.3376. Original values respectively382.6997/95.5087/
  12.0187,435.7026/86.1901/13.1082,438.3372/99.8490/10.9044,388.5473/98.1439/
  12.0187. Best actually affected cases use8%/wait0 and still lower total:
  359.5582,388.7315,412.5285,365.1255. Wider10/12/15% produce no new exits.
- Some recent-period returns improve, not the overall objective. Ema3
  episode6%/wait5 improves recent-1.8093% to1.0461% but full298.2945%,
  final50069.5019%, DD17.3409%. Do not report only the recent gain. Ema3
  episode6%/wait0 cuts2026-06-08 and reentersJune12 at a3.1167% higher close;
  illustrates changed reentry paths, not additive attribution of all lost profit.
- Supplementary peak-liquidation-audit.ts/outputs show fixed4/6/8% cases,
  exact selected target hashes/cut dates and matched next-open/double costs;
  the6% examples remain lower return than corresponding controls. It does not
  change the frozen grid or add new policies. All7 new tests/all165 related
  tests and typecheck pass; same-command resume reuses all164 scalar rows.
- Atomic20-case state under data/peak-liquidation/grid.json rejects source/code/
  design/order drift, with bounded memory/interruption recovery. Separate
  output/peak-liquidation and output/peak-liquidation-audit retain all cases and
  selected ledgers. No market fetch, raw deletion, main-program/default change
  or automatic adoption. Full npm test not rerun for this research-only task.

## 2026-10-27 actual entry/liquidation source shares

- Research-only signal-share-study.ts/test and SIGNAL_SHARE_DESIGN replay the
  exact frozen v6 account. Assert every2000 before/after target against both
  production SmaPositionOverlay and prior contribution ledger. Count actual
  flat->held and held->flat transitions, not raw signals or partial trades.
- Full57 entries: original20(35.0877%), EMA7/SMA20 turn30(52.6316%), bullish
  engulf4(7.0175%), new rebound3(5.2632%). Combined rule entrances37(64.9123%).
  No separately classified stop-recovery entry occurs on this path. Full57
  liquidations: original same-day7(12.2807%), original pending zero request
  deferred49(85.9649%), independent rule stop1(1.7544%,2022-02-24). Original
  intentions therefore originate56/57(98.2456%) full exits. Deferred exits are
  joint strategy intention/rule timing, not independent moving-average sells.
- First still-pending zero request persists across repetitions; fresh buys and
  stops cancel it. Deferred delays median5, mean6.7143, range1..20 sessions.
  Five delayed exits also have original signals on execution day; counting only
  signal presence would misattribute44 delayed releases as independent rules.
  Forty-five full exits occur without original signals that day:44 delayed
  original releases plus one actual stop. Do not conflate presence with origin.
- Final500:10 entries, original2(20%), EMA6(60%), engulf1(10%), rebound1(10%);
  11 exits, original-immediate1(9.0909%), deferred10(90.9091%), no rule stops.
  One inherited position explains10 versus11; no boundary trades fabricated.
  PostJuly21:one EMA-rule entry and one immediate original exit. Full126
  changes reconcile57 entries+57 liquidations+4 partial adds+8 partial reductions.
- Pairing closed episodes: all20 original entries exit on original intentions;
  among37 rule entries,36 also exit on original intentions and only one stops.
  Entry counts are not profit shares, and the frozen path is not prospective
  validation. No rescreening, parameter changes, new data or product edits.
- Separate atomic output/signal-share summary/events/report retain dated
  request origins and percentages; short bounded replay requires no checkpoint.
  Five new tests and all158 related tests plus typecheck pass. Full npm test
  not rerun for this research-only task; prior application checks remain intact.

## 2026-10-27 screening versus overlay contribution

- Research only: contribution-study.ts/test and CONTRIBUTION_DESIGN compare nine
  frozen-source inherited-account cases. Keep the same1293 decision dates,
  two-bar sequencing, fees,2000 sessions2018-08-09..2026-10-26 and final500 from
  2024-10-04. Fixed controls are the first observed winner (ROC29/pivot5/4,
  allocations30/70) and preset SMA10/30, not hindsight-best strategies.
- Dynamic frozen signals alone return33.3828%/final50033.0594%/DD33.6405%.
  Current v6 gives388.5473%/98.1439%/DD12.0187%. First fixed raw85.9455%/35.8150%,
  covered207.3937%/65.9328%; preset raw113.1680%/45.3968%, covered212.0616%/69.3768%.
  Under the same overlay, dynamic screening beats these fixed controls by
  176.4857..181.1536 full-return percentage points and28.7672..32.2111 final500
  points. Without overlay the frozen dynamic winners underperform both.
- Do not allocate388.55% into independent profits. Overlay's dynamic marginal
  effect355.1645pp versus98.8936..121.4482pp on fixed controls implies large
  interaction233.7163..256.2709pp. Report2x2 raw/covered effects and conditional
  symmetric percentage-point/log-wealth accounting, never universal contribution
  percentages. Winners are frozen, not reoptimized without overlays.
- Actual v6 has57 flat-to-held entries:20 with originals and37 without, including
  stop recovery. There are241 original-reduction request-days still above their
  requested target at that close,86 blocked/unreached increase-days,1074/2000
  days different from raw targets; actual fills270->126. Entry counts are not
  profit shares or independent trades. Overlay-only enters once and holds1977
  days:174.2529%/61.3134%, almost buy-hold175.0575%/61.3134%, because removing
  originals also removes ordinary sell requests. This is not an independent
  standalone exit strategy. Recent v6-1.8093% is worse than raw-0.0222%.
- Matching next-open/double-cost controls preserve the covered dynamic advantage.
  New rebound alone adds5.8476pp full/2.6352pp final500 over v5; do not confuse
  that small increment with the total overlay effect. Product remains unchanged.
- Atomic64-row fixed-signal caches under data/contribution/signals.json validate
  source/code/control/index identities; both1293-row same-command resumes pass.
  Initial draft checkpoint is preserved as signals-initial-398d05c795ba.json;
  finalized type-safe diagnostics regenerated cache without rewriting identities.
  Outputs under output/contribution retain nine ledgers, source identities,
  sensitivities, summary and report. All153 related tests and typecheck pass;
  full npm test is not rerun for this research-only task.

## 2026-10-27 adopted daily4-ema3 candidate without RSI

- User explicitly selected388.55%/98.14%/DD12.02% daily4-ema3-baseline for
  production. New fixed v6 defaults add only its daily flat-account rebound
  exception; RSI/Bollinger are absent. Low uses preceding10 actual-flat closes,
  latest equal minimum; peak uses10 closes strictly before that low. Require
  decline5%, rebound4%, three strictly positiveEMA7 slopes, WMA7>=0 and
  close<=SMA20. No fresh turn needed. Native entry/recovery priority, original
  signal/pending reduction/cooldown vetoes, hold7 and all exits remain unchanged.
- Versioned shared controller/default hook automatically connects both pages,
  ordinary next-open execution and Nikkei completed-close proxy. V5 remains
  under ENGULF_POSITION_OVERLAY_MODEL/options; old plans are not migrated.
  Shared model membership separates saved parsing and cache/checkpoint identity.
  Completed old results remain historical; new calculations use v6. Do not
  silently relabel old ranked returns as new-model results.
  Nine localized rules and a second precise details section describe the extra
  entrance. No private data, source fetch, protocol change or unrelated cleanup.
- New tests/rebound-position-policy.test.ts covers ten production edge cases.
  research/nikkei-overlay-stability/rebound-integration.test.ts verifies source
  identities, every2000 target for both v5/v6,388.5472742% total,98.1439291%
  final500,12.0186696% fullDD and next-open parity. All148 combined production-
  rebound/research tests pass. Full npm test passes typecheck,414 unit tests,
  production build and all4 rendered-route tests; the previously flaky unchanged
  coordinator recovery test passes in this run. One additional native partial-
  recovery assertion was added during the full run and passes in the final148-
  test focused run. Nonfatal build chunk-size/plugin-timing notices remain.
- Pin prior v5 research parity callers/tests to archived options to prevent
  baseline drift. Existing data/checkpoints/output are preserved; their old
  implementation hashes intentionally reject changed-source resume. Do not
  erase state or rewrite stored hashes. These explicit pins and integration
  tests are linked changes, not new research or reoptimization.
- Historical weakness persists: only three added entries and final500 gain
  concentrated in April2025; postJuly21 remains-1.8093%. Adoption is user-selected,
  not a new claim of out-of-sample or future profitability. This section
  supersedes earlier no-adoption/current-v5 status notes, not historical data.

## 2026-10-27 RSI/Bollinger empty-account research

- Research only; native v5 defaults, indicators, exits and position sizes are
  unchanged. Reuse the frozen2000-session2018-08-09..2026-10-26 evaluation;
  final500 begins2024-10-04 and recent means after2026-07-21 close. No fetch.
- OSCILLATOR_ENTRY_DESIGN declares61 independent RSI14/Bollinger20/2 recovery
  entrances with fixed flat-history evidence, price scopes and confirmations.
  None strictly improves both native full382.6997% and final50095.5087%.
  Best RSI full392.3474% and band full389.6667% leave final500 unchanged.
- Separate OSCILLATOR_FILTER_DESIGN declares23 cases applying the same ten
  profiles only to two existing rebound branches. Best turn4-baseline-rsi35-40
  yields full438.3372%, final50099.8490%, fullDD10.9044%, final500DD7.4717%,
  recent+1.0461%. Unfiltered turn4 gives435.7026%/86.1901%/fullDD13.1082%.
  Preserve the native SMA20 entrance; its extra OR branch requires causal
  prior decline5%, rebound4%, preceding10 actual-flat-bar minimumRSI14<=35,
  currentRSI14>=40 and risingRSI, alongside a fresh positiveEMA7 turn and
  nonnegativeWMA7. Native signals, pending reductions and cooldown retain
  authority. No additions to existing holdings. RSI is not an oversold buy.
- Adding the Bollinger quarter-band AND condition yields identical targets;
  no incremental band benefit. There are3 native dual-goal cases but only2
  target paths, including the old EMA3 control; only RSI and its identical AND
  improve both corresponding unfiltered-control metrics. Do not inflate counts.
- Five added dates:2019-01-07,2022-10-04,2024-08-13,2025-04-10,2026-07-31.
  RemovingJuly31 lowers final500 to94.2015%, below native; removingApril2025
  actually improves performance. RecentDD7.4717% is worse than native3.3479%.
  First1500-only selection chooses unfiltered turn4, which fails final500.
  Threshold35 excludes a prior minimum35.453 on2024-09-19. Repeatedly searched
  history, sparse events and cutoff sensitivity preclude robust/deployable claims.
- Doubled-cost RSI full407.3916%/final50097.4848% versus native355.1344%/93.4666%;
  next-open428.5562%/106.9133% versus380.5897%/95.3107%. Common-final500-state
  fork reproduces99.8490%. Episode exclusions and one-date filter interventions
  are evaluator-only, nonadditive actual-account diagnostics, not trade alpha.
- Added oscillator entry/filter study files, filter audit and17 focused tests.
  Atomic identity-checked61/23-row checkpoints and all selected ledgers/reports
  are separate from prior studies. Same-command resumes verified61/23 reuse.
  All136 overlay research tests and typecheck pass. No product feature change;
  full npm test not rerun here. Its previously reproduced unrelated coordinator
  failure remains recorded below. No automatic adoption or cleanup.

## 2026-10-27 hard full/final500 return continuation

- User explicitly requires both total and final500 returns to improve. Freeze
  DUAL_RETURN_DESIGN's91 inherited-account cases: ten rebound entrances with
  confirmation variants, each with nine exits scoped only to actual new added
  episodes, plus unchanged native baseline. No segmentation, sizing, second
  adds, production changes or new market fetch. Original increases clear local
  tags; native stops/recovery retain original authority. Separate local exits
  clear recovery and wait five subsequent bars; all fills use observed closes.
- Initial91 finds16 dual-goal cases, only3 distinct qualifying paths. The
  smallest unchanged-exit case daily4-ema3-baseline and full2 equivalent yield
  full388.5473% versus382.6997%, final50098.1439% versus95.5087%, fullDD12.0187%
  and final500DD8.2462% unchanged. Candidate adds a daily empty-account fallback:
  decline5%, rebound4%, current close<=SMA20, three positiveEMA7 slopes and
  current nonnegativeWMA7, with all native vetoes. Low and pre-low peak remain
  causal. No new holding/exit parameters are needed for this candidate.
- Clarify weak evidence: only3 extra entries,2019-01-09,2022-06-29,2025-04-16.
  First1500 return146.5618% is slightly below146.8942%; first1500-only selector
  instead chooses turn4-baseline, whose final50086.1901% fails the hard goal.
  Candidate postJuly21 remains-1.8093%, identical to baseline; it does not solve
  the original recent recognition issue. RemovingApril16 removes all final500
  gain (one-session head start before nativeApril17 entry) and full return falls
  to382.0499%. RemovingJanuary2019 also breaks the full goal. Do not deploy.
- A separately frozen second stage removes the below-SMA20 restriction after
  confirmation:54 additions, with native control55-row state. Combined145 cases
  produce102 target paths, still16 goals/3 paths, all no-worse fullDD. No case
  improves full/final500/postJuly21 together. Keep the failing broader fallback
  and local exit comparisons; do not inflate16 correlated cases as validation.
- Doubled-cost candidate full360.1876%/final50096.0743% versus355.1344%/93.4666%;
  next-open395.1418%/97.4190% versus380.5897%/95.3107%. These sensitivities retain
  the historical dual improvement, not a guarantee for new data or real fills.
  Whole-account episode omissions preserve native entries and causal prefixes;
  their retrospective bounds are evaluator-only and impacts are nonadditive.
- New dual-return-study.ts/test, dual-return-extension.ts and two design files
  link atomic scalar91/55-row checkpoints under research data/dual-return{,-extension}
  to selected ledgers/reports under matching output directories. Both same-
  command resumes reuse all91/55 rows and reject identity/order drift. Bounds,
  SIGINT/SIGTERM/RSS checks and atomic10-case commits apply. Earlier sources,
  code, checkpoints and outputs remain unchanged. All69 related tests pass,
  including13 new tests, plus typecheck. Full npm test has404/405 unit passes:
  the unmodified coordinator recovery fixture fails at
  tests/screening-engine-coordinator.test.ts:264, expecting both intentional
  stall and unexpected-exit paths. Standalone coordinator rerun reproduces
  the same failure (5/6 pass). Do not claim full-suite success or modify that
  unrelated feature. Separate production build and all4 rendered-route tests
  pass; nonfatal chunk-size/plugin-timing notices remain.

## 2026-10-27 SMA20 substitutes and flat rebound exceptions

- User requests an SMA20 substitute/complement for actual empty accounts.
  Freeze20 cases in SMA20_FALLBACK_DESIGN, then separately disclose6 weaker
  decline-background audits. No segmentation, partial sizing, second adds,
  new exits or product changes. New sma20-fallback.ts reuses ResearchAccount
  through an isolated feature/context facade; all2000 baseline targets match
  production and positive holdings cannot be increased by the fallback.
- July31 andSeptember18 are solely-SMA20-blocked EMA turns, with price gaps
  -2.7702%/-0.1569%. EMA7 positive slope already implies close>EMA7, so using
  that gate simply removes the independent price filter. Turn-only EMA20,
  EMA14 and no-filter replacements give full256.695%/282.728%/269.650% versus
  baseline382.700%, with worse DD. A0.5% SMA20 tolerance also fails overall.
- Compare retaining SMA20 OR causal rebound2/3/4% at a fresh EMA7 turn with
  a separate daily fallback below SMA20/any missed entry, optionally requiring
  prior-high confirmation. Common background: preceding10 completed flat
  closes supply the latest minimum; preceding10 pre-low closes supply peak;
  require5% prior decline. Today/future excluded from the low, all original
  signals/pending reductions/cooldown veto entries, native entries take priority.
- Declared primary fallback-below-trend-x3 loses full return367.558%/DD13.108%.
  First1500-only selection and full-sample best both choose hybrid-x4:
  full435.703% versus382.700%; fullDD13.108% versus12.019%; recent1.046% versus
  -1.809%, but recentDD7.472% versus3.348%. First1500 improves187.718% versus
  146.894%, but final500 worsens86.190% versus95.509%. This is a candidate
  tradeoff, not a validated replacement. All20 fail the combined full return/
  no-worse-DD/recent objective. Double-cost and next-open results are recorded.
- Hybrid-x4 adds8 episodes; whole-account omission of any one leaves full
  return above baseline, unlike the earlier sparse sleeve candidate. Episode
  PnL is not causal alpha: omitting a losing stop can reduce later return by
  eliminating native recovery. Audit all baseline blocked turns individually.
  July31-only unlock gives recent1.046%; September18-only gives-2.802% with
  DD8.899%, despite8.713% favorable price excursion before exitingOctober15
  at about-1.011% net. Do not optimize entry recognition without exit outcomes.
- September's4.391% decline fails the fixed5% background. Six explicitly
  post-result3%-decline cases show X2 then captures it but worsens full return
  and recentDD; X3/4 targets/results remain unchanged. No claim that all
  SMA20-blocked turns should pass or that4% is universally optimal.
- New scripts/design/tests and output/sma20-fallback plus separate audit
  contain full daily ledgers, baseline flat intervals, causal low diagnostics,
  event counterfactuals, episode omissions and dated drawdowns. Finite20+6
  cases need no checkpoint; atomic per-case outputs and deterministic rerun,
  strict hashes, bounds and interruption checks apply. No fetch/raw deletion.
  All56 related tests pass, including12 new tests. Full npm test passes
  typecheck,405 unit tests, production build and4 rendered-route tests.
  Existing nonfatal chunk-size/plugin-timing notices remain. Earlier changes
  and all prior research are preserved.

## 2026-10-27 explicit-mode supplemental repair proposal

- User requests a concrete attempted solution with explicit regime boundaries.
  SUPPLEMENTAL_REPAIR_DESIGN freezes577 cases before evaluation. Preserve the
  v5 main controller as a shadow target path; allow an independent sleeve only
  while main is flat, with main positive targets always authoritative. Execute
  one actual portfolio, not scaled shadow returns. No product default changes.
- Compare no segmentation, range and wide-range, three triggers, four sizes,
  two hard stops, two age limits and four exits. Wide-range enters after3
  ER20<=0.25/abs(D1)<=0.10/ATR-percent-rank>=0.60 closes. D1 is EMA20's
  three-session backward slope divided by priorATR14. Entry permission starts
  next bar. Minimum residence5; confirmed trend/burst/low-volatility exits and
  immediate shock exit are specified in the design and exported mode CSV.
  Modes gate new entries only; existing sleeves retain explicit holding exits.
- Retrospective observation candidate wide-queued-a50-percent-age10-wma:
  full2000 return389.7348% versus382.6997%, identical maximumDD-12.0187%;
  postJuly21 return0.7842% versus-1.8093%. Queued EMA7 turn lasts3 sessions,
  waits for close>SMA20 and nonnegative WMA7, and cancels on ordinary reduction.
  Main priority, pending-WMA/price-weakness exits,4% close stop/five-bar cooldown
  and age10 exit are exact. Curvature produces the identical target path and
  is omitted from the concrete candidate. Best declared unsegmented variant
  falls short on full return/DD. Do not generalize beyond the declared menu.
- Serious limitation: only3 extra episodes in2000 sessions. Removing2026-09-24
  through2026-10-08 makes full return377.132%, below baseline. First1500 return
  is144.047% versus146.894%; chronological selection retains baseline. Sizes
  75/100% improve retrospectively but are not independent validation. Double
  costs, next-open and1936-bar common-state parity diagnostics pass, not proof
  of a durable edge. Keep as observation/research, never automatic adoption.
- Atomic577-row checkpoint at research data/supplemental-repair/grid.json
  reuses all577 rows on same-command resume. Strict source/code/design/menu
  identity,20-row commits, interruption checks and finite memory bounds apply.
  supplemental-repair-audit.ts writes counterfactual episode attribution and
  RECOMMENDATION.md alongside full ledgers and mode-intervals.csv. No new fetch,
  raw deletion, growing cache or scheduler. All44 combined related research
  tests pass, including10 new repair tests. Full npm test passes typecheck,
  405 unit tests, production build and4 rendered-route tests. Build retains
  nonfatal plugin-timing/chunk-size notices; no unrelated changes are made.

## 2026-10-27 historical burst/range segmentation and EMA20 curvature

- User asks for MA-direction plus ATR segmentation, clarifies directional
  crashes/rallies versus current range conditions, then requests EMA20 slope
  and second derivatives. Classify all6566 frozen daily bars from2000-01-04
  through2026-10-26; last2000 begin2018-08-09. No new market fetch or live changes.
- Initial SEGMENTATION_DESIGN compares EMA14/20/30/SMA20 at1/3/5 confirmations.
  EMA20/confirm3 gives205 last2000 segments but a stale rapid-up phase during
  the October turn. Preserve all initial outputs under output/ma-atr-segmentation,
  including charts, daily labels, segments and sensitivity. Do not backfill.
- MA_DERIVATIVE_DESIGN adds8 fixed h1/h3 slope/ER/curvature models. Primary
  combined-h3 uses EMA20 backward D1/D2 with one priorATR14 denominator,
  ER20 background and observed5-session burst/shock attributes. Pending
  background changes publish uncertainty; actual shock/burst evidence can
  identify a rapid sub-move before the slow MA turns. Curvature alone never
  sets a directional burst. Store observed-close and next-bar effective labels.
- Two-layer output: background-segments.csv preserves broad regimes, while
  segments.csv records internal rapid moves. Current64 days have51 range
  background days (79.6875%;37 wide,14 normal),7 transition,4 ordinary-down,
  2 ordinary-up. Detailed layer has13 rapid-up and13 rapid-down days. On the
  last frozen close, broader ER20 background is range but D1/D2 are negative
  and the five-session displacement is a rapid-down sub-move. Do not treat
  the whole recent interval as permanently one state or label high ATR bearish.
- Curvature h3:217 complete warnings,137 matched events/103 unique D1 crossings,
  80 unconfirmed within10 sessions (36.8664%), median matched lead3 sessions,
  forward5 direction agreement55.2995%. h1:508 warnings,52.0% agreement.
  Repeated/overlapping events are not independent; future values are evaluator
  inputs only and last10 sessions are censored. D2 improves early observation
  but not proven trading performance. Combined-h3 detailed segmentation592
  /284 one-day versus efficiency-h3's560/279 warns against direct noisy switches.
- Atomic JSON/CSV/report and all-history/last2000/recent PNGs under
  output/ma-derivatives remain separate from initial outputs. Plots shade broad
  background and use a thin upper strip for rapid sub-moves; lower panes show
  ATR-percent,D1,D2. Definitions, sources, source/code hashes and diagnostic
  limits are recorded. Bounds16MiB/file,10000 bars,8/12 finite configurations,
  RSS1.5GiB; deterministic rerun, no new cache/checkpoint/scheduler.
- Nine new focused tests verify same-ATR/different-regime cases, backward-only
  signs, zero curvature under linear means, decelerating decline versus rise,
  confirmation/no backfill, complete segment coverage, h1/h3 prefix causality,
  label lag and forward-evaluation censoring. Typecheck and plot generation
  pass. Product code/model/strategy parameters and earlier state are untouched.

## 2026-10-27 partial supplemental sizing and exit continuation

- User authorizes continued research from high-volatility/weak-persistence
  diagnosis. Freeze321 policies in REGIME_SIZING_DESIGN.md: two entry regimes,
  EMA/all-supplement scope, turn/pending3, fixed25/50/75 or ATR1/1.5 budgets,
  optional confirmed restoration and baseline/WMA/EMA/ATR-giveback exits.
  Reuse frozen2000-session source ending2026-10-26; no production changes.
- Use actual partial accounts, not scaled shadow returns. Ordinary buys keep
  absolute-target authority; reductions cannot raise smaller allocations.
  Restore only after entry with two closes aboveSMA20/60 and positive EMA/WMA,
  no original signals/pending sell; retain original entry-age marks. Early4%
  stop keeps actual stopped target and priority. Tagged ATR giveback waits5
  and requires a fresh entry, without inventing stop-price fills.
- Baseline matches all2000 production targets at382.699651%/-12.018670%.
  None of320 changes meets full return/no-worse-DD; first1500 choice is baseline.
  Best nonbaseline full return is weak-wide/EMA/current-turn/fixed75/no-restore/
  baseline exits:361.796983%/-12.018670%; recent-1.287334%/-2.512164%.
  Initial recent-best wide/EMA/pending3/fixed75/restore/WMA gives+4.857% recent,
  but181.550% full/-21.795% DD. Its July31 entry is recovery from an earlier
  variant-specific stop, so do not attribute it to a newly captured local turn.
- Add separately declared321 common-state forks in REGIME_SIZING_REVIEW_DESIGN.
  Preserve exact baseline state throughJuly21 and change policy next bar;
  assert1936 prefix targets per policy. This date switch is attribution only,
  not a proposed live rule. Fork winner wide/EMA/pending3/ATR1.5/no-restore/WMA
  has recent+2.839%/-2.222%; double-cost+2.659%, next-open+2.318%.
  August28 andSeptember24 partial entries precede anOctober9 WMA-confirmed
  exit, instead of waiting untilOctober15 on the unchanged delayed-entry path.
  The corresponding genuine full-path policy is158.296483%/-24.889481%, so
  the local improvement is insufficient for default adoption.
- Source/design/implementation/ordered IDs protect atomic20-row progress at
  research data/regime-sizing/grid.json. Same-command resume reuses321 rows.
  Scalar grid, selected full ledgers, costs/next-open and analogues live under
  output/regime-sizing. Common-state outputs are separate output/regime-sizing-review.
  Bounds16MiB/file,10000 bars,2048 decisions,321 cases,RSS1.5GiB; preserve
  frozen source and prior studies. No scheduler, cache purge, rescreen or reset.
- Verification:25 focused tests pass, including all321 partial paths and321
  forks prefix causality, scope, original signal priority, hold7, restoration,
  early stop/recovery, ATR exit/cooldown and resume identity rejection.
  Typecheck passes; five selected ledger/summary pairs per study reconcile.
  Research-only changes do not require rebuilding unchanged product code.

## 2026-10-27 interval characteristics before conditional tuning

- User asks to diagnose the interval's overall features and tune for the
  detected characteristics. Reuse frozen full-screen data ending2026-10-26;
  declare13 policies before evaluation in REGIME_TUNING_DESIGN.md. No live
  model, UI, saved plans, strategy queue or market source changes.
- Recent64 sessions: market-6.1036%, DD-12.0173%, Wilder14 ATR/close2.3607%
  versus historical64-block median1.3772% (93.3rd percentile across30 blocks).
  MeanER20 is0.1528 versus0.2190; aboveSMA60 share29.6875% versus60.1563%;
  median EMA7 positive run2 versus3.5 sessions. Daily-sign reversals47.62%
  versus50.79%, so elevated reversal frequency is not the distinguishing fact.
  Describe high volatility/weak directional persistence with overall weakness.
- Nearest descriptive blocks:2022-01-14..04-18,2024-05-23..08-22,
  2025-03-06..06-09,2018-11-12..2019-02-19,2024-08-23..11-26.
  These whole-block labels are retrospective only. Runtime instead uses prior
  close ER20/ATR-percent ranks, historical252-only ranks, two-day confirmation
  and0.25/0.35 ER hysteresis, never the known July21 boundary.
- Compare delayed3, hold3, pending-exit WMA-only/direct-original release and
  two combined actions under noise/wide-noise. All12 changes reduce full-path
  return; first1500 constrained selection retains baseline. Wide-noise/hold3
  yields357.493% versus382.700%, same full DD-12.0187%, recent unchanged
  -1.8093%. Delayed3 recent-3.537% versus-1.8093%; direct-exit/noise/delay3
  gives-1.956% recent and full DD-32.014%. No adoption is supported.
- Implementation preserves continuous allocation, pending reductions, episode
  age and cooldown while switching rules. Use a finite maximum SMA threshold
  to bypass finite SMA slopes while retaining the shared Infinity sentinel
  for holding/WMA protection. Tests distinguish the exit policies and verify
  hold3 and state retention across regime switches.
- Artifacts under research/nikkei-overlay-stability/output/regime-tuning:
  REPORT.md, summary.json and13 full ledgers. Record source/design/code hashes,
  daily detector states, chronological252-block and matched-block returns,
  double-cost and next-open diagnostics. Bounds:16MiB/file,10000 bars,2048
  decisions,13 cases,RSS1.5GiB. Short finite atomic reruns need no new cache,
  scheduler or checkpoint; preserve sources and previous studies.
- Verification: eight new focused tests and five prior entry tests pass;
  all13 policy prefixes are causal,2000 production targets match and13
  summary/full-ledger pairs reconcile. Typecheck passes. Research-only scope
  does not require rebuilding unchanged product code. Rerun from project root:
  `node --import tsx research/nikkei-overlay-stability/regime-tuning.ts`.

## 2026-10-26 SMA14..20 and post-July21 diagnosis

- Research-only request: examine poor recognition after2026-07-21 and compare
  close>SMA14..20 with EMA7 positive turns. Declare28 cases, reusing frozen
  full-screen input ending2026-10-26 and current-v5 hold7/engulfing/risk rules.
  Baseline research matches every2000 current production targets exactly:
  return382.6996508%, drawdown-12.0186696%. No product or model changes.
- SMA19/20 current-turn recent64-session paths coincide: -1.8092928% return,
  -3.3478778% drawdown, versus holding-6.1035845%/-12.0173298%.
  SMA14..18 recent return-7.3561%, drawdown-8.8991%; full-period SMA20
  beats every shorter average. Pre-cutoff-only constrained choiceSMA16 has
  worse subsequent results, demonstrating recent-fit selection risk.
- July31 turn is blocked by SMA20; price passes onAugust5 without a new turn.
  September18 turn likewise fails SMA20, which passesSeptember24. Pending3
  captures both but current holding/exit protections retain the September24
  entry untilOctober15. Pending3/SMA20 recent-3.6336%/-8.8991%, full175.8881%
  /-25.0575%. More recognized rallies do not imply improved realized return.
- Artifacts: output/sma-entry-14-20/{REPORT.md,summary.json,*-sma*.json} under
  research/nikkei-overlay-stability. Each ledger includes causal daily gates,
  original signals, pending sells, risk flags and allocations. Source/bars/code
  hashes, close boundaries, double-cost and next-open sensitivity are recorded.
  Files16MiB/bars10000/decisions2048/RSS1.5GiB bounded; short28-case study uses
  atomic outputs and deterministic reruns instead of new durable checkpoints.
  Existing source backups/checkpoints and unrelated working-tree edits remain.
- Verification: five focused research tests pass, including28 prefix-causal
  paths and cooldown/priority boundaries; all2000 baseline targets and28
  summary/ledger pairs reconcile. Full `npm test` passes typecheck,405 unit
  tests, production build and four rendered/source checks. Diff whitespace
  checks pass. Rerun with `node --import tsx
  research/nikkei-overlay-stability/sma-entry-study.ts` from the project root.

## 2026-10-26 alignment follow-up and unintended chart zoom

- Matched research optimization/validation cards at98px and all three controls
  at32px with identical top coordinates. Removed the extra sample-window
  fieldset; its label now includes period/unit. Mobile widths390px have no
  horizontal overflow. Rules remain below Clear Task in cycle settings.
- User reports only a few candles despite a closed market. Browser reproduction
  confirms unmodified wheel zoom narrows the visible range from roughly0.83%
  to0.033% without changing history. Price-chart inside zoom now requires Ctrl;
  bottom slider remains interactive. Localized hover guidance explains it.
  No market-data purge, forced refresh, session-policy or task changes occur.
- Browser checks after the fix confirm ordinary wheel leaves zoom unchanged,
  while Ctrl+wheel still produces a zoom event. Reload restores recent candles.
  Desktop research cards/controls align exactly; cycle rules follow buttons;
  narrow390px layouts stack without horizontal overflow. Chart/v5 scoped tests
  pass33 and typecheck passes. Final combined `npm test` passes405 unit tests,
  production build and all four rendered/source tests. Whitespace checks pass.
  Browser before/after artifacts under output/playwright show the accidental
  three-candle view and restored recent60 view; source retains6566 daily bars.

## 2026-10-26 default hold7/reversal implementation and compact settings

- User authorizes hold7 plus the >=5% decline/body-engulfing entry, moving cycle
  rules below Clear Task, simplifying all rule copy and adjusting the whole
  research configuration width/height. Current model is v5
  `ema7-sma11-wma7-sma20-hold7-stop4-engulf5-v5`; archived fixed v4 is retained
  as `FIXED_HOLD5_POSITION_OVERLAY_MODEL`, with all five models accepted and
  distinct checkpoint identities. Earlier saved plans preserve their behavior.
- Cached reversal feature uses the latest lowest open within five bars and
  highest close strictly preceding that low over ten bars. Decline>=5%, prior
  bearish body and current bullish engulfing allow flat/no-original-signal full
  entry despite SMA20/WMA gates. Cooldown still blocks it. EMA/reversal hold
  age is seven; early cumulative4% stop remains ages1..5, overriding protection.
- Exact2000 production targets match recommended-engulf.json: return382.6996508%,
  drawdown-12.0186696%,124 fills. Existing v4 tests and old research parity
  controllers now explicitly pin v4. Source/data outputs are preserved; modified
  research implementation hashes correctly reject old checkpoints on rerun.
- UI uses eight concise localized rules, collapsed precise reversal definition
  and short execution note. Cycle rules follow the action buttons. Research
  target/validation controls share a compact upper row; rules span the lower
  row in two columns, with a single-column narrow-screen fallback.

## 2026-10-26 missed V-bottom and holding/recovery study

- User expands improvement research beyond entry/exit/risk families to missed
  V-bottom entries. Freeze292 initial variants, then explicitly confirm strict
  decline-before-reversal sequencing and predeclared interactions; final386
  menu additionally checks percentage-denominator correctness. Preserve all
  initial/sequenced output, with final state under data/v-recovery-confirmed
  and selected ledgers under output/v-recovery-confirmed. No production edits.
- Baseline exactly matches every current-v4 target and328.0321476% return /
  -12.0186696% drawdown.31 of386 confirmed variants increase full-period return
  without worse drawdown. Hold7 alone gives348.4375375%/-12.0186696%.
- Hold7 plus bullish body engulfing after a >=5% chronological local decline,
  with V-only exemption from SMA20/WMA gates, yields382.6996508%/-12.0186696%,
  final50095.5087242%/-8.2462494%. Last3/5/7-open low windows coincide for this
  case. Four V entries:2018-10-30,2022-03-15,2024-08-15,2024-10-28. Prior day
  must close below its open; current open<=prior close and close>prior open.
  Decline uses latest lowest open and preceding10 highest close; ordinary
  signals retain priority, hold7 applies to supplemental/V entries, early4%
  stop and wait5/recovery remain. No additional6% trailing exit is included.
- Highest confirmed full return385.7780480%/-12.0186696% uses hold7 plus fresh
 5% rebound from last10 lowest opens after >=5% decline. Seven extra V buys;
  last50095.0216693%/-9.2202232%, worse segment drawdown than the engulf case.
  First1500-only diagnostic chooses hold7/rebound5%/decline3%, full378.9093933%,
  final50089.1365736%/-9.2202232%, versus baseline89.7732569%/-8.2462494%.
  Thus full-sample best is not established as a forward winner.
- Seventeen combined V/trailing/cumulative tests pass, including declared menu,
  body reversal, gate isolation, percentage basis, peak/low chronology,
  signal/cooldown priority, partial-stop restraint and386 prefix-causal paths.
  Full-sample selection uses already explored history, not untouched validation.

## 2026-10-26 six-percent held-peak exit comparison

- User asks what happens with a full-holding six-percent drawdown exit.
  Interpret this as price versus the highest close of the current held episode,
  inclusive threshold; keep current first-five4% stop, wait5 and recovery.
  Freeze five cases in TRAILING_STOP_DESIGN.md and reuse immutable full-screen
  source. No production/UI model change is authorized by this research query.
- No-addition research targets exactly match all current-v4 production targets:
  return328.0321476%, drawdown-12.0186696%,122 fills. Additive6% yields
  return273.0488814%, drawdown-11.1728355%,129 fills, five stops/five recoveries
  (four new trailing exits, one existing early stop). Final500 return falls
  from89.7732569% to74.8879838%, drawdown worsens8.2462494% to10.5427026%.
- Replacing early4% with6% trailing yields262.2842380%/-13.4753671%.
  Additive5% yields233.2740332%/-15.3119795%; additive7% yields
  294.1897211%/-12.9219420%. Six-percent addition costs54.9832661 return
  percentage points for0.8458341 points less full-period drawdown. This is
  previously explored historical data, not a prospective result. Raw inputs,
  existing checkpoints and all previous outputs remain intact.
- Atomic per-case ledgers/summary live in output/trailing-stop-six. This finite
  five-case, bounded-memory run simply regenerates its derived artifacts on
  rerun; no new long-running job, scheduler or checkpoint lifecycle is needed.
- All eleven combined cumulative/trailing research tests pass, including
  inclusive profitable exits, early-stop priority, cooldown, peak reset,
  partial-add peak retention and prefix causality. Typecheck and whitespace
  checks pass. Three of four additional trailing exits reenter at higher
  closes: 2020-06-15 to06-24 +4.6601%,2023-10-03 to10-12 +4.0231%, and
  2026-06-08 to06-16 +8.4029%; 2022-12-21 to2023-01-10 is -0.8040%.

## 2026-10-26 fixed always-enabled SMA20/WMA/early-stop policy

- User authorized the SMA20 supplement gate, WMA7 original-reduction
  confirmation and first-five cumulative4% stop, with the tested wait5/trend
  recovery behavior. New current model is
  `ema7-sma11-wma7-sma20-hold5-stop4-v4`. The former v3 is retained as
  `HOLD5_POSITION_OVERLAY_MODEL`; v1/v2/v3 and unversioned plans keep their
  old formulas/optional flags and distinct saved/checkpoint identities.
- Replaced three checkboxes with a seven-rule localized list on research and
  cycle pages. All new page calculations use immutable fixed defaults. Removed
  checkbox state, preference storage effects and obsolete setter calls because
  the user explicitly requested always-on rules; old storage records remain.
  Historical applied charts still clone their saved plan's exact overlay model.
- Shared controller caches all daily policy features per bars/model and keeps
  bounded target, pending sell, supplemental age, entry-close/age, recovery
  target and cooldown state. SMA20 gates only EMA supplements, WMA gates flat
  buys, and pending sells require hold/SMA/WMA confirmation. Ages1..5 cumulative
  close loss>=4% overrides protection; wait5 blocks every entry; normal signals
  or causal trend recovery resume at stop+6. Ordinary fills remain next-open,
  cycle fills retain the close proxy. Unknown inherited entry marks are not
  invented. Repeat close calls are idempotent.
- All2000 production targets match the exact selected research path: return
  328.0321476%, drawdown -12.0186696%,122 fills. This is a historical replay,
  not a prospective guarantee. Dedicated tests cover fixed normalization,
  saved identities, supplemental-only SMA20 gating, pending partial targets,
  hold5, early-stop ages, cooldown/recovery, next-open execution and causality.
  Existing hold5 tests/research now explicitly pin v3. No queue, raw data,
  previous research output, protocol or search-domain reset occurs.
- Final verification: full `npm test` passes typecheck, all 398 unit tests,
  production build and all four rendered/source tests. Diff whitespace checks
  pass. Local HTML contains seven policy rules and zero policy checkboxes;
  application and relay health both report ready with protocol unchanged.

## 2026-10-26 cumulative stop-loss threshold research

- User clarifies decline can accumulate across days. Declared1368 rules in
  `research/nikkei-overlay-stability/CUMULATIVE_STOP_DESIGN.md`, implemented
  in `cumulative-stop-study.ts`: entry-close loss, held-peak-close drawdown and
  daily-loss control,1..10% by0.5%, whole episode/first five intervals,
  0/2/5-bar cooldown and optional trend recovery on hold5 and SMA20/WMA bases.
- 138 combinations improve the291.0221%/-17.7598% research base. Best entry
  and peak variants coincide:4% threshold in the first five intervals,
  five subsequent days without buys, then optional trend recovery. Return
  328.0321%, drawdown -12.0187%, final50089.7733%, one stop/one recovery.
  First1500-only constrained selection chooses the same historical rule.
- Whole-episode4% stop with the same wait/recovery reduces drawdown further:
  return318.1321%, drawdown -10.9044%, final50089.7733%, four stops/three
  recoveries. Neighbor3.5/4/4.5% first-five returns318.5387/328.0321/328.0321%;
  corresponding drawdowns12.8805/12.0187/12.0187%. Daily-only stops produce
  no eligible simultaneous improvement versus the291.0221% base.
- First-five best has one stop on2022-02-24 after2022-02-16 entry. The decline
  accumulates across sessions; the threshold is a trigger, not a guaranteed
  maximum loss or fill price. Final500 has no incremental improvement versus
  the no-stop SMA20/WMA base. This concentrated, already-researched historical
  evidence cannot establish general safety or prospective optimality.
- Twelve combined cumulative/expanded risk tests and typecheck pass. Tests
  cover multiple-day loss versus daily loss, peak loss on profitable positions,
  age-five boundary, fresh-entry exclusion, cooldown, no-stop parity and all
  1368 prefix-causal paths. Two no-stop returns and the prior7% result reconcile.
  Full metric grid, selected ledgers, neighbors, cost/next-open diagnostics
  and source/design identities live under `output/cumulative-stops/`.
- Atomic50-row progress under `data/cumulative-stops/grid.json` resumes matching
  identities; file16MiB/bar10000/decision2048/RSS1.5GiB bounds remain. Sources,
  prior outputs and production rules are unchanged. Update only research and
  linked methods/state/pipeline/cache documents; no new live stop is enabled.
- Final same-command resume reuses all1368 metric rows without recomputation.
  Final typecheck and diff checks pass. At the2022-02-24 trigger, cumulative
  close loss since2022-02-16 is5.4245%, versus that day's1.8102% decline,
  illustrating threshold overshoot and the distinction from a daily stop.

## 2026-10-26 expanded simultaneous return/drawdown search

- User rejected reducing return merely to reduce drawdown. Declared975 rules
  in `DRAWDOWN_EXPANSION_DESIGN.md`: three pending-sell confirmation policies,
  thirteen supplemental quality gates, and25 risk/recovery combinations.
  `drawdown-expansion.ts` reuses RuleAccount, indicators and production ledgers.
  Eligibility requires full return >=228.4374% and drawdown better than23.6207%.
- 110 rows satisfy both historical constraints. Simple SMA20 supplemental gate
  plus WMA-negative pending-sell confirmation returns291.0221%, drawdown
  -17.7598%, final50089.7733%. Adding7% episode-entry-close stop with trend
  recovery gives307.9883%, -13.8395%, final50089.7733%; it triggers just two
  cuts/two recoveries. Lowest eligible drawdown is SMA20/WMA-negative plus3%
  close stop/no extra recovery:276.6987%, -12.4762%, final50087.0294%.
- First1500-only eligibility/return ranking picks a different WMA-slope0.2%
  supplemental gate with half reduction at5% loss: full189.3646%, -19.9756%,
  final50025.2380%. Full-sample winners must not be called validated upgrades.
  Already explored dates and baseline tuning prevent untouched-holdout claims.
- Complete975-row CSV, selected ledgers, double-cost/next-open diagnostics and
  source/design identities live in `output/drawdown-expansion/`. Atomic scalar
  checkpoints commit every50 rows under `data/drawdown-expansion/grid.json`;
  prior checkpoint before adding the simple summary is retained separately.
  Frozen input and previous output are preserved. Stale identities reject resume.
- Ten combined risk tests and typecheck pass. Tests cover all975 prefix-causal
  paths, baseline hold5 equality, supplemental-only quality gates, partial risk
  cuts, delayed recovery and full-stop cleanup. Production enables only hold5;
  experimental quality/risk conditions remain disabled. Technical research,
  feature linkage, data pipeline and cache policy document this bounded study.
- Repeating the final script reuses all975 committed rows with no grid replay.
  Final typecheck/diff checks pass; local HTML shows the five-day holding copy.

## 2026-10-26 hold5 production verification completed

- Full `npm test` passes typecheck,390 unit tests, production build and four
  rendered/source tests. New holding-age, original-entry, cancellation and
  old-model tests pass. The production target path matches the previous hold5
  research result on all2000 sessions. Only hold5 is applied to page defaults;
  old v1/v2 saved plans remain replayable. No queue/protocol/data reset occurs.

## 2026-10-26 authorized supplemental hold5 and drawdown comparison

- Current shared model is `ema7-sma11-wma7-hold5-v3`. EMA7 flat-account
  supplements preserve pending reductions until signal index+5, independent
  of the exitGuard flag; SMA protection may defer further. Original entries
  receive no holding lock, and fresh buys cancel pending reductions. Current
  page copy discloses five trading days. V1/v2 saved plans retain original
  formulas; old research baselines use `PREVIOUS_POSITION_OVERLAY_MODEL`.
  No winner, queue or data migration is performed.
- All2000 production targets match researched hold5: return228.4374%, drawdown
  -23.6207%,188 fills, final50084.7781%. Tests cover exact release age, minimum
  partial targets, original buys, cancellation and distinct saved identities.
  Bounded holding age is reconstructed in replay; no checkpoint schema changes.
- Isolated39-rule risk study compares close-based initial/trailing stops,
  five-day post-stop cooldown,50/75/100% supplemental entry and early lock
  release on EMA/WMA weakness. Lowest full-sample drawdown retaining90% of
  baseline return is full-size/unlock-WMA:207.9571% return, -18.7512% drawdown,
  final50065.5186%. No tested rule both raises return and lowers drawdown
  versus hold5. Development-only risk choice is75% entry/unlock-WMA:
  180.4492%, -18.0069%, final50062.7955%. These are explored-data diagnostics.
- `DRAWDOWN_DESIGN.md`, `drawdown-study.ts`, focused tests, all39 rows, selected
  ledgers, double-cost results and source/code identities are linked under
  `research/nikkei-overlay-stability/` and `output/drawdown-hold5/`.
  Five risk tests and typecheck pass. Production enables only hold5, without
  experimental stops/unlock. This finite study needs no new checkpoint;
  16MiB input,10000-bar,2048-decision and1.5GiB RSS bounds apply.

## 2026-10-26 bounded entry/exit condition exploration

- Declared 96 rules in `research/nikkei-overlay-stability/RULE_VARIANTS_DESIGN.md`:
  four event/state entry modes, six pending-reduction confirmation modes and
  supplemental minimum holding ages 0/2/3/5. `rule-variants.ts` reuses `Account`
  via a causal feature view; original signal sequencing, minimum pending sells,
  fresh-buy cancellation, current costs and immutable full-screen plans persist.
- Current baseline returns 186.2819%, drawdown -21.7197%, 222 fills, final500
  68.5100%. Only adding a five-bar supplemental holding lock returns 228.4374%,
  drawdown -23.6207%, 188 fills, final500 84.7781%. Full-sample best keeps EMA
  turn entries, adds five-bar protection and WMA7-negative sell confirmation:
  258.1626%, drawdown -24.2608%, 161 fills, final500 78.6503%. Higher returns
  trade off worse peak-to-trough losses; two/three-bar neighbors do not show
  the same improvement. No general stable optimum is established.
- First1500-only selection instead chooses two-consecutive-negative WMA sell
  confirmation/no holding lock: full211.8493%, drawdown -20.5125%, final500
  54.1177%, below baseline68.5100%. Expanding 500-bar deployment gives common
  1500 return73.3648%, below matched baseline109.5046%. Dates and base settings
  were already explored; final500 is not an untouched holdout.
- Double commission/slippage yields baseline158.9909%, simple hold5 201.3441%,
  full-best231.9844%. All four selected summary/full ledgers agree; production
  baseline paths match on all2000 days. Ten focused research/account tests and
  typecheck pass, including prefix causality, partial pending sells, exact age
  release, trend release and fresh-buy cancellation. Diff checks pass.
- All96 rows, four-block metrics, selected ledgers, cost diagnostics and source/
  code identities are in `output/rule-variants/`. Reproduce with
  `node --import tsx research/nikkei-overlay-stability/rule-variants.ts`.
  This finite small run needs no new checkpoint; file/bar/decision/RSS limits,
  safe interruption and retention are documented. Production, page settings,
  source data, queues and prior research outputs are unchanged. Methodology
  comparison/references are in `TECH_RESEARCH.md`; feature linkage is updated.

## 2026-10-26 WMA7-turn supplemental-entry comparison

- Added isolated `research/nikkei-overlay-stability/{WMA_TURN_DESIGN.md,wma-turn-study.ts,wma-turn-study.test.ts}`.
  Reuse the frozen 2000-session full-screen input and causal signals with
  EMA7/SMA11 0.075%/WMA7, unchanged fees and Nikkei-close execution proxy.
- Compare delayed blocked-EMA intent (cancel on EMA nonpositive, original
  resolved reduction or acquisition of a position) with independent WMA7
  nonpositive-to-positive entry. Both retain flat-only supplementation and
  original-signal priority. An original buy blocked on the same EMA-turn
  day may arm delayed intent; conflicting two-bar sequences do not arm it.
- Baseline return 186.2819%, drawdown -21.7197%, 222 fills, final500 68.5100%.
  Delayed EMA return 174.9546%, drawdown -22.3724%, 236 fills, final500 64.7241%,
  nine additional entry triggers. Independent WMA return 170.5162%, drawdown
  -21.3484%, 242 fills, final500 61.7288%, 22 additional entry triggers.
  Both enter on 2021-08-24 and exit on the following original reduction.
- Eight focused tests and typecheck pass. Baseline target paths match the
  current production controller on all 2000 days and reproduce prior return;
  all three summary and complete ledgers agree. Complete ledgers, trigger
  dates, four continuous 500-day blocks, August diagnostics and source/code
  hashes are under `output/wma-turn/`. No production or prior output changes.
- Reproduce with `node --import tsx research/nikkei-overlay-stability/wma-turn-study.ts`.
  Three bounded short replays need no new durable checkpoint. Existing source
  state is retained; file/bar/decision/RSS limits and safe stop are documented
  in the design. Results are historical comparisons, not independent forward
  validation. Project feature linkage is updated.

## 2026-10-26 research screening entry-filter panel simplification

- User requested removing research screening's fixed EMA5..8/0% entry-slope
  filter and moving the three left-hand account-overlay checkboxes into the
  renamed `Entry filter` fieldset. Optimization now holds only its objective;
  the adjacent fieldset owns EMA7/SMA11 0.075%/WMA7 controls and existing
  preference/error/disabled behavior. Chinese copy stays in the locale.
- Removed the obsolete screening draft, its interval snapshot field and the
  screening-only fixed-output branch of the filter editor because no new
  screening request uses them. Manual strategy A/B/C filter editors retain
  their inputs. Ordinary and shortcut-batch screening send a null base filter
  and omit the four optional EMA candidate filters, reducing actual work.
  Batch signatures keep the old field fixed false for compatible unfiltered
  resume and separation from formerly filtered checkpoints.
- No shared optimizer API, strategy catalog, combination domain, cycle
  validation policy, existing results or runtime queues are modified. Saved
  historical filtered plans remain replayable. This removes bounded UI state
  and candidate contexts and needs no new progress/cache mechanism.
- Updated rendered/source contracts for fieldset ownership, absence of the
  old control/state and explicit unfiltered requests in both execution paths.
  Architecture and feature linkage are synchronized; typecheck passes.
- A bounded three-candidate/120-bar comparison evaluates 17 candidates with
  explicit four-EMA refinement versus five with the new unfiltered request;
  only the former enters `entryFilters`. This is evaluation-count evidence,
  not a whole-run timing guarantee. Local HTML confirms exactly three
  checkboxes inside the new fieldset and no old screening toggle. The focused
  source contract passes for both ordinary and shortcut-batch request paths.
- Full `npm test` passes typecheck, all 387 unit tests, production build and
  four rendered/source tests, including the new grouping/request contracts.
  Final diff checks pass. No out-of-plan source changes or data deletions.

## 2026-10-26 apply EMA7 / SMA11 0.075% / WMA7 controls

- User authorized the full-screen grid winner as the shared page rule. Added
  `CURRENT_POSITION_OVERLAY_MODEL` (`ema7-sma11-wma7-v2`) for EMA7 positive-turn
  supplementation, SMA11 daily slope >0.075% deferred reductions and WMA7
  negative-slope flat-entry rejection. Chinese labels and control name agree.
- Both research and cycle preferences select the current model on initial
  load, boolean restoration and updates. Existing checkbox choices persist.
  Historical explicit v1 plans keep SMA11 >0.125%/WMA14; unversioned formulas
  are unchanged. Saved-plan parsing accepts both mixed models, and model-aware
  feature/checkpoint keys separate their meanings. No rebound rule is added.
- Tests retain historical coverage and add current-model guard thresholds,
  WMA warm-up/flat-only behavior, EMA next-open execution, saved-plan parsing
  and checkpoint separation. Rendered UI contracts require 0.075% and WMA7.
  Architecture, function map, feature linkage and module patterns are updated.
- No market data, cycle winners, completed result files, queue, protocol or
  search domain is changed; existing winners can be replayed with the new
  report overlay without reoptimization. The change adds at most one bounded
  cached feature set per live input array and no durable state machinery.
- Verification: full `npm test` passes typecheck, 387 unit tests, production
  build and four rendered/source tests. All eight flag paths match the prior
  research account across 2000 actual sessions; all-on production replay gives
  186.281948% return, -21.719709% drawdown and 222 fills. Local research HTML
  shows 0.075%, WMA7 and the new control name. App/relay health and diff checks
  pass. Existing research artifacts and earlier documentation changes persist.

## 2026-10-26 EMA7 turn or five-opening-price rebound study

- User defines rebound as current close / minimum opening price of the latest
  five trading sessions (including today) minus one. Independently replay
  thresholds 2..5% by 0.5%, OR the existing EMA7 positive-turn event; retain
  flat-only/no-original-signal supplementation, WMA7 entry gate and
  SMA11/0.075% exit protection from the preceding full-screen grid optimum.
- Added `research/nikkei-overlay-stability/{REBOUND_DESIGN.md,rebound-study.ts,rebound-study.test.ts}`.
  Reuse the immutable 2000-session full-screen input/signals. No new source,
  strategy optimization, production setting, queue or prior output changes.
- Returns for 2/2.5/3/3.5/4/4.5/5% are respectively
  89.2640/113.2885/130.2521/141.5931/168.5332/175.3115/166.3624%.
  Best rebound threshold 4.5% returns 175.3115%, drawdown -20.4253%,
  236 fills and eight rebound-only entries; preceding EMA-only baseline
  returns 186.2819%, drawdown -21.7197%, 222 fills. All rebound variants
  reduce full-period return; best trails by 10.9705 percentage points.
  Final500 return for 4.5% is 51.1645%, versus baseline 68.5100%.
- Four new trigger/state/causality tests and five existing account tests pass;
  typecheck passes. Disabled-trigger targets match the preceding account
  exactly; all eight baseline/threshold complete and summary ledgers agree.
  Results retain source and implementation hashes, complete per-threshold
  ledgers/triggers and continuous 500-day blocks under `output/rebound-2-5/`.
- Reproduce with `node --import tsx research/nikkei-overlay-stability/rebound-study.ts`.
  Seven short finite replays need no new resume state; output is atomically
  replaceable and source state is untouched. Memory is bounded to this input,
  16 MiB per file and a 1.5 GiB guard. Historical comparison only.

## 2026-10-26 completed full-screen 2000-session overlay grid

- Added isolated `research/nikkei-overlay-stability/full-screen-grid.ts` and
  `FULL_SCREEN_DESIGN.md`. Freeze only completed full-screen batch
  `f2b3d676fd69574d9437ee1d`: 1293 decisions over 2000 sessions,
  2018-08-09 through 2026-10-26. All source results succeed; causal prefixes,
  current result model, six-strategy ceiling, costs and schedule agree.
- Scan 8000 all-enabled combinations: independent EMA/SMA/WMA 6..15 and
  0.025%..0.2% SMA daily slope thresholds in 0.025% steps. Original
  EMA7/SMA11/WMA14/0.125% returns 108.6257%, drawdown -33.5533%; unique
  retrospective best EMA7/SMA11/WMA7/0.075% returns 186.2819%, drawdown
  -21.7197%, 222 fills. Holding returns 175.0575%, drawdown -31.7989%.
- Best improves full-sample return by 77.6562 percentage points, but the last
  continuous-account 500-session return is 68.5100% versus original 84.9820%.
  These are historical maxima, not independently selected forward results.
  Earlier quick-screen optimal settings are a different source path.
- All eight original flag paths match production on all 2000 days; original
  and top-five settings match summary, full-ledger and full-history replays.
  Nine existing focused research tests and typecheck pass. No production
  source/settings, preferences, queues or historical results are edited.
- Raw bars, queue, source hashes and frozen plans are in ignored
  `data/full-screen-6-15/`; atomic signals/grid checkpoints permit same-command
  resume with source/design compatibility checks and a 1.5 GiB RSS guard.
  Initial derived checkpoints preceding a type annotation fix are retained as
  `*.before-typecheck.json`; final checkpoints are regenerated from frozen input.
  Report and complete ranking: `output/full-screen-6-15/{REPORT.md,summary.json,ranked-grid.csv}`.
  Reproduce: `node --import tsx research/nikkei-overlay-stability/full-screen-grid.ts`.

## 2026-10-25 compact cycle validation settings

- Removed the monitoring-range fieldset, long calculation explanation and
  maximum-combination input from the validation settings, along with their
  unused localized editor copy. Removed the obsolete monitoring write effect
  because the page no longer edits those preferences. Existing saved/default
  ranges still drive result coverage; read failures appear beside the report.
- New cycle requests use a fixed six-strategy ceiling in signatures, saved
  tasks and both batch/Worker execution paths. Stored historical report
  metadata is preserved. Different-ceiling running tasks do not auto-resume
  into a different search; explicit Start retains the existing signature-based
  replacement policy. No task, queue, market data or checkpoint is deleted.
- Updated rendered/source contracts for the removed controls, fixed ceiling,
  preserved monitoring coverage and differing-task auto-resume guard.
  Architecture and feature linkage describe the compact presentation.
- Full `npm test` passes typecheck, all 384 unit tests, the production build
  and four rendered/source tests. Final diff checks pass.
- Read-only runtime verification before push confirms healthy application and
  relay endpoints and seven concurrent children. Across two samples the active
  1,190-unit submitted batch advances from six to nine completed units, with
  seven running, 1,174 queued and no error jobs at the later sample. All seven
  sampled jobs advance; three finish, and candidate failure counts remain zero.
  No running job, checkpoint or queue is modified by the inspection.
- Scoped lint still reports three pre-existing synchronous-effect errors and
  two hook-dependency warnings. Comparing HEAD through the same linter shows
  four such errors and the same two warnings before this change; no new lint
  violation is introduced. These unrelated effect patterns remain unchanged.

## 2026-10-25 exact screening replay and direct resume implemented

- User authorized the two measured speedups with unchanged best-strategy
  selection. `lib/analysis/strategy-combinations.ts` now initializes three-
  or-more-leg summary replay after a strictly earlier proven zero caused by
  an inactive core or zero volatility cap. One subsequent transition preserves
  signal attribution; complete causal targets, role/risk warm-up, inherited
  holdings and full-history fallback remain. Two-leg order replay is unchanged.
- Recovery restores evaluated/failed/total counters from committed progress,
  skips completed stages and seeks ordered candidate rows or finalist/weight
  offsets within the active stage. The old scalar skip branches are replaced,
  not the search domain. Six finalists, all families, beams, weights, ranking,
  tie order and execution rules are unchanged. Existing checkpoint, result-
  model and wire versions remain compatible; no queue/cache/data reset occurs.
- Added `tests/screening-exact-performance.test.ts` and a synthetic pre-edit
  fixture. All 36 complete pre-change output hashes, 144 interior/boundary
  checkpoint continuations, repeated interruption/failure-count recovery and
  five complete-grid interior allocation cursors pass. Independent before/
  after comparisons pass 200 actual-data timeline/chart cases (108 inherited
  positions) and 12 complete validation mode/objective outcomes.
- Finishing the real 4,677-bar checkpoint's remaining 100,000 allocations
  produces identical complete final results at 1,256,829 cumulative
  evaluations: 31.068 s before versus 3.698 s after. Zero-new-work recovery is
  3.244 versus 0.023 s. These are bounded stage measurements, not whole-search
  guarantees. Local scripts, frozen references, timings and logs are retained
  under ignored `outputs/performance-integration-2026-10-25/`.
- Full `npm test` passes typecheck, all 384 unit tests, production build and
  all four rendered/source tests. Scoped ESLint and diff checks pass. The
  rendered source contract was added to the plan after it rejected obsolete
  loop syntax; replacement assertions retain subsequent-candidate traversal
  and exact row-seek coverage. No assertions/tests were deleted.
- Architecture, functions, module patterns, feature map, data pipeline and
  technical research document the equivalent shared behavior. Existing raw
  data and untracked research work are preserved. Live relay health remains
  ready with seven children; the observed batch has no error jobs.

## 2026-10-25 screening performance audit without production changes

- Reviewed the current full-only model-7 optimizer, disposable local children,
  checkpoint recovery and active seven-child pool on the eight-CPU/64-GiB
  host. All prescribed project context files exist. Existing untracked market
  and research artifacts are preserved. No production source, job, queue,
  historical winner, market input or runtime setting is changed.
- A frozen committed checkpoint supplies 4,677 Nikkei bars and a ten-session
  window. The audit-only prototype starts three-to-six-leg streaming replay
  after a preceding guaranteed zero, preserving full signals/risk warm-up,
  inherited state and full-history fallback. 200 exact timeline/chart/metric
  cases pass, including 108 inherited positions. Both same-cursor 8,227-new-
  evaluation samples preserve complete returned-result hashes: 5.613/6.138 s
  baseline versus 3.356/3.605 s prototype. A separate 8,192-candidate kernel
  takes 2.592 versus 0.292 s with matching hashes. These are local sample
  speedups, not full-job guarantees or a shipped feature.
- A near-empty resume probe takes 3.348 s through its first 35 new evaluations;
  previous completed-stage loops still revisit 1,156,829 ordinals. Recommend
  exact state initialization first, then direct completed-stage/cursor restore,
  then materializing compact state only for retained scalar-ranked candidates.
  Keep all six finalists, all eligible families and deterministic ranking.
- `docs/TECH_RESEARCH.md` records approaches, official references, evidence,
  limitations and the follow-up validation scope. Reproduce with
  `node --import tsx outputs/performance-review-2026-10-25/audit.mjs` while the
  reviewed source hash matches. Local frozen input, generated modules, profiles
  and `summary.json` are Git-ignored, bounded review artifacts. No feature
  linkage/status changes require a feature-map edit. Audit assertions pass;
  no production regression suite is claimed for this documentation-only task.

## 2026-10-25 canonical MACD and Supertrend strategy selection

- Active strategy selection and full screening expose 55 families, retaining
  the familiar built-in MACD (`tv-macd`) and Supertrend (`tv-supertrend`).
  Historical `macd-momentum` and `supertrend-trend` definitions remain available
  through `getStrategy` for saved plans and archived result replay, but are
  removed from active menus, horizon lists and default parameter enumeration.
- `LEGACY_STRATEGY_ALIASES` records the shared catalog policy. Both retained
  strategies use the same parameter spaces as their aliases. Supertrend stop
  orders remain a distinct active strategy. Six execution finalists and 100%
  eligible family participation remain unchanged.
- Result-model version 7 prevents old catalog checkpoints and latest results
  from restoring as current searches. No protocol or endpoint change, market
  refresh, historical winner migration, raw-data deletion or batch job is added.
  This is a bounded registry change; no additional checkpoint mechanism is needed.
- Saved-plan and screening-history validators share `KNOWN_STRATEGY_IDS`, so
  historical IDs remain accepted independently of new menu/grid eligibility.
- Verification: signal/grid/legacy compatibility checks pass on flat, rising,
  falling and oscillating data with boundary and common parameters. Full
  `npm test` passes typecheck, 343 unit tests, production build and 4 rendered
  route tests. Daily grids shrink from 45,196 to 40,148 candidates (34,886 when
  volume-dependent strategies are excluded). Documentation and diff checks pass.

## 2026-10-25 full-only screening with six finalists and all families

- User explicitly removed quick screening and expanded full search to six
  execution finalists per family and100% eligible family participation.
  `COMBINATION_FINALISTS_PER_STRATEGY` is6; family selection is100; each pair
  crosses up to36 parameter combinations. Existing full-mode parent beams,
  allocations, execution timing, volume exclusions and mathematical-equivalence
  rules remain. This supersedes earlier top-three/top95% policy entries.
- Removed both page controls/state, reusable parameter-library client/storage
  modules, metadata capture, quick transport fields and top-thirty quick
  expansion. Shared overlay checkbox CSS uses neutral overlay class names.
  Compatibility-only guards explicitly reject obsolete quick requests instead
  of silently computing a restricted candidate search as a full result.
- Search result model is6. Optimizer checkpoints include its shared constant;
  browser/child identities, latest-result cache and cycle task restoration
  reject old model/task signatures. Old task records, engine jobs, browser
  library records, research snapshots and reports are retained without being
  resumed or relabeled as new full-search results. Protocol version/endpoints
  are unchanged; coordinator/relay/launcher keep their shared protocol source.
- Deleted `screening-parameter-client.ts` and `screening-parameter-library.ts`
  because their sole runtime purpose was the removed feature. Recoverable
  pre-edit copies live under Git-ignored `outputs/full-screening-migration/`
  with `.bak` extensions. The existing parameter-library test file is preserved
  and repurposed into13 full-only policy/removal/resume tests; overlay identity
  tests now exercise active screening checkpoints instead of deleted libraries.
- Focused tests confirm complete family grids, six finalists,36 pair crossings,
  weakest eligible-family retention, exact current-model resume, obsolete model
  restart, legacy-mode rejection and full-stage recovery. Final `npm test`
  passes342 unit tests, the production build and4 rendered-route tests;
  typecheck and final source/diff audits pass. The13 repurposed policy tests
  also pass independently. No historical market data,
  strategy-cycle return ledger or prior research source was changed.

## 2026-10-25 full-screen versus quick-screen return reconciliation

- User correctly recalled91.4477% for original EMA7/SMA11/WMA14/0.125%.
  Reproduced it from the old full-screen504-session snapshot,2024-09-27..
  2026-10-23,45 fills and8.2619% drawdown. The new45.8243% is the final500
  segment of a different quick-screen2000-session account; it must not be
  presented as the earlier full-screen result. Underlying OHLC arrays match.
- Matched dates2024-10-03..2026-10-23, both starting flat: full-screen original
  parameters91.9439%, new EMA8/SMA10/WMA14/0.10%73.1478%; quick-screen original
  38.2139%, new50.2945%. Thus the new combination improves only the tested
  quick path and worsens the original full-screen path. Four extra days and
  inherited state do not account for the principal source-path difference.
- Narrowed report labels to the actual quick-screen provenance and added the
  matched-source caveat. The earlier broad implication that the new parameters
  upgrade the original full-screen strategy is not supported. No product
  settings, source data, strategy winners or existing research results change.

## 2026-10-25 expanded5..16 grid and adaptive segmentation research

- User clarified the desired direct train-block/next-block experiment and that
  100/300 sessions were illustrative. Added `BLOCK_DESIGN.md`, `block-study.ts`,
  four focused tests, localized report generator and matplotlib chart in the
  existing isolated overlay study. Only research/docs change; no production
  rule, preference, source request/result or active queue is modified.
- Full grid is13824 independent EMA/SMA/WMA5..16/eight0.025%..0.2% thresholds,
  all three controls on. Full2000 best remains EMA8/SMA10/WMA14/0.10%,166.2851%
  return/-29.0334% drawdown, versus holding176.7222%/-31.7989%.
- Compare equal training/update lengths40,60,80,100,126,160,200,252,300,400,500.
  Common1500 deployment starts2020-09-02. Training starts empty in each past
  window with causal full-history indicator warm-up; one actual live account
  preserves holdings/pending sells across updates. Winner ties prefer current
  settings and report their count. Full-grid plus145 training windows means
  2,018,304 candidate-window evaluations;146 atomic numeric caches use46 MiB.
- Only development1000 days select length252: development36.9597%, final500
  17.0804%, common1500 60.3530%, drawdown25.8075%. Holding respectively62.5570%,
  65.8165%,169.5463%; current fixed common63.0324%. None of11 policies beats
  holding over common1500 or final500.100-day common22.8515%, last20.0059%;
  300-day common27.1982%, last8.0081%. This does not support profitable periodic
  retuning within the tested equal-length policy class.
- 252-day winners beat holding in1/6 actual deployment blocks. Empty-start
  frozen versions have median relative holding wealth+0.3486% at20 days,
  +0.0159% at40,-2.1894% at60,-4.9653% at126; small overlapping cohorts prevent
  reliable expiry inference. Age tables also isolate development-only outcomes.
- Report: `research/nikkei-overlay-stability/output/blocks-5-16/report.html`.
  Run `block-study.ts`, `block-report.ts`, then `block-plot.py`. Four new tests
  and five existing research tests pass. Full `npm test` passes341 unit tests,
  build and4 rendered-route tests. Same-command resume reuses all146 grids;
  all5832 overlapping old-grid settings match within1e-9, every policy's fold
  returns compound to its actual continuous return, and report links/source
  identities pass. Historical quick-library vintage limitations
  and previously explored dates remain explicit.

## 2026-10-25 2000-session mixed-overlay stability research

- Added isolated `research/nikkei-overlay-stability/`: declared design, bounded
  actual quick-job reconstruction, frozen raw bars/plans/hashes, atomic signal
  and 128-candidate grid checkpoints, focused tests, Chinese report locale,
  report generator and matplotlib chart export. Production rules, preferences,
  local engine and original results are unchanged; pre-existing working changes
  remain intact. No network price refresh or new screening is performed.
- Source is1293 actual decisions over2000 sessions,2018-08-08..2026-10-23.
  Exact market prefixes, completed results and matching costs are verified.
  Quick candidates change159->171 on2024-11-22. Historical training vintages
  are unverified; final500 overlaps previously studied dates. These are
  conditional historical checks, not an independent end-to-end holdout.
- Current controls128.6533%/-30.3825%; all off48.3488%/-26.4044%;
  holding176.7222%/-31.7989%. Current500-block returns40.3264%,-1.2027%,
  13.1001%,45.8243%. Full-grid best EMA8/SMA10/WMA14/0.10% returns166.2851%
  with29.0334% drawdown, but nearby81-setting median118.8389% exposes fragility.
- All70 rolling policies use past-only training, a common1244-session interval,
  development offsets756..1499 and final500 separate. Development-selected
  return/756-history/252-update gives29.8558% development and10.0244% final500;
  fixed current gives1.5542% and45.8243%. Automatic updating is not supported.
- Post-hoc single-dimension follow-up finds EMA8 alone as the first1500's
  best entry period: full152.5533%/-28.4933%, last50058.0582%. Matching
  next-open sensitivity120.1782% versus current106.7989%. Keep it as a small
  prospective research candidate; the website's EMA7 constant was not changed.
- Frozen age analysis uses50 overlapping252-day vintages per history/score.
  756-day return-selected settings show only0.16..0.29 percentage point mean
  advantage over current in the first120 days, then-1.6795 points in121..252.
  No fixed useful lifetime or reliable cadence can be inferred from these
  overlapping historical samples. Report complete policy/fixed menus and costs.
- Reproduce with `npx tsx research/nikkei-overlay-stability/analyze.ts`, then
  `npx tsx research/nikkei-overlay-stability/report.ts` and
  `python research/nikkei-overlay-stability/plot.py` (matplotlib required).
  All8 controls reconcile2000 daily targets with production. Five focused
  research tests pass. Full `npm test` passes341 unit tests, production build
  and4 rendered-route tests; typecheck passes. A second matching-identity run
  reuses all46 grid chunks successfully; stale-identity rejection was also
  observed and only this task's reproducible derived chunks were regenerated
  after a script type fix. Report links, source/design identities and absence
  of undefined content pass. The existing extensive user work is not reverted.

## 2026-10-25 EMA8..14 fallback entry comparison

- User requested backup EMA8..14 entry after EMA7 is vetoed by negative WMA14.
  `ema-fallback-entry.ts` compares seven backup positive turns, same-day versus
  strictly-later confirmation, and persistent versus invalidation-aware intent.
  Backup supplements bypass WMA; original buys and SMA11 exit policy stay intact.
  This is28 variants plus a complete91.44772% baseline fill reconciliation.
- Persistent same-day backups return75.14/75.14/75.14/73.04/73.69/77.85/77.85%,
  drawdown11.22-11.23%. Strictly-later returns91.45/89.48/89.48/88.33/88.33/
  88.33/88.33%, drawdown8.26%. Cancelling invalid later intents yields current
  equality for EMA8..10 and90.29% for EMA11..14. None beats current.
- Four monitored rally metrics remain unchanged within numerical tolerance.
  July31 same-day backups clear August3; strict persistent EMA9..14 buy August5
  then clear August6. Two tests cover all28 modes' causality and selective
  execution; typecheck passes. Outputs are `output/ema-fallback-entry*` under
  the rally study. No production change, source refresh or queue reset occurred.

## 2026-10-25 deferred EMA7 entry comparison

- User proposed remembering EMA7 turns rejected by negative WMA14 and buying
  after WMA14 turns positive. `deferred-ema-entry.ts` compares persistent waiting
  with cancellation on nonpositive EMA7 or any original reduce signal. Deferred
  execution requires flat/no raw signal/positive WMA; newer blocked turns renew
  intent and any normal entry consumes it. No production rule was changed.
- Full control fill ledger reconciles91.44772%/8.26194% drawdown/45 fills.
  Persistent intent gives89.37312%/8.26194%/53; cancellation-aware intent
  92.35439%/8.26194%/49. Four rally coverage/returns remain identical.
  August5,2026 buy clears August6 in persistent mode; conservative mode cancels
  July31 intent on August3's original sell. Next-open sensitivity99.40
  ->91.25/96.22%, so the small close-proxy gain is not robust to timing.
- Three research tests and typecheck pass. Atomic ledgers/events and summary
  are under `research/nikkei-cycle-rallies/output/deferred-ema-entry*`.

## 2026-10-25 WMA3 exit-assist comparison

- User asked for WMA3 assistance on clears. `wma-exit-assist.ts` compares
  nonpositive slope releasing pending original reductions, and a positive-to-
  nonpositive crossing forcing flat with same-day buy suppression. Original
  EMA7/SMA11/WMA14 entry policy remains the primary base; prior unadopted EMA
  priority is tested separately. Both baseline full fill ledgers reconcile.
- Current base91.44772%/8.26194% drawdown/45 fills becomes66.91016%/8.87415%/64
  for pending-only release and33.98694%/11.18295%/80 for forced clear.
  May21,2026 buys clear May28 instead of June8; fourth rally coverage
  90.91 ->45.45%, account return10.84 ->4.77%. Faster signals interrupt rallies
  under current reentry rules. EMA-priority comparison also worsens70.70
  ->48.82/20.95%. No production rule was changed.
- Three focused tests and typecheck pass. Full ledgers, transitions, sensitivity
  and summary are `research/nikkei-cycle-rallies/output/wma-exit-assist*`.

## 2026-10-25 EMA7 supplemental-entry priority comparison

- User asked to let an EMA7 positive-turn supplement bypass a negative WMA14.
  `ema-entry-priority.ts` preserves original flat-buy WMA filtering, raw-signal
  precedence, inherited partial adds and SMA11 >0.125% deferred-exit behavior.
  No production option, queue or source was changed.
- Full baseline fill reconciliation passes. Return91.44772 ->70.70105%,
  drawdown magnitude8.26194 ->13.02249%, fills45 ->66. Twelve supplemental
  entries bypass negative WMA in the altered path. Four monitored ranges stay
  unchanged. July31,2026 buys but the original strategy clears August3.
- Next-open sensitivity99.40 ->86.72%. Two causality/priority tests and
  typecheck pass. Atomic ledgers and summary live under
  `research/nikkei-cycle-rallies/output/ema-entry-priority*`.

## 2026-10-25 downward-turn menu expanded to3..12

- User specified3..12 rather than the initial7..15 range. Updated diagnostics
  and causality tests for30 profiles /60 warning-confirmation combinations.
  Final summary is `output/downturn-signals-3-12-summary.json`; earlier output
  remains provenance. Same frozen source,22 retrospective peak labels.
- WMA3:74 signals,22/22 coverage within ten sessions, mean1.55-session delay,
  18/22 before the first3% decline. EMA3:78 signals, same coverage/timing.
  WMA4:67 signals,22/22,1.77 sessions,17 timely; WMA5:62,22/22,2.09,16 timely.
  These suggest short-period research candidates, not general predictive accuracy.
- Forward-ten-day endpoint losses>=2% occur after about22-25% of these signals;
  greater sensitivity includes recoveries/ordinary pullbacks. No exit-return
  simulation, production replacement or active-job change occurred. Two tests
  and typecheck pass with the final expanded menu.

## 2026-10-25 downward-turn slope diagnostics

- User requested SMA/EMA/WMA periods for more downward turning points.
  `downturn-signals.ts` compares7..15:27 positive-to-nonpositive confirmations
  and27 still-positive weakening warnings. It uses frozen504-session data;
  no production model, trade rule, queue or source changed.
- Retrospective local-peak/next-ten-session3% decline labels yield22 targets.
  EMA7/WMA7 confirm22/22 within ten sessions at mean2.27-session lag, but
  only14/22 before the first3% drop. Counts are60/52 respectively. WMA9
  confirms22/22 at2.95 sessions with46 signals and13 timely labels.
  SMA11 confirms17/22 at4.41 sessions with37 signals and6 timely labels.
- Coverage is not predictive accuracy. Roughly one-fifth of EMA7/WMA7 signals
  precede a10-day endpoint loss>=2%. Historical label criteria and overlapping
  forward windows are disclosed. No automatic clear/override was backtested.
- Two causality/label tests and typecheck pass. Summary and complete signal
  dates are `research/nikkei-cycle-rallies/output/downturn-signals-summary.json`.

## 2026-10-25 entry/exit timing review

- User asked for earlier entries/clears on the current mixed model. Research
  `timing-review.ts` checks matched WMA13/WMA7 gate, SMA10 exit, threshold0.15%,
  and a new EMA7-positive / WMA14-negative-to-nonnegative unlock supplement.
  It preserves raw signal priority and current gate through the production
  controller. No production rule change or optimization rerun was issued.
- Current 91.45%/8.26% drawdown fully reconciles. Alternatives return 75.04,
  75.18, 73.78, 65.84 and83.02%, respectively. Unlock draws down10.88%, adds
  six supplemental entries in its path, and leaves all four monitored ranges
  unchanged. Threshold0.15 clears Oct23,2025 instead of Nov12, lowering that
  rally's coverage from100% to20%. Earlier is not a consistent improvement.
- One focused test and typecheck passed. Full ledgers and summary are under
  `research/nikkei-cycle-rallies/output/timing-review*`; short atomic reruns
  need no new checkpoint. Existing source bars and active task remain unchanged.

## 2026-10-25 WMA14 gate scope comparison

- User requested comparison of negative WMA14 blocking all adds/entries instead
  of only flat entries. `wma-add-gate.ts` preserves current mixed-model rules,
  source winners, costs, original signal priority and pending-sell cancellation.
  No production rule or checkbox changed.
- Full baseline fill ledger reconciles. Expanded gate returns 91.0546315%
  versus 91.4477169%; maximum drawdown stays -8.2619391%; fills 44 versus45.
  Only August 25, 2026's 60% ->100% add is blocked (slope -0.15467595%).
  Original next-day clear was profitable; all four monitored rally coverage
  and returns remain unchanged. Next-open sensitivity 99.40 ->98.08%.
- Three focused research tests and typecheck passed. Atomic full ledgers and
  summary live under `research/nikkei-cycle-rallies/output/wma-add-gate*`.
  This is a one-event same-sample difference, not evidence of general superiority.

## 2026-10-24 current controls adopt mixed averages

- User selected EMA7 positive-turn flat supplement, SMA11 daily slope >0.125%
  deferred reductions/clears, and WMA14 negative-slope flat-entry prohibition.
  Both page controls retain independent choices and default checked.
- Added explicit `ema7-sma11-wma14-v1` in shared overlay options, feature cache,
  saved-plan validation, settings/cache identities and page memo dependencies.
  No-model old plans preserve the legacy SMA formulas. Shared UI setters always
  choose the new model when applying old flags, so labels match active behavior.
- Preference v3 preserves v2/v1 booleans without deleting recoverable keys.
  Ordinary ledgers remain next-open; cycle close-proxy timing and original
  signal priority/pending-sell semantics remain unchanged. Existing-position
  increases are still exempt from the flat-entry gate.
- Production mixed controller fully reconciles the frozen research result:
  91.44771689225757% / -8.261939052687188%, all 45 fills identical.
  Four new focused tests plus ten legacy tests passed. Final `npm test` passed
  typecheck, 341 unit tests, production build and four rendered tests. One earlier
  full attempt hit the existing coordinator stall/restart test's timeout; the
  final full rerun passed without modifying that test or engine behavior.
- Browser verified both pages' three checked new labels and research independent
  gate toggling, false persistence after reload and restoration to all checked.
  Current running 40/80 cycle task remains active; no queue restart was issued.

## 2026-10-24 positive accelerating SMA12 entry research

- User asked to supplement on an SMA12 positive turn OR a positive daily
  normalized slope strictly greater than yesterday. `accelerating-entry.ts`
  reuses the production controller, so raw-signal priority, SMA11 gate and
  SMA12 >0.2% pending-exit behavior remain unchanged. No production change.
- Frozen cycle10 control fully reconciles. Extension gives 72.3968133%
  versus 83.0576889%, drawdown -9.6757634% versus -8.1092907%, 70 versus57
  fills. Range coverage improves to 71.05/80/78.57/90.91%, but range returns
  are 9.65/0.46/17.37/10.84%. Six acceleration entries are path-specific.
- Without SMA11 gate, return also falls 74.62731 ->65.09698%. Gate-on
  next-open sensitivity falls 79.00647 ->77.16046%. This is same-sample
  research; increased coverage is not evidence of better overall performance.
- Outputs and complete ledgers: `output/accelerating-entry*` under the study.
  Design and focused tests cover equality, negative improvement, causality,
  raw-signal precedence and independent gate enforcement.

## 2026-10-24 SMA/EMA/WMA overlay research

- User expanded all three overlay periods to 7..15 and exit thresholds to
  0.025/0.05/0.075/0.1/0.125/0.15/0.175/0.2 percent. This supersedes the earlier
  12-session cap. Frozen cycle10 winners and costs remain unchanged.
- `research/nikkei-cycle-rallies/ma-type.ts` shares registry average formulas,
  causal cached features and the production-equivalent account semantics.
  `ma-threshold-grid.ts` computes 157464 combinations in 216 atomic chunks;
  restart validates identities and reuses completed chunks. One threshold's
  compact metrics remains in memory; selected leaders retain complete ledgers.
- Current SMA12/SMA12/SMA11 0.2% fully reconciles 83.0576889% and all fills.
  Fixed-period uniform EMA/WMA return 36.8643/29.4912%. Uniform-type grid bests
  are SMA12/SMA8/SMA11 0.075%: 83.43%; EMA15/EMA13/EMA13 0.15%: 53.21%;
  WMA7/WMA11/WMA14 0.025%: 82.87%.
- Exploratory best: EMA7 supplemental entry, SMA11 exit guard >0.125%, WMA14
  nonnegative flat-entry gate. Return 91.4477169%, drawdown -8.2619391%,
  45 rebalances; coverage 73.68/100/89.29/90.91%. Next-open sensitivity 99.40%.
  Threshold 0.075% on the same averages gives 88.14% / -6.98% drawdown.
  Period neighborhood has only 2/18 above current control, median 62.38%.
  Results are repeatedly inspected history, not independent validation.
- Thirty focused research tests and typecheck passed. Full compatible-chunk
  resume reproduced the final summary SHA-256 exactly. No production options,
  preferences, screening task state or source bars were changed. Standalone
  Chinese report and complete CSV are in this thread's visualization directory.

## 2026-10-24 SMA11 gate controls and cycle explanation

- Added an independent SMA11 negative-slope flat-entry checkbox to both pages.
  User explicitly requested default checked, matching the existing two defaults.
  Version-2 preferences migrate the older two choices and default the third
  flag to true; explicit new false choices persist. Saved-plan validation and normalized cache identities carry
  `entrySlopeGate`; disabling it preserves previous two-flag behavior.
- The shared state machine blocks original and supplemental entries only while
  flat and close(t)<close(t-11); zero slope is allowed. Existing-position adds
  and exits are unchanged. Native orders consult completed previous bars, and
  rejected buys cannot bypass the ledger gate. No automatic delayed entry.
- User requested deletion of the overlay explanation text and the unused
  parameter-traversal display box. Removed that explanatory paragraph from the
  shared controls and the display box from research; retained the controls.
- Reconciled all dates/targets/prices: three flags on the frozen cycle10 give
  83.0576889336516% (57 fills); gate alone 36.48897124790938% (27 fills);
  previous two flags 74.62731173084941% (75 fills). Benchmarks unchanged.
- Clarified schedule: evaluation has 504 account dates, warmup comes from prior
  source history, and 206 strong-trend/same-direction candles skip reoptimization,
  leaving 298 tasks. The gate depends on bars, not trailing screening length.
- Audited the user's screenshot against completed cycle128 (+28.4434%). It
  held 60% from 2026-01-26; actual close weights were 60.2504% on April 6 and
  60.2575% on April 7. SMA12 was falling April 6 and turned positive April 7,
  but the account was not flat, so no supplemental entry was permitted.
- Final `npm test` passed: typecheck, 337 unit tests, production build and four
  rendered/source tests. Updated the obsolete traversal-box assertion to expect
  its user-requested removal. Browser verified three default-checked controls,
  deletion of the explanation/box, independent gate toggling and persistence
  of explicit false after reload; restored the requested all-checked state.

## 2026-10-24 negative SMA slope flat-entry research

- User requested cycle10 with no flat-account entry while SMA X slope <0,
  X=3..12. `entry-slope-gate.ts` reuses the production state machine and frozen
  298 signals; tests original cycle10 and supplement+0.2%-guard bases separately.
  Original and supplemental flat entries are gated; existing-position adds and
  exits are unchanged. Equality permits entry; rejected requests are not queued.
- Ungated ledgers reconcile all executed dates/targets/prices and returns:
  33.46158% and 74.62731%. All 20 variant ledgers, blocked attempts, summaries,
  range/subperiod metrics, next-open sensitivity and comparison CSV are atomic.
- Historical best original-only gate is SMA10: 39.57%/-3.67% drawdown. Best
  combined-account gate is SMA11: 83.05769%/-8.10929%, 57 fills, 19 original
  and 2 supplemental attempts blocked. Four range coverage/returns unchanged
  from the 74.63% control: 63.16/20/78.57/90.91% coverage. Improvements arise
  outside the four monitored ranges. Not every block is an avoided loss.
- Nearby SMA10/12 combined returns 68.04/72.29%, so the SMA11 optimum is not
  a broad stable plateau. These are repeatedly seen data, not independent
  validation. No production option or live screening task was changed.
- Verification: 25 research tests and typecheck passed; baseline fills tie out.

## 2026-10-24 trade legend proportions

- Wide 28x6 global legend boxes flattened built-in triangle/diamond symbols;
  the sell legend also lost its series rotation. `buildPriceChartLegend`
  now supplies square custom paths for trade markers, explicit sell direction,
  aspect preservation and 10px icon height while retaining 28px line samples.
  Chart marker positions, trade behavior and indicator line styles are unchanged.
- Verification: browser shows upright buy, downward sell and regular diamond
  legend symbols. Full `npm test` passed: typecheck, 334 unit tests, production
  build and four rendered/source tests.

## 2026-10-24 production SMA12 position overlays

- User requested independent checkboxes on the research workspace and cycle
  validation, then explicitly changed both defaults to checked. Shared controls
  retain each page's explicit choices in versioned localStorage preferences.
- `lib/analysis/sma-position-overlay.ts` owns one account's SMA12 positive-turn
  supplemental entry and daily normalized slope >0.2% deferred exit. Sell
  requests remain pending until protection fails; an original increase cancels
  stale requests. Original signals block supplemental entry, even when unfilled.
- Ordinary single/allocation ranking, applied charts, live allocation guidance,
  shortlist plans, saved plans and screening history carry overlay settings.
  Close-derived overlay intent executes at the following open; native price
  orders retain fill prices and consult only the preceding completed SMA.
  Daily-only guards fail explicitly for legacy intraday callers. Both flags
  absent/off preserve legacy behavior and identity. Full/quick parameter
  libraries and screening/shortcut checkpoints isolate enabled configurations.
- Cycle flags only replay inherited account decisions from existing selected
  winners. They do not rerank winners, change task signatures, modify queued
  requests or restart active jobs. Completed results recompute on flag changes;
  current active runs keep configuration locked. Same-close proxy timing and
  two-bar sequence rules remain intact; holding benchmark stays unmodified.
- Production cycle replay of the frozen 298 selections reconciles all 75
  executed dates, targets and prices against the 0.2% research ledger:
  return 74.62731173084941%, holding 57.32493037836347%.
- Final full `npm test`: typecheck, 333 unit tests, production build and four
  rendered/source tests passed, including rendered default-checked controls.
  Browser confirmed defaults on both pages, independent toggling and
  reload persistence on research; cycle controls correctly lock during the
  user's active 128-session validation run. The active queue was not changed.

## 2026-10-24 supplemental-entry deferred exit study

- User capped guard averages at 12 sessions. `exit-guard.ts` replays the frozen
  SMA12 entry account with 30 guards (SMA7..12 x slope 0/0.1/0.2%, price, both)
  and four explicit scope/discard/hysteresis/persistence diagnostics. Initial
  longer-average outputs are superseded and excluded from the current summary.
- Guarded sell requests remain pending and execute at the first unprotected
  completed close, including skipped screening dates. A fresh original increase
  cancels pending sells. The guard never opens a flat account by itself.
- Coverage-oriented candidate SMA12 slope >0.1% daily: return 71.35%, drawdown
  -12.85%, 63 fills; range coverage 68.42/100/78.57/90.91%; range returns
  9.03/4.42/17.37/10.84%. Unguarded SMA12: 71.82%, -11.76%, 90 fills.
  Slope >0.2% gives 74.63%/-11.83% but only 20% second-range coverage.
  Slope >0 gives 50.98%/-19.46%; discarding protected sells (price + slope)
  gives 47.64%/-25.10%. Do not equate improved rally coverage with better risk.
- Candidate slope-0.1% returns -5.23% in 2026-06-30..10-23, versus unguarded
  SMA12 about +9.25%; all subperiods are reused data, not fresh holdouts.
  Source/model identity, full baseline fill/return tie-out, atomic bounded
  replay and next-open sensitivity are retained. No production or queue change.
- Verification: twenty research tests and `npm run typecheck` passed.
  Tests cover prefix invariance, pending/released exits, new-buy cancellation,
  partial targets, scope and hysteresis/persistence.

## 2026-10-24 SMA flat-account entry comparison

- User requested six overlays on the actual ten-session selections: SMA7..12
  slope turns positive, account empty and no original signal -> full entry.
  `research/nikkei-cycle-rallies/sma-flat-entry.ts` preserves all 298 selections
  and resolves later original signals on the actual inherited holding.
- Primary no-signal definition is no last-two-bar signal on a screening date;
  even an unfilled reduce or a sequence-suppressed signal blocks supplementation.
  Skipped screening dates have no permitted execution signal. No new SMA exit,
  fund split, screening run or production change is introduced.
- Same-source/cost comparison: SMA7..12 total returns respectively
  33.82/33.51/43.62/31.85/36.55/71.82%; drawdowns
  -9.20/-7.22/-9.55/-14.50/-13.74/-11.76%. SMA12 beats historical holding
  57.32% and prior 40/80 prototype 48.89%, but all six miss the second rally.
  Prior 40/80 has 73.68/100/75/100% holding-day coverage of the four ranges;
  SMA12 has 34.21/0/10.71/27.27%. Do not equate coverage with captured price return.
- Signal cache is source/model-verified, all outputs atomic, resource bounds
  and retention reuse the prior frozen study. Baseline fills/return and prior
  40/80 source identity are checked before comparison. Original live tasks,
  production modules and preexisting changes remain untouched.
- Verification: all fourteen research tests and final typecheck passed;
  no-supplement ledger and previous 40/80 input identities reconcile. Repeated
  replay summary SHA-256 is unchanged:
  `b237db3d66a747a265547adea2df1078b4e69d0a0d83577e21c3ec51cecc7ef6`.
  Standalone Chinese comparison report/chart were rendered and inspected,
  including the complete nine-row coverage table. Comparison and trade CSVs
  expose exact interval return/coverage counts and supplemental dates.

## 2026-10-24 configurable cycle monitoring ranges

- Validation settings support zero or more inclusive date ranges, initially
  2025-04-21..2025-06-16, 2025-10-21..2025-11-04,
  2026-03-30..2026-05-12 and 2026-05-20..2026-06-03.
- `strategy-cycle-monitoring.ts` computes held trading sessions divided by
  available evaluation sessions from the selected report's executed rebalances.
  A positive partial allocation counts as held after the close; entries count
  that date and exits do not. State carries into each monitoring range.
  Overlapping ranges are independent. Dates outside the evaluation are excluded;
  actual covered dates and counts are shown, and no-data is distinct from 0%.
- One versioned localStorage preference (`quantscope-cycle-monitoring-ranges-v1`)
  retains edits including an empty list. Changes recompute completed results
  without changing screening task identity, queues or recovery. Invalid date
  drafts show an error until corrected. Storage failures are visible.
- This is a synchronous calculation over the existing bounded evaluation bars;
  no new source, cache, background job or progress checkpoint is required.
  Preferences are one replaceable user configuration, with no TTL/history.
- Verification: typecheck, all 326 unit tests in a serial pass, production
  build and all four rendered/source tests passed. Browser inspection confirmed
  all four default ranges and unclipped date controls. Initial parallel
  `npm test` passed 325/326; the existing launcher process-exit test timed out
  under load and passed unchanged in the complete serial rerun.

## 2026-10-24 ten-session missed-rally study

- Current user objective supersedes the initial fund-split/fixed-switch framing:
  independently screened longer-cycle strategies jointly judge one account's
  rebalances with cycle10. Strategy identity changes over time; the causal
  selection/decision procedure is fixed. See `JOINT_DESIGN.md` and follow-ups.
- The research prototype ranks 22 fixed registered trend tuples over five
  longer windows at each of 298 exact-prefix dates. It uses the shared ordinary
  next-open ranking ledger, durable atomic per-date choices and current target
  evidence on skipped screening days. This is a bounded standalone menu, not
  an exhaustive full-family/combination result presented as such.
- Thirty joint rules were compared. 40/80 plus ADX/DMI direction confirmation
  gives 48.89%/-12.16% under the primary close proxy; cycle10 remains
  33.46%/-8.28%, holding 57.32%/-22.70%. Four-rally candidate returns are
  3.98/4.42/11.37/14.38%. The primary outperformance goal is not achieved.
  Next-open sensitivity is 66.62% versus holding 60.19%; do not mix conventions
  or describe the alternative fills as validated China-product execution.
- Current hero evidence is `output/joint-confirmation-summary.json` and
  `output/joint-confirmed-decision-plan.csv` within the research folder. Earlier
  blended allocation CSV and fixed-switch results are retained experiments.
- Joint selection resume produced the identical summary SHA-256
  `705debe8cfe38e68be0d9a67eb956e2540baa950e5cbcfa269c8c2b208f3fabc`.
  A standalone Chinese reader report and comparison chart were generated in
  the task visualization directory; its date selector was browser-verified
  against the 2026-04-08 40-day Donchian / 80-day ROC joint decision.
- Independent monitoring source/test files appeared in the shared checkout
  during this research. They and all earlier production edits were preserved;
  this study only adds research files and updates its linked documentation.
- Verification: full `npm test` passed (320 unit tests, production build, four
  rendered/source checks); all ten additional research checks and final
  typecheck passed. Prefix causality, single-account decisions and baseline
  ledger equivalence are covered. Raw/archive inputs and preexisting code
  changes are preserved; no live queue or product task was touched.

- Added isolated research in `research/nikkei-cycle-rallies/`; no production
  screening/execution behavior, active task, or queue is changed. Frozen input
  reproduces all 298 decisions and the live 33.46% return / 62 fills exactly.
- Four user-selected rally windows expose inherited empty positions, reversal
  exits, and no recent entry despite a theoretically long selected plan.
  Simply checking signals daily or synchronizing target state worsens the full
  historical return. Thirty disclosed trend/core/weight diagnostics do not beat
  matched-convention buy-and-hold. A 70% EMA10/30 + 30% cycle10 research candidate
  returns 40.80% versus 33.46% for cycle10 and 57.32% for holding, with greater
  drawdown than cycle10. A 504-row CSV makes the candidate targets reproducible.
- Archived 20/40 horizons have 102 verified shared decisions over 185 sessions;
  both miss the fourth rally. They use older ranking model/max-three settings,
  so the report distinguishes this from a same-model period comparison.
- Atomic per-variant output/checkpoint enables idempotent reruns. Inputs are
  bounded, hash-verified, frozen and retained; no scheduled refresh or cleanup.
  Main data/summary and source hashes are in the research folder. The live UI
  still shows separate period reports and has no blended-target trading feature.

## 2026-10-24 incoming-winner execution and chart navigation

- Supersedes the earlier retained-previous policy below: the user selected the
  incoming winner on conflicting signals. Main return and all chart markers
  now use that account; the old-policy return card and comparison copy were
  removed at the user's request. Internal research totals remain reproducible.
- Same-close-model tasks migrate the previous conflict-policy signature to
  `incoming-current-signals-on-conflict-v1`, preserving completed snapshots,
  frozen quick parameters, settings, and queue mappings. The live completed
  298-unit task restored without rescreening: execution +33.46%, benchmark
  +57.32% for the selected complete period.
- Cycle canvas dragging moves the date window in the drag direction. Native
  inside panning is disabled, custom panning starts only inside a plot grid,
  and slider/legend interactions remain independent. Other charts retain
  their default content-pan direction. Live right drag increased window start
  from 55.40% to 58.04% with unchanged width; slider right drag also moved later.
- Regression coverage includes main-policy fills/return, signature migration,
  both pan directions and boundaries, and cycle inside-zoom configuration.
- Verification: typecheck passed; all 320 tests passed with test concurrency
  limited to one; production build and all four rendered/source checks passed.
  Standard `npm test` first hit the pre-existing timing-sensitive coordinator
  intentional-stall assertion under parallel load. No assertions were removed.

## 2026-10-24 opt-in top-three quick screening

- Added a checkbox in research Optimization scope and cycle Validation settings.
  Full future screens collect compact per-family top-ten complete tuples without
  changing ordinary full mode. Quick mode uses three distinct execution finalists
  per family, all covered eligible families, 3 x 3 pair crossings, and the
  previous category's top thirty allocated results for each subsequent layer.
- Shared period-specific IndexedDB libraries match instrument, window, objective,
  costs, filters, exclusions and model/grid versions. Missing profiles are an
  actionable error, never an implicit full traversal or missing-family search.
- Cycle tasks freeze candidate lists and include them in recovery identity.
  Worker and local engine receive identical candidate lists; exact disk restart
  carries compact ranking metadata. Cycle winner compaction preserves metadata.
- Existing queued requests/required protocol and ordinary task identity are
  unchanged. Current legacy results cannot reconstruct all families' top ten;
  the user chose future full screenings as the source and no supplementary rerun.
- Libraries retain the newest full single-window decision for each key (at most
  32 keys). Quick mode cannot train itself. Multi-range/rolling quick mode is
  explicitly unsupported. Historical profile reuse is adaptive research.
- Work is bounded to ten metric rows per family plus the existing finalists;
  IndexedDB writes/eviction are atomic, out-of-order older decisions do not replace
  newer profiles, frozen cycle lists survive pause/refresh, and quick uploads are
  bounded to 64 units per batch. No background monitor or external source added.
- The user reduced quick mode from ten to three tuples per family to avoid
  the 10 x 10 pair-search expansion. Full libraries still retain ten compact
  metric rows for compatibility; quick mode loads and executes only three.
  For the current 53 volume-excluded families this is 159 versus 39,934
  standalone evaluations. Category expansion remains top thirty per layer;
  whole-run time savings remain workload-dependent.
- Layout follows the clarified request: the research checkbox sits below the
  optimization objective; the cycle checkbox is a 40px field below initial cash
  with a 20px checkbox. Quick mode is distinct from ordinary exhaustive mode.
- Verification: typecheck, all 318 unit tests in a serial final pass, production
  build and all four rendered/source checks passed; 17 targeted parameter/local
  child checks passed. Browser checks confirmed both checkbox positions, 40px
  cycle field/20px checkbox, missing-library failure before compute, durable
  profile round-trip/newest-decision protection and bounded tuple replay.
  Default parallel `npm test` intermittently hits the existing coordinator
  intentional-stall timing assertion under the seven-child active workload;
  that suite passed independently, and the final serial suite passed unchanged.
- The active 298-unit batch was never cancelled or restarted. A cost audit
  found 25 units with 53 eligible families and 273 with 57. For a captured
  57-family/five-strategy ordinary checkpoint the projected full evaluation
  count is 665,896; the quick-mode conservative bound is 50,733 (92.38% fewer
  evaluations, not a measured wall-clock speedup). Detailed formulas and the
  aggregate estimate are preserved in `TECH_RESEARCH.md`.


## 2026-10-24 Bollinger visibility and SMA coexistence

- Fixed clipped Bollinger tracks by including finite enabled price-indicator
  line values in the current visible OHLC range. Offscreen values, warm-up
  nulls, pane studies, strategy references, and trade markers are excluded.
- Bollinger boundaries use blue (#2196F3), its basis uses orange (#FF9800),
  and all three remain solid. SMA uses aqua (#00BCD4) and yellow (#FDD835),
  automatically dashed only while Bollinger is enabled. Wider legend samples
  match the actual strokes. No saved configuration or formulas change.
- Palette reference checked on 2026-10-24:
  https://www.tradingview.com/pine-script-docs/concepts/colors/
  This adopts named Pine colors rather than claiming a fixed TradingView
  indicator preset, which users can customize.
- The change is a short synchronous chart calculation over existing bounded
  bars; it adds no network calls, cache, background job, or recovery state.
- Verification: typecheck, all 305 unit tests, production build, and all four
  rendered/source tests pass. Live N225 chart shows complete bands and dashed
  dual SMA; existing pan/zoom, strategy styles, and precision checks pass.

## 2026-10-24 missing 2026-10-23 Nikkei candle

- Reproduced a stale successful Yahoo response ending at 2026-10-22 while the
  official Nikkei source had published the complete 2026-10-23 candle. Primary
  transport success had prevented missing-date recovery.
- Added one shared fixed-primary supplement used by active workspace refresh,
  background shortcuts and the non-strict Yahoo API used by cycle validation.
  Recent date gaps trigger an official tail probe. Two completed overlapping
  OHLC bars must match within 0.01%; only missing completed dates are inserted.
- The primary remains Yahoo; existing OHLC is immutable and supplemental bars
  carry provider/time provenance. Official volume is not invented; later Yahoo
  catch-up can fill zero volume without rewriting prices. Source failures retain
  existing data with a classified warning, and abort propagates normally.
- Runtime work uses the existing incremental refresh and canonical persistence,
  bounded to a ten-bar official query and 10,000 retained bars. No full refresh,
  separate scheduler, durable job, new cache or automatic raw-data deletion is
  needed. Unresolved older gaps remain outside the bounded tail repair.
- Live verification now shows 6,565 bars, 2026-10-23 close 62693.16, primary
  Yahoo Finance, and one officially supplemented bar. The latest API returns
  five bars through 2026-10-23 with per-bar official provenance. Raw tail sample
  and source registry preserve the original public evidence.
- Verification passed: full `npm test` (TypeScript, 303 unit tests, production
  build and four rendered route/source tests), all six targeted supplement
  tests, and `git diff --check`. Live API and browser both show 2026-10-23 while
  retaining Yahoo as the primary. Existing user edits remain intact.

## 2026-10-24 retained previous strategy on conflict

- After testing conflict-only next-day confirmation, the user explicitly chose
  to retain the previous strategy on conflict. Product `updateReturn` and chart
  `rebalances` now use that executed account. `newOnConflictReturn` is the
  incoming-winner comparison; `oldOnConflictReturn` remains a compatible alias
  of the selected executed total. Signal labels come from the actual chosen
  branch. The usual two-bar sequence constraints and same-day close proxy stay.
- Only the conflicting decision follows the previous chronological winner's
  CURRENT-date signals; subsequent screens reconsider normally. There is no
  product wait/three-bar workflow. Task signatures/restoration now require
  `previous-current-signals-on-conflict-v1` as well as the existing timing model.
- `research/nikkei-cycle-conflicts/delayed-confirmation.ts` evaluates the user's
  clarified experiment: hold only on conflict, then use the exact next trading
  session's newly selected winner and its final three bars. Ordinary decisions
  still use two bars. The two-bar-delay control isolates waiting from lookback.
  The existing reduce-before-later-increase hold constraint extends to three
  bars explicitly; due confirmation takes precedence over another day's wait.
- Of 37 conflicts, 27 on 14 dates have a next-session archived winner; ten are
  excluded. At 10 sessions, three-bar delay versus two-bar delay is 0 wins,
  14 losses, 13 ties. Among 13 complete continuous histories with conflicts,
  three-bar delay loses to previous-on-conflict in nine and wins in four.
  Overlap, sparse dates, archived hybrid rankings and missing-next-day selection
  limit the evidence. The detailed report retains all assumptions and outcomes.
- The extension reuses frozen input and has its own atomic hash/model-validated
  group checkpoint and bounded sequential replay. No existing raw data or prior
  study results are removed. The original study reads `newOnConflictReturn`
  explicitly so its historical baseline remains reproducible after this choice.
- Verification passed: full `npm test` (TypeScript, 297 unit tests, production
  build, four rendered route/source tests), all four research tests, and
  `git diff --check`. Both original and delayed studies resume successfully;
  both summary hashes are unchanged after excluding generation timestamps.

## 2026-10-24 Nikkei same-day cycle execution and conflict analysis

- The user clarified that cycle validation is only for Nikkei 225. Japan's
  present 14:30 UTC+8 close permits analysis before China's 15:00 close.
  Completed Nikkei daily closes are an explicitly requested same-day proxy;
  domestic ETF prices, FX/premiums, different holidays and computation delay
  are not modeled. JPX's 2024-11-05 session extension is documented.
- The cycle page now filters non-Nikkei instruments and incomplete/future bars.
  Explicit start/continue merges five latest bars into canonical full history
  through shared primary/fallback validation. Cached restoration remains fast.
- Cycle-only close-price executions reuse the allocation ledger. First and
  final evaluation-day decisions can execute at their own close, with fees,
  slippage, and no earlier signal-day return attributed to new exposure.
  Ordinary backtests, historical optimizer ranking, and engine protocol stay
  unchanged. `nikkei-completed-close-v3` isolates task/report identity.
- The user explicitly retained reduce-then-increase hold and
  increase-then-reduce reduce-only. Same-direction signals use their final
  target; a quiet newest completed bar falls back to the previous bar. All
  signals belong to the final two complete bars of the CURRENT decision prefix.
- The full-period candle chart and establish/increase/reduce/clear markers
  remain. The page also displays opposite-intent count and continuous
  old-on-conflict return. Only conflict dates use the previous chronological
  winner's current signals; later screens reconsider. Policies never select
  branches based on subsequent returns.
- `research/nikkei-cycle-conflicts/` freezes 1,573 exact-prefix-verified archived
  winners across 12 windows and replays both event branches and continuous
  policies. Replacement conflicts: 37 on 19 dates; cross-window conflicts: 73
  on 11 dates. Among 21 complete histories containing conflicts, old-on-conflict
  wins 15 and incoming-winner wins six. The report discloses overlapping
  periods, only 19 distinct replacement dates, archived hybrid rankings, cost
  and inherited-position sensitivities, and unstable five-session subperiods.
  This supports a visible comparison, not a universal automatic policy switch.
- Inputs and resumable group state are hash-validated and atomically persisted;
  processing is sequential with bounded jobs, bars, input bytes, and one causal
  timeline at a time. Existing source caches/research are not modified.
- Verification passed: full `npm test` (TypeScript, 297 unit tests, production
  build, four rendered route/source tests), the research ledger-equivalence
  test, `git diff --check`, and a resumed study run with an identical complete
  summary hash after excluding its generation timestamp. The first page test
  run exposed an obsolete subtitle expectation; it was updated to the new
  Nikkei close-replay title and the full rerun passed.

## 2026-10-24 cycle replacement signal catch-up verification

- Confirmed the rolling report already checks both final trading sessions of
  each selected plan, including yesterday's signal when today has none. The
  existing directional sequence rules and next-open execution remain intact.
- Added end-to-end report regressions for inherited-position liquidation,
  delayed establishment, repeated-signal deduplication, the two-session cutoff,
  actual fill dates, and slippage. The page now explains catch-up explicitly.
- This bounded replay uses the existing task snapshots and needs no additional
  checkpoint, cache, or long-running resource mechanism.
- Verification passed: full `npm test` (TypeScript, 294 unit tests, production
  build, four rendered route/source tests) and `git diff --check`. The initial
  run hit the coordinator restart timing assertion; its isolated six-test
  suite and the complete rerun both passed without coordinator changes.

## 2026-10-18 shortcut display rollback with bug fixes retained

- Verification passed: full `npm test` (TypeScript, 293 unit tests, production
  build, four rendered route/source tests) and `git diff --check`.
- Reverted the new signal-date/operation-price presentation and automatic
  rebalance projection feature at the user's request. The original shortcut
  layout, single/dual per-slot prices, and multi-leg support/risk fields are
  restored. Forecast workers, queue/cache code, feature-only tests, and their
  documentation were removed. No existing research data or user database was
  deleted; an earlier browser forecast cache, if present, is now unused.
- Retained `BacktestPerformance.executedAllocation`. Current shortcut position
  reads actual executed exposure from the same replay as chart fills, rather
  than a newest-close target still waiting for the next open. Inherited
  exposure remains held without a synthetic entry. Existing multi-leg action
  text identifies pending changes explicitly.
- Retained venue-local daily completion in `market/session.ts`. Shanghai's
  midnight must not prematurely complete a still-trading US daily bar.
- `tests/execution-state.test.ts` preserves regression coverage for pending
  entry/exit versus fills, inherited exposure, intrabar allocations, and Japan,
  China, and US closing boundaries. Forecast-specific tests were removed only
  because the corresponding feature was explicitly rolled back.

## 2026-10-03 evidence-based combination-family pruning

- Added `scripts/analyze-screening-rank-pruning.mjs` and
  `npm run analyze:screening-pruning`. The read-only report inspected 215 local
  checkpoint generations and found 27 usable jobs covering 85 current two-
  through six-strategy result categories.
- The evidence rejects aggressive standalone-rank pruning: the median category
  winner needed a rank-22 component and the 90th percentile needed rank 53 of
  57. A 90% family cutoff changed the objective in 8.2% of categories and lost
  as much as 0.284 return percentage points; 80% was worse.
- The smallest tested cutoff with an objective-equivalent stored alternative in
  every category was 95%. The central combination optimizer now ranks completed
  standalone family winners under the active objective and lets only the top
  `ceil(95%)` enter pair and forward-expansion stages. The current 57-family
  registry therefore contributes 55 families to combinations while standalone
  and EMA screening remain exhaustive.
- The screening result model is now version 5, preventing pre-cutoff
  checkpoints and latest-result caches from joining the changed search domain.
  All screening entry points inherit the rule through
  `optimizeStrategyCombinations(...)`.
- This is intentionally conservative: the measured theoretical pair-space
  reduction is about 7.1%, and end-to-end savings will be smaller. The existing
  data does not support a lower universal x or a claim of dramatic speedup.

## 2026-10-02 disconnect-safe cycle execution

- Screening protocol version 8 makes the persisted coordinator queue the owner
  of submitted cycle work. Closing a streaming response no longer writes
  cancellation markers or kills children.
- Strategy-cycle validation no longer translates `beforeunload` or `pagehide`
  into cancellation. A restored task whose status is `running` automatically
  reattaches to its deterministic jobs after the page loads.
- Explicit Pause, reset, and replacement by a different task retain immediate,
  durable batch cancellation. A resumed task with persisted local job IDs will
  not silently fall back to a duplicate browser Worker run while the local
  engine is unavailable.
- Protocol, coordinator, rendered-route, launcher, restart-recovery, and full
  application verification cover this ownership change.

## 2026-09-30 screening-state watcher isolation

- The Vite development server now excludes
  `data/state/screening-engine/**` from file watching. Cycle validation can
  create thousands of request, checkpoint, derived-data, and result files;
  these are runtime state rather than source inputs and previously caused the
  application process to retain a file-watcher handle for each directory.
- Page-close behavior from this historical entry was superseded by protocol v8
  on 2026-10-02; disconnects now preserve unfinished local jobs.
- Cancellation now publishes the in-memory `cancelled` status only after its
  durable marker is written. A status read can no longer report cancellation
  before restart recovery is guaranteed to keep that job dormant.
- The rendered source contract now verifies both the existing Wrangler-state
  exclusion and the screening-state exclusion.
- Strategy-cycle validation now shares the research workspace's device-local
  canonical daily-series fast path. Selection bounds, completed-report replay,
  and a new validation run read the same provider-validated full history from
  IndexedDB before making a remote request; a successful network fallback is
  written back through the canonical profile gate. This avoids repeated slow
  full-history calls without shortening or synthesizing K-line data.

## 2026-09-28 detailed full-period rebalance actions

- The strategy-cycle full-backtest chart now classifies every actual allocation
  change as establish, increase, reduce, or clear from its prior and target
  allocations. This changes chart labels and marker grouping only; execution,
  fills, costs, and the continuous-account report are unchanged.
- The research workspace's `One-click N-day` batch already creates or reuses an
  `N日` strategy folder inside each instrument, saves the best single or
  combination result for the active objective, and promotes that result to the
  top of the matching folder. A 10-session setting therefore produces `10日`.
- Verification passed: strict TypeScript, 289 TypeScript tests, production
  build, four rendered route/source tests, and `git diff --check`.

## 2026-09-26 screening protocol compatibility guard

- The local screening protocol version now has one source of truth at
  `config/screening-engine-protocol.json`. The browser protocol export, Node
  coordinator, Windows launcher, current cycle maintenance script, and tests
  consume the shared value instead of repeating protocol `7` literals.
- Batch result collection now treats non-404 4xx status responses as protocol
  incompatibility and exits immediately. Strategy-cycle validation leaves its
  running state, persists an error, and displays localized instructions to
  restart QuantScope and continue reading completed disk results.
- Project rules, architecture, feature linkage, module patterns, README, and
  debugging guidance now define the protocol compatibility boundary and require
  its clients, health contract, launcher, queue recovery, UI copy, maintenance
  tools, and regression tests to change together.
- Verification passed: strict TypeScript, 289 TypeScript tests, production
  build, four rendered route/source tests, and `git diff --check`.

## 2026-09-26 trend-triggered strategy-cycle validation

- The screening-period control is now an inclusive start/end range with an
  integer step. For example, `8-20` with step `2` evaluates
  `8/10/12/14/16/18/20` independently on the same causal trigger dates. The
  2048-unit guard counts every `period x trigger-date` job.
- Cycle validation now has a maximum combination-size control from two through
  six strategies. The bound is part of task/checkpoint identity and is passed
  through both browser Worker and loopback-engine protocols, so stages above
  the selected size are not computed.
- Completed reports retain one continuous-account return and rebalance list per
  screening period. Period buttons above the full-backtest candlestick chart
  switch its totals and actual rebalance markers without rerunning the task.
- Loopback screening protocol version 7 raises the coordinator batch, status,
  cancellation, and lease boundaries from 512 to 2048 job IDs. The launcher
  rejects an already-running v6 relay so the expanded frontend queue cannot be
  submitted to a stale 512-job process.
- This change is isolated to the strategy-cycle validation product. The main
  research workspace, ordinary backtests, saved-shortcut refresh, and global
  execution policy are unchanged.
- The adjustable screening-period endpoints accept 5 through 491 trading
  sessions; both defaults remain 128 sessions.
- The fixed screening-interval control was removed. Every exhaustive run still
  uses the configured trailing screening window. One screen occurs before the
  evaluation range; later screens occur only for a neutral normalized MA(2), a
  doji, or a candle opposing a trend of at least 30 degrees. Strong-trend
  continuation candles retain the current plan, and the final evaluation bar is
  not submitted because it cannot affect a later fill.
- The replacement plan inherits the continuous account allocation. Only its
  last two bar-to-bar target signals can adjust that position. Increase-only or
  reduce-only sequences use the last target, reduce then increase does nothing,
  and increase then reduce may only reduce. Directional clamps prevent a signal
  from reversing the inherited position.
- The report now contains only `Every update` and the buy-and-hold benchmark.
  Its existing full-period candlestick chart remains and plots the actual
  rebalances of the every-update account.
- Verification passed: strict TypeScript, 287 TypeScript tests, production
  build, four rendered route/source tests, and `git diff --check`.

## 2026-09-25 cycle numeric-input commit behavior

- Strategy-cycle `Screening window` and `Evaluation history (days)` now use the
  same shared committed-number control as the main research workspace. Focus
  selects the existing value, typing edits an independent string draft, blank
  text remains temporarily valid, and blur or Enter performs integer and
  min/max normalization. Escape restores the prior committed value.
- The former eager `onChange` handlers no longer rewrite each keystroke, so an
  intended value such as `1000` cannot be appended to or transformed by the
  previous controlled value while it is being entered.
- Final verification passed: 281 TypeScript tests, production build, four
  rendered/source checks, and `git diff --check`.

## 2026-09-25 dynamic cycle evaluation-history limit

- The strategy-cycle page now loads the selected instrument's daily history
  when its shortcut group is selected and sets the `Evaluation history (days)`
  input maximum to the returned K-line count. Restored values and manual edits
  are clamped to that instrument-specific bound instead of a fixed 512 days.
- The independent 512 optimization-unit safety bound is unchanged. A long
  history can therefore be selected when its screening interval keeps the
  generated decision count within that queue limit.
- Final verification passed: 281 TypeScript tests, production build, four
  rendered/source checks, and `git diff --check`.

## 2026-09-25 six-strategy screening ceiling

- New one-click and cycle-validation screening stops after the six-strategy
  discovery and allocation stages. The seven- and eight-strategy result groups,
  progress labels, allocation candidate inputs, and optimizer stages are
  removed, so a complete optimization now has twelve stages.
- Existing saved A-G, A-H, and A-I plans remain readable and replayable for
  backward compatibility, but fresh screening cannot create a plan with more
  than six strategies. Screening-engine protocol version 6 prevents older
  completed jobs that may contain seven- or eight-strategy winners from being
  reused as fresh results. Screening result-model version 4 likewise rejects
  the previous device-local latest-result snapshot.
- The result navigator and stacked result tables now expose standalone through
  six-strategy categories only. Tests assert that a seven-strategy candidate is
  not produced even when eight distinct strategy inputs are available.
- Final verification passed: 281 TypeScript tests, production build, and four
  rendered/source checks.

## 2026-09-25 full-period cycle trade charts

- The five total-return results remain based on four separate continuous
  allocation accounts and one buy-and-hold benchmark. Each of the four
  accounts now retains its backtest's actual rebalance records, including the
  cost-bearing first-day entry; switching candidates without an executed
  allocation change creates no trade marker.
- The cycle page displays a full-evaluation candlestick chart below the five
  totals. Four buttons select the latest, previous, higher-return, or
  lower-return account's buy/sell markers. The full evaluation range stays in
  place, and the slider/drag controls preserve zoom while switching accounts.
- Chart markers are reconstructed from completed local screening snapshots;
  the persisted task schema and screening coordinator are unchanged. The chart
  adds at most the bounded evaluation-bar series and four bounded rebalance
  lists in browser memory. A focused chart test checks full-period candles,
  first/last markers, direction, and exclusion of out-of-range records.
- Final verification passed: 281 unit tests with test-file concurrency set to
  one, production build, four rendered HTML tests, targeted ESLint, and
  `git diff --check`. The default parallel `npm test` run hit the existing
  coordinator lease-cancellation timing test once under load; that test passed
  alone and in the complete sequential run without changing its code.

## 2026-09-25 interval cycle validation totals

- The strategy-cycle page now accepts one integer screening interval (default
  five sessions) above the screening-window input (default 128 sessions).
  Evaluation history is the actual trading interval; it requires the full
  screening window before its first session. For 504 evaluation sessions and
  a five-session interval, 101 winners are needed: one before evaluation and
  one after each of the first 100 completed intervals. The final four-session
  segment trades from its preceding decision without a terminal screen.
- Each update compares only the current and immediately previous screening
  winners on the same trailing window, with configured commission and
  slippage. Four uninterrupted allocation accounts apply latest, previous,
  higher-return, and lower-return choices; a fifth value is the same-period
  buy-and-hold benchmark. Initial entries execute at the first evaluation
  open and pay costs. Previous winners expire after one comparison round.
- A new task signature keeps legacy completed daily transition tasks separate
  from this interval report. Existing winner-only checkpoints, local-engine
  lease/cancellation, and the 512-screening-unit cap remain in use. No saved
  market data or completed screening results were rewritten.
- Verification: `npm test` passed with 280 unit tests, a production build,
  and four rendered HTML checks. Focused rolling-schedule and replay tests
  cover the first decision, partial final interval, adjacent-winner aging,
  continuous-account ordering, entry-cost benchmark, and incomplete results.
- Remaining risk: the five returns are historical walk-forward estimates for
  one instrument and chosen parameters. The lower-return rule is a hypothesis,
  and optimization/search configuration can affect which plan wins each
  screen. A full fresh N225 screening run was not performed in this change.
- A read-only replay of 71 available five-session winners from the retained
  N225/128-session/total-return task, evaluated 2025-03-12 through 2026-08-24,
  produced benchmark +78.16%, latest +27.06%, previous +12.96%, higher +27.21%,
  and lower +12.80% under 0.03% commission and 0.02% slippage. These results
  verify the new report path on saved data; they do not represent a newly run
  optimizer or an independent out-of-sample confirmation.

## 2026-09-25 shortcut numbering and batch placement

- Each strategy shortcut displays its one-based position within its strategy
  folder or unfiled section. The number reflects the current persisted order,
  including manual drag or keyboard reordering.
- After one-click screening saves and assigns a strategy, it reloads the
  persisted shortcut list and moves that strategy to the top of its matching
  session folder through the existing order API. A failed ordering request
  leaves the instrument pending in the existing local batch checkpoint, so a
  retry can finish the placement without creating a duplicate strategy.
- The one-click button, screening window, and destination folder all use the
  first sample-validation period's trading-session count. For example, changing
  that field from 128 to 96 changes the action to 96 days and targets `96日`.
- The shortcut list remains bounded by the existing 200-record API limit; a
  saved record outside that limit produces an actionable batch failure instead
  of silently claiming it was placed first.
- `npm test` passed: typecheck, 278 unit tests, production build, and four
  rendered HTML checks.

## 2026-09-25 current cycle result retention

- The current completed N225/128-session/total-return cycle task has 356
  decision results (indexes 6169-6524) in batch
  `batch-e9746526351c7207958a7e7b`. Its task record reports 356/356.
- `scripts/compact-current-cycle-results.ts` verified that exact manifest,
  compacted all 356 existing result files to their selected winners, then
  removed 782 other job directories and 19 other batch directories.
- The retained results total 3.83 MiB; the entire screening-engine state
  directory is 6.95 MiB. Exactly 356 readable one-winner `result.json` files
  and their one shared batch directory remain. An interrupted one-result run
  was repeated successfully before the full run, demonstrating idempotent
  resume. The discarded old jobs and unused candidates were intentionally
  removed at the user's request; there is no archive of them.
- A temporary, read-only browser database audit copy remains at
  `%TEMP%/quantscope-cycle-audit-20260925` (about 23 MiB). Automatic approval
  review rejected both attempted cleanup commands. It is outside the project
  and should be removed manually when convenient.

## 2026-09-25 configurable cycle validation and compact results

- The cycle screening window is adjustable from 20 to 491 sessions, defaulting
  to 128; decisions remain daily. Minimum evaluation history and the pair price
  chart span both use `screening window + 20 + 1` sessions. The 128-session
  default therefore requires 149 evaluation sessions and 504 sessions yield
  356 optimization units.
- Cycle job result files now retain only the selected winner and summary
  metadata. Existing full result files remain readable and are not rewritten.
  The legacy daily-schedule signature token is retained so completed 128-session
  tasks with matching settings reuse their existing selection snapshots.
- The pair explorer shows instrument price candles and old/new rebalance points
  through the change day. Future price candles carry no rebalance points.
  Pair navigation sits beneath the chart; 5/10/15/20-session returns remain
  visible above it. A completed task still rebuilds its report on page load.
- Full `npm test` passed: typecheck, 278 unit tests, production build, and
  four rendered HTML checks. A sampled legacy 1,162,028-byte result shrank to
  10,663 bytes (109x) with the winner-only representation.

## 2026-09-24 pairwise cycle-return explorer

- The cycle-validation report now keeps only the new/old return-comparison
  presentation. The daily-winner stability cards, aggregate recommendation
  card, and recent-20 transition list are no longer rendered.
- Each 5/10/15/20-session aggregate reports old and new median returns plus the
  median, mean, range, and sign counts of `new - old`. The same future
  difference is separately summarized for events where the incoming plan did
  or did not beat the outgoing plan over their shared 128-session window.
- Up/down controls traverse every adjacent winner pair. Its cumulative-return
  chart starts `148 + outgoing-winner duration + 1 incoming day` sessions before
  the change boundary and extends up to 20 sessions after it. Old/new rebalance
  arrows appear throughout the pre-change window through the incoming day, but
  never in the appended future section.
- A completed persisted task now fetches its instrument and rebuilds the newest
  report automatically when the page opens; users no longer need to press
  Continue merely to reveal previously completed snapshots. The conditional
  128-session groups have a dedicated visual heading inside every horizon card.
- Conditional 128-session groups now translate the sign of their mean forward
  `new - old` return into an explicit new-strategy-better, old-strategy-better,
  or tied label and show that signed mean. Their zero-dominated median is no
  longer rendered.
- All displayed transition aggregates exclude strict-zero observations. Old
  and new median returns independently omit their zero returns; difference
  medians, means, ranges, counts, and conditional groups omit zero `new - old`
  events. Displayed sample counts therefore mean non-zero-difference events.

## 2026-09-24 maximum-return screening defaults

- Fresh research-workspace intervals and strategy-cycle validation tasks now
  default to the shared `totalReturn` screening objective. Balanced score and
  Sharpe remain available as explicit user selections, and restored workspace
  snapshots retain their previously selected objective.
- Both pages expose the same Chinese objective labels: `综合评分`, `最大收益`,
  and `最大夏普`; strategy-cycle validation also uses the same `优化目标`
  field label as the research workspace.

## 2026-09-24 daily strategy stability and switching evidence

- This historical page-close cancellation design was replaced by protocol v8
  on 2026-10-02. Disconnects now preserve the durable queue; only explicit
  Pause, reset, or task replacement cancels unfinished jobs.
- Daily strategy-cycle validation now requires at least 148 evaluation sessions
  and 148 available bars before scheduling work. This minimum combines the
  fixed 128-session screening window with the longest 20-session forward-return
  comparison; shorter requests are rejected without running screening units.
  The progress total is exactly `evaluation sessions - 148`, so the maximum
  504-session input schedules 356 daily optimization units rather than 504.
- Strategy-cycle validation now fixes its method at one 128-session screening
  on every historical trading day. The update-interval and screening-window
  controls and their interval comparison report were removed.
- Exact consecutive daily winners form stability episodes. Per-plan reporting
  exposes completed episode count, median, average, maximum, and the probability
  of remaining the winner for at least 5, 10, 15, and 20 sessions. The current
  unfinished episode is right-censored rather than allowed to understate the
  completed average.
- Every daily winner change freezes the old and new plan and replays both from
  one cash baseline for 5/10/15/20 sessions with existing next-open/intrabar
  execution, commission, and slippage. Later winner changes do not truncate the
  pending comparison.
- Aggregate complete events now produce an explicit adjustment conclusion:
  switch after the earliest sufficiently supported horizon, keep the old plan,
  avoid both, observe longer, or wait for at least five complete events.

## 2026-09-24 cycle-validation comparison controls

- The cycle-validation price chart now uses the research workspace's two
  rebalance arrows: an upward triangle below the bar for increased allocation
  and a downward triangle above the bar for reduced allocation. Marker color,
  rather than five unrelated shapes, separates correct-direction hits,
  opposite-direction adjustments, missed adjustments, and extra signals.
- The combined window/interval result selector and wide 15-column matrix were
  replaced by independent screening-window and single-update-interval
  selectors. With one update interval fixed, compact cards compare every
  configured screening window and switch the chart directly.
- The chart tooltip still exposes both candidate and retrospective reference
  dates and target allocations, so removing the duplicate reference marker
  layer reduces clutter without discarding event detail.

## 2026-09-24 shortcut-batch stop and resume semantics

- The period-derived shortcut batch previously wrote its localStorage
  checkpoint after every successful instrument. An explicit Stop therefore
  left an ordinary partial checkpoint, and the next 128-day click repeatedly
  opened at a stale saved count such as `4/6`.
- Batch checkpoint version 2 is now explicitly failure-backed. A fresh run does
  not create a resumable batch checkpoint until an instrument fails; subsequent
  successful saves advance that failure checkpoint so retry progress remains
  accurate. Old version-1 checkpoints are rejected.
- Clicking Stop marks the abort as user-requested and immediately removes the
  batch checkpoint. The aborted run also enforces the removal before settling,
  so the next click starts at `0/N`. Each fresh batch also receives a new run
  identity for its underlying screening jobs, preventing a stopped job's local
  engine checkpoint or completed result from being silently reused. A failed,
  non-stopped run retains that run identity and its successful instrument keys,
  then resumes only the pending instruments.

## 2026-09-24 cycle-validation price overlay

- The strategy-cycle validation report now retains the individual candidate
  and next-vintage reference rebalance events behind every aggregate matrix
  cell without changing the existing chronological matching or metric rules.
- A selectable candlestick chart displays only the current evaluation range.
  It overlays next-vintage reference adjustments, correct-direction candidate
  adjustments, opposite-direction adjustments, missed reference events, and
  extra candidate signals as distinct marker layers. The result selector and
  screening-window buttons in the detail table switch the chart cell, and the
  shared ECharts controller preserves zoom and direct horizontal pan.
- Verification passes strict TypeScript, all 273 TypeScript tests (including
  event-detail classification and chart-layer coverage), the production build,
  all four rendered route/API tests, and ESLint with only the two pre-existing
  `MarketWorkspace` unused-function warnings.

## 2026-09-23 cycle progress reconciliation

- The local coordinator can finish cycle jobs out of submission order, while
  the page previously waited for one job at a time. Durable results could
  therefore show more than one hundred completed files while IndexedDB and the
  visible counter remained blocked behind the first unfinished job.
- The coordinator now exposes one bounded batch-status read. The page polls the
  whole pending set, imports every completed result immediately, and persists
  each recovered snapshot idempotently. A chunked single-job fallback keeps an
  already-running version-4 relay usable until it is restarted.
- A second recovery defect could leave an atomically committed `result.json`
  classified as queued or running in coordinator memory, especially when a
  child outlived an earlier relay instance. Status and result reads now
  reconcile against the durable result, stop duplicate work, and expose the
  disk-completed unit immediately. This explained the observed 103 durable
  results versus 46 page-visible completions.

## 2026-09-23 direction-first cycle validation

- Opposite-direction adjustments no longer count as event hits or contribute
  to lead/lag, allocation-error, or timing-hit statistics. They are exposed as
  a separate severe-error count.
- Two- and five-session hit rates now use the full reference-event count as the
  denominator and require both correct direction and timely execution. A late
  rate among correct-direction hits makes delayed action visible separately.
- The ex-post next-vintage account-return gap was removed from the report. It
  replayed a future-selected plan over the preceding segment and therefore was
  an oracle guardrail rather than isolated execution regret.
- Same-direction return regret now uses paired paths from the prior reference
  rebalance through the later compared event date. Both paths share the start
  allocation, reference target allocation, and terminal price; only their
  rebalance execution date and fill differ.
- Verification passes strict TypeScript, all 271 TypeScript tests, the
  production build, and all four rendered route/API tests.

## 2026-09-23 divisor-grid cycle reuse

- Cycle decision dates already use a de-duplicated union and each candidate
  cadence subsamples immutable `(decision, window)` snapshots. A minimum
  interval that divides all larger intervals is therefore the only candidate
  grid computed; a one-session interval covers every integer cadence and the
  five-session retrospective reference grid.
- A regression now fixes both the one-session and five-session divisor cases,
  and the validation page explains the reuse contract.

## 2026-09-23 Windows checkpoint manifest replacement

- A live cycle job completed a checkpoint generation but Windows returned
  `EPERM` while renaming `checkpoint/manifest.tmp` over the existing
  `manifest.json`. The old manifest remained valid and the new section files
  were intact, so no committed checkpoint was corrupted, but repeated child
  restarts exhausted the coordinator retry limit.
- Local screening now retries transient `EPERM`/`EACCES`/`EBUSY` rename
  failures, then moves the prior target to a uniquely named recovery backup
  before publishing the new manifest. A failed publish restores the old target;
  startup can read a surviving backup or completed temporary manifest if a
  process stops inside the two-step Windows replacement.
- Manifest temporaries are unique per process, stale temporary/backup files and
  superseded sections are cleaned up best-effort after commit, and shared
  derived-data publication uses the same replacement primitive.
- Verification passes strict TypeScript, all 269 TypeScript tests, the
  production build, and all four rendered route/API tests.

## 2026-09-23 next-rebalance event validation

- Strategy-cycle validation no longer ranks screening-window/update-interval
  cells by realized return. Screening windows remain configurable and are not
  fixed at 128 sessions.
- Every configured window is screened on a shared five-session historical
  vintage grid. For each interval, the next same-window vintage is replayed
  retrospectively over the preceding segment to form an explicitly ex-post
  reference event stream; candidate refresh policies use only their selected
  causal vintages.
- The initial report showed reference/matched/missed/extra rebalance events,
  direction agreement, signed and absolute session error, two- and five-day
  hit rates, target-allocation error, timing-only return difference in basis
  points, and an ex-post account-return guardrail. The later direction-first
  revision above removed that oracle-like account comparison and tightened hit
  semantics. It still makes no automatic refresh-cadence recommendation.
- The first selected-range initialization is excluded from event scoring, the
  final vintage without a following label is right-censored, and event matching
  is chronological and one-to-one within a ten-session tolerance.
- Verification passes strict TypeScript, all 267 TypeScript tests, the
  production build, and all four rendered route/API tests.

## 2026-09-23 restart-safe strategy-cycle queue

- Root cause of the reported cycle-validation interruption was split across
  two lifecycle gaps: the coordinator kept its submitted batch queue only in
  memory, so a relay restart orphaned durable requests until the page manually
  resubmitted them; page teardown also recorded its polling abort as an
  explicit pause even though the local queue continued.
- Screening-engine protocol version 4 writes an atomic batch `queue.json` and
  per-job cancellation markers. Coordinator startup reconstructs unfinished,
  non-cancelled batch jobs from their durable request/shared-bar files and
  resumes the bounded process pool without browser involvement. A later
  explicit Continue clears cancellation markers through idempotent submission.
- Strategy-cycle teardown now only detaches polling. Only the Pause action
  cancels local jobs and persists the task as paused.
- Full verification passes: strict TypeScript, all 265 TypeScript tests,
  production build, and all four rendered route/API tests. Coverage includes a
  coordinator-recreation regression that proves a submitted missing result is
  regenerated from the persisted batch queue and a cancelled result stays
  dormant.

## 2026-09-23 adaptive multi-CPU screening queue

- The loopback screening coordinator now runs independent queued optimization
  units in parallel Node child processes. Each unit retains its existing exact
  checkpoint, watchdog, restart, cancellation, and process-level heap isolation.
- Pool size is detected at relay startup from Node's available parallelism and
  physical memory. It reserves one logical CPU, reserves 25% of memory with a
  2 GiB minimum, budgets 4 GiB for each active child, and caps concurrency at
  eight. Low-memory and low-core machines safely remain at one child.
- Parallelism is intentionally between independent jobs. Candidate traversal
  inside one screening job remains ordered and single-child, preserving exact
  tie behavior and avoiding duplicated finalist graphs.
- Focused verification covers 8/16/64/128 GiB policy cases and observes a
  two-slot coordinator completing a three-job batch with exactly two children
  active at peak.

## 2026-09-23 unattended strategy-cycle queue

- Strategy-cycle validation now pre-submits every incomplete bounded unit in
  one compact full-series request to the existing loopback screening
  coordinator before collecting results. The coordinator materializes each
  causal prefix and continues its bounded child-process queue without browser
  polling, so a sleeping, backgrounded, or closed tab no longer blocks the
  next unit.
- IndexedDB task version 2 stores deterministic local job IDs alongside
  completed selection snapshots. Reopening and pressing Continue reattaches to
  completed/running jobs; an explicit Pause cancels all submitted unfinished
  jobs, while component teardown leaves them running.
- Cycle batches now retain one immutable columnar bar file instead of one copy
  per optimization unit. Each request stores a causal prefix count, each child
  constructs only that prefix, same-decision windows reuse entry-filter
  derivations, and the browser hashes their shared prefix once. Window-specific
  ranking and combination beams remain isolated, preserving exact results.
- Verification passed strict TypeScript, all 264 TypeScript tests (including a
  three-job no-browser-polling and causal-prefix regression), the production
  build, all four rendered route/API tests, and lint with only two pre-existing
  `MarketWorkspace` unused-variable warnings.

## 2026-09-22 strategy-cycle validation workspace

- Added `/strategy-validation`, reachable from the research workspace. It
  selects canonical instruments already present in the saved-backtest shortcut
  bar and jointly compares configurable screening windows and strategy update
  intervals.
- Every historical screening request receives only bars through its decision
  close. Shared decision snapshots avoid rerunning the same window for each
  update interval, and every matrix cell uses one continuous allocation
  backtest so update boundaries retain holdings and transaction costs.
- The latest task is stored in the
  `quantscope-strategy-cycle-validation` IndexedDB database after every
  completed decision/window unit. Matching market/configuration signatures
  resume without duplicate work. This initial page-driven scheduling boundary
  was superseded by the 2026-09-23 coordinator queue above.
- Input counts are capped at eight windows and eight intervals, and a schedule
  above 512 optimization units is rejected before execution. Default values
  are 64/128/256 screening sessions, 5/10/20/40/60 update sessions, and 504
  evaluation sessions.
- Verification passed the complete 263-test TypeScript suite, four rendered
  route/API tests, strict TypeScript, production build, lint with only two
  pre-existing workspace warnings, and live in-app-browser rendering with
  eight shortcut instruments.

## 2026-09-21 bounded chart memory during screening progress

- Screening progress no longer rebuilds the full price-chart option when no
  strategy backtest is applied. `MarketWorkspace` now passes one stable empty
  trade collection instead of allocating a new array on every progress render.
- The reproduced 6,544-bar N225 run previously redrew the canvas 131 times in
  20 seconds while the renderer working set grew from 376 MB to 449 MB in 47
  seconds. After the stable-input fix, the same progress path produced zero
  canvas clears in 20 seconds and the renderer stayed between 269 MB and 295
  MB across the following 45-second sample. The shared chart boundary also
  covers shortcut-batch progress without running its record-writing workflow.

## 2026-09-21 non-interrupting screening and stable long-history sources

- Changing the visible instrument or opening another saved strategy no longer
  aborts an active one-click screening job. The job retains its original
  immutable series and instrument key, continues through the existing exact
  checkpoint path, and publishes results only when that original instrument is
  visible. Its cached result remains keyed to the original instrument.
- Verified Shenzhen LOF `164824` now uses Tencent `sz164824` raw daily history
  as its fixed canonical primary, with Eastmoney `0.164824` retained as a raw
  verified backup. A 2026-09-21 read-only probe returned Eastmoney `rc=102`
  while Tencent returned valid daily rows and quote `1.264`, matching the
  reported source instability outside the active session.
- Screening checkpoint cadence is now one shared browser/local policy. A
  history of at least 6,000 bars, including the observed 6,680-bar Yahoo
  `^KS11` series, checkpoints every 2,048 evaluations; a machine with at most
  9 GiB physical memory uses the same bound. Candidate order, full history,
  ranking, and resume identity are unchanged.
- Exact current TOPIX remains unavailable from the reviewed no-key paths:
  Yahoo `^TOPX` returned 404 on 2026-09-21, while JPX publishes current exact
  index data through licensed/login services. Search therefore continues to
  disclose `1306.T` as a TOPIX-linked ETF proxy rather than label it as TOPIX.
- Verification passed strict TypeScript, 30 focused market/local-engine tests,
  and all three rendered workspace/API contract tests. Browser interaction,
  production build, and a complete `^KS11` screening run were intentionally
  left for user verification.

## 2026-09-15 default 60-session daily chart window

- A daily price chart now initializes to the latest 60 trading sessions,
  including after opening a saved shortcut. Shortcut metrics, guidance, and
  marker replay continue to use the latest 128 sessions; that calculation
  range no longer expands the initial chart viewport. Explicit screening
  results still focus their selected scoring-window envelope.

## 2026-09-15 Asia-Shanghai current bars and search coverage

- Saved multi-strategy shortcuts now calculate their current position, tactical
  support, core-role state, action, volatility cap, rolling return, and chart
  marker replay from the same latest-128-session range. The reproduced
  `164824` Vortex six-strategy shortcut therefore shows `60%` in both the
  shortcut and applied backtest instead of pairing a current `Opening position`
  marker with a stale `0%` value from the record's creation dates. Verification
  passed strict TypeScript, all 258 TypeScript tests, the production build, both
  rendered/source tests, ESLint, `git diff --check`, and a live browser check of
  the exact saved shortcut. One pre-existing coordinator timing test failed on
  the first full run, then passed alone and in the final complete run.
- `164824` now resolves through a deterministic verified-fund catalog to the
  Shenzhen `0.164824` Eastmoney LOF identity even when an older saved/search
  record says `164824.SHE` and `OTHER`. That compatibility path also replaces
  a short adjusted legacy cache with complete Tencent raw history instead of
  mixing price scales, so both the 2018 start and current Shanghai date recover
  without deleting saved records.
- Eastmoney daily history now tries both reviewed history hosts within one
  24-second request deadline. For SSE/SZSE indexes and ETFs, Tencent supplies
  an independent raw daily-history backup capped at 2,000 requested rows while
  retaining its one-bar latest quote path. A live Tencent `164824` request
  returned 1,971 bars from 2018-08-01 through 2026-09-15 after both Eastmoney
  hosts were independently observed closing TLS connections.
- Verification passed the focused Eastmoney/Tencent adapter and empty-cache
  recovery tests, strict TypeScript, all 255 TypeScript tests, the production
  build, both rendered/source tests, ESLint, and `git diff --check`. Live local
  API checks returned current Tencent history and quotes for `164824` and
  `513800`, plus current Yahoo gold and TOPIX-proxy daily series.
- Yahoo daily normalization now uses the explicit `Asia/Shanghai` display
  date and accepts a validated current-session OHLC snapshot from Yahoo chart
  metadata when the daily row array has not published that date yet. Exchange-
  local calendars still control refresh and close timing.
- Eastmoney-discovered LOF instruments remain on their verified Eastmoney
  identity and request raw `fqt=0` history. This avoids incomplete guessed
  Yahoo histories such as `164824.SZ` while keeping adjustment metadata honest.
- `TOPIX` and its Chinese query alias resolve immediately to the loadable,
  explicitly named `1306.T` TOPIX-linked ETF proxy. Yahoo `^TOPX` was rejected
  because its chart response contained metadata but no usable OHLC rows; the
  free JPX historical workbook ends at 2025 and is not a current feed.
- Verification passed 145 focused analysis tests after the cache-boundary
  addition, strict TypeScript, all 251 TypeScript tests, the production build,
  and both rendered/source tests. Local live checks passed both TOPIX aliases
  plus current daily API responses for gold, `513800`, and `1306.T`. Two prior
  full runs each exposed a different pre-existing launcher timing test; both
  passed individually and the final complete run passed without failures.

## 2026-08-27 strict and recoverable local startup

- The Windows launcher now probes a small versioned `/api/health` response
  instead of repeatedly rendering and buffering the complete workspace during
  cold startup. The browser opens once registered port 3000 begins listening,
  while application readiness retains the existing bounded 60-second window
  plus one 120-second listening grace period.
- Vinext development uses strict-port mode and can no longer move silently from
  the fixed 3000 origin. Before launch, exact executable path and fixed-command
  checks remove current-checkout Vinext processes left on fallback ports without
  touching another checkout or unrelated Node process. Timeout and early-exit
  paths stop the launched process tree, sweep verified leftovers, and report
  incomplete cleanup explicitly.
- Verification passed PowerShell parsing, 18 focused launcher tests, strict
  TypeScript, all 248 TypeScript tests, the production build, two rendered/source
  tests, and `git diff --check`. A live cold start found the reproduced exact-
  checkout PID 9360 on ports 3002 and 9230, removed only that process tree, and
  reached readiness in 26.6 seconds. The new health response and full root both
  returned HTTP 200; the final listeners were the new application on 3000 and
  the existing healthy relay on 3001, with no listener on 3002 or 9230. Existing
  proxy-detection and large-chunk build warnings remain non-fatal.

## 2026-08-27 proportional direct chart panning

- Direct left-button chart panning now maps pointer travel to the current
  visible data-window span instead of the complete-history span. A 100-pixel
  drag across a 1,000-pixel chart with a 20% visible window therefore moves
  that window by 2 percentage points rather than 10, matching the visual
  grab-and-drag rate while preserving synchronized panes and boundary clamps.
- Verification passed all 22 focused chart tests, strict TypeScript, all 246
  TypeScript tests, the production build, and both rendered/source tests. The
  automated local-browser refresh was blocked by the browser URL policy, so a
  fresh automated pointer-drag smoke check was not run in this task. Existing
  proxy-detection and large-chunk build warnings remain non-fatal.

## 2026-08-27 bounded cold-start readiness grace

- The Windows one-click launcher no longer reports a false 60-second failure
  when the exact vinext server process is still alive and port 3000 has begun
  listening during a cold compile. That specific progress signal grants one
  bounded 120-second grace period; a process exit, absent listener, or failure
  after the grace period still terminates startup.
- The reproduced launcher had left the exact-checkout application and relay
  running after its timeout. Both later passed the launcher's native loopback
  probes (`200` with the QuantScope title and protocol-v3 relay health), which
  isolates the defect to the fixed readiness window rather than a crash or
  port-owner mismatch.
- Verification passed PowerShell parsing, all 16 focused launcher tests, all
  246 TypeScript tests, strict TypeScript, the production build, and both
  rendered/source tests. The existing build chunk-size and proxy-detection
  warnings remain non-fatal.

## 2026-08-27 direct chart panning with visible-range auto scaling

- The price chart now supports direct left-button horizontal dragging across the
  plot. The shared chart boundary dispatches one clamped zoom window to the
  inside controller and slider, preserving the visible span and keeping every
  price, volume, and indicator pane synchronized.
- Interactive option updates preserve the live data-zoom controller while
  React recalculates the price-axis range from only the visible OHLC bars. The
  y-axis therefore continues to auto-adjust throughout a drag instead of
  freezing or interrupting the gesture.
- The shared resize observer now coalesces resize work into one animation frame
  and skips unchanged dimensions, preventing the development error overlay that
  previously obscured chart interaction.
- Verification passed with 22 focused chart tests, 245 TypeScript tests, the
  production build, two rendered/source tests, and TypeScript checking. A live
  N225 daily-series drag moved from the current 66,000-74,000 range to historical
  19,000-20,000 prices and back, with the y-axis adjusting both times and no
  browser console warnings or errors. ESLint and `git diff --check` also passed;
  Git reported only the repository's existing LF-to-CRLF conversion warnings.

## 2026-08-27 local startup and relay failure containment

- Windows migration cleanup now treats a non-zero `taskkill` result as a
  recoverable child-exit race only when the exact verified root process is no
  longer alive. A failed cleanup with a still-running root remains a hard
  startup error.
- Application and relay health probes use a bounded native Node HTTP request
  that ignores external proxy settings for their fixed `127.0.0.1` endpoints.
  External Node market requests retain the configured proxy path, preventing a
  proxy-generated loopback 503 from being misclassified as a dead service.
- The loopback market relay contains every asynchronous request failure at the
  HTTP boundary. Before response headers, failures return a stable 502 code;
  after a partial response, the affected socket is closed without creating an
  unhandled rejection.
- Relay headers, request receipt, keep-alive lifetime, and requests per socket
  are explicitly bounded. Existing 32 KiB relay-body and 15-second upstream
  limits remain unchanged; no queue or unbounded runtime history was added.
- Verification passed 18 focused launcher/relay tests, all 244 TypeScript
  tests, strict TypeScript, the production build, two rendered-source tests,
  ESLint, PowerShell parsing, and `git diff --check`. A live Windows cold start
  recovered the reproduced Wrangler no-op hang and reached HTTP readiness in
  25 seconds; an immediate second launch reused it in about six seconds. With
  proxy routing enabled, both loopback probes remained ready, and a malformed
  relay request returned the bounded 502 response while `/health` stayed 200.

## 2026-08-22 eight-strategy ceiling and fresh-run correctness

- One-click screening now stops at eight strategies. The ninth-strategy discovery/allocation stages and result group are removed, reducing optimization from eighteen to sixteen stages while leaving one-through-eight ranking precision unchanged.
- An identical completed screening request reuses its completed local-engine result. The checkpoint identity hashes every OHLCV bar together with the objective and full screening configuration, so appended/corrected market bars, objective changes, or configuration changes force a new calculation.
- Screening result model version 3 invalidates pre-change cached results and checkpoints after removing ninth-strategy screening.
- A completed local-engine calculation now retries transient final-result reads. Optional IndexedDB cache-write failures no longer overwrite a valid completed screen with the generic interrupted-run state.
- The local coordinator now automatically restarts an unexpectedly exited screening child up to three times, resuming from its latest disk checkpoint. Explicit validation errors are not retried, and repeated unexpected exits terminate cleanly instead of looping forever.
- Clicking a saved-backtest instrument group now opens the instrument with no selected or applied strategy and resets the chart to the workspace range. The existing indicator collection remains untouched, while child shortcut rows still restore their saved strategy plans.

## 2026-08-22 lossless screening pipeline completion

- Protocol version 3 uploads one binary columnar request directly from the
  browser, eliminating the remaining full market-bar JSON boundary.
- Exact checkpoints are atomic manifests over independently versioned sections.
  Frozen entry-filter, standalone, pair, and triple sections are reused during
  higher-order stages; filter eligibility arrays are derived once and persisted.
- Polling carries status and telemetry only. The compact outcome has a dedicated
  one-time result endpoint. Price and backtest charts are lazy client chunks.
- Checkpoint cadence adapts to physical memory and bar count, and the dedicated
  child uses a coarser yield cadence than the browser fallback. Candidate
  enumeration, comparison order, objective values, and rankings are unchanged.
- Fault injection proves a stalled child restarts and serves its result. The
  complete suite now contains 241 passing tests.

## 2026-08-22 screening liveness and transport hardening

- Local engine progress IPC is throttled to four updates per second instead of
  emitting optimization and validation JSON for every candidate. The UI now
  shows stage throughput, stage ETA, child resident memory, and exact restart
  count so a long high-order stage is distinguishable from a stalled process.
- A 60-second no-heartbeat watchdog terminates and resumes a child from its
  latest exact checkpoint. Three consecutive no-progress recoveries become an
  explicit error instead of an indefinite spinner.
- Immutable market bars are stored once as a typed columnar `bars.bin`; every
  resumed child reads that file rather than reparsing the original JSON object
  graph. Local checkpoints now cover 8,192 evaluations plus every stage
  boundary, halving full-state serialization/restart frequency without changing
  traversal, rankings, or completed output.

## 2026-08-22 process-isolated local screening engine

- Local one-click screening now defaults to a loopback coordinator attached to
  the existing market relay. It executes the shared core in disposable Node
  children, atomically resumes exact disk checkpoints, and limits all browser
  tabs to one heavy child at a time. The browser Worker remains a pre-start
  fallback when the loopback engine is unavailable.
- The browser transfers bars/settings once. Stages retain only state needed by
  their successors: raw entry state ends after filtering, fill state ends after
  pair allocation, rejected candidates and chart arrays never enter higher
  stages, and the UI receives progress scalars plus compact winners.
- Candidate enumeration, finalist breadth, allocation grids, scoring,
  validation periods, execution rules, and ranking precision are unchanged.
  A process-level regression test forces disk continuation and proves the final
  JSON result equals the original in-process shared core.

## 2026-08-22 core-satellite multi-strategy positioning

- Three-through-nine-leg plans now use the longest average active-run strategy
  as a long-cycle gate for a 60% core position. Remaining positive allocation
  weights form one tactical-support score that selects 60%, 80%, or 100% with
  outer thresholds and inner no-trade bands; an inactive core selects 0%.
- A causal 5-versus-20-bar EWMA true-range ratio caps exposure at 80%, 60%, or
  0% under elevated, high, or severe volatility. Risk tightening is immediate,
  so one rebalance may reduce or clear the position; cap recovery needs two
  consecutive completed bars.
- Full and summary-only timelines share the same state transition rules. Live
  shortcut guidance shows actual position, tactical support, core state, and
  volatility cap. Candidate grids and ranking precision are unchanged.
- Screening checkpoints and the latest-result cache include positioning model
  version 2, preventing binary-consensus results from resuming under this model.

## 2026-08-22 exact high-order finalist maintenance

- Three- through nine-strategy discovery no longer copies and fully sorts the
  retained pool after every evaluated candidate. A keyed index, stable binary
  insertion, and exact worst-member removal preserve the existing unordered-set
  deduplication, global limit, per-primary top-16 limit, objective tie-breaks,
  and traversal semantics.
- The shared screening comparator now short-circuits scalar comparisons instead
  of allocating a comparison array. Higher-order summary replay counts active
  legs and weights in one scalar pass and reuses empty/event constants rather
  than allocating an active-leg array and state objects for every bar.
- Candidate counts, finalist limits, allocation grids, performance formulas,
  execution prices, and displayed results are unchanged.

## 2026-08-22 streaming screening and stage-isolated workers

- Summary-only pair and three-through-nine-strategy candidates now execute from
  a monotonic allocation reader. They no longer allocate complete target,
  signal-event, intrabar-execution, layer-state, or higher-order slice arrays.
- Retained binary strategy targets use `Uint8Array`; price-order fills use a
  sparse index map; selected-window signal horizons are calculated once per
  finalist and reused across allocation candidates. Pair finalist insertion
  uses keyed lookup plus binary sorted insertion instead of repeated full-array
  scans and sorts.
- Screening input bars cross the Worker boundary as one transferable
  `Float64Array` plus times. Ranked results cross back without chart equity,
  trade, or rebalance arrays; applying a result remains the detailed replay
  boundary.
- Multi-range and rolling validation stream normalized-rank totals and retain
  only scalar per-fold rank maps. The selected report candidate is replayed
  after selection instead of retaining every candidate result for every fold.
- Every completed optimization stage atomically writes its compact checkpoint,
  aborts the stage Worker, and continues in a new Worker. This gives each stage
  a fresh JavaScript heap while preserving all candidate/finalist limits and
  exact ranking semantics.


## 2026-08-22 OOM-safe screening and stage continuation

- One-click discovery preserves the complete candidate and finalist limits but
  uses the shared execution engine in summary-only mode. Online drawdown/return
  statistics replace per-bar equity objects, and complete trade/rebalance
  objects are omitted until displayed finalists are materialized.
- Each scoring window reuses one selected-bar and intraday-session execution
  context. Multi-range and rolling fold retention keeps compact performance and
  rank evidence rather than full fold curves.
- The Worker persists versioned optimizer maps and stage ordinals to a
  request-fingerprinted IndexedDB checkpoint. The same request skips completed
  evaluations after interruption; changed inputs cannot reuse the checkpoint,
  and successful completion removes it.
- Pair/higher-order finalist caps, candidate traversal, fill semantics,
  objective comparison, and displayed detailed results remain unchanged.

## 2026-08-21 latest screening result persistence

- The latest completed one-click screening result is stored as one device-local IndexedDB record and restored after a page refresh for the same canonical instrument and interval. Starting another screening clears the prior temporary record, and successful completion writes its replacement; server-side compact audit archives remain unchanged.
- Four- through nine-strategy candidate replay now builds indicators and raw strategy targets once over full history for causal warm-up, but slices each combination execution to the selected scoring window plus one preceding bar. A backward consensus-state resolver preserves the exact inherited opening state without rebuilding thousands of out-of-window equity points for every candidate. Full-history replay equivalence covers return, Sharpe, drawdown, and trade count.
- Strict TypeScript and the complete `npm test` workflow verify the implementation.

## 2026-08-21 multi-strategy search/display diversity split

- One-click screening now retains the top 16 intermediate candidates for each Strategy A primary inside every three-through-nine-strategy level. Triple parent-pair selection, triple finalists, and higher-order forward-expansion finalists all use this per-primary search pool, with an internal level bound of the registered strategy count multiplied by 16 (912 with the current 57 strategies).
- Final results are handled separately: each three-through-nine-strategy category is globally objective-ranked, retains at most five rows for the same Strategy A primary, and retains at most 30 rows overall. The existing one-best-result-per-unordered-strategy-set rule remains in force. All retained discovery candidates still receive complete allocation replay, so the display cap cannot hide a candidate before weight optimization. Single- and dual-strategy results, candidate backtests, allocation searches, and consensus thresholds are otherwise unchanged.
- The complete `npm test` workflow passes: strict TypeScript, all 231 TypeScript tests (including 135 analysis tests and the Windows launcher suite), the production build, and both rendered/source checks. Repository-wide ESLint and `git diff --check` also pass.

## 2026-08-21 compact multi-strategy presentation and chart-window fix

- Three-through-nine-strategy plans use one concise `Strategy A name · N-strategy consensus` presentation in the chart header, shortlist, saved shortcut, and result table. Full component names remain in hover/accessibility text. Multi-strategy result rows use one combined strategy cell with at most two gray lines of remaining names, omit per-leg parameters and role badges, and collapse weights to Strategy A plus the aggregate remainder; single and dual rows remain detailed.
- Strategy application, screening-result application, and saved-shortcut opening no longer add strategy-declared indicator panes or restore stored indicator snapshots. Indicator visibility and parameters are exclusively controlled by the manual indicator UI; persisted shortcut indicator JSON remains backward-compatible provenance.
- `PriceChart` now initializes ECharts' real data-zoom window from the same applied focus window used for the visible OHLC y-axis range. This removes the x/y window mismatch that could clip or omit candles after applying a screening result.
- Strict TypeScript, repository-wide ESLint, 25 focused chart/indicator tests, the production build, and both rendered/source tests pass. The full TypeScript suite reached 230/231 twice; its only failure was the pre-existing Windows launcher process-cleanup test when `taskkill.exe` reported that an already-exited child could not be terminated. That test passes 14/14 when run independently.
- A local browser check loaded 6,524 N225 bars, confirmed no document or result-group horizontal overflow, kept the chart at 544 pixels with zero lower panes after applying the KDJ strategy, and reported no console warnings or errors.

## 2026-08-21 six- through nine-strategy screening and shortcut guidance

- One-click screening now continues through bounded six-, seven-, eight-, and nine-strategy forward-expansion stages. The shared plan/result/persistence/archive contract is A–I, each one-through-nine category retains at most 30 independently ranked results, and higher-order allocation searches cover 126/84/36/9 positive tenth-based compositions for six/seven/eight/nine legs.
- Three-through-nine-leg plans remain one weighted-consensus decision rather than independent sleeves. Saved shortcuts for these plans no longer render per-leg entry/exit prices; they show current 0%/100% consensus, active strategy count and weight, current action, and the 40%-weight/count exit condition. Single- and dual-strategy shortcut price guidance is unchanged.
- A selected backtest range can legitimately inherit an already-open position, so its first in-range transaction may be a clear. Allocation backtests now expose this inherited state as a chart-only `Opening position` marker at the first selected open. The marker creates no rebalance, cost, trade, or performance change.
- Repository-wide ESLint, strict TypeScript, all 232 TypeScript tests, the production build, and both rendered/source tests pass. The previous ECharts module-registration `use` false positive remains resolved through the `registerEChartsModules` import alias.
- A local browser check loaded the existing shortcut data and confirmed that a three-strategy row renders `Current consensus / Support strength / Current action / Exit condition`, while single/dual rows still expose current allocation and entry/exit price fields.

## 2026-08-21 four- and five-strategy screening update

- One-click screening now continues through bounded four- and five-strategy forward-expansion stages. It expands retained winners from the preceding strategy count instead of exhaustively enumerating every catalog tuple, rejects identical/equivalent legs, and independently retains the top 30 results for each of the one-, two-, three-, four-, and five-strategy categories.
- Three-to-five-strategy allocations are judgment weights rather than independent tradable sleeves. Screening evaluates all positive 10% compositions once: 36 three-leg, 84 four-leg, and 126 five-leg candidates. A strict strategy majority plus 60% weighted support opens one 100% position; support at 40% or less, or an insufficient active-strategy count, closes it; the intermediate band holds the prior state and avoids partial rebalancing.
- Result panels are five vertically stacked disclosures with independent numbering. A–E selections, allocations, filters, archive keys, saved plans, linked indicators, shortlist membership, chart application, and live allocation replay now share the same five-slot contract while legacy A/B and A/B/C data remains valid.
- The misleading repository-wide ESLint failure was removed by aliasing ECharts' module-level `use` registration function to `registerEChartsModules`; the three unused test imports were also removed. Repository-wide ESLint, strict TypeScript, and all 231 TypeScript tests pass.
- The production build and both rendered tests pass. A local in-app browser confirmed exactly five ordered result disclosures, no document-level horizontal overflow, independent four-strategy collapse from 164 pixels to 44 pixels without changing sibling panels, and no console warnings or errors.
- The weighted-consensus update preserves direct single-strategy and hierarchical dual-strategy execution. Regression coverage confirms binary three-strategy consensus targets, no rebalance while consensus remains valid, 36/84/126 three-to-five-leg weight compositions, and independent top-30 retention; strict TypeScript, repository-wide ESLint, all 231 TypeScript tests, the production build, and both rendered tests pass.

## 2026-08-21 screening result layout update

- One-click screening results render as full-width, vertically stacked disclosure groups. Each group is independently collapsible, preserves the optimization engine's existing order within that category, and numbers its own rows from one.
- The original three-panel layout passed strict TypeScript, all then-current tests, the production build, rendered/source tests, and browser interaction checks. The later five-strategy update supersedes its panel count and resolved the previously documented ESLint findings.

## 2026-08-20 strategy and screening update

- The registry contains 57 strategies and 40 indicators. Twenty strategies from the supplied TradingView collection are causal, long-only, registered in finite parameter spaces, and included in standalone and combination one-click screening. Ten indicators were added through the shared community registry, including an explicit-date Anchored VWAP and a developing Session Volume Profile.
- S/R Break matches the supplied TradingView logic: confirmed 15/15 pivots, EMA(5)/EMA(10) volume oscillator with a configurable default threshold of 20, close crossovers, and both wick markers. Levels begin only on the confirmation bar.
- One-click screening labels multi-range mode as `Multi-period screening`, with two default explicit date intervals and `+`/`-` controls for two through eight periods. Every interval is replayed independently and contributes an equal-weight normalized rank. Applying a screening result replays chart trade/rebalance markers only in that method's exact window or independent windows and focuses their envelope. Opening a saved shortcut instead uses the latest 128 trading sessions. Mode and ranges persist locally.
- HalfTrend, QQE Mod, and Schaff Trend Cycle are price-only strategies and remain available when a market has unreliable volume. The initial parameter traversal is 45,196 candidates with reliable volume and 39,934 candidates without it; only MFI Reversal, VWAP Reversion, Volume-Weighted MACD, and MFI + RSI are excluded in the latter case. Pair and allocation stages extend the displayed total after standalone optimization.
- Combination screening retains the top three final parameter sets per strategy and evaluates all `3 x 3` parameter crossings for each of the 1,594 non-equivalent strategy-ID pairs. It keeps the best parameter crossing per pair before replaying all ten allocation/tactical-mode choices, so a second- or third-ranked standalone parameter set can win through complementary pair behavior.
- Combination screening continues from the best 128 pair parents through bounded three-, four-, and five-strategy discovery. Retained multi-strategy sets replay positive 10% judgment-weight compositions once and each strategy-count category keeps its own top 30.
- Strategy plans, saved shortcuts, screening archives, linked indicators, chart overlays, and live allocation guidance accept optional Strategy C–E while continuing to parse legacy A/B and A/B/C JSON. Pair rows retain core/tactical roles; three-to-five-strategy rows label the longest-duration leg as the primary reference and all other legs as supporting judgments.
- A post-screening comprehensive assessment combines up to five diversified standalone, pair, and triple shortlist candidates. Rank-weighted previous/current target allocations produce a rounded 10% target, buy/add/hold/reduce/sell/wait action, agreement, and confidence card above the existing recommendation shortlist.
- Shortcut matching requires the same strategy count and complete ID set, so a standalone strategy never matches a saved combination containing it. Combination names put the detected relative long cycle first.
- Chart action copy uses `清仓` consistently. The separate header advice card is removed. Every shortcut preserves its rolling return and shows muted labels with red/green current allocation plus separate A-long/B-short entry and exit values; added time and redundant adjustment metadata are not rendered.

## Current status

The daily-only index, ETF, and commodity-proxy QuantScope version is
implemented and buildable. The 1-minute workspace was removed on 2026-09-16;
the market API now rejects non-daily intervals, while legacy non-daily saved
records remain readable and reopen against daily bars.

Completed canonical daily bars are immutable even when a refresh comes from
the same provider. Later refreshes may backfill missing published volume but
cannot rewrite completed OHLC, preventing closed 164824/Tencent charts from
oscillating between repeated responses.

The screening panel now includes a period-derived batch button (128 days by
default). It serially screens all saved shortcut instruments across indexes,
ETFs, funds, and commodity proxies, checkpoints each
completed instrument, saves the current-objective winner, and assigns it to an
instrument-local `N日` strategy folder. Shortcut index drops now bubble past
nonmatching nested record/folder targets. The loopback relay sends reviewed
Eastmoney and Tencent hosts over a bounded direct no-proxy connection while
leaving foreign-provider routing unchanged.

Verification on 2026-09-16: typecheck, production build, and all three rendered
workspace/API contract tests pass. The complete unit-test phase passes 260 of
261 tests; the unrelated Windows launcher 1 ms grace-period timing test fails
in the full parallel run but passes when rerun alone. A live Tencent CSI 300
request also returned HTTP 200 with an intentionally unusable proxy configured,
confirming the direct domestic route; Eastmoney reset its direct probe.

Implemented:

- The Windows launcher captures and relays local D1 migration output. When
  Wrangler prints the exact no-pending-migrations terminal message but leaves
  its process tree alive, the launcher waits a two-second exit grace period,
  closes only that completed migration tree, and continues startup. Normal
  success and failure exit codes are preserved; a timeout without the terminal
  success message still fails startup.
  Minute zoom keeps at least 120 bars visible when that many are available,
  preventing an accidentally over-zoomed sparse K-line view; daily zoom is
  unchanged. While the venue refresh policy is active, a newest-bar lag of
  three minutes or more is displayed as a prominent estimated minute-data
  delay. A live N225 check at 2026-08-14 09:55 +08:00 measured exactly 15
  minutes between the latest bar epoch and the Yahoo fetch time.
  Combination names in the strategy lab, applied chart summary, and saved
  shortcuts place the selected-range relative long-cycle strategy before the
  relative short-cycle strategy. Saved shortcut names wrap to additional lines
  instead of being truncated by the return column, and their recent-validation
  badge sits immediately to the right of the return in the shortcut row's
  upper-right control area, above the folder selector and delete action. The
  strategy name keeps the complete main-content column across both grid rows;
  the outcome column uses 12 pixels of that column's reserved right padding so
  return values are not left-clipped. Validation-state changes cannot resize
  the name or introduce a horizontal scrollbar. One-click screening result
  tables and recommendation cards retain their existing A/B presentation.
- Screening result tables use compact six-column and eight-column fixed layouts
  without an internal horizontal scrollbar and remain side by side above 1,120
  pixels with a 45/55 single/combination width split. Standalone results omit
  redundant horizon badges; combination badges
  use concise `Long cycle` / `Short cycle` labels. Shortcut badges compare only
  saved plans for the screened canonical instrument and interval. A combination
  is labelled only when both strategy IDs match the same saved plan; one shared
  component is insufficient. Badges show only `Added` or `Same type exists`,
  while the complete parameter comparison remains in the hover title.
- Recent-validation badges use the compact labels `Recent valid`, `Evidence
  differs`, `Recent weakness`, and `Insufficient sample`. A shared note below
  the screening tables explains the execution-count and multi-window evidence
  rules, while hover titles retain the result-specific figures.
- The chart runtime registers only the line, bar, candlestick, and scatter
  ECharts modules plus the components used by the workspace. The production
  client workspace chunk is 843.2 KiB, down from 1,364.1 KiB before modular
  registration (38.2% smaller). Initial mount also skips the search endpoint
  while the search query is empty, leaving market history and saved-plan
  loading as the only startup requests.
- Index/ETF/commodity-proxy search with individual-equity filtering. A local
  major-index catalog resolves common exact symbols before network discovery;
  public remote discovery is time-bounded and credentialed providers are used
  only when public discovery returns nothing.
  Deterministic Eastmoney entries expose gold, silver, WTI crude, and copper.
  Yahoo exact-symbol results are preferred during de-duplication.
- Canonical market profiles prefer Yahoo for N225, SOX, the four continuous
  commodity proxies, Yahoo-discovered instruments, and verified Yahoo
  index/ETF mappings. Unsupported mappings retain their selected provider.
  The official Nikkei CSV, Eastmoney, Nasdaq, optional server-token EODHD,
  Twelve Data, Financial Modeling Prep, AllTick, Alpha Vantage, Marketstack,
  Zhitu, Tencent, Juhe, and FRED are stored independently where supported. Gold adds
  FMP `GCUSD` and AllTick `GOLD` behind mandatory overlap/error validation.
  The supplied FMP credential returned current daily gold OHLC through
  2026-07-28. The initial AllTick token returned HTTP 401; its replacement
  seven-day trial token returned current `GOLD` daily bars through 2026-07-28
  and carries an explicit 2026-08-04 15:04:45+08:00 expiry. Expiry is checked
  before network access.
  During a
  preferred-source
  outage, identity-verified or overlap-validated backups may recover an empty
  chart or append missing dates without rewriting confirmed canonical bars.
  Empty-chart recovery promotes the selected verified backup, while equally
  fresh candidates prefer the longer history. Backup source-health promotion
  requires at least 500 observed historical bars.
  For SSE/SZSE indexes and ETFs, Tencent raw daily history may recover an empty
  canonical base under verified identity, while a latest-only Tencent session
  quote may append one in-memory current-day bar. If Tencent fails, the credentialed Juhe
  stock product is the final quote-only candidate and is protected by a
  50-call Shanghai-day gate. A live strict `513310` request returned a complete
  2026-07-28 Juhe bar. Juhe is skipped after a valid Tencent quote, is excluded
  from routine audits, cannot recover an empty chart, and cannot become the
  effective primary. The newest valid temporary quote is
  retained across a later transient all-source failure and is cleared only by
  a newer accepted quote, a completed canonical bar, or an instrument switch.
- A canonical browser database stores canonical series, provider-isolated
  history/latest snapshots, close-only references, SHA-256 fingerprints, and
  lifetime counters plus bounded recent attempt samples, rolling 7/30-day
  availability, and persistent demotion state. Three consecutive failures or
  a 7-day rate below 80% can demote a source. A backup needs at least 95% over
  seven days, 90% over 30 days, enough observations, and valid source quality;
  the configured primary is probed hourly and needs seven stable days before
  restoration. Completed canonical dates are immutable; only an
  unconfirmed final primary bar may be replaced, and newer primary dates may be
  appended. A same-instrument locked record remains readable across a deliberate
  configured-primary change instead of being discarded.
- Shared global exchange resolution maps major overseas index codes to their
  actual venue and close session. Eastmoney market `100` is no longer
  interpreted as JPX for every overseas index.
- The Windows local launcher always ensures a loopback-only,
  provider-allowlisted relay. Development mode defaults to its fixed localhost
  endpoint even when the launcher did not inject a binding. Proxy addresses and
  credentials remain outside application bindings and logs. One runtime-port
  registry covers the application on 3000 and relay on 3001. On every start,
  the launcher reuses healthy services and stops an unhealthy listener only
  after its Node command, current-checkout path, and role arguments are
  verified; unrelated listeners remain untouched.
- A one-instrument, daily-only workspace. Intraday selectors and requests are
  no longer user reachable. The workspace keeps the current indicator and
  applied-strategy selections but
  aborts old screening results and reloads market state on a tab switch.
  Daily multi-source recovery/reference audits remain daily-only; minute mode
  uses the configured primary and exposes missing provider volume rather than
  synthesizing it. Yearly rolling validation is disabled for bounded minute
  history; period and custom-range screening remain available in K-line units.
- New strategy-lab sessions default to a one-way commission of `0.05%`
  (five ten-thousandths). Saved shortcuts retain and restore their explicitly
  stored commission instead of being migrated to the new default.
- Authoritative adjustment metadata on every `MarketSeries`: Eastmoney
  `fqt=1` is adjusted, valid EODHD daily OHLC is scaled by
  `adjusted_close / close`, valid Yahoo daily OHLC is scaled by
  `adjclose / raw close`, Yahoo intraday is raw internally, and Nasdaq is a raw
  daily fallback. Volume is never rescaled. ETF adjustment covers
  distribution/split price gaps; index price-versus-total-return methodology
  remains provider-defined. Yahoo normalizes provider `previousClose` to the
  returned scale and resets it to the preceding normalized bar after slicing.
- Every initial, latest, fallback, and temporary-quote merge deduplicates and
  orders bars by canonical trading `bar.time`; provider timestamp epoch/unit
  differences can no longer reorder adjacent daily sessions.
- Candlestick/line switching, provider volume, shared zoom, and an ordered
  visible collection drawn from 40 indicators.
- Volume coverage is measured independently from price validity. When fewer
  than 90% of at least 20 bars have positive volume, VWAP/MFI/CMF/OBV and their
  dependent strategies are unavailable; missing volume is never synthesized
  or spliced across sources or dates. A same-source refresh repairs an older
  cached zero for the same date without changing locked OHLC. One recent
  isolated gap can trigger one full-history repair attempt per browser session.
- Metadata-driven settings for every parameterized indicator, including SMA,
  with six controlled category menus that keep only one open, per-item outline
  stars, a separate-row device-local favorites strip, separate
  focused/visible/favorite state, per-indicator parameter memory, all-hidden
  defaults, and one-click default restoration. The default favorite
  is an independent confirmed-pivot support/resistance-break overlay; it becomes
  visible only after right-side confirmation, never backpaints, and breaks each
  plotted level at a pivot-value change so separate horizontal levels are never
  joined by diagonal or vertical connectors.
- Controlled numeric fields keep an editable text draft, select all on focus,
  allow a temporary blank value, and commit a finite clamped value only on blur
  or Enter. Escape restores the last committed value.
- KDJ exposes period, K smoothing, and D smoothing with `9 / 3 / 3` defaults.
  Legacy stored configurations that contain only period inherit the two new
  defaults without losing their saved period.
- A reusable community-analysis intake layer under `lib/analysis/community/`
  records provenance/compatibility, owns community IDs and parameter defaults,
  and merges them into the main registries. The first batch adds nine
  indicators and three long-only strategy ports from user-provided TradingView
  files. Catalog coverage, aligned output, and input-prefix causality are
  tested; the MTF support/resistance port currently uses the chart timeframe.
- Overlay indicators on the price axis and one lower pane per visible pane
  indicator, with price, volume, and all panes sharing zoom. Every configured
  series name reports its actual parameters in a scrolling legend.
- Independent indicator and strategy state so strategy changes preserve the
  visible studies while actual strategy buy/sell fills remain overlaid.
  Applied strategies may explicitly declare an exact lower-pane study; those
  derived studies are merged into chart output without mutating manual
  indicator preferences or shortcut snapshots.
- Buy markers anchor below the matching candle low, while strategy and
  range-exit markers anchor above the matching candle high; all receive
  outward pixel clearance and never cover the candle body or wick. Marker and
  strategy-reference overlays are pointer-silent, and explicit inside-zoom
  drag settings keep single- and dual-strategy price charts equally pannable.
- Pure, bar-aligned strategy price references for 21 price-based strategies.
  Price-order references reuse their exact order plans; all returned references
  render as thin 1.5-pixel dashed lines matching the ECharts legend, all-null
  references are omitted, and strategies without a continuous price reference
  return no lines. Long/short entry and exit references use four localized
  action labels. Technical Ratings exposes the EMA-20 and SMA-50 references
  used by its price votes.
- Cacheable full preferred history plus uncached five-bar refresh on page open,
  manual refresh, and a visible-page session policy: known regular venues use a
  five-minute cadence until 30 minutes after close, COMEX/NYMEX proxies follow
  their Sunday-Friday Globex session plus daily maintenance break, and unknown
  venues use 15 minutes. Focus and visibility obey the same minimum interval.
  A primary failure immediately
  tries ordered backups; only an all-source failure starts 15-, 30-, then
  60-minute backoff. Credential-free audits run every 30 minutes, and
  credentialed backups remain recovery-only.
- The all-shortcut refresh runs after the manual header action and after an
  scheduled active-market refresh cycle. It de-duplicates unique inactive
  instruments, processes them sequentially, reports progress plus
  updated/retained counts, and enforces a 60-second cooldown.
- Provider failures are classified without exposing response bodies or
  credentials. A 401 or explicit invalid/expired-key response is recorded as a
  credential issue; 403 access denial, 429 quota limitation, missing
  configuration, and generic upstream failure remain distinct states.
- Every stored credential now has a dated allowance note in `.env.example`,
  `SECRETS.md`, and `DATA_SOURCES.md`. Officially published free/starter
  baselines are kept separate from dashboard-specific entitlements. Small
  runtime gates are applied only where QuantScope consumes the known bucket;
  unused keys are not probed merely to discover a plan.
- The guidance card labels its timestamp as a market-data fetch and includes
  the actual series source, keeping successful backup freshness separate from
  preferred-source health.
- Controlled migration from the legacy 32-series provider cache requires at
  least 120 bars, the same canonical key, and the exact configured primary;
  fallback-provider legacy rows cannot seed the canonical chart.
- Shared daily history beginning at 2000-01-01 with a 10,000-bar safety cap.
  Every active daily adapter translates the boundary to provider-specific date
  parameters or documented provider limits; later-listed instruments begin at
  their first available bar. Internal intraday requests retain smaller caps.
- A current-bar long-only strategy guidance card that reports the target
  allocation plus increase, reduce, hold, or remain-flat state from the newest
  available provider bar.
- An explicit green-up/red-down legend. Selected-range backtests inherit an
  already-open position without a transaction or cost and mark any ending
  position to the final close without a forced exit.
- Dedicated sky-blue buy and orange sell markers with light borders and dark
  label backgrounds, visually separated from green-up/red-down candles.
- A directly draggable 22-pixel chart timeline selection with visible resize
  handles; parent rerenders and applied screening results preserve the active
  zoom window for the current instrument and interval. Periodic market option
  updates replace only variable axes, grids, zoom, and series components, so
  an active crosshair price tooltip is preserved across a refresh.
- Thirty-seven non-built-in strategies, independent equivalents of all 20 official
  TradingView built-in strategy templates, including twenty-three community-script ports.
- Explicit horizon metadata for all 57 strategies: 33 long-horizon trend,
  breakout, channel, and persistent-momentum rules plus 24 short-horizon
  reversal, candle, pivot, oscillator, and volatility rules. Standalone
  results expose this descriptive metadata; Strategy A/B selectors and
  combination eligibility do not use it as a filter.
- Date-range manual-history backtesting with one shared hybrid execution
  contract. Close-confirmed targets fill at the following open. Donchian
  Intrabar, Supertrend Stop, Channel BreakOut, Momentum, Parabolic SAR, Pivot
  Reversal, Price Channel, and Volty Expan Close build causal price orders from
  completed data and fill on the touched bar, using the open for gaps. Greedy
  executes open-only gaps at that open and completed-candle direction at the
  following open. A target already active before the selected start initializes
  exposure at the first selected open without a transaction or cost. If a flat strategy's entry and exit
  stops are both touched on one daily bar, the engine records the conservative
  entry-then-exit sequence. Selected-range initialization for price-order
  strategies is derived from the full executed order timeline rather than a
  separate close-target approximation.
- Long-only positions, costs, metrics, equity, drawdown, and chart-level
  buy/sell markers derived from actual fills. A single-strategy entry executed
  inside the selected range remains visible while the final position is still
  open; inherited opening exposure still has no synthetic entry marker.
- Recent-effectiveness badges show the exact latest-30-session execution count
  against the two-execution minimum instead of a context-free insufficient
  label.
- An optional cross-strategy SMA/EMA/WMA slope entry-filter subsystem shared by
  the strategy lab, stability diagnostics, one-click standalone/combination
  screening, applied metrics, live guidance, and saved shortcuts. Manual
  Strategy A/B drafts remain off by default with an EMA(7), 0%/session preset;
  the one-click screening draft starts enabled so its eligible families compare
  EMA(5-8). The filter uses normalized causal slopes, delays only new buys, and
  never forces a sell. Lab and screening drafts are independent; Strategy A and
  Strategy B retain and replay independent filter states. One-click screening
  first ranks the complete unfiltered grid. It then
  compares EMA(5), EMA(6), EMA(7), and EMA(8), at a 0% slope, only for each
  explicit trend/breakout/momentum strategy family's top 60 unfiltered
  parameter sets. Channel BreakOut and Price Channel are included; reversal
  and candlestick families remain unfiltered.
- Nearby-parameter sensitivity diagnostics that perturb one parameter at a
  time to the adjacent configured domain value, require exact finite in-range
  parameter keys, integer lookback/count/vote values, and cross-field
  validity, omit invalid combinations, and never choose or apply parameters.
  Workspace inputs use the same integer-key semantics and round those values
  to an integer of at least one while preserving decimal price/level inputs.
- Stability evidence with explicit invalid-parameter, observation, trade, and
  nearby-variant reasons. Stable/sensitive requires 120 selected-range daily
  observations, two completed base trades, and a valid nearby variant before
  applying the inclusive 75% return-sign, 15-point return-range, and 10-point
  drawdown-deterioration thresholds. Regimes retain causal pre-range warm-up.
- Exhaustive parameter-grid optimization across all 57 strategies, with all
  45,196 valid finite strategy-parameter combinations, no sampling control,
  cancellation, and best-per-strategy result retention. A dedicated module Web
  Worker owns the full optimizer and its run-local target/indicator caches, so
  progress and cancellation messages do not depend on main-thread calculation.
  Rolling channel and Ichimoku extrema use shared linear-time monotonic queues,
  price-order candidates build only their authoritative order-derived target,
  and the Worker yields every 128 evaluations instead of paying a timer-task
  boundary after every eight.
  Screening
  builds targets from complete loaded history and restricts only performance
  metrics to the selected range. The EMA phase retains compact Top-60 metrics;
  each strategy's top three final parameter sets keep complete execution state
  for pair replay.
- Three deterministic screening objectives: balanced score, maximum return,
  and maximum Sharpe. Return/drawdown and minimum-drawdown targets are not
  exposed. Balanced score is `0.45 * current-window return +
  8 * clamp(current-window Sharpe, -5, 5) + 0.35 * current-window drawdown`.
  Trade count is excluded from rank and remains only a displayed metric and
  candidate/observe-only condition.
- A unified strategy plan with optional Strategy A through Strategy E selections,
  independent parameters and allocations, and the complete registry available
  in every selector. Any selection can be empty, and duplicate or declared
  equivalent legs are rejected pairwise. Each parameter section is nested directly
  below its own selector. New daily and one-minute workspaces start with both
  selectors empty and no applied chart strategy. Applying an empty draft is a
  supported action that clears strategy-linked panes, price references, trade
  markers, and latest guidance from the trend chart.
  Selected-range average active-run length still determines stable display roles.
  One strategy directly controls exposure and two strategies retain the existing
  core/tactical hierarchy. Three through five strategies instead form one
  weighted consensus with 60% entry, 40% exit, count confirmation, and a
  hold-state hysteresis band; their portfolio exposure is only 0% or 100%.
- One unified one-click strategy screen with one objective, one progress
  stream, and one stop action. The progress bar maps the ten optimizer stages
  plus one segment per rolling selection window; period, range, and rolling
  completion all resolve exactly to 100%. Its left result
  column returns exactly one best parameter set per standalone strategy. The
  same run ranks all standalone family winners, retains the top 95% of
  families for combinations, and keeps their top three final parameter sets.
  It automatically ranks all nine crossings for every eligible unordered pair
  of non-equivalent strategy IDs, keeps the best crossing per pair and up to 4,096
  pair finalists, then compares 50/50, 60/40, 40/60, 70/30, and
  30/70 under both tactical modes. Holdings remain 0%, 30%, 40%, 50%, 60%,
  70%, or 100% for pairs. The best 128 pair parents then generate bounded
  triples, then bounded forward expansion adds four- and five-strategy sets;
  retained three-to-five-leg sets replay every positive 10% judgment-weight
  composition once (36/84/126 candidates). The current 55 eligible families
  produce at most 1,485 unordered pairs before equivalence exclusions, so
  every retained pair reaches the allocation stage. Its right result column
  keeps one best result per complete
  unordered component set, retains 30 results independently for every one-to-five
  strategy category, displays A–E plus pair core/tactical or multi-leg
  primary/supporting judgment roles, and applies a complete result to the
  lab and chart.
- Three one-click recent-adaptive modes: default period screening runs the
  complete parameter/EMA/combination/allocation workflow only on one adjustable
  trailing window; the default 128 sessions share one constant with the lab.
  Range screening uses one custom start/end interval. Rolling screening forms
  its retained pool over one custom total interval and equally averages tied
  percentile ranks from fixed-width calendar windows that advance one year.
  Complete earlier history remains available for indicator and opening-state
  continuity, but only active-window performance enters any objective. The
  modes have no training/test stage and make no out-of-sample claim. Completed
  results remain visible in the current page but are never restored as a
  calculation cache.
- Each completed screen persists a compact owner/instrument-scoped run archive
  with market source, adjustment, fetch time, last bar, bar count, SHA-256 data
  fingerprint, validation configuration, objective, settings, retained candidates,
  and compact validation report. The UI shows prior-run and Top-10 overlap
  comparisons. Each owner and canonical instrument retains only its newest six
  runs; read and write boundaries permanently delete older rows. Archives are
  audit records and never seed a later screen.
- Saving an identical instrument/plan/range/cash/cost setup replaces its
  existing record, including visible-indicator changes, while preserving record
  identity and order. A materially different setup still inserts a new record.
- The strategy lab initializes a newly loaded instrument to its latest 128
  trading bars, using the same default constant as period screening.
  The period-session input and lab start/end dates are bidirectionally
  synchronized over actual loaded trading bars. A session-count edit derives a
  trailing range from the current end date; a date edit normalizes the range
  and updates the count. A new instrument preserves the session count while
  using that instrument's own latest dates.
  The one-click panel groups optimization scale, fixed right-side filtering,
  validation controls, and the run action into separate responsive regions.
- A post-screening shortlist that merges eligible standalone and combination
  candidates. Period-sample mode honors the trailing-window rank score; range and
  rolling modes use earlier selection results rather than displayed holdout
  metrics. The active objective winner is the primary strategy. Up to two
  deputies must
  share no strategy component with the selected recommendations and must have
  measurable maximum daily equity-return correlation below 0.75;
  quality/diversity scoring ranks only candidates that pass that gate.
  High-overlap candidates can appear only as same-family alternatives, and the
  UI reports when fewer than two independent deputies exist instead of
  relabeling duplicates. Its horizontal row sits above the single and
  combination result columns, and its cards apply directly to the chart
  without browser hover tooltips.
  Each entry also receives an independent 30-session recent-effectiveness
  review with a 63-session excess-return confirmation and a two-execution
  evidence gate. That review is a monitoring prompt and never changes the
  in-sample ranking.
  A prior N225 browser run verified the three-card layout and direct Apply
  behavior before the independence rule became a hard gate; current tests
  separately cover both independent deputies and high-overlap alternatives.
- A partial-allocation backtest that executes close-confirmed combination
  targets at the next open and causal price-order changes on the touched bar.
  Multiple same-bar entry stops run from lower to higher, followed by exit
  stops from higher to lower, so different touched prices are not discarded.
  It acts only when the planned allocation state changes, applies
  commission and slippage to allocation transitions, and reports rebalances
  plus common return/drawdown/Sharpe/equity metrics. Ordinary price drift does
  not create maintenance trades. Strategy-driven rebalances retain relative
  long/short entry/exit attribution; the chart maps each fill to exactly one of
  open, short buy, short sell, or close. A relative-long exit closes any active
  relative-short layer at the same fill and renders as one close.
- Latest guidance that labels causal price orders as same-bar conditional
  execution, shows today's entry and exit condition prices, and labels
  close-confirmed signals as following-open instructions. Greedy exposes its
  newest completed-candle direction as a pending next-open action and warns
  that an opposite qualifying gap can override it. Untouched conditions are
  not recorded as fills. Every provider series carries complete,
  in-progress, or unknown latest-daily-bar status. Close-confirmed live changes
  ignore an incomplete/unknown latest bar, while prior-day resting price orders
  remain active. A touched entry rejected by the moving-average slope filter
  keeps its displayed condition price and reports a distinct blocked state
  instead of looking like an ordinary wait. This guidance is rendered within
  each saved shortcut instead of a separate instrument-header card.
- Per-user D1-backed saved backtests with a dedicated upper-right shortcut bar
  that contains the Save current strategy action and restores
  index/ETF/commodity identity plus the complete A/B strategy plan. New JSON
  uses generic Strategy A/B fields. Prior long/short and core/maximum JSON
  converts at read time; legacy rows without plan JSON derive a
  full-allocation Strategy A plan. Single-strategy plans always normalize to
  100%. Each save inserts a separate snapshot, allowing one instrument to keep
  multiple strategies; only the shortcut matching the complete current setup
  is highlighted. Project-local D1 writes are ignored by the Vite file watcher,
  so saving does not reload the page or clear completed screening results.
  The POST response is inserted into the bounded client list immediately, so a
  successful durable write does not depend on a second list request before the
  new shortcut becomes visible. Provider-resolved instrument names use a
  shared 256-character boundary; Yahoo's 82-character name for `159558.SZ`
  therefore remains a valid new ETF shortcut instead of failing the complete
  payload at the older 80-character saved-record boundary.
  Each saved strategy row displays its original `createdAt` value as a
  localized added date and time; replacement updates do not relabel
  `updatedAt` as the initial join time. Shortcut metadata uses a higher-contrast
  12-pixel functional-text size and omits default daily, single-strategy 100% allocation,
  disabled-indicator, and disabled-entry-filter rows. Dual allocations and
  enabled optional settings remain visible.
  Each new snapshot also stores the ordered indicators visible at save time and
  their exact parameters; legacy rows restore an empty indicator collection.
  The shortcut bar has no separate saved-count row or pagination. It reads a
  bounded 200-row collection into a scroll region, canonicalizes provider
  aliases into one collapsed disclosure per instrument, and reveals concrete
  strategy/indicator snapshots on expansion. Group and within-group drag or
  keyboard ordering is persisted in the owner-scoped `display_order` column.
  Renameable owner-scoped folders organize canonical instrument groups at the
  root and strategy snapshots inside one instrument. Assignments are nullable;
  deleting a folder unfiles its contents without deleting saved records. Both
  folder levels expand/collapse independently, and sibling folder drag or
  Up/Down keyboard ordering persists context-local `display_order` values.
  Each first-level group has a confirmed delete action that removes all
  canonical aliases for that owner in one API operation.
  Opening a shortcut preserves the shared date range. When its canonical
  instrument matches the successful non-empty active series, the workspace
  also preserves that exact price series across provider aliases and restores
  only plan-derived state; only a different instrument or unusable active
  series reloads market data. The header refresh action updates the active
  chart and then serially refreshes every other unique shortcut instrument
  without changing the visible chart. Scheduled active-instrument updates also
  queue the same inactive-shortcut pass. Active and successfully refreshed daily
  shortcuts are recalculated from each saved plan and cost assumptions over the
  latest 128 trading sessions. The owner-scoped rolling API persists each
  return without changing history. Screening archives no longer read, write,
  or backfill saved-plan ranks. Each shortcut instead shows a validation prompt
  from its latest available 30-session/63-session evaluation. If a current calculation is
  unavailable, the UI uses the last durable
  rolling return and then the creation-time return. Indicator
  focus and visibility do not affect either return source. Creation-time dates
  and metrics remain durable record provenance rather than a second active
  workspace interval.
- The main chart derives its explicit visible price-axis bounds from OHLC candle
  highs and lows only and updates them on data zoom. Strategy reference lines
  and markers do not change those bounds, so the same instrument and zoom window
  keep one K-line vertical scale while users switch saved strategies. Axis
  bounds and ticks use integers when the visible high exceeds 20. When the
  visible high is at most 20, daily and minute charts use no more than two
  decimals. K-line detail tooltips and the price-axis crosshair label display
  one decimal place.
- A lower research area that places the strategy lab and automated screening
  together. The lab edits a draft plan and its backtest; the trend chart,
  markers, and latest guidance retain a separate applied plan until the user
  presses Apply. Apply accepts an empty draft so the user can explicitly clear
  the applied chart strategy. Screening-result and saved-shortcut row actions
  update both states. Durable saving remains only in the shortcut panel. Screening controls span a
  horizontal bar above equal-width standalone and combination result columns;
  every retained compact, keyboard-focusable result row applies directly,
  tables do not
  use horizontal scrollbars, built-in strategy names omit a redundant prefix,
  combination Strategy A/B use separate compact columns with inline
  name/horizon labels, and combination results do not repeat the equity preview
  already available under the strategy lab. The strategy-lab eyebrow and
  selected strategy name occupy separate rows, horizon badges and actions use a
  third row, entry-filter columns follow label length, and redundant parameter
  and screening-action helper labels are omitted. Range mode shows the
  inclusive count of available trading sessions beside its start and end dates.
  Result tables omit visible ordinal ranks/objective scores and show explicit
  recent validation plus exact/same-type shortcut differences. Opening a
  same-canonical, same-interval shortcut preserves active and completed screen
  state. The sample-period result report is not rendered; range and rolling
  summaries remain. Screening archives stay backend-only for reproducibility.
- Chinese responsive UI with centralized locale copy.
- A one-click Windows local launcher that applies project-local D1 migrations,
  binds vinext to `127.0.0.1:3000`, requires no account, reuses an
  already-running QuantScope server before attempting D1 migration, and opens
  a new maximized Edge window when Edge is available. If the registered
  application or relay process is present but unhealthy, the same identity-
  verified port reconciliation releases it before restart. This ordering
  prevents a second launch from waiting on the live `.wrangler/state`.

## Verification status

- Guarded local migration execution passed 14 focused Windows launcher tests,
  all 217 TypeScript tests, strict TypeScript, the production build, and both
  rendered/source tests on 2026-08-13. A live Wrangler 4.92.0 run reproduced
  the post-success hang after `No migrations to apply!`; the new two-second
  grace path returned `RecoveredNoOp` and left no migration processes alive.
- Community catalog/registry integration, all nine indicator and three strategy
  ports, validation-first result/shortcut presentation, exact and same-type
  shortcut matching, conditional screening preservation, sample-report removal,
  and low-price axis precision passed strict TypeScript, all 213 TypeScript
  tests, the production build, both rendered/source tests, warning-free ESLint,
  and `git diff --check` on 2026-08-11.
- Controlled one-open indicator menus, the dedicated quick-indicator row,
  per-item favorite stars, and collapsible/reorderable shortcut folders passed
  strict TypeScript, all 203 TypeScript tests, the production build, both
  rendered/source tests, scoped warning-free ESLint, and `git diff --check` on
  2026-08-09. The in-app browser confirmed category switching closes the prior
  menu, a hollow SMA star turns amber and adds/removes SMA without selecting
  it, the quick row sits below the menu row, and the existing `风控` strategy
  folder collapses while exposing a draggable handle; no console warnings or
  errors were recorded.
- Linear-time rolling extrema, single-build price-order screening, and
  128-evaluation cooperative chunks passed strict TypeScript, all 196
  TypeScript tests, the production build, both rendered/source tests, and
  `git diff --check` on 2026-08-02. On 1,000 deterministic synthetic daily
  bars, full-domain signal construction across all 37,131 parameter sets fell
  from about 20.5 seconds to about 3.5 seconds (about 83%) without changing
  the exhaustive domain or tested signal, execution, cancellation, and ranking
  behavior.
- Native standalone/combination shortcut ranking, shared cross-objective
  histories, not-ranked events, date-independent duplicate replacement, and
  first-save/archive backfill passed strict TypeScript, all 195 TypeScript
  tests, the production build, both rendered/source tests, warning-free ESLint,
  and `git diff --check` on 2026-08-02. The live API migrated all existing rows
  to rank-history v5. The in-app browser confirmed six N225 shortcuts, one
  retained BarUpDn + Stochastic Slow row, visible `未` entries for exact plans
  absent from four archived runs, and no console errors.
- Complete fallback promotion, long-history selection, local major-index
  search, volume eligibility, atomic shortcut cohorts, and benchmark cost
  parity passed strict TypeScript, all 195 TypeScript tests, the production
  build, both rendered/source tests, warning-free ESLint, and
  `git diff --check` on 2026-08-02. Live search returned CSI 300, NDX, and SOX
  catalog hits in 9-23 ms. Strict Yahoo history returned 128 bars through
  2026-07-31 for NDX, SOX, and N225: NDX and N225 had 128 positive-volume bars,
  while SOX had none. The in-app browser kept N225 volume tools available and
  explicitly disabled VWAP/MFI/CMF/OBV plus their two strategies for SOX, with
  no console errors. It also confirmed the contextual commodity-
  proxy disclosure. The saved-backtest API returned non-empty rank history for
  all 12 current rows: six N225, three gold, and three SOX.
- Fixed guidance height, canonical shortcut-group deletion, complete
  one-click rank capture, latest-128-session return refresh, and integer
  OHLC-only chart scaling passed strict TypeScript, all 186 TypeScript tests,
  the production build, both rendered/source tests, and `git diff --check` on
  2026-08-02. ESLint reported no errors and retained one unrelated existing
  unused-variable warning in `MarketWorkspace.tsx`. A live in-app browser
  confirmed a 126-pixel guidance card, no shortcut horizontal overflow,
  integer price-axis labels, and visible rank histories for all 12 saved rows:
  six N225, three gold, and three SOX strategies.
- Unified runtime-port reconciliation for application port 3000 and relay port
  3001 passed PowerShell parser validation, all 12 focused launcher tests, all
  184 TypeScript tests, the production build, both rendered tests,
  warning-free ESLint, and `git diff --check` on 2026-07-28. A live regression
  began with the current checkout's vinext PID 20140 returning HTTP 500 on port
  3000: the launcher identified and stopped only that process, preserved the
  migrated local D1 state, restarted QuantScope, and returned HTTP 200 with the
  expected title while the relay health endpoint remained ready. A subsequent
  launch reused the running application without migration or a duplicate
  server.
- Rolling source health, the FMP/AllTick gold integration, Juhe final-quote
  recovery, and the provider allowance register passed strict TypeScript, all
  181 TypeScript tests, the production build, two rendered tests,
  warning-free ESLint, registry JSON validation, and `git diff --check` on
  2026-07-28. Strict local API requests
  returned ten FMP `GCUSD` bars under canonical `GC=F` through 2026-07-28 and
  safely returned `PROVIDER_CREDENTIAL_INVALID` for the initial AllTick token.
  The replacement trial token returned nine AllTick daily bars through
  2026-07-28. A strict Juhe request returned one complete `513310` bar through
  2026-07-28 while provider ordering tests kept Tencent first and Juhe last.
  Ten real
  Yahoo/FMP common dates had 0.113% mean close error and 0.262% mean OHLC
  error; nine Yahoo/AllTick dates had 0.164% and 0.268% error. Both passed the
  2%/3% promotion gate.
- Always-on local relay, session-aware active-market refresh, immediate ordered
  recovery, 15/30/60-minute all-source backoff, manual shortcut progress and
  cooldown, and safe provider credential/access/quota classification passed
  strict TypeScript, all 175 TypeScript tests, the production build, two
  rendered/source tests, warning-free ESLint, and `git diff --check` on
  2026-07-28. The live local relay health endpoint returned ready, the
  application and persistence endpoints returned HTTP 200, strict latest
  requests for `513310.SS` and `GC=F` returned five bars through 2026-07-28,
  and the full live Yahoo matrix passed all 31 indexes, ETFs, and commodity
  proxies. `.env.local` remains ignored and untracked.
- The readable-functional-text, mobile-refresh, all-shortcut refresh, and
  temporary-quote retention/provenance changes passed strict TypeScript,
  all 172 TypeScript tests, the production build, two rendered/source tests,
  and ESLint with the one pre-existing `lib/market/series.ts` unused-parameter
  warning on 2026-07-28.
  A real local browser confirmed 12-pixel latest-guidance and shortcut text,
  no desktop overflow, a visible refresh action labeled for current plus all
  shortcuts, active-update advancement, background spinning through five
  shortcut groups, completion, and no console errors. Local migration
  `0006_curved_fenris.sql` applied successfully, and the migrated screening-run
  GET endpoint returned HTTP 200.
- The new-session `0.05%` one-way commission default passed strict TypeScript,
  all 170 TypeScript tests, the production build, two rendered/source tests,
  `git diff --check`, and a live in-app browser reload on 2026-07-28. Existing
  saved shortcuts still restore their own stored commission values.
- Temporary current-session chart merging and the compact strategy-lab layout
  passed strict TypeScript, all 170 TypeScript tests, the production build, two
  rendered/source tests, and a live in-app browser check on 2026-07-28. A
  `513310` refresh changed the active series from 242 completed bars through
  2026-07-27 to 243 bars with a 2026-07-28 Tencent quote, current OHLC, updated
  guidance, and recalculated shortcut returns. The 372-pixel strategy panel
  kept all three entry-filter labels on one line with zero page overflow; the
  redundant parameter and screening helper labels were absent.
- Saved-shortcut readability cleanup passed strict TypeScript, all 167
  TypeScript tests, the production build, two rendered/source tests, and a
  real-browser 372-pixel panel check on 2026-07-28. The browser confirmed
  11-pixel strategy titles, 10-pixel higher-contrast metadata, conditional
  display of only meaningful optional settings, and no horizontal metadata
  overflow in the inspected saved records.
- Saved-shortcut added-time display passed strict TypeScript, all 167
  TypeScript tests, the production build, two rendered/source tests, and
  `git diff --check` on 2026-07-28. Source assertions link each row's
  localized `createdAt` display to the existing API field and semantic
  `<time>` element without a schema or migration change.
- Current-project orphan relay cleanup passed PowerShell parser validation,
  nine dedicated launcher tests, strict TypeScript, all 167 TypeScript tests,
  the production build, two rendered/source tests, and a live Windows check on
  2026-07-28. The live check launched the relay with its absolute script path,
  let its parent exit, verified the orphan identity, stopped only that relay,
  and released port 3001. The obsolete manual port-cleanup scripts and legacy
  relative-command compatibility were removed.
- Proxy-relay command generation now keeps `Start-Process` and its required
  `-FilePath` argument in one parsed command. The regression passed the
  generated-command AST check, the Windows launcher tests, all 166 TypeScript
  tests, strict TypeScript, the production build, two rendered/source tests,
  and `git diff --check` on 2026-07-27.
- Yahoo-first canonical selection passed all 162 TypeScript tests, strict
  TypeScript, the production build, two rendered/source tests,
  repository-wide ESLint, and `git diff --check` on 2026-07-27. Live
  strict-provider coverage passed all 31 configured cases: 16 global indexes,
  11 ETFs, and four commodity proxies. The default market route returned 6,506
  Yahoo `^N225` bars through 2026-07-27, and Yahoo-first search returned the
  same exact identity. Cross-primary tests confirmed that locked historical
  closes remain unchanged while Yahoo owns the new primary refresh.
- Saved-shortcut return fallback passed all 160 TypeScript tests, strict
  TypeScript, the production build, two rendered/source tests, and
  repository-wide ESLint on 2026-07-27. A real local Edge run
  expanded the four N225 shortcuts, confirmed their stored +30.51%, +31.02%,
  +32.75%, and +28.87% returns while no N225 history was active, then enabled
  EMA and confirmed every value and saved-range label remained unchanged.
- Canonical market locking, provider-isolated backups, global exchange mapping,
  proxy-capable loopback relay, and source-health/backoff behavior passed 159
  TypeScript tests, strict TypeScript, the production build, two
  rendered/source tests, repository-wide ESLint, and `git diff --check` on
  2026-07-27. Live read-only coverage passed 16 Yahoo global indexes, 11 Yahoo
  ETFs, 11 Nasdaq ETFs, four Yahoo commodity aliases, and the 6,828-bar Nasdaq
  SOX canonical history. A real local browser loaded Gold through its Yahoo
  canonical profile with 6,499 bars, a current quote, chart, strategy guidance,
  and backtest metrics. The Eastmoney direct matrix passed earlier in the
  session, then its public endpoint rate-limited the burst run; cached
  Eastmoney-primary bars remained unchanged and primary retries entered bounded
  backoff.
- Continuous range-boundary accounting, independent A/B filters, EMA Top-60,
  rolling Top-10 pools, five dual allocations, Worker execution, compact
  screening archives, and indicator-only saved-record replacement passed all
  149 TypeScript tests, strict TypeScript, the production build, both
  rendered/source tests, repository-wide ESLint, `git diff --check`, and local
  D1 migration `0005_wonderful_silver_surfer.sql` on 2026-07-27.
- Recent-adaptive period/range/rolling selection, current-window balanced score
  without trade count, single custom-range controls, equal rolling-window rank
  aggregation, continuous pre-window indicator/position state, and updated
  rendered copy passed 146 TypeScript tests, strict TypeScript, the production
  build, two rendered/source tests, and warning-free repository-wide ESLint on
  2026-07-27.
- Same-canonical shortcut series reuse, optional EODHD normalization/retry/token
  behavior, exhaustive 37,131-candidate coverage, EMA5-8 Top-30 family gating,
  unique-winner combination parameters, and 60/40 versus 40/60 allocation
  replay passed 146 TypeScript tests, strict TypeScript, the production build,
  two rendered/source tests, and repository-wide ESLint on 2026-07-27. No live
  production-token EODHD request or full 37,131-candidate browser run was
  performed; the committed demo fixture and deterministic domain/engine tests
  cover those contracts without exposing credentials.
- Bidirectional period/lab range synchronization and active-shortcut
  shared-range replay passed 139 TypeScript tests, strict TypeScript, the
  production build, two rendered/source tests, repository-wide ESLint, and
  `git diff --check` on 2026-07-27. The same run's sample/range/rolling
  shared-display replay contract was later superseded by D-028. A real local
  browser loaded adjusted N225
  history and confirmed that the default lab dates
  2026-01-16 through 2026-07-24 equal the 128-session period input and appear
  in the shortcut range header. A later browser reload was blocked by the
  browser URL policy, so date-edit interaction and range/rolling final replay
  are covered by deterministic helper, validation-parity, and source tests.
- The 120-set hard cap, fixed EMA(6-8)/zero-slope screening contexts, single
  128-session period sample, shared strategy-lab default range, and grouped
  screening panel passed 138 TypeScript tests, strict TypeScript, the
  production build, two rendered/source tests, repository-wide ESLint, and
  `git diff --check` on 2026-07-26. A real local browser loaded adjusted N225
  history, confirmed that 2026-01-16 through 2026-07-24 contains the latest 128
  trading sessions, and completed a filter-enabled one-set-per-strategy smoke
  screen with 34 standalone and 32 combination results. Applying an EMA(6)
  result restored EMA(6) and a zero slope to the strategy lab. The browser
  check also found and fixed a global `.fixed` class collision before handoff;
  the final page had no document overflow.
- Outside-candle trade markers and pointer-silent strategy overlays passed 137
  TypeScript tests, strict TypeScript, the production build, two
  rendered/source tests, repository-wide ESLint, and `git diff --check` on
  2026-07-26. A real local browser applied an SMA Cross plus EMA Trend Follow
  combination to 6,505 adjusted N225 bars, showed buys below candle lows and
  exits above candle highs, and dragged the combination timeline from the
  latest 120 bars to a window beginning in 2019 without runtime warnings,
  errors, or document overflow.
- Persistent last-run screening snapshots and full-lab-range multi-period
  display replay passed 135 TypeScript tests, strict TypeScript, the production
  build, two rendered/source tests, repository-wide ESLint, and
  `git diff --check` on 2026-07-26. A real local browser ran the one-set N225
  multi-period screen through 1,416 evaluations: Channel BreakOut showed
  +60.83% in the result table, +60.83% after application in the strategy lab,
  and +60.83% in a newly saved shortcut. Changing initial cash to 110,000 kept
  all 34 standalone results visible. The temporary shortcut was deleted,
  restoring the original four N225 records, and the 1,265-pixel document
  remained inside its 1,280-pixel viewport.
- Adjustable 64/128/256-session multi-period selection, normalized
  40%/35%/25% weighted percentile ranks, external shortlist ordering, range
  validation, and fixed-width rolling validation passed 135 TypeScript tests,
  strict TypeScript, the production build, and two rendered/source tests on
  2026-07-26. A real local browser verified all six labelled period/weight
  inputs, edited the recent period to 80/45, switched to Range and back without
  losing the draft, restored 64/40, and kept the 1,265-pixel document inside
  its 1,280-pixel viewport. Repository-wide ESLint and `git diff --check` also
  passed.
- The `159558.SZ` first-shortcut regression passed 126 TypeScript tests,
  strict TypeScript, the production build, and two rendered/source tests on
  2026-07-26. A real local browser reproduced the previous failure with
  KDJ Reversal plus Volty Expan Close at A=40%/B=60%, then created a fourth
  collapsed instrument group with one saved plan after the shared name-boundary
  fix and logged no runtime errors. The temporary verification row was deleted,
  restoring the original ten saved records.
- Hard-gated independent deputies, high-overlap alternative roles, explicit
  deputy-shortfall copy, and immediate shortcut insertion from the successful
  POST response passed 126 TypeScript tests, strict TypeScript, the production
  build, and two rendered/source tests on 2026-07-26. A real local browser
  added an N225 shortcut, changed its collapsed group count from four to five
  immediately, and logged no runtime errors. The temporary browser-test row was
  deleted and the original 4/3/3 shortcut counts were restored.
- Readiness-before-migration launcher ordering passed the six dedicated Windows
  launcher tests, the full 125-test/build/render suite, ESLint, and
  `git diff --check` on 2026-07-26. A real second launch against the active
  local server reported `QuantScope is already running` and exited with code 0
  without invoking Wrangler.
- Cache-reader hot-update compatibility and retained-state validation passed
  118 TypeScript tests, strict TypeScript, the production build, two
  rendered/source tests, and repository-wide ESLint on 2026-07-26. A real
  local browser loaded 6,505 N225 bars, switched to SOX and back through the
  cached shortcut path, retained the timestamped cache warning, and reported
  no `bars.at` exception, console warning/error, or horizontal overflow.
- Non-expiring 32-series history caching, preserved cache-write timestamps, and
  full-history retry while a cached preview remains active passed 118
  TypeScript tests, strict TypeScript, the production build, two
  rendered/source tests, repository-wide ESLint, and `git diff --check` on
  2026-07-26. A real local browser switched from SOX back to N225, immediately
  rendered the cached chart with `2026/07/26 09:23`, then replaced the
  provisional warning after the background history refresh; the page had no
  horizontal overflow or console warnings/errors.
- Market isolation, Yahoo adjustment consistency, daily close completion,
  applied-plan separation, persistent/fallback shortcut caching, provider-key
  aliases, complete screening results, three-stage progress, retained results,
  selected-range executed-order initialization, grouped scrolling shortcuts,
  persistent group/record ordering, and conservative combination-order replay
  passed 125 TypeScript tests, strict TypeScript, the production build, two
  rendered/source tests, repository-wide ESLint, and `git diff --check` on
  2026-07-26. A real local Edge browser verified three collapsed canonical
  instrument labels for ten shortcuts, expansion into saved strategy/indicator
  rows, a 618-pixel scroll viewport over 735 pixels of expanded content, and
  group plus within-group drag order retained after reload.
- A real local-browser workflow on 2026-07-26 loaded 6,505 adjusted N225 bars
  and 6,679 adjusted SOX bars. The first SOX shortcut history load took about
  eight seconds; a provider-alias cache hit reopened it in about 0.3 seconds,
  and the cached N225 return displayed history without an empty chart frame.
  The browser's storage policy disabled IndexedDB, confirming the bounded
  in-memory fallback path.
- The same browser run verified that lab edits do not affect the trend chart
  until Apply, result rows apply directly, all 34 standalone and 32
  combination results remain rendered, and editing the next parameter cap
  leaves those results intact. A one-set screen completed 559 pair/allocation
  candidates with monotonic progress through all three stages. The
  1,265-pixel viewport had no document-level horizontal overflow and the
  console reported no warnings or errors.
- Screening progress paint scheduling passed 109 TypeScript tests, the
  production build, two rendered/source tests, and a real local-browser
  workflow on 2026-07-25. With 25 parameter sets per strategy, the action
  returned control in 313 milliseconds, exposed the Stop action, visibly
  reached intermediate allocation-stage progress at 3,480 / 5,303, then
  completed at 5,303 / 5,303 with no runtime errors.
- The compact screening layout passed 109 TypeScript tests, the production
  build, two rendered/source worker tests, scoped ESLint, and a real browser
  workflow on 2026-07-25. The objective, parameter-cap, and action labels and
  32-pixel controls aligned exactly. At a 2,185-pixel viewport, the 1,783-pixel
  screening panel rendered two equal 891-pixel result columns, separate
  160-pixel Strategy A/B columns, a centered allocation column, equal 46-pixel
  rows, and zero table overflow. At a 1,265-pixel viewport, the results stacked
  into full-width 861-pixel tables with the same row height and no overflow.
  Direct combination-row application succeeded with no console errors or
  warnings.
- Saved-shortcut application now preserves the latest one-click screening
  results. The regression passed 109 TypeScript tests, the production build,
  two rendered/source worker tests, and a real browser workflow on 2026-07-25;
  opening a shortcut retained all eight visible standalone rows and all eight
  visible combination rows, activated the shortcut, and produced no console
  errors or warnings.
- Indicator visibility, device-local parameter persistence, and saved-shortcut
  indicator snapshots passed 109 TypeScript tests, the production build, two
  rendered/source worker tests, scoped ESLint, and a real browser workflow on
  2026-07-25. The browser run confirmed all indicators were initially hidden,
  toggled SMA off and on, restored SMA 5/20 after reload, saved and restored
  SMA plus RSI through the backtest shortcut, removed the temporary test row,
  and reported no console errors or warnings.
- Selected-range state initialization, conservative same-bar entry/exit,
  Greedy pending-next-open guidance, equivalent-pair exclusion, and
  save-without-screen-reset passed all 107 TypeScript tests, the production
  build, two rendered/source tests, scoped ESLint, and `git diff --check` on
  2026-07-25. A real local browser completed the 1,152-evaluation minimum-grid
  screen, retained 16 visible Apply actions and the completed status after
  saving, and returned to the original four shortcuts after the temporary test
  record was deleted.
- Greedy mixed open/close timing, projected Parabolic SAR stops, separate
  Donchian Intrabar and Supertrend Stop variants, 34-strategy registry
  coverage, causal prefix invariance, order-derived chart lines, current
  condition prices, and screening/application consistency passed 104
  TypeScript tests, the production build, two rendered/source tests, scoped
  ESLint, and `git diff --check` on 2026-07-25. Repository-wide ESLint still
  enters pre-existing `.worktrees/**/dist` bundles and fails on generated
  minified code; no files in those worktrees were changed.
- Full-history target construction, bounded finalist target caching, hybrid
  touched-price execution, combination order-state replay, current entry/exit
  condition prices, and screening-card/application identity passed 99
  TypeScript tests, the production build, two rendered/source tests, scoped
  ESLint, and `git diff --check` on 2026-07-25. On 6,505 adjusted N225 bars,
  Channel BreakOut length 4/tick 0.1 moved the February entry to 2026-02-19
  and the March exit to 2026-03-03 under the hybrid contract; the former
  all-next-open policy produced 2026-02-20 and 2026-03-04. A real local browser
  showed A today's entry and exit condition prices with the same-bar
  touched-order disclosure and logged no runtime errors.
- Single-strategy full-allocation normalization, dual-only 60/40 controls,
  exact shortcut matching, and multiple snapshots per instrument passed 98
  TypeScript tests, the production build, two rendered/source tests, scoped
  ESLint, and `git diff --check` on 2026-07-25. Local migration
  `0002_flawless_korvac.sql` applied without changing saved rows. Two API saves
  for one temporary instrument returned different IDs and remained listed
  together at normalized 100% allocation; both test rows were then deleted.
  Real-browser checks confirmed A-only and B-only plans expose only a disabled
  100% allocation, dual plans expose 40%/60%, returning to one strategy
  restores 100%, and the obsolete parenthetical open-marker text is absent.
- Arbitrary distinct-strategy pairing, selected-range relative-role
  classification, Strategy B as the gate, same-catalog-horizon combinations,
  60/40 allocation replay, legacy long/short JSON conversion, generic A/B
  manual selectors, and role badges passed 97 TypeScript tests, the production
  build, two rendered/source tests, scoped ESLint, and `git diff --check` on
  2026-07-25. A real local browser exposed all 32 strategies in both selectors,
  disabled duplicate selections, switched SMA/EMA to B as relative long and
  SMA/BarUpDn to A as relative long, kept two parameter panels, completed
  10,797 default evaluations with 32 standalone and 32 unique arbitrary-pair
  results, applied the first 60/40 combination back to the lab and trend chart,
  showed relative-role badges, had no 760-pixel horizontal overflow, and logged
  no runtime errors.
- Screening-score transparency, the three-target objective menu, the 250-set
  responsive default, removed-objective assertions, shared eight-evaluation
  yields, and observe-only linkage passed 95 TypeScript tests, the production
  build, two rendered/source tests, scoped ESLint, and `git diff --check` on
  2026-07-25. In a real local browser,
  maximum-return screening completed all 10,909 default three-stage evaluations
  in about nine seconds after warm-up and exposed the localized formula, limit,
  and status-rule copy.
- Unified one-click screening, standalone-strategy uniqueness, long/short-pair
  uniqueness, shared controls, and two-column layout passed 95 TypeScript tests,
  the production build, two rendered/source tests, and scoped ESLint on
  2026-07-25. A real local browser at 1,265 pixels exposed one screening button,
  one objective control, no legacy duplicate controls, and two equal result
  columns without document-level horizontal overflow. With one parameter set
  per strategy, it completed 1,052 evaluations, reported 32 unique standalone
  strategies and 32 unique long/short strategy pairs, and rendered eight
  distinct visible rows in each column.
- Event-driven two-layer entries/exits, four holding-state candidates,
  unchanged-state no-trade behavior, four-action chart markers, discrete lab
  controls, and selector-owned parameter sections passed 94 TypeScript tests,
  the production build, two rendered/source tests, and scoped `app/lib/tests`
  ESLint on 2026-07-25. A real local browser loaded 6,505 adjusted N225 bars,
  confirmed two strategy cards each owned its parameter block, exposed dual A
  options 0/40/60 and B options 40/60, automatically changed 40/40 to 60/40,
  completed the 1,052-evaluation combination screen with eight visible results,
  applied an A=40%/B=60% plan, showed sparse open/short-buy/short-sell/close
  markers instead of daily drift trades, had no document-level horizontal
  overflow, and logged no runtime errors.
- Extended daily history passed 86 TypeScript tests, the production build, two
  rendered/source tests, ESLint, and `git diff --check` on 2026-07-25. A real
  local N225 page loaded 6,505 valid adjusted Yahoo bars, displayed the
  6,505-bar chart metadata, and exposed 2000-01-04 through 2026-07-24 as the
  available date bounds with no console errors.
- Strategy-lab Apply/save separation passed the full 82-test TypeScript suite,
  production build, two rendered/source tests, ESLint, and
  `git diff --check` on 2026-07-25. A real local browser click moved the view
  from the lab to the trend chart while the shortcut count remained zero; the
  Apply and Save actions resolved to the strategy and shortcut panels
  respectively. The 375-pixel layout had no document-level horizontal
  overflow and the console had no errors.
- Two-layer position sizing and common following-open historical execution
  passed 82 TypeScript tests, the production build, two rendered/source worker
  tests, ESLint, and `git diff --check` on 2026-07-25.
- A real local browser run loaded 1,000 N225 bars, completed 2,582 standalone,
  pair, and A/B allocation evaluations with one parameter set per strategy,
  retained 32 combinations, and displayed eight ranked results with Apply
  actions. Applying the first result restored both strategy configurations
  plus A 20% and B 80%; saving it created a shortcut with the same complete
  plan, and deleting it restored the clean local test state. The 760-pixel
  layout had no document-level horizontal overflow and the console had no
  errors.
- A clean local D1 migration and a create/list/delete strategy-plan round trip
  passed on 2026-07-25. A live Yahoo `SI=F` request returned 20 adjusted daily
  commodity bars.
- Hierarchical horizon/combination coverage passed 75 TypeScript tests, the
  production build, two rendered/source worker tests, ESLint, and
  `git diff --check` on 2026-07-25.
- A real local browser run on N225 used one parameter set per strategy,
  completed 287 standalone-and-pair evaluations, retained 32 combinations,
  rendered eight ranked long/short rows and one equity/drawdown preview, and
  reported no console errors on 2026-07-25. The 1,265-pixel desktop and
  760-pixel responsive layouts had no document-level horizontal overflow.
- Task 8 final-review coverage passed 67 TypeScript tests, the production
  build, two rendered/source worker tests, and ESLint on 2026-07-24.
- Full 57-test TypeScript suite, production build, and one rendered-worker
  test: passed after daily-workflow documentation verification on 2026-07-24.
- Indicator registry and custom-period chart tests, the full 38-test TypeScript
  suite, production build, rendered-worker test, and ESLint: passed on
  2026-07-24.
- A real Edge workflow configured SMA 5/20, changed the strategy to MACD,
  confirmed the SMA selection and parameters remained intact, switched
  indicators and back, restored SMA 10/30 defaults, and visually confirmed
  simultaneous SMA lines plus strategy buy/sell markers at desktop and
  760-pixel widths on 2026-07-24.
- Local launcher contract tests and PowerShell parser validation: passed on
  2026-07-24.
- PowerShell behavior tests for missing, damaged, and ready dependencies plus
  ready and early-exit server states: passed on 2026-07-24.
- Clean temporary D1 migration, local HTTP readiness, launcher reuse, and a
  create/list/delete saved-backtest round trip without authentication: passed
  on 2026-07-24.
- Full 34-test TypeScript suite, production build, rendered-worker test, and
  ESLint: passed after the local launcher reliability review on 2026-07-24.
- Dedicated blue/orange trade-marker palette test, full test/build suite,
  ESLint, and dark-chart browser inspection: passed on 2026-07-24.
- Live filtered searches for `N225`, `SOX`, and `SPY`: passed on 2026-07-24.
- Live daily series for N225, SOX, and SPY passed on 2026-07-24; the broader
  daily/5-minute N225, SOX, SPY, and 510300 matrix last passed on 2026-07-23.
- Analysis, adapter, screening-objective, and chart-configuration unit tests:
  23 passed on 2026-07-24.
- Built-worker rendering test: 1 passed on 2026-07-24.
- Production build: passed on 2026-07-24.
- ESLint: passed on 2026-07-24.
- Browser workflow for Channel BreakOut, 74/74 screening, Apply, and visible
  buy/sell markers on N225: passed on 2026-07-24.
- Parameter-grid coverage, cap, uniqueness, best-per-strategy ordering,
  progress, and cancellation tests: passed on 2026-07-24.
- Saved-backtest payload validation, migration generation, and production
  build: passed on 2026-07-24.
- Long-only catalog, execution, and marker rules: passed on 2026-07-24.
- Chart zoom configuration tests and a real Edge
  drag-screen-apply-drag interaction: passed on 2026-07-24.
- A real Edge run selected the return/drawdown target, completed 32 parameter
  evaluations, applied the first-ranked result, retained the zoom window, and
  remained draggable on 2026-07-24.
- A 1,920-pixel Edge viewport reported matching 1,920-pixel document, body, and
  workspace widths on 2026-07-24.
- Synthetic intrabar-stop, gap-fill, range-boundary, no-future-data, and
  five-strategy order-plan tests passed on 2026-07-24.
- Live-guidance transition, price-order guidance, and range-end marker tests
  passed on 2026-07-24.
- Completed-history/recent-bar merge coverage increased the local suite to 27
  passing tests on 2026-07-24; the production build, rendered worker test, and
  ESLint also passed.
  rendered/source tests, ESLint, and `git diff --check` on 2026-07-25. A real
  local N225 page loaded 6,505 valid adjusted Yahoo bars, displayed the
  6,505-bar chart metadata, and exposed 2000-01-04 through 2026-07-24 as the
  available date bounds with no console errors.
- Strategy-lab Apply/save separation passed the full 82-test TypeScript suite,
  production build, two rendered/source tests, ESLint, and
  `git diff --check` on 2026-07-25. A real local browser click moved the view
  from the lab to the trend chart while the shortcut count remained zero; the
  Apply and Save actions resolved to the strategy and shortcut panels
  respectively. The 375-pixel layout had no document-level horizontal
  overflow and the console had no errors.
- Two-layer position sizing and common following-open historical execution
  passed 82 TypeScript tests, the production build, two rendered/source worker
  tests, ESLint, and `git diff --check` on 2026-07-25.
- A real local browser run loaded 1,000 N225 bars, completed 2,582 standalone,
  pair, and A/B allocation evaluations with one parameter set per strategy,
  retained 32 combinations, and displayed eight ranked results with Apply
  actions. Applying the first result restored both strategy configurations
  plus A 20% and B 80%; saving it created a shortcut with the same complete
  plan, and deleting it restored the clean local test state. The 760-pixel
  layout had no document-level horizontal overflow and the console had no
  errors.
- A clean local D1 migration and a create/list/delete strategy-plan round trip
  passed on 2026-07-25. A live Yahoo `SI=F` request returned 20 adjusted daily
  commodity bars.
- Hierarchical horizon/combination coverage passed 75 TypeScript tests, the
  production build, two rendered/source worker tests, ESLint, and
  `git diff --check` on 2026-07-25.
- A real local browser run on N225 used one parameter set per strategy,
  completed 287 standalone-and-pair evaluations, retained 32 combinations,
  rendered eight ranked long/short rows and one equity/drawdown preview, and
  reported no console errors on 2026-07-25. The 1,265-pixel desktop and
  760-pixel responsive layouts had no document-level horizontal overflow.
- Task 8 final-review coverage passed 67 TypeScript tests, the production
  build, two rendered/source worker tests, and ESLint on 2026-07-24.
- Full 57-test TypeScript suite, production build, and one rendered-worker
  test: passed after daily-workflow documentation verification on 2026-07-24.
- Indicator registry and custom-period chart tests, the full 38-test TypeScript
  suite, production build, rendered-worker test, and ESLint: passed on
  2026-07-24.
- A real Edge workflow configured SMA 5/20, changed the strategy to MACD,
  confirmed the SMA selection and parameters remained intact, switched
  indicators and back, restored SMA 10/30 defaults, and visually confirmed
  simultaneous SMA lines plus strategy buy/sell markers at desktop and
  760-pixel widths on 2026-07-24.
- Local launcher contract tests and PowerShell parser validation: passed on
  2026-07-24.
- PowerShell behavior tests for missing, damaged, and ready dependencies plus
  ready and early-exit server states: passed on 2026-07-24.
- Clean temporary D1 migration, local HTTP readiness, launcher reuse, and a
  create/list/delete saved-backtest round trip without authentication: passed
  on 2026-07-24.
- Full 34-test TypeScript suite, production build, rendered-worker test, and
  ESLint: passed after the local launcher reliability review on 2026-07-24.
- Dedicated blue/orange trade-marker palette test, full test/build suite,
  ESLint, and dark-chart browser inspection: passed on 2026-07-24.
- Live filtered searches for `N225`, `SOX`, and `SPY`: passed on 2026-07-24.
- Live daily series for N225, SOX, and SPY passed on 2026-07-24; the broader
  daily/5-minute N225, SOX, SPY, and 510300 matrix last passed on 2026-07-23.
- Analysis, adapter, screening-objective, and chart-configuration unit tests:
  23 passed on 2026-07-24.
- Built-worker rendering test: 1 passed on 2026-07-24.
- Production build: passed on 2026-07-24.
- ESLint: passed on 2026-07-24.
- Browser workflow for Channel BreakOut, 74/74 screening, Apply, and visible
  buy/sell markers on N225: passed on 2026-07-24.
- Parameter-grid coverage, cap, uniqueness, best-per-strategy ordering,
  progress, and cancellation tests: passed on 2026-07-24.
- Saved-backtest payload validation, migration generation, and production
  build: passed on 2026-07-24.
- Long-only catalog, execution, and marker rules: passed on 2026-07-24.
- Chart zoom configuration tests and a real Edge
  drag-screen-apply-drag interaction: passed on 2026-07-24.
- A real Edge run selected the return/drawdown target, completed 32 parameter
  evaluations, applied the first-ranked result, retained the zoom window, and
  remained draggable on 2026-07-24.
- A 1,920-pixel Edge viewport reported matching 1,920-pixel document, body, and
  workspace widths on 2026-07-24.
- Synthetic intrabar-stop, gap-fill, range-boundary, no-future-data, and
  five-strategy order-plan tests passed on 2026-07-24.
- Live-guidance transition, price-order guidance, and range-end marker tests
  passed on 2026-07-24.
- Completed-history/recent-bar merge coverage increased the local suite to 27
  passing tests on 2026-07-24; the production build, rendered worker test, and
  ESLint also passed.
- Live N225 browser verification on 2026-07-24 returned 1,000 cacheable history
  bars and a separate five-bar `no-store` update, advanced the displayed update
  time after manual refresh, recalculated the latest strategy guidance, kept
  the green-up/red-down legend visible, and preserved a dragged timeline window
  across refresh.
- A live N225 Channel BreakOut comparison for 2025-07-24 through 2026-07-24,
  length 4 and tick 0.1, produced 45.01% return, -9.63% maximum drawdown, and
  16 trades; its first entry and exit matched the reference dates.
- A real Edge run displayed the new tick parameter, completed a 64/64
  two-candidate-per-strategy screen, applied the Channel BreakOut result,
  preserved the prior zoom window, and successfully dragged it again on
  2026-07-24.
- Fixed K-line display timeliness after data source updates: updated
  `mergeCanonicalMarketSeries` to allow same-provider latest bar updates even if
  previously marked complete; set `/api/market` Cache-Control headers to
  `no-cache, must-revalidate`; updated `fetchMarket` client cache options;
  allowed window-focus/visibility refreshes when latest bar status is not
  complete; updated ECharts dataZoom percentage clamping so newly appended
  bars at the right edge remain visible; and updated backup source recovery in
  `MarketWorkspace.tsx` and `shortcut-refresh.ts` to collect candidates and
  prioritize backups with newer intraday bar dates (e.g. Eastmoney live bars over
  Nikkei EOD CSV) on 2026-07-30.

## Next priorities

1. Replace public website endpoints with a licensed global market-data feed.
2. Add venue-specific trading constraints and adjustment-mode controls.
3. Consider a durable server queue only if screens must survive page closure or
   run concurrently across devices; normal browser screening now uses a Web
   Worker.
4. Add pyramiding, multi-order brackets, limit orders, and optional lower-
   timeframe Bar Magnifier data for templates that require those features.
5. Add a licensed ingestion/archive pipeline and an explicit runtime cache
   retention/cleanup implementation if QuantScope moves beyond browser-driven
   public-endpoint refreshes.
# 2026-08-22 - Bounded high-order screening heap within stages

- Removed the per-bar allocation of core-satellite timeline state objects in
  summary screening by alternating two reusable state records.
- Added exact intra-stage optimizer checkpoints and configured the screening
  Worker to restart every 4,096 evaluations, including during stages 15-18.
- Candidate order, finalist limits, scoring, and ranking precision are
  unchanged; a resumed partial-stage run is regression-tested against an
  uninterrupted run.
- Maximum-return screening exposed a second allocation-stage hotspot: frequent
  best-result replacements repeatedly copied and sorted the whole display
  result pool. Retention now uses a keyed, sorted, bounded in-place index, so
  objective-dependent replacement frequency no longer multiplies heap usage.
- Final three-through-nine-strategy categories now show at most three results
  per Strategy A primary while retaining the same 30-result category limit.
  The chart includes a compact group/result navigator below its subchart.
- Entry-filter raw targets/orders are released before pair discovery, and
  checkpoints after pair allocation strip per-finalist order-fill maps. These
  objects are not consumed by three-through-nine-strategy summary screening;
  final detailed replays rebuild them from retained parameters, preserving
  exact results while reducing live and serialized state.

## 2026-11-05 Incremental strategy-cycle validation

- Continue validation retains completed selections from compatible interrupted tasks. A SHA-256 input digest and the two preceding prefix digests invalidate revised-date selections without discarding the verified earlier prefix.
- Published reports keep the final close and up to two preceding account checkpoints. Resume or rewind with the original evaluation anchor, costs, winner history and position-rule state. Legacy records fall back to replay when a matching checkpoint is unavailable.
- The primary latest refresh accepts changes to the newest two completed sessions. If the latest response cannot bridge the validation or canonical-cache anchor, validate a full-history response before scheduling the complete missing suffix.
- Recover by reopening Strategy Cycle Validation and selecting Continue. An incompatible history bridge stops the run. The existing report publication revision checks, 10,000-bar history capacity and 2,048 pending-screen limit remain in effect.

- Verification passed with the full npm test gate, production build, route rendering, and 50 focused cycle, validated-history and overlay tests. The local strategy-validation route responded with HTTP 200. Core and test lint passed. The workspace retains its pre-existing React hook lint findings.

## 2026-12-03 S/R Break display backpainting

- `app/components/PriceChart.tsx` shifts confirmed S/R level segments left by
  the normalized right-bars setting (default 15), preserving transition gaps
  and leaving the shifted-away tail empty. Historical lines appear beside
  their source pivots only after confirmation; they are retrospective visuals.
- Core indicator values and all break/wick marker dates remain causal and
  unchanged. No strategy, optimizer, or cycle-account rule changes.
- `app/i18n/zh-CN.ts` explicitly describes backpainting. Regression coverage in
  `tests/chart-config.test.ts` checks confirmation, default/custom offsets,
  null tails, and unshifted break markers.
- This bounded in-memory display transform adds no durable job or cache;
  checkpoints and resume machinery are unnecessary for this short operation.
- Verification: full npm test passed (typecheck, all TypeScript tests, production build, and six rendered-route tests); git diff --check passed.
