# Architecture

## V5-Opt recovery policy on 2026-12-13

The archived reference keeps its public behavior. Production passes
BIAS200 to the same transition function. Only the weekly bull path is
ineligible above +6% when ATR18/close reaches 1.8%. A blocked attempt
does not reset the wait timer. A separate prior-date joint credit mask
applies below -6% after the existing SMA200, volatility and MOVE holds.
The last published target is the ceiling for every blocked increase.
No hold intercepts a reduction. The three chart consumers share these
close targets. The trend monitor also distinguishes the next-open timing.
The chart state is transient and reconstructed from bounded history on
reload. Cycle selections, account schema and ordinary backtests are unchanged.

## Historical Nikkei quote review

On cycle continuation and signed-task restoration compare the saved daily
OHLC overlap by date and quoted cent before verification. Review from the
earliest of the normal 32-session floor, the applicable continuation anchor
and any disputed quote. Only the official historical response supplies
verified correction dates. Same-day Yahoo remains separate. A task digest
is computed after history alignment. A stale task cannot replace existing
published selections. Repairs retain the existing revision and completeness
guards, with new screening required for unproven affected decisions.

## 2026-12-12 Desktop module boundaries

The three routes share one WorkspaceMarketProvider. Research orchestrates
six panels and eight hooks in app/research. This directory contains desktop
UI code. The top-level research directory remains an optional study archive.
The strategy, chart, screening and shortcut actions keep their existing
semantics. The controller passes typed hook results to each consumer.

The auxiliary route hashes the exact serialized response once per request.
The ETag and X-Trend-Auxiliary-Identity identify the same bytes. Independent
updates to SKEW and investment-grade credit now invalidate conditional reads.
Risk observation histories are bounded at 10,000 rows each. The browser
checks all seven ordered histories before publishing. The V5 replay compares
the five consumed date/value sequences and retains one observation result per
bar array. The overlay invalidates older versions for the same model and bars.
A preview worker receives SKEW, LQD/IEF, VVIX and the identity with its request.
Preview keys include this identity. Saved account reports remain historical
records. A cache refresh alone never changes a published account. Upstream
append-only source acceptance and D1 baselines are unchanged.

The provider owns the saved records, folders, loading state and write updates
through useSavedBacktests. The single pending list read survives route changes.
Forced reloads and local updates supersede stale reads. Only the provider
lifecycle cancels a shared load on unmount. Server limits remain 200 records
and 100 folders per response. The request timeout is ten seconds.

CycleValidationService runs inside the browser and coordinates the existing
local engine and Worker fallback. The page supplies a market loader, labels,
error formatter, UI events and cancellation. The service writes the initial
task, acknowledged queue IDs, finished units, pauses, errors and completed
selections using the existing store. At most 2,048 pending units are admitted.
The local client submits chunks of 64. Publication stays with the existing
validated account store and revision checks. The screening protocol, job IDs,
policy versions, trade timing and storage schemas are unchanged.

The strategy-combinations and backtest entry points re-export the same public
API. Combination stages share one per-run search state. The ordered candidate
traversal, tie resolution, compact checkpoints and detailed result replay
are preserved. Allocation accounting and single-strategy execution both use
the same range and performance helpers.

## Shared V5-Opt risk context

The three Nikkei chart surfaces and both monitor locations use
`v5-opt-context.ts`. It reuses the weekly confirmation as an internal input,
aligns prior-source VIX and HYG/IEF observations, and emits separate
completed-close targets and next-open effective allocations. Its priority is
ATR shock, elevated warning, then recovery. Published allocations
are 0%, 10%, 40%, and 100%. The VIX exhaustion branch requires a close strictly
above SMA20. Missing VIX skips VIX-dependent predicates; missing credit
retains the reference's permissive filter.

The published V5-Opt target overlays a symmetric, inclusive 6% BIAS200
band on the reference state machine. Within the band, the previous
published target caps an increase. Neither warning tier can open a position.
Only a published reduction from 100% for realized volatility uses 10%.
The 40% reference warning retains its timers and VIX priority. The prior
published weight survives holds and changes in diagnostic reason. The
reference timers continue running independently and
a 100% recovery reference target applies once the close leaves the band. The
published allocation and its last change date are derived daily from the
full history and cached by input identity; no additional trading state is persisted.

WorkspaceMarketProvider loads one local auxiliary response for all pages.
The same completed Nikkei history feeds the chart projection and monitoring;
cycle evaluation only slices the already-replayed observations. The
projection is presentation-only and does not supply input to the position
overlay, the screening engine, or validation execution. There is no account
migration or persisted replay state. Inputs and vectors are capped at 10,000
observations; the 180-session rank and other rolling windows are bounded.

The shared background uses a silent custom series over the category axis.
Each inclusive allocation interval extends half a candle band beyond its
first and last candle centers and is clipped to the viewport. A single
session at the right edge has a full band. Independent dimension encoding
keeps intervals that span the zoom window and prevents the background
from contributing to the price extent.

## Shared chart regions and remembered switches

context-chart.ts is the common visual projection for all three Nikkei price
surfaces. Research, Cycle Validation, and Trend Analysis project the same
completed-close target from shared Nikkei history onto their visible candle
dates. Research and Cycle Validation can use their own completed context
history before the shared series loads.
The background is optional visual state,not a strategy gate or new account rule.

workspace-switch-preferences owns a version1 localStorage document with four
switch scopes and validated entry parameters,max4096 characters. Its React
external-store hook is hydration-safe and subscribes to same-window/cross-tab
changes. No server state,credentials,new dependency or workflow checkpoint is
introduced. All worksheet/tab selection remains outside this new preference
boundary. Desktop-only layout retains two columns and a centered footer strip.


## 2026-11-10 integrated navigation and original weekly context

The shared root layout owns WorkspaceMarketProvider and AppNavigation. Existing
routes remain native pages; TrendAnalysisWorkspace is a third route, not an
iframe. One active series and one Nikkei reference are retained, each bounded
by DAILY_HISTORY_LIMIT. MarketWorkspace publishes/consumes matching canonical
series, cycle loading delegates to loadWorkspaceMarketSeries and keeps its
completed-close/anchor checks; trend loading uses the same helper. All use the
existing canonical profile, IndexedDB cache, primary/recovery adapters and
history merge policy. Research's existing reference/source-health UI remains.

context-replay.ts is the shared pure retention/confirmation primitive. The
weekly-market-context module maintains at most40 previous weekly closes,
excludes an unverifiable leading partial week, builds developing4/12/40-week
means and compares them with the prior completed-week means. Smooth summation
order matches the approved reference exactly. Completed daily bars alone feed
monitors/trend states. The retained DAILY helpers in market-context are legacy
research/oracle APIs, not the active display rule; v11 holding-add BIAS and
other trading engines retain their original business meaning.

trend-panels is the18-entry pure registry, with null warmup and explicit prior
source-day/7-calendar-day joins. Auxiliary snapshot is public historical data,
separate from live canonical prices. The server route returns one bounded
versioned snapshot. No extra provider/network fallback or price overwrite is
introduced. EChart registers MarkArea for original-state background regions.


## Cycle v17 regular-calendar no-rebound policy and archived v16

The active cycle-only v17 policy (`nikkei-cycle-no-rebound-v17`) removes both
the v16 three-condition SMA200 flat first-entry gate and the flat rebound
supplemental entry while retaining v15's shared RSI10 Entry E / shape exit,
strict bullish engulfing, EMA7>SMA20 slope entry, 7-session supplemental minimum
hold, 4% early stop, ATR shock exit, 3% post-entry range protection, and
same-close BIAS20 holding-add gate. Cycle Validation screens on the regular
trend-filtered decision calendar without extra holding-day bearish rescreening.
In addition, `SmaPositionOverlay.cycleDecisionRuleLockAt` and
`resolveRuleLockedCycleSnapshots` detect scheduled decision dates where the
post-bar allocation and entire overlay state are mathematically invariant to the
screening signal (`wma-gate` when flat with declining WMA7 and no engulfing or
recovery, `stop-wait` when flat inside the 5-session post-stop cooldown without
an eligible day 4-5 engulfing, `early-stop` when invested within 1-5 sessions
with >=4% cumulative close loss, and `atr-shock` when invested with close < EMA7
and daily drop >= 2 * prevATR14). Those rule-locked decision dates emit an inert
`RULE_LOCKED_CYCLE_PLAN` snapshot (`ruleLockReason`) without running the
1.4M-candidate screening optimizer, and `advanceRuleLockedValidatedCycle` fast-
forwards daily continuation across rule-locked and non-decision sessions.
When a saved cycle account upgrades to v17, `validated-cycle-preview.ts` prunes
extra holding-rescreen snapshots (`isHoldingCycleRescreenCandidate`), replays
the regular calendar under v17, and retains the previous report and settings in
`ruleBackup`. Archived v16 (`nikkei-cycle-weak-first-entry-sma200-v16`) remains
fixed and replayable, and general Research backtests keep the v15 default.

