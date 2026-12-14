# Module Patterns

## 2026-12-13 Frozen cycle regression inputs

Keep frozen parity data under tests/fixtures and shared readers in
tests/helpers. Pin the uncompressed SHA-256, bound both compressed and
expanded sizes and check decision alignment before replay. Missing or
invalid required inputs fail the suite. Store the independent signal rows
with the matching winners so a current implementation cannot generate its
own expected output.

## 2026-12-13 Recovery and exposure controls

Apply a recovery-source condition inside its own reference branch. Apply
an increase-only veto against the last published exposure alongside other
holds. Only a 100% request may raise exposure. Set a warning's weight on
the initial published cut and preserve it across holds. Keep diagnostics separate
from transition time, pass the same auxiliary snapshot to all masks and
include all consumed feed values in cache identity.

## 2026-12-13 Saved account and provider reconciliation

Use the same quoted-price predicate for overlap detection, official review
and account alignment. Detect by date before requesting validation, retain
the existing prefix and adjustment guards, and pass verified dates separately
from the incoming series. Never turn a discrepancy into its own authority.
Use the current attempt's error before rendering a previous task's success.

## 2026-12-12 Shared desktop workflows

- Group research hooks by responsibility. Keep a single hook call order in
  MarketWorkspace. Import hook result types with type-only imports and
  destructure the fields used by a panel. Pass stable setters and refs into
  effects explicitly. Keep local drafts separate from published records.
- Use the provider for saved-record state. A view may trigger a refresh.
  Do not copy initial shared arrays into route state or write a second
  effect to mirror updates. A mutation supersedes any earlier GET.
- Match an auxiliary cache validator to all returned content. Send a
  versioned input snapshot across a Worker boundary. Bound each series,
  replace old cached features and reject replies for an obsolete key.
- Give application services explicit requests, cancellation, adapters and
  progress events. Persist acknowledgements before the next batch and publish
  reports only from a complete calendar. Keep localized strings in the UI.
- Preserve stable public entry points when splitting engines. Internal modules
  depend directly on the relevant types and functions. Keep mutable counters,
  finalist pools and checkpoint cursors specific to one run.

## Research-to-production decoupling pattern

Exploratory strategy research, parameter sweeps, and counterfactual ablations
may live under `research/<topic>/` while a candidate rule is being evaluated.
When an adopted rule is integrated into the main application, move all runtime
logic into `lib/` / `app/` and any test-only regression comparators into
`tests/helpers/`. Never leave imports from `app/`, `lib/`, `scripts/`, or
`tests/` pointing into `research/`, so the `research/` directory remains
strictly optional and safe to archive or delete without breaking builds or
`npm test`.

## Shared Nikkei risk context

Use the shared completed-bar V5-Opt replay and auxiliary snapshot for market
context; do not infer the risk band from candles or rerun the model on a
visible slice. Chart regions use the next-open effective state. Monitoring
shows the latest close target, reason and input availability. Keep the weekly
confirmation as an internal feature and context consumers outside the actual
execution and screening paths.

The risk monitor and cycle overlay share the raw SMA200 bias calculation.
Keep their actions separate: V5-Opt limits increases in its derived published
series, while the cycle-only version gate lives at the ordinary request
boundary before account state mutates. Keep the policy identity in saved
settings so historic checkpoints and research defaults remain reproducible.

For cycle validation rules that depend on holdings, batch only the regular
calendar. Decide supplemental screening from a chronological replay checkpoint
at the preceding close. Reuse the existing worker request and task persistence;
only the accepted calendar is published, and cached extra winners are not
evidence that the account still holds on their dates.

## Speculative screening versus chronological account ownership

For holding-dependent research,keep exactly one sequential account writer.
Parallelize independent complete causal-prefix optimizations in private per-date
staging using existing checkpoint identity factories and disposable children.
Validate exact request and successful bounded result before atomic publication;
an existing main job directory has priority and must never be overwritten.
Cancel only this sidecar's superseded children;retain checkpoints/raw outputs.
Holding eligibility and calendar acceptance remain exclusively in the main
account. Future unused work does not become a trade or screening decision.
Use bounded worker/lookahead/memory limits and owner markers. Scheduling code
does not change optimizer/economic identity. See holding-rescreen/prefetch-pool
and its filesystem contention/request-integrity tests.


## Context-area and switch-preference patterns

Nikkei risk areas must call buildV5OptChartAreas on full-history observations,
then project onto displayed dates. Do not independently calculate
regions in each chart or replay only an evaluation slice. Raw backtest/price
inputs remain authoritative;never substitute another chart's prices. Cycle
UI keeps a full-history reference for both new and saved reports. Use the
shared silent background series behind price bars. Project intervals to
complete category bands and clip at the viewport when zoomed.

Research, Cycle Validation and Trend Analysis share the same 128-session
default. For charts using percentage zoom, map the first visible session
to the category axis's inclusive index range. Trend Analysis uses explicit
index bounds and exposes the shared default as a selectable preset.

Boolean preferences use one bounded versioned device-local switch registry.
Use the reactive snapshot hook for display-only flags;persist entry controls
with their validated associated parameters. Restore workspace drafts once,
while explicit saved-plan actions keep precedence. Do not add tab selection or
running-job state to this registry. Existing indicator preferences remain their
own established boundary. Local-storage failure keeps a bounded session value
and emits one non-secret diagnostic rather than blocking the UI.


## Desktop worksheet navigation pattern

User explicitly limits this product to desktop computers. Do not add a mobile
app,phone/tablet layouts or mobile-specific acceptance checks. Preserve desktop
accessibility and desktop-size adjustments. Current minimum width is1180px;
narrow windows may scroll horizontally instead of stacking the chart/sidebar.

AppNavigation and IndicatorTabs share worksheet-tabs/worksheet-tab styles:
flat adjacent tabs,vertical separators and an active green bottom border.
Use navigation semantics for routes and tab semantics for indicator/view
selection. New display switches should reuse these components. Overflow arrows
remain available only when a row exceeds its desktop container. Trend analysis
reuses the research workspace-grid and panel structure,with a372px monitoring
sidebar. Keep state calculations and canonical source ownership unchanged.


## Integrated context display pattern

Context calculations are pure and shared: state-machine primitives in
context-replay, weekly feature projection in weekly-market-context,
allocation replay in v5-opt-context, and auxiliary panels in trend-panels.
Keep legacy research APIs explicit; never
change a trading controller because its indicator name resembles a display.
All user-facing Chinese remains in app/i18n/zh-CN.ts. New UI tabs reuse
IndicatorTabs and EChart rather than creating additional chart runtimes.

The root provider is a bounded routing bridge, not another market cache.
Persistent history remains in existing canonical IndexedDB. Source refresh
reuses shortcut-refresh; components do not invent their own source ranking.
Historical auxiliary snapshots keep source hashes and dates, with raw/processed
separation. A missing external value is null, not a directional vote.


## Actual-fill state for versioned holding protection

Keep execution accounting in the ledger; notify the shared holding controller
after actual unit transitions with fill price/fees, even when trade details are
omitted. Never infer entry cost from future opens or reset range on adds/partial
sells. At most one pre-request state and accepted partial amount may survive
within a daily decision. A full-exit guard must retain already accepted partial
reductions, native age/recovery, buy cancellation and pending0, while native risk
exits bypass it. Entry-at-open may observe its completed bar; intrabar/close
entries exclude unobservable pre-entry extrema. Carried unknown provenance has
no synthetic range. Serialize fixed-size episode/request state, reject malformed
or wrong-version context and use full saved-selection replay for upgrades.
Archive old model options and pin old research before changing defaults.

## Native request versus close-stage exit provenance

For layered exit research capture pre-day, post-original-request, native-close
and accepted states separately. A final-target veto can undo an earlier accepted
partial sale; priority-preserving controls retain that partial while blocking
only extra full liquidation. Classify explicit base-clear separately from a
necessary base-pending release, controller exit and risk. Probe without pending
from the same state to avoid treating a redundant old request as causal.
Keep source/index/selection lineage of active minimum pending requests; original
increase cancels it even without an economic fill. Duplicate automatic clears
must not erase still-active base lineage. Never force native holding/MA guards
off to preserve signal priority. Same-state probes are diagnostics, not accounts.
Serialize lineage with controller/episode/cash and independently verify state
chains. Deferred spell price moves are not additive portfolio return attribution.

## Episode-based exit research and concurrent versions