## Cycle v16 first-entry gate

The cycle-only v16 policy retains the v15 controller and adds a gate to a
normal increase request while flat. The gate requires raw BIAS200 in
[-6%, 0%], a close below SMA20, and SMA200 below its value 20 completed
sessions earlier. Supplemental entry and recovery still use their native
conditions, including existing signal priority. Hard risk, pending exits,
held-position adds, and the Nikkei same-close proxy keep their prior paths.
The archive-compatible account upgrade replays stored winners under v16,
retains the prior report as a backup, and uses v16 for subsequent updates.
The general Research workspace backtests keep the v15 default.

## v15 shared shape RSI

The default overlay uses one RSI10 series for entry E and shape
liquidation. Entry E requires a reading at or below 25 in the previous
five completed sessions and today's RSI10 to exceed yesterday's. Today's
reading can exceed 25. Archived v14 uses RSI7 for entry E and RSI10
for shape liquidation. The saved cycle preview replays stored winners
and retains a rollback copy when the model changes.

## v14 reversal rollback and cycle diagnostics

v14 retains the strict bullish engulfing branch and its precedence
over resolved sells while flat. The day-four/day-five exception applies
to strict engulfing. The two-session low-open rebound remains specific
to archived v13.

The current full cycle report records applicable pre-decision checks,
the screening winner and resolved signal, and the final target and risk
reason. Eligibility-only partial replays can omit diagnostics. Published
report updates carry diagnostics through the last stable close and
regenerate the corrected tail. If an existing account lacks diagnostics,
the preview worker reconstructs them from stored winners and preserves
the existing prior-rule backup. The price tooltip reads this ledger and
uses pre-decision allocation to select entry or exit signals. The second
diagnostics version also records the pre-decision pending exit so active
protections can be shown without reporting them on quiet sessions.

## v13 hard-risk and flat reversal precedence

Before same-close ordinary requests, v13 evaluates the position held into
the decision. The early 4% stop owns simultaneous ATR signals and records
the pre-request recovery allocation and five-session wait. An ATR-only
exit has no added trading-day wait or recovery order. Both bypass ordinary
exit guards. Same-close cycle rebalances and ordinary next-open fills
retain the risk reason for chart display.

On a previously flat account with no pending reduction, a resolved buy
retains priority. The reversal entry accepts a resolved sell or no original
signal. It recognizes the strict bullish engulfing pattern or a close
strictly more than 5% above the latest lowest open in the current five-bar
window, one or two sessions after that low. Either requires the low to be
at least 5% below the highest close in the ten preceding sessions. Reversal
can enter on stop-wait days four and five and receives the usual
supplemental hold. Other entries, including E and normal stop recovery,
require the wait to finish.

## v12 ordinary full-clear slope gate

The default overlay requires SMA11 daily growth below +0.075% for ordinary
full clears and does not wait for WMA7 to decline. Partial reductions still
use both legacy checks. The supplemental minimum hold, 3% range protection,
native risk clears, and fill timing are unchanged. Archived v11 plans keep
their original full-clear gate and a distinct model identity. Validated
accounts use the existing rule upgrade and backup mechanism: replay the
saved winner calendar without running new screening.

## v11 same-completed-close BIAS holding-add gate

v11 supersedes v10 defaults following explicit adoption of BIAS-only same-day
holding-add restriction. Four adjacent trailing3 BIAS20 observations must be
strictly descending. Current completed index controls onset and release.
No slope/AND/OR condition is added. Only invested holding adds are restricted;
flat entry,reduction,range3 and risk priorities remain.

SmaPositionOverlay resolves v11's effective gate lag to0 even when cycle
callers pass historical lag1. Archived RANGE_POSITION_OVERLAY_MODEL/OPTIONS
retain exact v10 identity and lag context;BIAS_ADD retains v9. Ordinary orders
still execute next open from signal-close data;the existing Nikkei close-proxy
exception alone supports current-day operations. Both cycle accounts agree.

No schema change:model options distinguish cache/task identities. Dynamic
account replay retains cancellable120s worker,10000-bar bound,revision CAS,
atomic whole-report commit and one prior-rule backup. Static saved models stay
archived. Never reuse v10 checkpoints as v11 without current-rule replay.

## v10 actual-execution range3 ordinary full-exit protection

User adopted the all-ordinary contract: below3% post-entry high-low/first actual
entry unit cost, defer ordinary full exits including original strategy clears.
Partial reductions retain their accepted allocation, including when native close
adds a later full-exit request. Native early4%/ATR risks bypass the range gate.
Pending0 persists and native buys can cancel it. This exception is explicitly
shown in localized priority text; it is not base-clear-priority research.

SmaPositionOverlay v10 captures at most one pre-request daily state and an
accepted partial allocation. Native request/close still compute existing v9
rules, then an ordinary full-exit veto restores actual holding/risk state and
retains pending0. Previous-completed-bar price orders use only that completed
range; close evaluation never uses a future bar. All production execution paths
call recordExecution with real unit transitions, fill price and commission,
including summary-only ledgers and the research-only previous account. First
entry sets fee-inclusive cost and range; adds/partial sales retain it, full flat
resets. A close entry excludes earlier entry-day extrema; an actual open entry
can observe that bar when it completes. Unknown inherited entry provenance does
not fabricate a range; protection begins with a new actual entry.

Checkpoint v10 adds range episode and bounded in-flight request/partial context.
Daily completion discards the request snapshot; no recursive history accumulates.
Malformed/missing v10 state fails with replay guidance. Old v9 is explicit
BIAS_ADD_POSITION_OVERLAY_MODEL/OPTIONS; its state and results remain unchanged.
Current-rule account promotion uses existing worker/revision/atomic whole-report
commit and single previous-rule backup. No storage schema, provider, protocol,
port, scheduler or ranking change. Existing10000-bar/120s replay bounds apply.

## BIAS20 holding-add gate version and execution boundary

v9 extends v8 with a causal holding-add restriction in SmaPositionOverlay.
Raw BIAS20=(close/SMA20-1)*100; its trailing3 mean requires four consecutive
valid smoothed observations in strict descending order. On at least the third
declining close, the next session is restricted. A flat/rising observation
releases the next-session restriction. It neither exits nor blocks flat entries.
Native increase intent still cancels pending reductions and retains its priority;
a blocked add keeps allocation/entry age unchanged. No deferred buy is queued.

Ordinary backtests already send the completed signal index for next-open orders,
so the controller's default holdingAddDecisionLag is0. Only the cycle report
constructs controllers with lag1: all other cycle fills remain at its existing
close proxy, while this restriction uses the preceding completed session. The
lag is execution context, not a newly persisted trading preference. Existing
checkpoints contain all necessary account state; the gate is derived from the
bounded bar prefix. No storage schema or queue/protocol change.

RSI_SHAPE_POSITION_OVERLAY_MODEL/OPTIONS retain v8. New defaults/cache signatures
use v9. Static saved v8 plans retain their model. Dynamic current-rule promotion
uses the existing cancellable replay, expected-revision atomic commit and one
prior-rule settings/report backup. Historical v8 research imports are explicit.

## Independent market-context periods and causal BIAS bands

The chart keeps six view-only tabs (BIAS20/60/200 and SMA20/60/200 first
differences), plus the existing-indicators tab. A selected contextPeriod lives
on ChartIndicatorConfiguration only and does not mutate persisted preferences.
Native registry groups retain three panes via optional paneCount metadata;
ordinary indicators keep their existing one-pane/overlay contract. Immutable
prefix pane counts allocate axes correctly when groups and ordinary studies
coexist. Every context pane contains its original and SMA3 series; BIAS also
includes P5/P10/P90/P95 from preceding three-calendar-year raw observations,
excluding today and requiring 252 valid values. Leap-day cutoff is clamped.
No full-sample fitting, future bars or smoothed-input quantiles are used.

Monitoring still consumes only the original six smoothed curves and unchanged
three-day confirmation. Research in research/nikkei-context-disagreement is
separate from all application decisions and validated account persistence.

## Six-curve descriptive context boundary

market-context.ts computes causal three-session-smoothed BIAS and daily SMA
first differences for 20/60/200 sessions. The registry exposes two fixed pane
indicators. PriceChart switches existing panes, BIAS and slope using local view
state; overlays and the active zoom survive tab changes. Per-pane legends sit
inside the subplot header area; a reserved bottom band separates dates, tabs
and the shared slider. Strategy execution, ranking and account storage do not
consume this monitor.

One independent per-instrument monitoring card precedes every validation-window
button; changing or adding windows never duplicates the card.
ValidatedCycleShortcuts computes Nikkei monitoring from the freshest matching
full canonical series (or the stored account history), using the existing
completed-close gate. It shows the exact input date rather than implying the
strategy evaluation date is the monitoring date. An opposite candidate retains
the last confirmed direction until three unanimous daily observations. Missing
warmup requires 204 completed bars for the first daily direction. Confirmations
are derived, never written into an account or used as trade instructions.

## Strategy shortcut viewport consistency

Ordinary saved-strategy rows already replay the latest128-session saved-recent
range. Their PriceChart focus now uses that same range instead of the generic
60-bar default. A saved-row open revision resets previous manual zoom on each
click; dynamic validated shortcuts retain their own128-session reset. This is
view state only: keep complete bars/markers, plans, costs and stored returns.
Clean instrument-group charts and non-shortcut workspace defaults are unchanged.

## Cycle restoration and current-rule derived reports

Local task hydration is independent of the static shortcut API. Existing shared
validated accounts supply instrument/report data without a network round trip;
background shortcut refresh is bounded and nonblocking. Static shortcuts are not
the source of a dynamic account's ledger. Shared hydration readiness prevents
replaying task history before an already-persisted account has been read.

Current overlay rules replay the same original winners, calendar, range and
costs. Following explicit user adoption, the shared hydration hook promotes the
complete dynamic account after replay, not just the cycle-page view. One worker
per hook is cancellable on refresh/unmount and times out after120s. Pure builder
and worker client remain separate. A matching account/report or cached preview
avoids recomputation. Promotion commits settings and report together with an
expected-revision check and requires an existing account. It advances revision
once, retains a single prior-rule settings/report backup and preserves all bars,
winners, costs and pending native snapshots. Failed/stale work cannot partially
upgrade or overwrite later history. Both pages consume the same account.report;
future continuation/repair uses its upgraded settings. Static plans stay archived.

The research chart has no validated-account banner. Every validated shortcut
click changes a view-only open revision in the chart reset key, restoring the
latest focus of up to 128 sessions on the current Research market series.
The chart and V5-Opt monitor use that same series, with the completed-close
gate for V5-Opt. The saved report supplies trade markers and daily diagnostics.

## RSI shape overlay version boundary

v8 extends the shared overlay state machine rather than adding another replay
engine. Cached features use completed bars and shared Wilder RSI. Native buy
intent vetoes the guarded shape reduction, which otherwise uses existing pending
hold/moving-average guards. backtest.ts supplies intrabar buy intent explicitly
because those orders reference the preceding completed bar. Hard risk exits are
not vetoed. E eligibility is captured before native close logic and applied only
after native recovery if still flat, preventing replacement of partial recovery.
Ordinary close signals still execute next open; only the existing Nikkei cycle
close proxy exception applies. Explicit saved/account models are immutable on
default upgrades; archived v8 cache identities remain fixed, while v9 is the
current default. The original RSI-shape comparison used archived v7 baselines.

## Continuing validated cycle accounts

Completed Nikkei daily cycle reports publish one dynamic profile per canonical
instrument and screening window, independently of static saved-backtest API
records. Its shortcut sits inside the matching instrument group. Initial chart
focus covers the latest128 sessions while retaining full-history bars/markers.
The profile retains its original evaluation start, bars, selected
plans, execution costs, overlay, report, model and conflict policy. Research
single-window screening contributes its actual winner without changing ranking.
Remove the winner plan's embedded overlay before generating native two-bar
signals; replay applies only the original account overlay. An explicit calendar
permits an actual research decision on a normally skipped trend day; ordinary
cycle validation still requires its complete strict schedule by default.

Only the next observed market session may append. Extra intervening bars block
the write and list missing sessions, directing users back to cycle validation.
Repair reuses frozen selections and fills missing scheduled decisions, then
merges only the new history onto the original account. No gap is bridged with
invented selections. Frozen OHLC, volume, amount, adjustment and history prefix
must match. Ordinary next-open backtests and optimization remain unchanged.

Before JPX session completion, or with a non-complete source candle, research
screening replaces a separate provisional candidate only; confirmed cash,
positions and trades remain unchanged. At 14:30 UTC+8 with complete source
status, replay the final candidate from the anchored history and commit once.
Further screenings on confirmed dates are no-ops, not duplicate fills.

IndexedDB database quantscope-validated-cycle-strategies stores atomic whole
profiles with revision checks and at most three conflict retries. Same-window
events, BroadcastChannel and focus refresh synchronize pages. Limits are 32
profiles and 10000 retained bars/selections per profile; fail explicitly rather
than deleting history. Computation is outside the write transaction; incomplete
or failed writes cannot replace the last durable account. Full deterministic
account replay is used instead of serializing private overlay state. This is a
bounded local workload, not a new background optimizer or external integration.
First import of an older completed task uses its saved end date and bar count;
that legacy task has no historical price hash, so the imported source becomes
the locked baseline. Keep browser storage backups; origin/device migration is
not automatic.

## ATR shock exit overlay v7

New default overlay v7 adds one completed-close risk exit to archived v6:
close < EMA7 and previous close - close >= 2 * previous WilderATR14, with
positive initialized ATR. A below-EMA state is sufficient; no fresh crossing
is required. Cache the causal boolean feature per bars/model using the shared
ATR implementation. Evaluate only when held at the preceding close and still
held after native rules. The risk exit overrides ordinary signals and hold7/
SMA11/WMA7 protection, clears pending/supplement/entry/recovery state and resets
the flat episode. It adds neither cooldown nor automatic recovery; ordinary
entries resume from the following bar. If native first-five4% stop also fires,
its existing five-bar wait and recovery take precedence.

Keep v6 as REBOUND_POSITION_OVERLAY_MODEL/OPTIONS, distinct from v7 in saved
plans and existing model-aware screening/checkpoint identities. Old saved
models retain original behavior. No research import or date-specific gate
enters production. Ordinary fills remain next-open; the Nikkei close proxy
exception is unchanged. Shared controls show separate entry/exit rules and
explicit risk precedence. This finite per-series feature adds no long-running
job or durable state requirement; existing bounded screening recovery applies.

## Research screening entry panel

The one-click screening form shows fixed account rules in a full-width
`Entry filter` fieldset below compact optimization/validation controls. Its former
fixed EMA5..8/0% slope control and draft/snapshot state are removed. Ordinary
screening and shortcut batch screening explicitly pass `entryFilter: null`
and omit `entryFilters`, so neither runs optional four-EMA family refinement.
The shortcut batch signature fixes the former filter flag to false; an old
enabled-filter checkpoint cannot match the new request. Model-aware overlay
cache identity and execution semantics remain shared across both pages.
Strategy-lab per-leg filters and historical filtered-plan replay remain valid;
the shared optimizer retains its explicit optional filter API for those clients.

## Cycle settings presentation