Anchor on actual first economic entry cost. Keep cost/extrema across adds and
partial sells; clear only on full flat. Initialize extrema at fill price to
exclude pre-entry entry-day highs/lows. Calculate live criterion before close
execution from completed bars. Full-exit vetoes restore real account state,
retain pending0 and preserve native risk priority. Serialize episode with
controller/cash/planned state; reconstruct independently from fills. On concurrent
default upgrade, stop on baseline mismatch, pin archived options and repeat
identical cases in separate current-model identity. Respect cycle lag flags;
next-open sensitivity is not the ordinary execution model. Preserve concurrent work.

## Next-session rule context without shifting other fills

An added next-session restriction need not change an account's execution engine.
The v9 holding-add feature derives one causal completed-close flag; ordinary
next-open callers use their existing signal index, while same-close cycle
callers explicitly offset only this flag by one session. Do not shift all
overlay inputs, re-lag ordinary next-open fills, or reinterpret research timing.
No extra durable state is needed for a flag derived from immutable bar history.
Version shared behavior, retain explicit archived options, and pin historical
research imports before changing defaults. Reuse atomic current-rule promotion
and prior-rule backup instead of mutating saved static plans or adding a schema.

## Actual-sale cooldown research

Arm waits from shared economic sale fills, not strategy names, requests or
pending reductions. Serialize sale index with accepted controller, cash/units,
previous target and planned target. Block net increases across original and
automatic entry/recovery paths; preserve native buy pending-cancellation and
occupied-day semantics. Restoring a blocked increase must retain real entry age,
cost and native recovery instead of phantom entries. Risk exits and subsequent
sales remain active; waits overlap rather than shortening native stop waits.
Verify every actual buy against its deadline and every clock fill against the
shared backtester, plus prefixes/resume and independent cash accounting.

## Increase-filter research state preservation

Declining-context gates follow the earlier accepted-account filter pattern:
process native intent/close, gate only net increases, restore prior accepted
allocation/entry/risk state while advancing close/request indices. Original
increase cancellation of pending reductions remains honored. Preserve actual
flat-window history and holding age. Scope depends on current accepted
allocation, not baseline labels. Reductions/stops bypass the gate. Check
entry/add scope, phantom entries, hard-stop state, prefixes and serialized
resume. Identity-scoped atomic case reports are durable bounded study units.

## Replacement-request research and local provenance

Compare exact strategyCyclePlanKey identities, not winner labels. Evaluate old
and new plans on the same completed-bar prefix and probe each request from the
same actual controller checkpoint. Track the source of pending reductions across
later releases; distinguish observed fill mechanisms from causal PnL claims.
Gate requests rather than smoothing accepted targets. Preserve original signal
occupancy on vetoed days, native close/risk processing, and inherited pending
state. Positive allocation bands must exempt equal-target requests: those can
cancel pending reductions despite producing no immediate economic fill. Keep
overlapping future reversal labels diagnostic-only. Research stays isolated from
application and account persistence; compare complete native baseline state.

## Research decision weights require paired ablation

Weighted BIAS90 research compares contextWeight1 versus0 while preserving every
other weight, threshold, scope and native priority. Context is an additive point,
not an implicit mandatory gate. Group EMA7/WMA7 short weakness into one point;
do not claim remaining price features are independent or calibrated risk odds.
Native accepted-reduction scope differs from merely queued intent; derive both
from current modified controller state. Report full/segment performance against
both ablation and original baseline, excluding no-op candidates from adoption.

## Extra-exit research around production account state

BIAS90 exit research processes native orders/risk first, then applies a declared
exit or position cap to the accepted controller state. Full exits clear pending,
recovery, entry and supplemental-hold state; partial caps retain holding age.
No invented cooldown. Threshold arming is serialized alongside the controller
and resets on native flat or additional action. To test native guards, probe
the existing request/release API and restore rejected probes, avoiding stale
pending orders and duplicated guard formulas. Distinguish net sales from
entry/add vetoes, and compare future exposure with the action's cap. Require
baseline state/target identity and all-case causal-prefix/resume checks.

## Isolated fallback research through production checkpoints

The rebound-gate review temporarily sets a flat account's window start to today
to exclude only native rebound eligibility, restores its real start after native
processing, and injects a candidate only if native processing leaves it flat
without an original signal, pending reduction or cooldown. Shared options and
private feature arrays are never mutated. Native overlapping entries keep
priority. Require default target AND final-state parity plus causal-prefix and
serialized-resume checks before interpreting results. This is research-only;
do not use the adapter as a second production rule implementation.

## Research filters around the accepted production account

For read-only candidate filters, checkpoint the production controller before
its daily decision. Commit accepted state only. Blocked entries retain real
entry price/age/flat/recovery state; blocked ordinary reductions retain pending
targets, while close progress advances. Hard risk exits bypass all delays.
Never smooth a frozen baseline target path while leaving controller state tied
to orders that were not executed. Test zero-filter identity, separate hard exits,
serialized resume and causal prefixes before any parameter grid.

Freeze the candidate menu and selection rules before inspecting results. Audit
metrics must not enter selection; report qualified choices, failed validation
leaders and post-hoc full-period leaders separately. Preserve historical bias
labels even when a recent segment is called an audit.

## Multi-pane registered groups and period-only chart views

An optional registry paneCount expresses grouped fixed studies. Existing
overlay/one-pane definitions default to zero/one axes. A chart-only
contextPeriod selects one member of the fixed group; it is not a saved strategy
parameter or a preference migration. Derive pane axis offsets immutably from
preceding configured pane counts. Preserve zoom, overlay inputs and scoped
legends when switching between individual periods and original indicators.

Raw context values are built once with buildRawContextCurves; smoothing uses
smoothContext for both chart and monitor. Rolling quantiles use raw BIAS and
a sorted bounded window with a strict earlier-than-current observation set.
Never use today's raw value to set today's thresholds or backfill warmup.

## Shared chart and monitoring curves

Register fixed context indicators alongside configurable studies. Chart series
and monitoring must use the same buildContextCurves output; do not separately
implement smoothing or infer direction from sign. Retain aligned null warmup
and never round before comparison. replayContextDirections owns reset and
retained-confirmation semantics. Monitoring filters unfinished bars before
calculation; charts may display provisional tails. Keep all display copy in
the locale. Main and lower-pane legends own only their respective axis series. Include
legend in EChart replaceMerge to remove obsolete pane legends after switching.
Render monitoring once per canonical instrument, outside every strategy button.

## Execution markers versus component signals

Use actual portfolio transitions for portfolio trade labels. Core/satellite or
long/short component event names are provenance and must never override partial
portfolio exposure. Keep new allocation actions separate from legacy native
strategy marker actions; preserve original signals and range/carry annotations.

## Derived account views versus confirmed history

Treat current-rule comparisons as derived reports rather than ledger migrations.
When the user explicitly adopts synchronized account rules, promote the entire
account only after successful replay, with a bounded old-rule backup and revision
CAS. Every linked UI must consume the same stored report/settings; do not update
one page's version label or preview while leaving the shared shortcut stale.
Reuse original winners/calendar/costs; key cache by confirmed revision and rule
identity. Validate identity in an atomic metadata-only write. Keep pure builder,
worker entry and UI client separate. Cancel superseded work and never display a
saved old-rule return as a current-rule result. Local restoration must not await
optional network shortcut metadata; a failed background refresh is a warning.

## Versioned overlay research adoption

Promote a selected research path through the existing versioned overlay and
shared indicators, not a parallel simulator. Freeze historical dependencies to
their explicit archived model before changing defaults. Compare complete target
paths and execution-specific returns, then test causal prefixes and conflicting
signals. Optional order-intent context belongs at the existing replay boundary.
Retain explicit saved-account models and show their version instead of silently
rewriting confirmed history. Model identity separates screening caches naturally.

## Dynamic account registry versus static saved plans

Store inherited multi-selection accounts separately from static plan shortcuts.
Keep transformation/replay pure, IndexedDB transactions in a store module and
shared React hydration/subscription in a reusable component hook. Compute
outside transactions and commit with expected revision; retry bounded conflicts.
Notify local and cross-tab subscribers only after commit. Never substitute a
last winning plan for a full dynamic account or silently advance a missing day.

## Versioned overlay risk extensions

Preserve historical model constants/options when a default risk rule changes.
Share native feature/account logic across versions and gate only the added
behavior. Reuse indicators.ts ATR and bars/model WeakMap features; never import
research evaluators into runtime. Evaluate an added close-risk rule on the
actual inherited account after native actions, clear obsolete pending/recovery
state and document simultaneous native-stop precedence. Keep execution timing
with callers. Verify archived paths and the adopted research path separately;
do not rewrite old fixtures or force incompatible research checkpoint hashes.

## Exact screening acceleration

- Keep performance changes inside the shared optimizer so ordinary, cycle,
  batch, rolling and multi-range consumers use identical search semantics.