The cycle page uses a fixed six-strategy maximum for new computations; the
settings form has no maximum-combination input, monitoring-range editor or
long calculation hint. Existing monitoring preferences are read without
rewriting them and still drive report coverage. Historical task metadata
remains authoritative for restoring its report; a differing legacy ceiling
cannot silently auto-resume into a new six-strategy search. Explicit Start
uses the existing signature-based replacement policy. Screening/close-proxy
execution semantics remain as documented below.

## Exact screening replay and checkpoint seeking

The shared optimizer preserves its candidate grids, six execution finalists,
eligible families, beams, allocations, comparator and stable traversal order.
Three-or-more-leg summary timelines initialize lazily at the first requested
bar. An earlier inactive core or zero causal volatility cap proves a zero
allocation independent of older hysteresis. Replay starts after that reset,
retaining at least one transition before the first requested state so signal
events also agree. Without a proven reset the timeline replays all history.
Two-leg intrabar/layer execution remains a complete replay; indicator/target
construction, relative-core selection and volatility warm-up remain causal
and use complete history.

Recovery restores evaluated, failed and total counters from committed
checkpoint progress. Completed stages use their saved finalist/result pools
directly. The active stage seeks through ordered candidate rows, or divides
its allocation ordinal into finalist-row and weight-column offsets. Skipping
work never re-ranks its retained pools or changes subsequent candidate order.
The existing version-1 checkpoint shape, search result model and local wire
protocol remain compatible; no existing jobs or caches need invalidation.

## Active strategy catalog and historical lookup

The active `STRATEGIES` registry excludes retired IDs and IDs in
`LEGACY_STRATEGY_ALIASES`.
MACD and Supertrend retain their common built-in entries, while the original
57-definition lookup remains internal to `getStrategy` for historical plans.
Do not migrate archived IDs or reinterpret their execution semantics. New menus,
horizon lists and default screening grids share the 54-entry active registry.
OutSide Bar is retained in historical lookup for saved plan replay.
Supertrend stop-order execution is distinct and remains active.

## Independent account overlays

New page calculations use fixed model `ema7-sma11-wma7-sma20-hold7-stop4-engulf5-rebound4-ema3-v6`.
EMA7 positive-turn supplements require an empty account, no original signals
and close>SMA20. WMA7 nonnegative slope gates ordinary flat entries; original adds
remain allowed. A second flat/no-original-signal entry recognizes bullish body
engulfing after a chronological >=5% decline. Find the latest lowest open in
the last five sessions including today, then the highest close in the ten
sessions strictly before that low. Require1-low/peak>=0.05, yesterday close<open,
today open<=yesterday close and today close>yesterday open. Only this reversal
entry bypasses SMA20/WMA7 gates; risk cooldown still applies. Both EMA and
reversal supplements start seven-session protection. Pending reductions require
supplemental age>=7, SMA11 slope
<=0.075% and WMA7 negative slope. Fresh original buys cancel pending sells.

The v6-only daily empty-account fallback preserves all native entries. With no
original signals, pending reduction, active cooldown or ready native recovery,
require close<=SMA20, three strictly positive consecutive EMA7 slopes and
nonnegative WMA7 slope. Find the latest minimum close among the preceding ten
completed bars inside the actual flat episode, excluding today. Its preceding
ten closes provide the chronological peak; require1-low/peak>=5% and
close/low-1>=4%. No fresh turn, RSI, Bollinger, date switch or new exit applies.
The extra entry receives the same hold7/early-stop/recovery rules. Flat history
starts at the first observed flat bar or actual exit/stop, never borrowed from
held bars. Rolling features are cached; bounded ten-bar scans use actual state.

Every known flat-to-held target transition records its signal index and close.
At ages1..5 inclusive, cumulative close loss>=4% clears the position/pending
sell and overrides holding/MA protection. Stops are checked after ordinary
actions only for a position held from the preceding close. All buys are blocked
for the next five completed bars; normal signals resume at stop+6. On a later
no-original-signal bar with positive EMA7/WMA7 slopes and close>EMA7, recovery
can restore the stopped target. Fresh original/EMA/reversal entries reset episode marks.
Repeated close calls for one bar are idempotent. An unknown inherited entry
age does not fabricate a stop basis; the next known entry starts monitoring.

The former boolean preferences are no longer read or written. Both pages show
one localized ordered rule list, and normalization forces current-model flags
on even if a stale caller supplies false. Nine concise rules and expandable
reversal/rebound definitions replace the long prose. Cycle settings place rules below
task actions. Old localStorage records remain untouched. Explicit v1/v2/v3
saved plans retain their formulas/optional flags; v4 retains fixed hold5 without
reversal entries under `FIXED_HOLD5_POSITION_OVERLAY_MODEL`;
v5 retains hold7/engulfing without rebound under `ENGULF_POSITION_OVERLAY_MODEL`
and `ENGULF_POSITION_OVERLAY_OPTIONS`. Applied archived charts retain those
plans; saved versions are not migrated. New plans/checkpoint identities
include v6, and daily features are cached by immutable bars/model. Ordinary
execution fills at the next open; cycle fills retain the close proxy. Stop
thresholds are not guaranteed fill prices. Cycle winners need replay, not
reoptimization, for the new report rules.

For unversioned historical settings, the third independent option,
`entrySlopeGate`, rejects new flat-account
positions while SMA11 slope is negative; close(t)>=close(t-11) allows entry.
Both original and supplemental entries are checked, while existing-position
increases remain permitted. Absent historical library/API flags remain
legacy-off. Current pages no longer restore old checkbox choices.

One `SmaPositionOverlay` owns the actual inherited target and a pending minimum
sell target. Supplemental entry uses an SMA12 slope crossing from nonpositive
to positive while flat with no original signal. Exit protection requires
SMA12(t)/SMA12(t-1)-1 >0.002. Pending sells release daily when protection fails;
new original increases cancel them. Enabling either historical flag never
enables the other; absent historical library/API settings stay legacy-off.

Ordinary ledgers process the original close signal once, then execute overlay
intent at the following open. Native orders retain their execution price and
may only consult the preceding completed average. Overlay position targets do
not repeatedly reset to an independently flat original strategy. Existing
opening range exposure, entry filters, costs and summary-only accounting remain.
Latest completed-close intent is separate from executed allocation for guidance.

Cycle validation applies the same state machine to permitted two-bar signals,
including skipped-day supplemental entries/pending releases, before its explicit
close ledger. That ledger disables a second overlay application. Benchmarks
also exclude overlays. Preferences are report settings outside screening task
identity, so completed winners/active durable queues are reusable. Ordinary
screening includes flags in settings, checkpoint identities and result-plan
metadata; saved plans preserve them through parse/clone/application.

Immutable bar arrays weakly cache bounded SMA features; immutable bar/snapshot
identities weakly cache original report signals, allowing rapid repeated flag
comparisons without reranking or rebuilding every causal strategy prefix.

## Full-only screening search policy

Both workspaces run the complete current parameter grid. The removed quick
mode has no controls, parameter-library modules, library writes, frozen quick
candidate transports or restricted top-thirty expansion branch. Existing
browser parameter-library data is left untouched but is no longer accessed.

Each family contributes up to six final execution candidates. All eligible
completed families participate in pair and higher-order search; explicit
unsupported-data exclusions and mathematical-equivalence checks still apply.
Each family pair crosses up to6 x6 candidates, retains its best crossing and
replays the existing allocation choices. Wider full-search parent retention,
per-primary diversity and final display limits remain unchanged.

Screening result model6 invalidates previous search checkpoints and latest
results. Child checkpoint metadata includes that shared result-model constant.
Cycle task signatures also include the model and reject legacy quick inputs;
old task records and job files are retained without being resumed as new work.
Legacy quick requests fail with a localized reload/full-run message. The
transport protocol version and endpoints are unchanged: current full requests
retain their existing shape; only the optional retired quick field is removed.


## Nikkei missing-date supplement with a fixed primary

`lib/market/nikkei-freshness.ts` is shared by active chart refresh, background
shortcut refresh, and non-strict Yahoo market requests used by cycle validation.
Successful HTTP is not proof of freshness: a recent missing weekday or latest
date behind the completed Tokyo weekday triggers a bounded official tail probe.
Weekdays are only hints; official published data proves that a session exists.
Holidays never create synthetic bars, and future/unclosed bars are excluded.

The official source must be canonical Nikkei 225 daily data with at least two
overlapping completed sessions and OHLC error at most 0.01% on every field.
Only absent dates within the recent official tail are inserted. Existing OHLC
and source volumes remain locked. The canonical series retains its original
instrument, source and price-adjustment metadata; inserted bars carry
`ohlcSource.provider` and `ohlcSource.fetchedAt`. Official index OHLC is allowed
across raw/adjusted labels only after this explicit same-scale overlap check.
This rule does not apply to ETFs or other markets.

Source errors retain the primary result and emit a classified safe warning;
cancellation propagates. The primary's health identity is not switched merely
because it lags a date. Existing true-outage recovery is separate. A later
same-primary update may enrich zero volume without rewriting official OHLC.
Strict-provider API calls remain exact source observations. Non-strict latest
responses are trimmed back to their requested count after supplementation.

## 2026-10-24 Nikkei cycle execution exception

The strategy-cycle page is Nikkei 225 only (`index:N225`, daily interval).
`completedNikkeiCycleSeries` removes future/unclosed bars and requires an
explicit complete status for today's newest bar after 15:30 JST (14:30 UTC+8).
Earlier sessions are complete. JPX extended the close from 15:00 to 15:30 JST
on 2024-11-05; the present China operating window is 14:30-15:00 UTC+8.
Cycle validation accepts the current China date only from a fresh completed
Yahoo daily response fetched at or after 14:31 UTC+8. The official Nikkei CSV
verifies earlier dates. Once the current session becomes historical, the next
verification pass checks it against the official CSV and invalidates affected
screening decisions if the official OHLC differs.

Each screening decision consumes an inclusive causal prefix. The first
decision is at the first evaluation close, with subsequent trend triggers
including the final evaluation close. There is no pre-evaluation synthetic
position. Regular trend-triggered winners can be screened in parallel. For a
normally skipped bearish continuation candle, each window checks actual units
at its preceding close and runs a full screen if held. This includes the first
bearish candle and does not extend to bullish continuation candles. Extra
winners enter the account in date order; saved history keeps its original
decision calendar and continuation uses its existing execution settings.
`strategyCycleRecentSignals` inspects the last two completed bars of
the selected plan; the target immediately before those bars is context only.
Same-direction changes use the latest target; reduce-then-increase holds;
increase-then-reduce only reduces. A quiet final bar permits yesterday's
signal. Directional clamps and target deduplication remain in force.

`runStrategyCycleCloseBacktest` supplies explicit price executions at each
changed target's same-day close to the shared allocation executor. This
preserves commission, slippage, cash limits, continuity, and final valuation
without modifying ordinary next-open execution or optimizer ranking. A new
entry earns no price movement that ended before its decision close. Benchmark
entry also uses the first evaluation close and pays matching entry costs.

New and previous winners are compared on the same current decision prefix.
Opposite permitted signal directions constitute a conflict, even when a
full/empty account cannot execute one side. The comparison account uses the
previous winner's current signal only on conflict dates; the next screen
again compares chronological winners. Both accounts start with identical
cash and never use subsequent returns to select a branch. The page retains
the complete-period candle chart and actual four-action rebalance markers for
the executed incoming-winner account and conflict count. The user selected
incoming-winner execution and removed the old-policy return comparison from
the UI. The comparison account remains available internally for research.
No delay/three-bar branch runs in the product.

The cycle timing identity is `nikkei-completed-close-v3`; task signatures also
require conflict policy `incoming-current-signals-on-conflict-v1`. Tasks with
the same close model and the previous policy key migrate their signature and
replay saved winners without repeating screening. Other timing identities
are not migrated. Screening engine protocol and historical
ranking are unchanged. On an explicit new/continued run, the page incrementally
fetches five latest bars over its full canonical history, using the existing
primary/fallback validation and immutable-completed-bar merge rules. Report
restoration and history-bound lookup can still read the canonical cache.

Nikkei close is a user-requested research proxy, not an actual index/China ETF
execution guarantee. Currency, ETF premium, different holidays, delivery delay,
and screening time are unmodeled. The research study in
`research/nikkei-cycle-conflicts/` freezes verifiable archived rankings and
compares current-close event branches and continuous account policies.

This section supersedes the older generic rolling-cycle execution description.

## Runtime

QuantScope is a vinext App Router application compiled to a Cloudflare
Worker-compatible bundle.

```text
Windows one-click local runtime
  -> open-quantscope.bat
  -> scripts/start-local.ps1
  -> runtime-port registry
     -> application at 127.0.0.1:3000
     -> market relay at 127.0.0.1:3001
  -> local D1 under .wrangler/state

Browser UI
  -> /api/search and /api/market
  -> canonical IndexedDB plus background primary/latest refresh and source audits
  -> index/ETF/commodity search filter plus deterministic commodity catalog
  -> canonical source profile per instrument
  -> Eastmoney, optional EODHD, Yahoo Finance, Nasdaq, and FRED reference adapters
  -> provider-isolated source snapshots and health measurements
  -> one locked canonical MarketSeries
  -> explicit daily-only workspace interval
  -> daily range, latest-bar, source-health, and cache boundaries
  -> indicator registry
  -> independent indicator selection and device-local parameter preferences
  -> strategy registry
  -> target-state or price-order strategy plan
  -> optional normalized moving-average-slope entry filter
  -> newest-bar live strategy guidance
  -> hybrid backtest execution engine
  -> exhaustive, chunked parameter-grid optimizer
  -> no EMA5-8 family refinement in new research-screening requests
  -> unique-winner relative-horizon combination optimizer
  -> partial-allocation hybrid backtest
  -> ECharts canvas views
  -> /api/saved-backtests
  -> hosted email or fixed loopback owner key
  -> hosted or project-local D1 saved backtest snapshots
  -> /strategy-validation
     -> shortcut-bar instrument selection
     -> point-in-time screening snapshots
     -> IndexedDB unit checkpoints
     -> continuous-account window/interval matrix
```

## Boundaries

- `app/`: routes, UI components, styles, and localized copy.
- `lib/market/`: provider adapters, parsers, and normalized market types.
- `lib/analysis/`: pure indicators, strategies, backtesting, and screening.
- `db/` and `drizzle/`: saved-backtest schema and forward migrations.
- `tests/`: deterministic analysis tests and built-worker rendering tests.
- `data/`: traceable source samples and source registry.
- `docs/`: durable project memory.

The API routes return normalized data and do not expose provider-specific row
formats to the browser.

The strategy-cycle page is a separate orchestration boundary over the existing
market, screening, and allocation engines. For a historical decision index it
passes only the prefix ending at that close to each window in one configurable
inclusive range (128 to 128 sessions by default) with an integer step. It
screens once before evaluation. Later candidate
dates are derived only from the selected instrument's causal OHLC prefix: a
normalized MA(2) angle within 30 degrees, a doji, or a candle opposing a trend
of at least 30 degrees triggers; a strong-trend continuation candle retains the
current plan. Every window uses the same causal decision dates, while ranking
and replay remain independent. The final evaluation bar is never screened because its target
could not execute inside the report.