- Skip historical state only after an earlier inactive core or zero risk cap
  proves a reset. Preserve one subsequent transition for signal attribution;
  keep full causal inputs and fall back to complete replay without proof.
- Restore committed stage pools and cumulative counters once. Seek through
  candidate rows in original order, and use finalist/weight offsets for
  rectangular allocation stages. Never re-sort or prune a restored beam.
- Preserve stable tie order, pending-result flush behavior, independent entry
  filters and old-format checkpoints. An equivalent implementation requires
  no protocol/result-model bump or task/cache deletion.
- Compare complete pre-change results, not just the leading return. Keep
  stage-interior/boundary recovery, ties, full weight grids, failures and
  repeated interruption under regression coverage.

## Retiring equivalent strategy entries

Filter aliases once at the shared active registry, rather than maintaining
separate exclusions in each page, worker and local engine. Preserve historical
lookup, parameter spaces and locale metadata for archived IDs. Verify equal
signals on flat, rising, falling and oscillating prices at boundary and common
parameters. Change the shared screening-result model whenever the active catalog
changes so cached searches cannot resume with a different candidate universe.

## Past-block optimization and next-block deployment

Use the isolated overlay study's shared configurable account, full-prefix
average features and production local-slice allocation ledger. Reuse an
execution context per training slice; never recompute rolling indicators from
the short slice. Training accounts start empty, while the live policy keeps one
account through switches. Common evaluation dates avoid comparing different
market ranges for different lengths. Select length using development only and
retain later results as evaluation; disclose exact tie handling and partial
blocks. Keep frozen-lifetime accounts separate from actual live fold returns.

## Conditional overlay-calibration research

Independent stability research reuses `averageSlopes`, production two-bar
signals and shared allocation ledgers. A configurable research account must
reconcile every existing control combination against production before grid
search. Parameter changes preserve the actual inherited target and pending
sell. Score known counterfactual candidate histories only through the preceding
session, then replay one actual adaptive account; never stitch independently
optimized equity returns. Give all histories/cadences a common evaluation
range, separate development policy selection from later evaluation, and label
post-hoc follow-ups and missing underlying quick-library vintages explicitly.
Use immutable source hashes and atomic bounded signal/grid chunks. Keep report
Chinese strings in the research `ui-text.ts`; no production import of research.

## Shared account overlays

Account-level SMA12 rules live in a pure state machine shared by ordinary
single/allocation ledgers and cycle replay. Callers own signal sequencing and
execution timing; the controller owns inherited target, pending sells and
optional entry/exit rules. Daily features are reused per immutable input array.
UI rule presentation is shared by both pages, with Chinese copy only in the
locale. Keep research prototypes separate from production imports.

Version formula changes explicitly inside overlay options. Current pages use
`CURRENT_POSITION_OVERLAY_MODEL` (`ema7-sma11-wma7-sma20-hold7-stop4-engulf5-rebound4-ema3-v6`) and
immutable `DEFAULT_POSITION_OVERLAY_OPTIONS`, without checkbox preferences.
Current normalization enforces the whole fixed policy. Keep seven-session
supplemental protection independent from the five-session early-stop scope.
Compute chronological reversal features once per immutable bars/model;
gate exemptions apply only to that extra flat-entry path, never cooldown.
Keep state-dependent rebound lows in the shared account, not cached per price
array or reconstructed from research ledgers. Only EMA3/below-SMA20 features
are cacheable; actual flat boundaries and native priority remain per account.
`ENGULF_POSITION_OVERLAY_MODEL` / `ENGULF_POSITION_OVERLAY_OPTIONS` preserve v5
without rebound. Pin v5 research baselines explicitly instead of following the
changing default. Never import research policy implementations into production.
`FIXED_HOLD5_POSITION_OVERLAY_MODEL` retains v4 with fixed flags/hold5 and no
reversal entry. `HOLD5_POSITION_OVERLAY_MODEL`
retains v3 without the new gates, stop and recovery;
`PREVIOUS_POSITION_OVERLAY_MODEL` retains v2 without the five-bar supplement
lock. Keep supplemental entry age independent of the pending minimum sell
target; release requires both elapsed age and the existing exit guard.
`MIXED_POSITION_OVERLAY_MODEL` retains historical `ema7-sma11-wma14-v1`,
and absent model preserves the original saved formulas.
Keep model identity through normalization, plan validation and cache keys, and
include it in page memo dependencies. Cache features separately by model.

## Full-only search pattern

Both pages use the same unrestricted parameter grid and optimizer. Keep six
execution finalists per family and every eligible family through pair/higher
stages. Do not introduce a second restricted mode or reusable historical
parameter library. Preserve wider parent beams and allocation semantics.
Change the shared result-model identity when search semantics change; persist
it in child checkpoints and cycle signatures. Reject obsolete tasks instead
of silently converting their restricted candidates into full-search results.


## Fixed-primary Nikkei gap supplementation

- A successful stale primary should use the shared `nikkei-freshness.ts` probe
  and insertion helper, not a second independent recovery implementation or a
  whole-series source replacement. Keep active, background and cycle/API paths
  consistent. Strict-provider audits remain exact source observations.
- Insert only absent completed dates from verified official data, after at
  least two OHLC overlaps match within 0.01%. Never infer an actual session
  solely from a weekday, overwrite completed prices, manufacture volume, or
  apply the raw/adjusted index exception to an ETF.
- Preserve source provenance on inserted bars through canonical persistence
  and later same-primary zero-volume enrichment. A repaired series is
  idempotent and should stop unnecessary latest-date probes.

## Nikkei cycle close-price proxy exception

- Only the Nikkei cycle page accepts the same-day proxy. Filter daily inputs
  through `completedNikkeiCycleSeries`; never manufacture a completed current
  bar. Refresh the latest five bars only when an explicit cycle run starts.
- Build one bounded causal plan timeline at a time rather than retaining one
  full-history timeline per decision. Keep ranking requests on the existing
  historical execution convention and disclose the close-replay distinction.
- Route close fills through `runStrategyCycleCloseBacktest` and the shared
  allocation executor. Include final-day fills, preserve costs, and never
  attribute the decision day's earlier price change to a newly opened position.
- Preserve reduce-then-increase hold, increase-then-reduce reduce-only, latest
  same-direction target, inherited-allocation clamps, and no duplicate fills.
- Compare old/new intent at the same decision prefix. A conflict-day policy
  must be predetermined; use later returns for evaluation only. Preserve the
  complete-period chart for the main policy and label comparison totals.
- The selected execution policy uses incoming-winner current-date signals,
  including conflict dates. Main chart and return must follow that same
  account. Keep previous-winner returns internal for research;
  delayed three-bar confirmation remains research-only.
- Cycle canvas panning moves the date window in the drag direction. Shared
  charts default to content panning; custom handlers only start inside a grid,
  leaving native slider handles and legends independent.
- Persist the new cycle model identity separately from screening-engine
  protocol versions; neither numeric protocol literals nor global timing
  changes are needed for this local execution exception.

These rules supersede earlier generic cycle execution-timing guidance below.

## Committed numeric inputs

- Reuse `app/components/CommittedNumberInput.tsx` for bounded numeric settings
  that users replace by typing. Keep a string draft while focused, select the
  existing value on focus, and commit finite normalized values only on blur or
  Enter. Escape restores the last committed value. Do not clamp or rewrite the
  controlled number on every keystroke.

## Screening result maintenance

- Bind one-time result cleanup to an exact batch manifest and assert its
  instrument, objective, decision range, job count, and shared bar ownership.
  Compact results sequentially with a per-file size bound and atomic publish.
  Verify winner identity before and after replacement. Cancel unfinished
  unrelated jobs before pruning their directories. Rerunning after interruption
  must skip already compacted files.

## Historical strategy-cycle tasks

- A historical selection decision may consume only the inclusive bar prefix
  ending at its decision close. Keep this boundary in
  `barsAvailableAtCycleDecision(...)` and test it directly.
- The rendered product validation method defaults to a 128-session adjustable
  screening window and has no update-interval control. Always screen once
  immediately before evaluation. Later decisions use a scale-independent
  normalized MA(2) angle: neutral trends, dojis, and candles opposing a trend
  of at least 30 degrees screen; strong-trend continuation candles do not.
  Never schedule the final evaluation bar because it cannot govern a later
  fill. The older daily-transition APIs below remain analysis-only.
- On a trigger, the new winner inherits the continuous account allocation.
  Inspect only that plan's final two bar-to-bar allocation signals. Same-
  direction signals use the last target; reduce then increase holds; increase
  then reduce may only reduce. Clamp an increase above the inherited allocation
  and a reduction below it so a named action cannot reverse direction. A plan
  change without an allowed signal must not create a rebalance.