Every selected plan inherits the one continuous account allocation. Only its
last two bar-to-bar allocation signals can change that inherited value.
Increase-only and reduce-only sequences use their final target;
reduce-then-increase holds; increase-then-reduce may only reduce. Directional
clamps prevent a nominal increase from selling inherited exposure or a nominal
reduction from buying it. Close-derived changes remain next-open orders with
configured commission and slippage. The rendered report exposes only this
every-update total return, buy-and-hold return, and actual rebalance markers for
the selected window. The chart selector switches between completed window
reports. Each screening request also carries a two-through-six maximum
combination size and does not enter higher-order optimizer stages above it.
The library's older daily stability/transition analysis remains available but
is not rendered by this page.
Cycle job result files retain only the selected winner and summary metadata.
The browser persists one latest task after
each complete unit with a signature over instrument, latest bar, configuration,
and costs. A matching signature resumes idempotently. Before result collection,
the local page submits every incomplete bounded unit in sequential chunks of
at most64 units to the loopback screening coordinator. Each acknowledgement
immediately persists its deterministic job IDs before sending the next chunk.
The coordinator slices each causal prefix before child execution and owns
bounded parallel execution after submission independently of the page
connection. IndexedDB remains the browser-side report and unit-map boundary.
The page holds an advisory streaming connection over submitted units, but
disconnecting it does not change queue state. A restored `running` task
automatically reattaches result collection through deterministic job IDs.
Explicit Pause, reset, or task replacement sends the durable batch-cancellation
request and prevents cancelled jobs from restarting. Each batch commits an atomic `queue.json`;
the coordinator reconstructs unfinished, non-cancelled jobs from it after a
relay restart. Per-job cancellation markers prevent an explicitly paused queue
from being revived by startup recovery. Browser progress is reconciled from one
bounded batch-status read, so completed results are imported out of submission
order instead of waiting behind an earlier long-running unit. A chunked per-job
fallback supports a version-4 relay already running without that endpoint.

The cycle batch stores the uploaded columnar market series once in a
batch-scoped immutable `bars.bin`. Unit requests retain only `barCount` and the
shared path; `unpackMarketBars(...)` constructs objects only through that count,
so later bars never reach the optimizer. Jobs with the same decision prefix
also share a range-independent entry-filter derivation file. The browser hashes
that prefix once and reuses the hash across its screening windows. Window-
specific finalist ranking and all combination/allocation stages remain
independent because their candidate beams can diverge.

Saved backtests use one owner key in every query. Hosted requests use the
authenticated ChatGPT email header. Requests to `localhost` or `127.0.0.1`
without that header use the fixed local owner `local@quantscope.invalid` and
the project-local D1 state under `.wrangler/state`. Saved rows are append-only
snapshots at creation time: the owner/provider/instrument columns are indexed
for listing, but they are not unique, so one instrument can retain multiple
strategy plans.
The upper workspace pairs the price chart with saved shortcuts. The lower
research grid pairs the strategy lab with automated parameter screening.
Saved-shortcut listing reads at most 200 owner-scoped rows into a bounded
scroll region. The UI canonicalizes provider-specific aliases into one
instrument group, renders each group as a disclosure, and mounts its saved
strategy/indicator rows only while expanded. Native drag-and-drop or keyboard
arrow moves update the ordered list optimistically and persist `display_order`
through the same owner-scoped API. A group-level delete resolves the canonical
instrument key on the server and removes every matching owner-scoped row.
Renameable `saved_backtest_folders` rows provide two fixed scopes: one root
scope for canonical instrument groups and one canonical-instrument context for
strategy rows. Saved rows keep nullable folder foreign keys. Assignment is
owner- and context-validated; deleting a folder sets those references to null
and never deletes saved backtests. Both folder scopes are collapsible, and
sibling drag or keyboard ordering is optimistically persisted through each
folder row's context-local `display_order`.

`MarketWorkspace` owns separate indicator, draft strategy-plan, and applied
strategy-plan state. Indicator controls read defaults, category, and validation
metadata from the indicator registry, start with every indicator hidden,
persist one parameter set and a favorites list in device-local storage, and
pass only the visible configurations to `PriceChart`. A controlled menu bar
replaces the previous flat toolbar, keeps at most one category open, and closes
on another category, an outside click, or Escape. Each categorized indicator
has an independent outline-star favorite action. The favorites strip occupies
its own row, remains directly clickable, and initially contains the confirmed
support/resistance-break pilot.
Each favorite or menu label both focuses and toggles its indicator, while the
adjacent category-menu star only changes favorite membership. Draft strategy
changes, Apply, screening rows, and saved shortcuts never change manual
indicator visibility or parameters.
Only Apply, a screening row, or a saved shortcut updates chart references,
live guidance, and trade markers. Save current strategy snapshots that applied
chart plan and its matching metrics rather than unapplied lab edits.
`PriceChart` renders the selected studies together with both selected
strategies' qualified reference lines and actual trade/allocation markers. It
derives an explicit visible price-axis range from OHLC highs, lows, and enabled
price-indicator line values whenever data zoom changes. Warm-up nulls and
offscreen values are excluded. Strategy overlays cannot expand that range, so one
instrument and zoom window retain the same K-line scale across saved plans.
Inside price zoom uses the wheel directly without a modifier key; the bottom
slider remains available for range selection.
This view interaction is independent from quote refresh and market sessions.
The Bollinger boundaries are solid blue and its basis is solid orange, using
the TradingView Pine palette. SMA uses aqua/yellow. SMA, EMA and WMA become
dashed while Bollinger is enabled; removing Bollinger restores solid moving-
average lines without changing saved indicator settings. DEMA is unchanged.
Useful references render as solid lines matching their legend symbols; empty
reference series are omitted. Price detail tooltips and crosshair labels share
a one-decimal formatter. Visible price-axis ticks remain integers when the
visible candle high exceeds 20 and use at most two decimals when it is 20 or
less; the same rule applies to daily and one-minute series.
Saved-backtest snapshots retain the ordered visible indicator configurations
in a nullable JSON column for backward-compatible provenance, but opening a
shortcut does not restore or alter indicator visibility or parameters. If the
shortcut and the successful active series resolve to the same canonical
instrument, the workspace preserves that exact series and restores only plan,
parameter, metric, and marker state. Only a different canonical instrument
triggers a market reload. For
every active or successfully background-refreshed instrument, daily shortcut
returns are derived from each saved plan and costs over the latest 128 trading
sessions. The rolling-update API persists returns without changing legacy rank
columns. Saved-plan ranks are no longer read, written, backfilled, or rendered.
Each shortcut instead presents a current 30-session review with a 63-session
confirmation; unavailable live calculations fall back to the last persisted
rolling return and then to the creation-time metric. Completed screening runs
remain a compact backend provenance archive and never mutate shortcuts.

One local strategy-screening action sends the complete market snapshot and
settings once to the loopback screening coordinator on port 3001. The
coordinator stores one deterministic job request and runs the shared screening
core in a disposable Node child process. Every exact checkpoint is serialized
atomically to `data/state/screening-engine`; the child then exits so its entire
heap is returned to the OS, and a fresh child resumes the same traversal.
Independent queued jobs may occupy multiple child-process slots. The coordinator
derives the slot count from `os.availableParallelism()` and physical memory,
reserving one logical CPU and 25% of memory (at least 2 GiB), budgeting 4 GiB
per child, and capping the pool at eight. One job's stage traversal remains
single-child and deterministic; the pool parallelizes jobs, not ranking
reductions inside a job.
Protocol compatibility spans every process boundary. The authoritative version
is `config/screening-engine-protocol.json`; the browser protocol export, Node
coordinator health/request validation, PowerShell launcher readiness probe, and
maintenance utilities consume that same value. Batch status `404` retains only
the intentional legacy per-job fallback. Other 4xx responses terminate result
collection, persist the cycle task as an error, and show a localized instruction
to restart the launcher. Completed result files remain recoverable, so a
compatible restarted relay can serve them when the user continues the task.
The detected pool is shared across browser tabs; each individual job occupies
at most one compute child. If the local engine is unavailable before a job
starts, the existing dedicated module Web Worker remains the compatibility
fallback. Both paths generate all 45,196 finite
parameter combinations from the shared registry and apply one objective. For each
explicitly eligible trend, breakout, or momentum strategy, it retains compact
metrics and raw execution state for the top 60 unfiltered
parameter sets and compares EMA(5), EMA(6), EMA(7), and EMA(8) at a 0% slope.
Every strategy contributes its best final standalone result to one objective-
ordered family ranking. All completed eligible families then
contribute their top six final parameter sets to normal pair screening,
which evaluates all 36 crossings for each eligible strategy-ID pair and
keeps the best crossing before allocation replay;
rolling screening retains the best ten candidates per strategy for window
aggregation before collapsing back to one displayed winner per strategy. The
optimizer ranks every unordered pair of non-equivalent eligible
single results
and compares 50/50, 60/40, 40/60, 70/30, and 30/70 allocations under both
base-then-add and full-then-reduce tactical modes. The current
catalog contributes up to 54 eligible families and at most 1,431 unordered pairs before
declared-equivalence exclusions. Final
combination output keeps only the best parameter/allocation result for each
unique unordered strategy-ID set within each strategy-count category. Pair
winners seed bounded triple discovery, and each retained count seeds the next
count through six strategies. This forward-expansion beam avoids exhaustive
tuple enumeration. The UI renders six vertically stacked disclosures and
independently retains the top 30 rows per one-to-six strategy category.
Stage-local counters drive one monotonic twelve-segment bar.
Clicking or keyboard-activating a result row applies it directly; the strategy
A/B columns retain detailed parameters for pair results, while three-to-six
strategy results use one compact Strategy-A-led layered-plan name, a two-line list
of the remaining names, and aggregate weights. The strategy lab remains the
sole equity-preview surface. Every target is generated from
the complete loaded history; only performance is restricted to the selected
date range. Market bars cross the UI boundary once per job as protocol-v3
binary metadata, times, and Float64 columns. The coordinator writes those
columns directly to `bars.bin` without creating a second JSON bar graph. Stage-local
indicator, target, order, and fill state stays inside the compute process and
checkpoint; rejected candidates, display equity, trades, and rebalances never
pass to the next discovery stage. Entry-filter completion drops raw target and
order state, pair completion drops per-leg fills, and higher stages retain only
parameters, compressed targets, scalar performance, finalist keys, and
traversal cursors. The engine returns compact ranked winners and validation
evidence; detailed chart curves and transaction records are replayed only when
a result is shown. Child progress is limited to four IPC updates per second and
includes throughput, stage ETA, resident memory, and restart count. A
coordinator watchdog replaces a child after 60 seconds without a heartbeat and
fails explicitly after three consecutive no-progress recoveries. Exact local
checkpoints and the browser fallback share an adaptive
2,048/4,096/8,192/16,384 cadence plus every stage boundary. Histories with at
least 6,000 bars or hosts with at most 9 GiB physical memory use the 2,048
boundary.
An atomic manifest references independent sections, so frozen earlier-stage
state is not repeatedly serialized. Windows publication retries transient file
locks and uses a recoverable prior-manifest backup swap instead of deleting the
last committed generation before replacement. The completed compact outcome is fetched
from a separate result endpoint only after status reports completion.

`screening-validation.ts` wraps the same optimizer without duplicating its
candidate domain or objective rules. Period screening performs the complete
parameter, EMA Top-60, combination, and allocation workflow inside one
configured trailing window. The default is 128 sessions and is synchronized
bidirectionally with the strategy-lab range. Range screening performs the same
workflow over one custom start/end interval and has no separate training,
selection, or test stage. Rolling screening first forms the retained
standalone and combination pool over one custom total interval, then advances
a fixed-width calendar window by one year. Each window converts the active
objective order into a tied 0-to-100 percentile rank, and equal window weights
drive the final order.

All three modes build indicators, strategy targets, and opening position state
from complete loaded history so a scoring boundary does not reset a
continuously running strategy. If exposure already exists, the active range
inherits units and cash directly at its first open without recording a trade or
cost. At the end it marks remaining units to the last close without a forced
sale. Only real signal transactions and performance inside the active period,
custom range, or rolling window feed its return, Sharpe, drawdown, and
objective. The balanced objective is `0.45 * totalReturn +
8 * clamp(Sharpe, -5, 5) + 0.35 * maxDrawdown`; trade count remains report and
candidate-status evidence only. These modes are recent-adaptive in-sample
selectors and make no out-of-sample claim.

After all result groups complete, `strategy-shortlist.ts` forms one combined
eligible pool. The first candidate under the active screening objective is the
primary strategy. It recommends up to two deputies only when each candidate
shares no strategy component with the recommendations already selected and
its maximum aligned daily equity-return correlation to them is below 0.75.
Quality/diversity scoring orders only candidates that pass that hard
independence gate. High-overlap candidates can fill otherwise empty visual
slots only as same-family alternatives, never as deputies; the UI explicitly
reports a deputy shortfall. The shortlist occupies one fixed horizontal row
above both underlying result tables and does not alter them. A separate
30-session review compares strategy
equity with the active instrument and checks a 63-session excess-return
confirmation; this review is descriptive and never feeds back into selection
rank. Period and rolling modes expose their window-aggregate selection score
to the shortlist; range mode uses its custom-range objective. Diversity
measurement remains independent from objective ranking.

Every strategy registry entry retains descriptive `long` or `short` catalog
metadata, but plans and combinations do not use it as an eligibility rule.
Strategy A through optional Strategy E can each hold a different,
non-equivalent registry entry. A single strategy directly controls the target,
while dual plans retain the existing core-gate/tactical-sleeve state machine
and five allocation splits. Three-to-nine-leg plans select the longest active-run
strategy as a 60% core gate and normalize all remaining positive 10% weights as
one tactical-support score. Support and hysteresis choose 60%, 80%, or 100%,
while an inactive core selects 0%. A causal fast/slow true-range ratio can cap
exposure at 80%, 60%, or 0%; tightening is immediate and loosening requires two
completed bars. Close-confirmed allocation changes execute at the next open.
Individual price-order fills update their leg state but do not execute separate
portfolio sleeves in a three-to-nine-leg plan. Complete-history state initializes
any already-active position at the first selected open without a transaction or
cost. It does not
recenter an unchanged state after price drift and applies costs only to actual
in-range transitions. It marks the selected-range end to the last close
without liquidation. Rebalances carry
relative long/short entry/exit attribution, and a gate exit with an active
short layer renders as one close action.

The strategy registry supports two execution contracts. Target-state
strategies produce long/flat decisions after a completed bar and execute at the
next open. Price-order strategies produce stop levels using only completed-bar
data; an open-only rule may additionally react to the observed active open.
The backtest engine fills touched stops inside that bar, executes open-only
events at the open, uses the open for crossed gaps, and applies the same cost and trade-record
pipeline to both contracts. When both entry and exit stops of one flat strategy
are touched on the same daily bar, the resolver records a conservative
entry-then-exit sequence rather than choosing the profitable path.

The manual-history workspace, direct backtest, stability analysis, standalone
screening, combination screening, applied chart, and saved metrics all use the
same hybrid policy. Close-derived target changes fill at the following open.
Registry entries with causal price orders fill on the touched bar, including
open-price gap handling. Combination same-bar entry stops execute from lower to
higher and exit stops from higher to lower; the relative-long layer wins an
equal-price tie.

`entry-filter.ts` owns the optional moving-average-slope entry boundary for
SMA, EMA, and WMA. It calculates normalized one-session percentage slopes once
over the complete loaded history and exposes an aligned entry-eligibility
series. Target-state plans apply eligibility on the completed signal bar;
price/open-order plans apply the preceding completed bar's eligibility to the
active execution bar. The stateful filter delays only a flat-to-long
transition and never creates an exit. Strategy-lab drafts and one-click
historical screening plans remain independent, while a saved filtered result
or shortcut carries its exact filter into the applied plan, backtest, stability
diagnostic, chart, and live guidance. New research screening requests do not
enable this optional refinement. For explicit API filter lists, the optimizer
can create separate EMA(5), EMA(6), EMA(7), and EMA(8) contexts at a
fixed 0% threshold only for the explicit trend/breakout/momentum family and
only after selecting each eligible strategy's top 60 unfiltered parameter
sets. Combination plans store `strategyAEntryFilter` and
`strategyBEntryFilter`; every leg is replayed with the exact filter state that
qualified its retained single result, including mixed filtered/unfiltered and
different-EMA pairs.

`screening-runs.ts` is the persistence boundary for audit archives. It builds a
stable candidate key, strips heavy equity/trade/rebalance arrays from the
validation report, and hashes the normalized market snapshot with SHA-256.
`/api/screening-runs` scopes every read and write by the shared owner resolver
and canonical instrument key. D1 stores source, adjustment, fetch time, last
bar, data fingerprint, retained compact ranking, settings, and validation
configuration. Read and write boundaries prune every owner's archive groups to
the newest six rows per canonical instrument. The UI compares the newest two
runs. This archive is provenance, not optimization input or a result cache.