- Exact plan identity includes strategy composition, parameters, allocations,
  filters, and the fixed relative-long role. Merge only adjacent daily winners
  with the same exact identity when measuring the outgoing winner's duration.
- Create an old/new comparison only when the exact daily winner changes. Freeze
  both plans, start both from the same cash baseline, preserve next-open and
  intrabar execution rules, include commission and slippage, and finish every
  5/10/15/20-session horizon even if another winner appears meanwhile.
- For each adjacent pair chart, show `screening window + 20 + 1` price sessions.
  Plot the instrument's OHLC candles and both plans' rebalance markers only
  through the incoming-winner day. Aggregate future return
  differences both overall and conditionally on which plan led in the shared
  screening window.
- A switching recommendation must disclose its evidence rule. Require at least
  five complete transitions. Recommend the earliest delayed switch only when
  new-plan win rate is at least 60%, new-plan positive-return rate is at least
  55%, and the median return advantage is positive. Otherwise distinguish
  keeping the old plan, avoiding both, and continued observation.
- Match rebalance events chronologically and one-to-one. Classify direction
  before timing: an opposite-direction action is a severe error, not a timing
  hit. Compute lead/lag and allocation error only for same-direction actions.
  Compare their returns from the prior reference rebalance to the later event
  date with identical starting allocation, target allocation, and terminal
  mark price, so execution date is the only varying input. Report misses and
  extra actions separately.
- Compare update policies with one continuous backtest timeline per matrix
  cell. Strategy changes take effect through the existing next-bar execution
  rules; never concatenate independently funded interval backtests.
- Persist only complete optimization units. The task signature includes the
  canonical instrument, latest market boundary, periods, objective, and costs, so
  replay is idempotent and stale snapshots cannot silently join a new run.
- Bound one task to eight screening windows, eight update intervals, and 2048
  optimization units. Keep at most one latest task record. Submit every
  incomplete local unit before awaiting results and persist deterministic job
  IDs with the task. The loopback coordinator owns CPU- and memory-bounded
  parallel execution across independent jobs after page disconnection.
  Treat the coordinator stream as advisory observation, never as cancellation
  intent. A restored `running` browser task must automatically reattach to its
  deterministic job IDs. Only explicit Pause, reset, and task replacement send
  the bounded cancellation request and persist cancellation before child termination.
  Persist batch membership atomically and
  persist explicit cancellation per job, so coordinator restart resumes only
  the intended unfinished queue.
- Store one immutable columnar market payload per cycle batch. Unit metadata
  carries a validated prefix count, and the child must materialize only that
  prefix. Share only derivations independent of the scoring window; keep
  finalist ranking, combination beams, and allocation replay isolated per
  window so performance optimization cannot change results.
- Keep one screening job's candidate traversal single-child and ordered. Scale
  across independent queued units with disposable processes sized from
  available parallelism and physical memory; retain CPU and memory headroom for
  the browser and operating system.

### Local screening protocol compatibility pattern

- Keep the numeric protocol version only in
  `config/screening-engine-protocol.json`. TypeScript clients, the Node
  coordinator, the PowerShell launcher, maintenance scripts, and tests must
  read that file directly or import the shared TypeScript export derived from
  it. Never copy the numeric value into a new consumer.
- Treat request encoding, endpoint validation, health reporting, launcher
  replacement, persisted queue restoration, browser result collection, and
  localized failure presentation as one compatibility boundary. Review all of
  them whenever the protocol shape or endpoint set changes.
- Use `404` only for the documented legacy endpoint fallback. Other client
  errors during batch status collection indicate an incompatible or invalid
  contract and must fail immediately. Transient server failures may retry only
  under an explicit bound; no polling path may retry forever without progress.
- A compatibility failure preserves completed on-disk results and the browser
  task record, changes the task out of `running`, and tells the user to restart
  the launcher and continue. The restarted compatible coordinator restores
  deterministic jobs and serves already completed results without recomputing.
- Tests must cover the shared version source, coordinator health version,
  stale-relay launcher rejection, incompatible status failure, and recovery of
  persisted completed and unfinished jobs.

## Screening ownership and memory policy

- A screening run owns the immutable market series, canonical instrument key,
  settings, and checkpoint identity captured at start. Visible workspace
  navigation may clear incompatible presentation state but must not abort or
  retarget that run. Completion updates visible results only for the owning
  instrument and always persists under the owning key.
- Keep cancellation explicit: the stop control and component teardown may
  abort; opening another instrument, instrument group, or saved strategy may
  not. Do not reuse one reset helper for both presentation cleanup and task
  cancellation.
- Browser and local-engine paths must call the same
  `screeningCheckpointInterval(...)` policy. Reduce peak heap by exact atomic
  checkpoint-and-restart boundaries, not by truncating bars, lowering
  per-family parameter-finalist breadth, or changing ranking precision. The
  search retains six execution finalists per family and all eligible families
  after complete standalone and EMA ranking.

## Multi-strategy plan slots

- Extend multi-leg behavior through the shared `StrategySlot`/`STRATEGY_SLOTS` A–I contract. Persistence, archive keys, shortlist membership, display, and execution must traverse the same ordered slots while accepting missing trailing legacy slots.
- Keep execution semantics dependent on strategy count: one leg is direct, two legs retain core/tactical hierarchy, and three-to-nine legs produce one core-satellite decision. The longest-duration leg gates a fixed 60% core; all other positive weights form one tactical-support score. Multi-leg weights must be finite, positive, and sum to one.
- Discover four-through-six-leg candidates by bounded forward expansion from retained winners of the preceding count. Do not enumerate every catalog tuple. Optimize allocations only after reference-allocation finalists are retained. Keep search breadth separate from presentation diversity: retain up to 16 intermediate candidates per Strategy A primary at every three-through-six-leg level, then rank all completed candidates and cap only the final displayed category at three per primary and 30 total.
- Maintain the bounded discovery pool incrementally: cache each unordered
  strategy-set key, keep the pool in stable objective order, and remove only the
  exact worst member that violates the per-primary or global limit. Do not
  rebuild or fully sort the complete pool for every candidate; insertion order
  and all existing objective tie-breaks remain part of the result contract.
- Build raw strategy targets over complete history for causal indicator warm-up. Summary readers advance the core-satellite and volatility-cap state monotonically from the beginning; detailed finalists may materialize the full target before slicing the scoring window so inherited hysteresis and risk state remain exact.

## Explicit multi-range validation

- Add modes to the shared `ScreeningValidationConfig` discriminated union so UI, Worker protocol, archives, and calculation code stay aligned.
- Never concatenate disjoint market ranges. Replay frozen candidates in each normalized range, rank within each range, then aggregate equal-weight normalized ranks.
- Keep visible equity/performance from one real interval and store cross-period evidence in `screeningValidation` and the validation report.
- Persist only user configuration in browser storage; results and market data retain their existing persistence boundaries.

## Long-only TradingView community strategies

- Register every port in `community/strategies.ts`, `strategies.ts`, `screening.ts`, the community catalog, localization, and coverage tests.
- A port may emit only `0` and `1`; source short/reversal states become exits. Close-derived transitions use the shared next-open executor, and visual offsets are omitted from calculations.
- Every parameter requires a finite screening domain and localized label. Prefix-causality and long-only target tests apply to the complete registry.

## Market provider

Every provider must:

1. Keep endpoint-specific response types inside its adapter.
2. Validate HTTP status and required payload fields.
3. Convert output to `MarketInstrument` and `MarketSeries`.
4. Use an explicit timeout and log only non-sensitive error metadata.
5. Add source documentation and a reproducible raw sample.

Provider orchestration belongs in `lib/market/index.ts`, not in individual
adapters. Search results must normalize to the shared index/ETF/commodity asset
types and must not expose individual equities. Commodity catalog entries live
in `lib/market/commodities.ts` and use deterministic Eastmoney continuous
identifiers with explicit exchange identities.
Verified fund exceptions live in `lib/market/fund-catalog.ts`. Use that shared
catalog to repair provider-specific aliases before search de-duplication,
canonical profile selection, cache validation, and shortcut refresh; do not
scatter one-off fund-code checks across adapters or UI components.

Proxy-preferred local sources use `lib/market/local-relay.ts` and
`scripts/market-relay.mjs`. The relay must bind only to loopback, accept only
allowlisted HTTPS provider hosts and paths, forward only non-sensitive request
headers, and never receive proxy configuration inside Worker code. The Windows
launcher keeps one runtime-port registry for the application and relay and
reconciles both on every path, including reuse of an already ready application.
Development mode may use only the fixed loopback default; production requires
an explicit binding. Development servers must enable strict-port behavior; a
fixed-origin application may never silently move to a fallback port. Runtime
lifecycle checks must probe a small versioned health contract first, map a
listener to its owning process, verify the exact current-checkout command and
role arguments before stopping it, wait for release, and never stop another
checkout or unrelated listener. A pre-launch process sweep may inspect commands
outside the registered ports only when it applies the same exact identity check.
Failed startup must stop the launched tree, recheck exact leftovers, and report
whether cleanup completed.

Reviewed domestic Eastmoney and Tencent targets use the relay's direct request
boundary with `agent: false`. Do not disable TLS or globally bypass proxy
routing for foreign sources. Direct responses retain the shared timeout, size
cap, host/path allowlist, redirect validation, and safe-header rules.

Shortcut-wide screening uses one canonical instrument as its durable progress
unit. Process instruments sequentially, persist a bounded configuration-bound
checkpoint only after a complete save-and-folder assignment, and retry failed
or incomplete instruments on resume. Never retain result arrays for more than
one instrument at a time.
Fixed loopback health probes must bypass proxy settings even when external Node
requests use `HTTP_PROXY` or `HTTPS_PROXY`; a proxy-generated response is not
valid evidence about a local service. Keep probe response size and duration
bounded.
One-shot local migration commands retain their normal exit-code contract. A
process-tree recovery is allowed only after Wrangler emits the exact no-pending
migrations terminal message and then exceeds a short exit grace period. A
generic timeout must fail startup rather than assume migration success.
Native process-tree cleanup must recheck the already-verified root process
after `taskkill`: a child-exit race is successful only when that root has
stopped, while a still-live root remains a hard failure. Loopback HTTP services
must contain asynchronous handler rejections at the request boundary, close a
partially written response, and declare finite header, request, keep-alive, and
per-socket request limits.

Canonical orchestration belongs in `lib/market/canonical.ts`,
`series.ts`, `quality.ts`, `canonical-cache.ts`, `source-health.ts`, and
`shortcut-refresh.ts`. Every instrument has one
primary definition. Prefer Yahoo only when the instrument already carries an
exact Yahoo symbol or the shared Yahoo mapping boundary can derive one
deterministically; never guess an unsupported exchange suffix. Source snapshots
and references remain isolated by provider and mode. A completed canonical bar
is immutable. Only the unconfirmed final bar may be replaced, and only missing
or later dates may be appended. Every backup definition declares either
`verified-identity` or `overlap-required`. Identity-verified sources may recover
an empty chart; overlap-required sources need sufficient matching dates and
bounded OHLC error. Neither path may rewrite a confirmed date. Rejected
candidates remain provider-isolated. When a verified catalog changes the
canonical adjustment policy, request full history and atomically replace the
incompatible cache; never merge adjusted and raw bars across dates. Retain a
bounded 31-day attempt sample
list in addition to lifetime counters. Source choice uses 7/30-day windows,
minimum observations, quality gates, persistent demotion, hourly configured-
primary probes, and seven-day restoration hysteresis; it must never rank a
provider from a key's presence alone. Credentialed sources are recovered
sequentially and normally excluded from background audits. Explicitly approved
commodity fallbacks may receive a 30-minute active-instrument audit; an invalid
credential is cooled down for 24 hours in the current page session so a reload
can validate a rotated key.
History may be HTTP cached; current refresh remains uncached. A one-bar quote
source may update only an unconfirmed same-day bar or append a newer bar in the
active in-memory view after identity, date, OHLC, and relative-price validation.
Keep the canonical base in a separate reference and never persist the temporary
bar. Retain the newest accepted quote separately and revalidate it against the
canonical base when a later request produces no replacement. Prefer a no-key
quote probe before quota-bearing recovery sources when both are needed to
render a current session. A credentialed quote-only fallback with a small
allowance must be last, skipped after an earlier valid quote, excluded from
routine audits and effective-primary selection, and protected by a provider-day
quota gate. The Juhe implementation uses Shanghai calendar days, a hard maximum
of 50, and optional same-day external-usage offset metadata. Its in-process
counter is a conservative client guard; the upstream provider remains
authoritative across server restarts.

A provider may expose both a bounded history path and a single-quote path.
Select the history path only for requests above the latest-only limit, keep
both outputs on one declared adjustment scale, and let the canonical promotion
gate decide whether history is accepted. Tencent follows this pattern with a
2,000-row raw daily bound and a one-bar quote refresh.

Refresh orchestration belongs at the workspace boundary, not in provider
adapters. Use `resolveMarketAutoRefreshPolicy` for venue-local session timing,
apply one shared minimum-attempt timestamp to timers, focus, and visibility,
and require `document.visibilityState === "visible"`. Try ordered backups
immediately after a primary failure. Increment the 15/30/60-minute global
backoff only when the complete chain fails, and clear it after any accepted
primary, promoted backup, or valid temporary quote. Whole-shortcut refresh is
triggered by both the manual header action and automatic active-market refresh
updates. It is sequential by unique canonical instrument, progress-reporting,
cooldown-protected, and consumes each queued automatic request version once.

Market date/time presentation uses the explicit IANA `Asia/Shanghai` zone and
must not depend on the host default. Provider metadata may fill only a
validated unconfirmed current daily bar. Venue-local time zones remain limited
to session-open, session-close, and refresh-policy calculations.

Commodity providers must preserve the canonical instrument code even when the
upstream symbol differs. Spot, CFD, and continuous-futures mappings are always
`overlap-required`; they cannot recover an empty chart or rewrite confirmed
history. Current gold mappings are Yahoo `GC=F`, FMP `GCUSD`, AllTick `GOLD`,
and Eastmoney `101.GC00Y`.

Normalize safe provider failure states through
`lib/market/provider-errors.ts`. Never return upstream bodies, keys, request
URLs containing keys, or authorization headers to the browser. Keep invalid or
expired credentials, access/entitlement denial, quota limitation, missing
configuration, and generic upstream failures distinct; only the first state is
shown as a credential warning.

`MARKET_DATA_PROVIDERS` in `lib/market/types.ts` is the runtime and compile-time
provider registry. API validators and archive parsers must derive provider
membership from that constant instead of maintaining parallel string lists.

Published provider allowances belong in `.env.example`, `SECRETS.md`, and
`DATA_SOURCES.md`, with the access date and official source. Treat those values
as documented free/starter baselines, not inferred account entitlement. Never
probe an unused key solely to discover its plan. Add a runtime quota counter
only when the implemented path consumes a small known bucket; larger or
dashboard-dependent plans continue to rely on ordered recovery, cooldown, and
provider 429 classification.

Canonical cache identity is instrument plus interval, not the current primary
provider. A deliberate primary-policy change may reuse a same-instrument locked
record or qualifying legacy cache as the existing seed. Current-primary writes
remain strict, so an old-provider seed is never relabeled as a successful new
primary before the new source actually responds. Once the new primary succeeds,
a different `priceAdjustment` scale replaces the old cached series atomically;
bars from raw and adjusted scales must never be concatenated.

Exchange resolution is shared through `lib/market/exchanges.ts`. A provider
market bucket is not necessarily an exchange: Eastmoney market `100`, for
example, contains multiple global indexes and must be resolved by index code.
Unknown codes stay `OTHER` rather than being assigned a false venue.

Daily history boundaries and caps belong in `lib/market/history.ts`, not as
provider-local magic numbers. The current workspace requests 2000-01-01
through the present with a 10,000-bar cap. Adapters translate this contract to
their own date parameters while retaining smaller interval-specific intraday
limits. Latest overlays remain bounded, uncached, and independent from the
full-history boundary.

Every `MarketSeries` must set authoritative `priceAdjustment` metadata.
Eastmoney's `fqt=1` output is `corporate-action-adjusted`. A verified
Eastmoney LOF remains on its original provider identity, requests `fqt=0`, and
is explicitly `raw`; do not prefer a guessed Yahoo suffix with partial
history. EODHD daily OHLC is
scaled only when every accepted row has a finite positive
`adjusted_close / close` factor; otherwise every accepted row remains raw.
Yahoo daily OHLC is
scaled per bar only when `adjclose / raw close` is finite and positive; any
parsed daily bar without a valid factor falls back to raw prices and makes the
whole series metadata `raw`. Yahoo intraday and Nasdaq daily output are `raw`.
Never rescale provider volume with a price-adjustment factor. Scale Yahoo's
provider previous close with the latest accepted factor only for an all-
adjusted parsed series, and after
slicing use the immediately preceding normalized bar when one exists.

The active `MarketSeries.bars` is the shared input for chart history,
indicators, strategy price references, live guidance, stability, and
backtesting. Do not create a second independently adjusted analysis series. For
ETFs, the normalized series reduces mechanical distribution/split gaps. For
indexes, the provider symbol/methodology defines price-index versus
total-return-index semantics; adjustment does not convert between them or
process constituent-company events/fundamentals. Neither path implements a
separate cash-distribution ledger or reinvestment.