Live guidance reuses the same strategy registry. Target-state strategies
compare the newest dynamic bar target with the preceding target. Price-order
strategies replay the same long-only touched-stop rules through the newest bar
and expose the current entry/exit condition prices. This produces buy, sell,
continue-holding, or remain-flat guidance under the same execution contract.
Greedy additionally exposes a completed-candle action pending for the next
open, with its documented opposite-gap override. The latest daily bar is
explicitly complete, in-progress, or unknown. Close-derived guidance freezes
at the preceding target until completion is known, while prior-completed-bar
stop orders remain eligible.
When a causal entry order is touched but the prior completed-bar entry filter
rejects it, guidance preserves the entry condition price and exposes an
`entryBlockedByFilter` state so the UI does not present an ordinary wait.

Full history can be HTTP-cached for one hour; a separate uncached request
retrieves up to five latest bars on open and every refresh. The browser
resolves a canonical source profile before loading data. A completed canonical
bar is locked; only an unconfirmed final bar may be replaced. Preferred-source
dates may be appended. A declared fallback may append missing dates after
identity or overlap validation, but provider changes never rewrite confirmed
canonical bars.

`lib/market/canonical-cache.ts` owns a separate
`quantscope-canonical-market` IndexedDB database. It stores canonical series,
provider-isolated history/latest snapshots, close-only reference snapshots,
SHA-256 fingerprints, and source-health records. Source health stores lifetime
counters, bounded 31-day attempts, rolling 7/30-day availability inputs,
persistent demotion, latency, latest date, date gaps, OHLC error against the
canonical series, adjustment agreement, network route, and methodology.
`lib/market/source-health.ts` applies minimum-sample quality gates, hourly
configured-primary probes, and seven-day restoration hysteresis. A
verified backup may extend canonical OHLC without rewriting confirmed dates.
Rejected candidates remain provider-isolated audit snapshots and may produce
only a price-gated temporary quote. A validated current-session quote may be
merged into the active in-memory series as an unconfirmed display bar, but the
locked historical series is retained separately and only that canonical base
is persisted. The legacy 32-series cache is
read only through a controlled same-instrument migration path. A prior
canonical-primary record may remain the locked seed after a deliberate source
policy change; the new primary can update only an unconfirmed final date and
append missing or newer dates.

The daily workspace asks for provider history from 2000-01-01 and retains at
most 10,000 normalized bars in page memory. `lib/market/history.ts` owns this
shared boundary. Eastmoney,
Yahoo, and each active daily backup translate the boundary into
provider-specific date parameters or documented caps. A later-listed
instrument begins at its first available bar.

The live guidance presentation labels price orders as same-bar conditional
fills and close-confirmed signals as following-open instructions. It does not
use wall-clock time to change execution semantics.

Community analysis is isolated under `lib/analysis/community/`. The catalog
records provenance and compatibility; the community registry owns indicator
IDs/defaults; pure formula modules own aligned calculations; and the main
indicator/strategy registries import those collections. Pine source is never a
runtime dependency. The import contract requires confirmation-bar pivots,
input-prefix causality tests, explicit MTF limitations, and host-controlled
following-open execution for close-derived strategy targets. See
`docs/COMMUNITY_IMPORTS.md`.

Yahoo is preferred for N225, SOX, the deterministic continuous-futures aliases,
Yahoo-discovered instruments, and indexes or ETFs with a verified Yahoo symbol
mapping. The official Nikkei CSV, Eastmoney, Nasdaq, and optional EODHD,
Twelve Data, Financial Modeling Prep, AllTick, Alpha Vantage, Marketstack,
Zhitu, Tencent, and Juhe definitions are tried when supported. During Chinese
index/ETF outage recovery, no-key Tencent raw daily history can establish or
extend the canonical base under verified exchange identity; latest-only work
uses its session quote. Juhe is the last quote-only attempt and is skipped
after a valid Tencent result. Tencent history can become an effective backup,
while a Tencent or Juhe quote can update only the active current session. Juhe
is protected by a 50-call Shanghai-day gate and excluded from routine audits.
Gold FMP `GCUSD`, AllTick `GOLD`, and Eastmoney `101.GC00Y`
backups are overlap-required and therefore cannot recover an empty chart or
rewrite confirmed Yahoo history. FRED is a close-only N225 reference and never
becomes OHLC.
Eastmoney HTTPS is preferred, with a same-host HTTP retry only when the public
site closes the TLS connection. Major global index codes are mapped to their
real exchange sessions instead of interpreting Eastmoney market `100` as JPX.
For local Windows use, `scripts/market-relay.mjs` is always ensured by the
launcher. Development defaults to its fixed `127.0.0.1:3001` route, it
restricts targets to reviewed provider endpoints, and it lets the local Worker
runtime reach proxy-preferred sources without receiving proxy addresses or
credentials. The launcher registers both persistent runtime listeners:
application port 3000 and relay port 3001. It probes each service, reuses a
healthy current instance through the lightweight application or relay health
contract, and removes an unhealthy listener only when the owning Node command
matches the exact current-checkout executable path and role-specific arguments.
Vite uses strict-port mode so the application cannot move to a different
origin. Before a new launch, the same exact identity check sweeps legacy
current-checkout Vinext processes that may already have drifted to a fallback
port. The browser opens once the registered application port listens, while
readiness remains independently bounded. Timeout and early-exit paths stop the
launched tree and recheck exact leftovers. A different checkout or unrelated
listener is never stopped automatically.
Provider-side latency, rate limits, regional blocks, and licensing constraints
remain possible.

The visible page schedules the active instrument by venue session: five
minutes for an open regular venue through 30 minutes after close,
Sunday-Friday Globex hours for COMEX/NYMEX proxies with their maintenance break,
and 15 minutes for an unknown venue. Focus and visibility cannot bypass the
minimum interval. Ordered backup
recovery begins immediately after a primary failure; 15/30/60-minute backoff
begins only after the full source chain fails. The complete shortcut collection
is refreshed after the manual header action and after each scheduled
active-instrument update. The inactive-instrument pass remains sequential,
de-duplicated, cooldown-protected, and does not switch the visible chart.
## Three-to-nine-strategy core-satellite positioning and comprehensive assessment

Pair screening is the bounded parent stage for triple discovery. The optimizer
takes the best 128 pair finalists, tries a non-equivalent third finalist at a
40/30/30 reference allocation, retains up to 256 unique unordered strategy-ID
triples, and replays all 36 positive tenth-based judgment-weight allocations.
Triple finalists seed bounded four-strategy reference tests,
and four-strategy finalists seed bounded five-strategy reference tests. Each
retained four/five set then replays every positive 10% allocation composition
once: 84 four-leg candidates and 126 five-leg candidates. Output is capped
independently at 30 for each strategy count. Progress has ten optimizer segments
through quintuple allocation.

Strategy A through optional Strategy I may each hold a different,
non-equivalent registry entry. Three-to-nine-leg allocations remain judgment
weights, not independently tradable sleeves. The longest-duration leg gates a
60% core position. Non-core support uses 30%/70% outer thresholds and 40%/60%
hold bands to select 60%, 80%, or 100%. Volatility stress may directly reduce
or clear that target, while delayed cap recovery and the no-trade bands suppress
churn. The longest-duration leg is therefore both the execution core and the
stable display/reference role.

`strategy-consensus.ts` is a post-screening reducer. The workspace takes up to
five diversified shortlist entries, derives each plan's previous and current
live target through the shared allocation state machine, and applies
deterministic rank weights. It rounds the aggregate target to a 10% position
and maps agreement plus directional pressure to
buy/add/hold/reduce/sell/wait. It cannot alter screening rank or result tables.

### Strategy-cycle close checkpoints

Validated reports persist up to three versioned close checkpoints in their existing IndexedDB record. The checkpoint carries account and position-rule state while the report retains the historical trade ledger. Validate the history prefix, strategy selections, evaluation start and report settings before restoring. The historical bars and selections remain sufficient to rebuild the report.