Saved-shortcut restore must compare canonical instrument keys before changing
market state. If a non-empty successful active series, the active instrument,
and the saved instrument have the same canonical key and interval, preserve the
exact active series and restore only plan-derived state. Provider aliases alone
must not blank or reload the chart. A different canonical instrument or an
empty active series must use the normal market loading pipeline.
All-shortcut refresh must de-duplicate canonical keys, process inactive
instruments sequentially, update canonical storage and shortcut calculations,
never switch the visible instrument, and preserve a pending automatic request
until it can run after an active pass or cooldown.

## Indicator

Indicators are pure, bar-aligned functions. Warm-up entries are `null`; values
must never be shifted backward or use future bars.

Repeated rolling high/low windows must use the shared monotonic-queue helper in
`indicators.ts`. Channel and Ichimoku-style calculations must remain linear in
bar count rather than allocating and rescanning a slice at every bar. Preserve
the same inclusive window boundary and aligned `null` warm-up contract.

Display metadata belongs in the shared indicator registry. The registry owns
stable IDs, categories, main-chart versus lower-pane placement, defaults,
minimums, and input steps. It contains no localized text and no chart styling. UI controls
and chart calculations consume the same registry entry so a displayed setting
cannot drift from the formula input.

The UI keeps focused state separate from ordered-visible and favorite state. Focus selects
which indicator's independent settings are edited; ordered visibility selects
what the chart renders and preserves display order; favorites only control the
shortcut strip. All indicators are hidden by default. A favorite or category
menu click focuses and toggles the same indicator; the focused
hidden style must remain visually distinct from the visible style. Hiding an
indicator does not reset its settings. Validated per-indicator settings,
visibility, and favorites are device-local preferences. Overlay definitions render on the
price axes. Every visible pane definition receives its own lower pane. Price,
volume, and all indicator panes share the same zoom contract. Build legend
names from each visible indicator's actual parameters, leave VWAP/OBV
parameter-free, use a scrolling legend, and reserve top space so it cannot
cover the price plot.

The price chart's left-button pan belongs at the shared EChart boundary and
dispatches the same data-zoom window to the inside controller and slider.
Require Ctrl for price-chart wheel zoom so unmodified page scrolling cannot
silently change the visible candle count; retain direct slider interaction.
Map pointer travel to the current visible data span rather than the complete
history span so the plotted content follows the mouse at a direct visual rate.
Preserve that live controller during React option updates so visible-window
y-axis recalculation cannot interrupt an active drag. Derive the price y-axis
from visible OHLC bars and enabled price-indicator lines, excluding strategy
references, pane values, and warm-up nulls. Bollinger uses solid blue boundaries
and a solid orange basis from the TradingView palette; coexisting aqua/yellow
SMA, EMA and WMA lines use dashed strokes and restore solid strokes when
Bollinger is removed. Resize-observer callbacks must coalesce into one
animation frame and skip unchanged dimensions.

When a formula gains a backward-compatible parameter, add it to the registry
and fill absent stored keys from registry defaults while still rejecting
unknown keys. Indicator panes are exclusively user-controlled: applying a
strategy, applying a screening result, or opening a saved shortcut must not
add, remove, reorder, or reconfigure visible indicators.

Pivot-derived studies must not backpaint. A pivot may be calculated only when
its configured right-side confirmation bars exist, and its level begins at the
confirmation index. Later break markers compare a completed close with the
already-known carried level.

## Strategy

Strategies are registry entries with an ID, explicit `long` or `short` horizon,
linked indicator, default parameters, and a `buildTarget` function. Horizon is
stable catalog metadata describing intended signal duration on daily bars; it
must not be inferred from the current parameters or historical holding time.
Catalog tests must prove the long and short lists are disjoint and cover every
strategy. Target-state strategies describe the desired position after a bar
closes: `1` for long and `0` for flat. Their changes execute at the next open.

Strategies with causal price or open conditions may additionally expose
`buildOrders`. The returned series is aligned with bars and can contain a long
entry stop, long exit stop, or an entry/exit action evaluated at that bar's
open. Stop levels must use only completed-bar information; an open action may
also use the observed active open. A touched long stop fills at
`max(open, entryStop)`; a touched exit stop fills at
`min(open, exitStop)`. The shared resolver checks only the instruction
compatible with the held position, preventing same-bar exit and re-entry.

The product is long-only. A negative signal or short-side stop in an external
reference strategy must be normalized to closing an existing long position
without opening a short. Execution and costs belong only in the backtest
engine. Extended product strategies stay in `strategies.ts`; independently
implemented external reference catalogs belong in a dedicated module and are
spread into the shared registry. Every reference catalog exports an ordered ID
list so a catalog test can prove that no documented entry is missing. Every
price-order catalog exports a second ordered ID list so tests can prove that no
price-triggered implementation silently falls back to target execution.

The manual-history UI must pass the shared `hybrid` execution policy to direct
backtests, stability analysis, standalone screening, combination screening,
applied-chart metrics, and saved snapshots. Close-derived targets execute at
the following open. Causal `buildOrders` levels execute on the touched bar,
open-only instructions execute at the observed open, and crossed stops use
that open. Direct backtests, combination replay, and live guidance must route
through `strategy-execution.ts` so order precedence and gap prices cannot
diverge.

Optional cross-strategy entry conditions belong in `entry-filter.ts`, not in
individual strategy formulas. Moving-average slope must be normalized as a
percentage change per session so one threshold is not tied to an instrument's
price scale. Build the aligned filter series once per history/run and reuse it
for direct backtests, stability, standalone screening, combinations, applied
metrics, and guidance. A filter may delay a flat-to-long transition but must
never force an exit or rewrite the strategy's own target. Close-derived entries
use the completed signal bar; intrabar/open entries use the preceding
completed bar. Keep the control optional and preset values separate from the
enabled state.

Every registered strategy must have one constrained parameter-space entry in
`screening.ts`. Domains must be finite, economically meaningful, and expressed
with stable numeric precision. Cross-field rules such as fast-period less than
slow-period belong in the parameter-space constraint. The generated candidates
must remain JSON-distinct. Production one-click screening traverses every valid
finite combination; test-only candidate overrides may reduce fixtures but must
not change the production domain.

When a strategy exposes a price offset such as tick size, that parameter must
be present in its default parameters, UI labels, saved-parameter merge, and
screening domain. Older saved snapshots are merged over current defaults before
use.

Production screening executes inside `screening.worker.ts`, reached only
through the typed protocol and `screening-worker-client.ts`. The main thread
sends serializable bars/settings/configuration, receives progress and result
messages, and terminates the worker after result, error, or cancellation. The
core optimizer keeps cooperative yields for non-Worker/test callers. Run-local
indicator, target, and order caches belong inside the worker lifetime; never
persist or reload a completed result as an optimization cache. The current
registry must produce exactly
45,196 candidates; changing a domain requires updating the explicit coverage
test and documentation.
Objective comparison and tie-breaking belong in the shared screening module,
not the UI. A candidate/observe-only presentation label may explain evidence
quality but must not alter ranking. Tests enforce registry coverage, uniqueness,
the exhaustive count, objective ordering, best-result sorting, progress
completion, cancellation, and exact screening-card/application equality.
Combination screening first ranks every completed standalone family winner and
keeps the all eligible families under the active objective. It retains the
top six final parameter sets per eligible strategy, evaluates all 36
parameter crossings per eligible non-equivalent strategy-ID pair,
and keeps one best crossing per pair before allocation replay. Do not collapse
to the standalone winner before pairing.
Generate each target from the complete loaded history so persistent state is
not reset by an arbitrary warm-up boundary, then restrict only performance
calculation to the selected range. If the complete target is already active
before the boundary, inherit exposure at the first selected open without a
transaction or cost. At the range end, mark open units to the close without a
forced trade. Cache complete targets only for retained finalists inside the
current run; do not retain every candidate array. When a strategy exposes
`buildOrders`, screening must build that order series once and derive the
executed target from it; do not also build a close target that the hybrid
execution path will discard.

Strategy plans use optional Strategy A through Strategy E selections. Every
selector accepts the complete registry, and every selected pair must
contain different, non-equivalent strategy IDs. Equivalent strategy families are
declared in the registry rather than inferred from display names. Catalog
horizon metadata is descriptive and must not filter combination eligibility.
For two legs, summarize selected-range targets by average active-run length and
retain the established core/tactical event-driven state machine. For three to
nine legs, make the longest-duration target the core gate, normalize non-core
weights into one tactical support score, and choose only 0%, 60%, 80%, or 100%.
Use outer decision thresholds, inner hold bands, and delayed volatility-cap
recovery as no-trade regions. Do not translate individual leg changes into
independent portfolio rebalances.

Unified screening must reuse one selected objective, candidate domain, and
tie-breaking contract for both result groups. First evaluate the complete
unfiltered parameter grid. Only strategies listed in the explicit
trend/breakout/momentum EMA family continue to the filter stage, and only their
top 60 compact unfiltered results are compared under EMA(5), EMA(6), EMA(7),
and EMA(8) at a fixed 0% threshold. Channel BreakOut and Price Channel belong
to this family; reversal and candlestick strategies do not. Retain exactly one
winner per strategy for standard display, but retain the top six final
parameter sets per strategy for possible pairing. Rolling screening may retain
the best
ten per strategy for window aggregation before collapsing the displayed list
to one per strategy. Combination screening is always enabled: evaluate all
36 parameter crossings for every unordered non-equivalent strategy-ID pair
inside the eligible-family domain without catalog-horizon filtering, keep the best
crossing per pair, and retain
every pair up to the
4,096 safety bound, then compare 50/50, 60/40, 40/60, 70/30, and 30/70. With
54 active strategies, eligible families create at most
`choose(54, 2) = 1,431` pairs before declared-equivalence exclusions. Store and replay
`strategyAEntryFilter` and `strategyBEntryFilter` independently, including
mixed filtered/unfiltered and different-EMA legs. Final presentation is a separate
bounded view: keep one best result per unordered strategy-ID pair, then sort
and truncate globally. Allowed dual targets must produce only 0%, 30%, 40%,
50%, 60%, 70%, or 100% holdings, and each result must disclose the derived relative-long
slot.

Windowed screening belongs in
`screening-validation.ts` as wrappers around unified screening. Do not fork
parameter domains, objectives, tie-breakers, or combination construction. A
period selector must run the complete optimizer on its one trailing window; its
128-session default shares one constant and one bidirectionally synchronized
range with the strategy lab. A range selector must run the same optimizer on
one custom start/end interval. A rolling selector must form its retained pool
over one configured total interval, replay that pool in every fixed-width
calendar window, convert each window to tied percentile ranks, and average the
window ranks equally. Generate signals from complete earlier history for causal
indicator and opening-position continuity, but count no performance or
synthetic boundary transaction before the active boundary. The balanced score uses only current-window return, Sharpe,
and drawdown; trade count is presentation evidence only. None of these modes
uses training/test terminology or claims an independent holdout. Period and
rolling shortlist order may use their explicit aggregate score; range order
uses its custom-interval objective.

Screening progress presentation must use
`resolveScreeningProgressBarState(...)` rather than reconstructing validation
phases in the component. The shared scale contains six optimizer segments and
one additional segment for each rolling selection window. Period, range, and
rolling completion must always resolve to equal value and maximum.

Post-screening recommendation logic belongs in `strategy-shortlist.ts`, not in
the UI and not inside either optimizer. Merge the already-ranked standalone and
combination results only after screening completes. Preserve the selected
objective for the primary candidate. Deputy selection may use empirical
equity-return correlation, but independence is a gate rather than a display
label: every deputy must have measurable maximum correlation below 0.75 and
must share no strategy component with the recommendations already selected.
Apply the quality/diversity score only inside that eligible set so a poor
result cannot win only because it is different. High-overlap candidates may be
shown as same-family alternatives but must never receive a deputy role; an
unfilled deputy slot must remain explicitly unfilled. Recent monitoring must
be computed after the shortlist is fixed and must not feed back into
historical ranking. Label it as descriptive
evidence, require a minimum recent execution sample, and never present it as
out-of-sample proof.
The partial-allocation engine executes close-confirmed target changes at the
next open and accepts aligned causal intrabar execution sequences for
price-order changes. One strategy may produce an entry and a conservative exit
on the same bar. Across different strategies, order touched entry prices from
lower to higher, then touched exit prices from higher to lower; equal prices
process the relative-long layer first. It acts only on a changed planned state, applies costs to the
transition, and reports rebalances rather than claiming completed round-trip
win statistics.
It must not generate maintenance trades merely because market movement drifts
the actual weight away from the planned percentage. Tests cover role validation,
target alignment, prefix invariance, staged four-phase progress, cancellation,
costs, unchanged-state behavior, inherited opening state, and range-end
mark-to-market without liquidation.

Trade annotations are derived from completed `BacktestTrade` or
`AllocationRebalance` records by pure mapping helpers. Every entry/increase is
an entry-side marker and every strategy exit/reduction is an exit-side marker.
The mapping helper assigns exactly one visible action from `open`, `short-buy`,
`short-sell`, or `close`; chart components never join multiple event labels or
infer trades from indicator lines. Combination timelines attach explicit
relative-long/short entry and exit events to actual rebalances. When the
relative-long gate closes an active short layer, retain both exit events on the
single final fill but show one close action.
There is no synthetic range-end exit. An ending open position affects final
equity through mark-to-market only and creates no trade, rebalance, marker, or
cost.

Current-bar guidance is a pure projection over the shared strategy
registry. Shortcut current-position labels must consume the rolling backtest's
`executedAllocation`; newest-close targets remain pending until an actual fill.
Inherited exposure counts as held even without an in-range entry marker.
Current-bar signal guidance is a separate projection over the shared strategy
registry. Target strategies compare the newest desired position with the prior
one. Price-order strategies replay their existing entry/exit stop plan through
the newest OHLC range. Guidance must expose action (`buy`, `sell`, `hold`, or
`wait`), resulting long-only position, execution mode, and the current
entry/exit condition prices when the strategy has causal price orders. An
untouched condition must not be presented as a fill. Wall-clock time must not
change the strategy's execution contract. Mixed-timing definitions may also
publish a pending next-open action; Greedy documents that the next open's gap
branch can override the completed-candle direction.
If a flat price-order strategy touches its causal entry while the entry filter
is false, replay the order once without the filter only to identify the blocked
condition. Keep the actual action and position unchanged, expose a separate
blocked flag, and never report the hypothetical fill as an executed trade.

Daily completion is provider-normalized metadata, not a component clock check.
Adapters set `MarketSeries.latestBarStatus` through the shared session resolver.
Close-derived guidance freezes only the newest target while status is
in-progress or unknown; price-order replay remains active because its levels
were derived from prior completed data.

Device-local market history uses one shared IndexedDB adapter. Keys include
canonical instrument or provider snapshot identity plus interval and mode.
Components may display a validated canonical hit immediately, but must
continue the primary refresh. Canonical series, source snapshots, reference
snapshots, fingerprints, and health records use separate stores. The legacy
provider/symbol cache is accepted only for controlled same-instrument
migration, including an explicit configured-primary policy change. Cache
failures are a documented storage fallback, not permission to change the
canonical source.

Strategy price visuals are also a separate pure projection. The visual helper
must return aligned finite-or-null series, reuse the exact `buildOrders` plan
when it exists, and return an empty collection for a strategy without
continuous price references. Chart components render these lines dashed on the
main price axes and never duplicate execution rules to derive order levels.
Technical Ratings may expose EMA-20 and SMA-50 because those are the exact
price references used by its registered vote calculation.

Nearby-parameter stability must reuse screening domains and the existing
backtest engine. Validate that the base has exactly the registered keys, finite
values inside every domain's minimum/maximum, integer values for shared
lookback/count/vote keys, and all cross-field constraints. Do not classify
price or oscillator entry/exit/oversold/overbought levels as integer-only.
Workspace inputs must reuse the shared integer-key predicate and normalize
those values to an integer of at least one. Invalid bases return no variants
and never run a backtest. Generate only one-field moves to immediately adjacent
configured values. The diagnostic reports sensitivity and 60-day
SMA/20-bar-slope regimes; it must never rank, select, or apply a parameter.
Require 120 observations inside the current backtest range, two completed base
trades, and one valid variant before stable/sensitive. Earlier bars remain
available only for causal regime warm-up.
Thresholds are centralized and inclusive: 75% sign agreement, a
15-percentage-point maximum return range, and a 10-percentage-point maximum
drawdown deterioration.

Shared ECharts wrappers initialize and dispose the canvas only at component
mount/unmount. Option changes update the existing instance. Interactive state
that must survive an option update is captured explicitly and reapplied; reset
keys define the business boundary where that state should be discarded.

The strategy lab owns draft selections and the lab backtest. The trend chart,
markers, and latest guidance own a cloned applied plan. Only the explicit Apply
boundary, a screening-result row, or a saved-shortcut row updates the applied
plan; ordinary draft edits must not leak into the chart.

Strategy-lab and screening entry-filter drafts are separate UI state. A
completed screening result is a last-run snapshot and retains the filter used
for that run. Applying a result copies that filter into both lab and applied
plans; subsequent lab edits must not mutate or clear the screening snapshot.

The browser workspace holds one index, ETF, or commodity quote proxy at a time
and exposes only daily research. Intraday intervals are rejected at the market
API boundary. Keep indicator and
applied-strategy selections so they can be recalculated on the selected bars.
Do not add resampled or additional minute controls incidentally through an
adapter change.

## Saved record

Saved product records use a shared input/record type, pure boundary validation,
an authenticated API route, and a D1 table. Every query includes the owner key.
The instrument identity is limited to the same index/ETF/commodity types
accepted by the market layer. Text boundaries that originate in market
metadata must reuse the market-layer constants; saved instruments accept the
same 256-character provider-resolved name boundary instead of defining a
shorter persistence-only limit. New rows store nullable-compatible full
strategy plan JSON alongside legacy primary-strategy columns; legacy rows derive a
single full-allocation Strategy A plan when read. Current JSON stores explicit
Strategy A/B selections and allocations. Older long/short and core/maximum
JSON converts to the generic A/B shape at the validation boundary without a
table migration. A single selection is normalized to 100% at the same
boundary. The optional validated moving-average-slope filter is stored inside
the existing plan JSON, so missing legacy values mean disabled and require no
table migration. A nullable indicator-configuration JSON column stores only the
ordered indicators visible at save time and their exact validated parameters;
legacy null values become an empty collection. Before insert, POST compares the
owner's existing records by canonical instrument, interval, complete plan,
range, initial cash, and costs. A match is updated in place (so
indicator-only changes replace); otherwise a new snapshot is inserted. The
owner/provider/provider-symbol index is non-unique so one instrument can keep
multiple materially different strategies. UI
components consume API records and do not access D1
bindings directly. Shortcut labels use the stored interval for provenance. A
stored non-daily record falls back to daily. Stored dates and metrics
remain creation-time provenance, but the
workspace does not use them as a second active range. Active or successfully
background-refreshed shortcut instruments instead replay every daily saved
plan over the latest 128 trading sessions. Resolve that range once per
instrument refresh and pass the exact same boundaries to rolling return,
current allocation guidance, core/tactical role classification, and chart
marker replay; creation-time record dates must not feed any of those current
signals. Persist the resulting return, but do not derive, append, or backfill
shortcut ranks during refresh or screening.
The shortcut return display uses the current
calculation when available, then the stored rolling return, and finally the
creation-time return. Chart
indicator focus and visibility never participate in this selection. This keeps
inactive-instrument shortcuts informative while keeping all strategies in one
canonical instrument comparable over the same fixed window.

Shortcut folders use a normalized owner-scoped table with fixed `instrument`
and `strategy` scopes. Instrument folders use the root context; strategy
folders use one canonical instrument key. Saved rows hold nullable foreign
keys. Every assignment validates owner, scope, and context. Deleting a folder
unfiles its contents with `SET NULL`; it never cascades into saved records.
Reordering stays inside the current folder section.

Screening audit records use a parallel shared boundary in
`screening-runs.ts`, `/api/screening-runs`, and the `screening_runs` D1 table.
All route handlers must resolve the owner through `app/api/owner.ts`; do not
duplicate host/email fallback logic. Archive rows are compact provenance:
canonical market source, optional temporary-quote provider/date/fetched time,
adjustment, fetched time, last bar, bar count, SHA-256 fingerprint,
mode/configuration, objective, settings, retained candidates, and validation
summary. Never store full equity/trade/rebalance arrays, and never
use archived candidates as calculation input. Retention is owner-isolated and
canonical-instrument scoped: order by creation time and ID, keep the newest six,
and permanently prune every older row on both read and write boundaries.

## Community analysis intake

Community Pine inputs use one catalog-plus-port pattern. Provenance and known
differences belong in `community/catalog.ts`; indicator IDs/defaults belong in
`community/registry.ts`; pure indicator formulas belong in
`community/indicators.ts`; strategy targets/defaults belong in
`community/strategies.ts`; finite screening domains remain in `screening.ts`.
Main registries only spread the community collections. Never add a community
formula directly to a React component or duplicate its ID list in the main
registry. Tests must prove catalog/registry agreement, bar alignment, and input
prefix invariance. See `COMMUNITY_IMPORTS.md` for the complete intake contract.

Recursive Pine ports preserve explicit prior-state variables and initialize
them from the same first available series values. Visual displacement is never
used as calculation input. Volume profiles distribute volume by price overlap,
return aligned developing POC/VAH/VAL series, and keep the latest histogram as
separate display data. Event-anchored indicators use a persisted absolute
timestamp parameter with `kind: "datetime"`; bars-back anchors are forbidden
because appending data would move the anchor and rewrite history.

## UI copy

Chinese user-facing strings live in `app/i18n/zh-CN.ts`. Business logic,
internal errors, identifiers, and tests remain English. Provider-defined field
values may retain their source language when required for parsing.
## Multi-leg strategy plan pattern

Represent each selected strategy as a stable `strategyA` through `strategyI`
leg with its own selection, judgment weight, entry filter, target, and order
fills. Target generation branches within the shared `StrategyAllocationPlan`
contract: one leg is direct, two legs use hierarchical allocation, and three to
nine legs use core-satellite positioning with a volatility cap. Persistence,
live guidance, chart indicators, and shortcut display must consume that same
contract without treating non-core weights as independently tradable sleeves.

Preserve legacy JSON by keeping trailing Strategy C–E fields optional and
omitting them when absent. Candidate identity must include the complete sorted
strategy-ID set, parameters, per-leg filters, allocations, and tactical mode.
Equivalent strategy families remain invalid in every pairwise comparison.

Triple search must be staged from retained pair parents rather than enumerate
the cubic raw parameter grid. Keep reference-triple selection and allocation
replay interruptible, bounded, and progress-reporting. Pair and triple results
share one presentation pool but de-duplicate only within the same complete
component set.

Comprehensive assessment is post-screening evidence aggregation. It may consume
the diversified shortlist and shared live-guidance outputs, but it must not
modify candidate scores, rankings, backtests, or validation reports.
# Screening execution and recovery pattern

- Candidate discovery uses `BacktestSettings.summaryOnly` and the same trade
  execution loop as detailed replay. Summary mode changes collection only; it
  must never implement separate fill rules.
- `createBacktestExecutionContext` owns the selected-bar slice and intraday
  session metadata for one immutable market/range pair and is reused by every
  replay in that screening window.
- Displayed finalists are materialized with detailed replay after ranking.
  Validation folds retain scalar performance and normalized rank only.
- Optimizer recovery checkpoints are versioned, request-fingerprinted,
  structured-cloneable snapshots. Reconstructible execution contexts and
  presentation detail arrays do not belong in a checkpoint.
- Never delete the last committed disk manifest before publishing its
  replacement. Retry transient Windows file locks, move the old target to a
  recoverable backup, publish the complete temporary, and restore or retain the
  backup if publication fails. Cleanup after commit is best-effort.
- Summary-only combinations expose a monotonic `AllocationTimelineReader`.
  Readers calculate one bar at a time and may retain scalar state only.
- Binary targets use `Uint8Array`; sparse event collections use index maps.
  Detailed array timelines remain available only for manual/applied replay.
- A completed stage is a Worker lifetime boundary: checkpoint, terminate,
  recreate, resume. Replayed stage progress must not regress the visible
  progress bar.
- Worker market input uses a structure-of-arrays transferable buffer. Result
  messages remain compact; display curves are generated on application.

### Allocation replay checkpoints

Keep execution math in the shared account rebalance function. When adding a resumable projection, capture only the mutable state at the last completed input. Validate its source prefix and effective settings before restoring it. Keep the replay path available for legacy or incompatible records.

## 2026-12-14 Japan auxiliary refresh
Use the same snapshot, append-only validated tail, D1 and response ETag
pattern as trend-risk-inputs. Keep exact-date breadth separate from prior-day
VI and yield alignment. A refresh shares one in-flight operation and uses
four constituent readers plus up to three CSV requests, a 60 second deadline,
2 MB per response, 600 prices per symbol and 10,000 rows per output series.
The CLI uses six readers with a 15 second per-source deadline and reuses
the same processing code. Chart layer exclusions belong in configuration
assembly before labels and series are constructed.

Recent gap repair supplements the append-only pattern. fillMissing never
replaces confirmed observations or backfills before the immutable snapshot.
Recalculate derived breadth YoY after an insertion. A same-end-date US tail
may persist when its repaired observation count grows. User-provided session
hints can trigger reads only from fixed provider URLs.
