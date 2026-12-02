# Cache Policy

Explicit cycle verification bypasses the HTTP cache for the official Nikkei
CSV. The returned series uses the existing bounded market source snapshot
store for diagnostics. Verified prices are persisted with the completed
cycle account through its normal revision-controlled write.

The trend auxiliary route returns locally hydrated risk inputs immediately on
non-forced requests and checks for new upstream risk inputs in the background
every 15 minutes while the workspace is visible. The manual refresh requests an
immediate upstream check. D1 stores a bounded supplement per feed using its
baseline and latest date, plus portable mirrors of validated cycle profiles and
the latest cycle task. Browser `localStorage` also caches the compact VIX and
credit arrays (`quantscope.trend-auxiliary-risk.v1`) so V5-Opt chart regions
render immediately on startup before the network response completes.
A changed bundled baseline invalidates the old supplement for that feed.
Temporary upstream failures preserve cached values and the seven-day
as-of age limit continues to govern replay.

## Holding rescreen research retention

research/nikkei-holding-rescreen/data/<identity> retains frozen inputs,raw bars,
source registry,per-date requests/results/winners and atomic progress. No raw
backup deletion or automatic TTL is authorized. Only incomplete JSON temporary
files are overwritten on rerun. Keep child checkpoints until the existing child
successfully commits a result and removes its own derived checkpoint. Process
the account one date at a time;the optional5-worker prefetch pool stages at
most32future candidates under prefetch/jobs. Successful exact-request jobs move
atomically into jobs only before main ownership;unused speculative outputs and
superseded partial checkpoints remain reproducibility data. Only abandoned or
released owner markers are removed. No unbounded queue or periodic collector.
output/<identity> contains regenerable summaries,traces and selected calendars.
The research README and DATA_PIPELINE document limits,recovery and identities.


## Adopted shared-account rule upgrades

Following explicit user adoption, a validated current-rule preview is promoted
into shared account settings/report atomically. Clear the obsolete preview field
and bump revision so old cache identities cannot match. Retain one ruleBackup
(settings/report/revision/time), replacing it only on another actual rule upgrade;
no recursive backup chain. Existing32-account and10000-bar/snapshot bounds remain.
Already-current accounts reuse stored reports; opening a shortcut only resets
chart viewport and must not recompute or update account revision.

## Validated account current-rule preview

Optional profile.preview is a single derived report, not confirmed history.
Reuse only matching account revision, key, model/conflict, range and costs/rules.
Replace the previous preview on the next current-rule replay; no unbounded model
history or TTL polling. Registry remains capped at32 accounts and10000 bars/
snapshots per account. No raw input, confirmed report or task checkpoint deletion.
Atomic preview writes do not bump account revision and cannot overwrite newer
history. First model switch recomputes off-thread; subsequent opens reuse cache.

## RSI first-pullback bounded research

55 policies and bounded source arrays reuse weak overlay caches. No persistent
metric cache or new scheduler. Atomic output/rsi-first-pullback/summary.json is
a reproducible research artifact, not disposable TTL cache. Rerun replaces only
this experiment's summary, never raw backups, old studies or screening caches.

## v8 overlay adoption

The overlay model is part of screening identity, so v8 does not reuse v7 ranking
results. Historical research imports explicitly use archived v7. Preserve old
checkpoints/results and validated account versions; no cache/raw cleanup or
protocol bump accompanies adoption. RSI7/10 features reuse the weakly held
bar-array feature cache; no unbounded global historical series cache is added.

## RSI research bounded memory

Shared RSI feature cache holds only requested calculation periods (7..20 in
this experiment, validated2..100 API bound), with a4096-entry metric-path cache.
Metric cache evicts oldest entries; recomputation cannot change checkpoint state.
Durable128-row result chunks/manifests are not TTL cache. Preserve all current
and earlier experiment identities and frozen raw inputs; delete none automatically.
At most30000 policy rows are retained per phase and RSS is capped2GiB. Full
per-policy target arrays are transient, not persisted in every chunk.

## Validated-cycle durable profiles

The quantscope-validated-cycle-strategies IndexedDB registry is durable account
state, not disposable market cache. Retain at most 32 profiles, each bounded to
10000 bars and selections. Keep one provisional tail per account; replace it
without accumulating intraday copies. Exceeding a limit or storage quota fails
explicitly and preserves the last account. Do not apply TTL eviction, clear it
with the latest validation task, or delete confirmed history automatically.
Browser origin/device changes require explicit backup/migration outside the
current feature. Existing raw data, engine checkpoints and static shortcuts are
not modified by registry cleanup or task reset.

## Chunked cycle queue retention

Each <=64-unit upload retains its existing shared bar file and queue manifest;
a2048-unit run creates at most32 chunk manifests. Bars are shared within each
chunk rather than one file for the entire run. Existing seven-day engine
retention remains unchanged; maintenance occurs once per batch. No new TTL or
manual deletion is introduced. Completed results and explicit cancellations
remain durable, with completed-result reuse after deliberate resubmission.
Acknowledged chunk mappings are saved immediately in the existing latest-task
IndexedDB record. Never clear results/raw inputs to hide submission failures.

## Seven-date five-leg alternative state

research/nikkei-overlay-stability/data/six-vs-five/rows.json stores at most7
completed job summaries. Atomic commits and source/request/code/ordered-date
identity prevent stale mixed runs. Output/six-vs-five is derived evidence.
Retain reviewed state/reports until explicitly superseded; existing source
requests and frozen market inputs are never implicitly deleted. This finite
diagnostic adds no persistent runtime cache or automatic cleanup policy.

## Overlay v7 model identity

ATR2 behavior uses a new default v7 model identity; archived v6 keeps its exact
identifier and fixed options. Existing bars/model WeakMaps and serialized model-
aware screening/checkpoint signatures isolate versions without deleting stored
plans. Research code fingerprints involving the changed production file may
reject earlier checkpoints as intended: preserve their state/reports and do not
rewrite compatibility hashes. No new persistent cache or raw-data refresh.

## Risk-exit robustness state

`research/nikkei-overlay-stability/data/risk-exit-validation/grid.json` is
bounded292-row derived progress, not market data. Atomic20-case commits and
source/implementation/design/ordered-menu checks prevent mixed experiments.
Selected output ledgers and summaries live in output/risk-exit-validation.
Retain this completed audit until reviewed or explicitly superseded; cleanup
may remove regenerable temporary/derived outputs only after preserving the
checkpoint and reviewed report. Never implicitly delete frozen raw inputs.

## Earlier-exit priority state and audit

Research data/exit-priority/grid.json is finite212-row derived state, atomically
committed every20 cases. Reject source/implementation/design/ordered-policy
drift rather than modifying hashes or deleting previous progress. Matching
output/exit-priority retains scalar rows, selected ledgers/blocked-day causes,
COMPARISON and cost/execution diagnostics. Separate output/exit-priority-audit
is a short finite concentration/parity replay with no checkpoint. Both reuse
frozen sources; no growing cache, TTL, scheduler, raw deletion or automatic
cleanup. Explicit future cleanup may target reproducible derived outputs only.

## Fine rolling-window peak progress

Research data/peak-window/grid.json is a separate bounded644-row checkpoint,
atomically committed every20 cases with source/implementation/design/ordered
configuration checks. Preserve old peak-liquidation state; a type-only shared
source edit changes its fingerprint and must not be silently accepted.44 old
baseline/rolling20 target hashes verify unchanged runtime behavior independently.
Output/peak-window holds finite scalar results, GRID/REPORT/COMPARISON and
selected detailed ledgers; explicit rerun regenerates derived outputs. No TTL,
growing market cache, scheduler, raw deletion or automatic cleanup is introduced.

## Peak-liquidation scalar progress

Research data/peak-liquidation/grid.json is bounded164-row derived progress,
atomically committed every20 cases. Resume validates source/implementation/
design/ordered-policy identity; preserve incompatible state rather than altering
hashes or deleting backups. Output/peak-liquidation retains all scalar failures
and selected detailed ledgers; output/peak-liquidation-audit separately retains
finite fixed-threshold illustrations/cut dates/cost sensitivities. Both regenerate
from frozen sources; the short audit needs no checkpoint. No growing market
cache, TTL, automatic cleanup or scheduler is introduced. Retain prior studies
and raw backups; future explicit cleanup may target derived artifacts only.

## Signal-source share diagnostics

Research output/signal-share holds finite summary/events/report derived from
frozen source and contribution ledgers, with source/implementation hashes and
full target parity. Atomic outputs regenerate on explicit rerun; the short
2000-step replay needs no separate checkpoint, growing cache, TTL or scheduler.
Keep all prior state and raw backups. Do not delete original signals or change
event denominators to force equal per-window entry/exit counts. Future explicit
cleanup may target these reproducible derived reports only.

## Contribution fixed-signal state

Research data/contribution/signals.json contains two bounded1293-row causal
fixed-plan signal prefixes, atomically committed every64 rows. Validate exact
source/implementation/control/order before resume and preserve incompatible
state. Initial draft signals-initial-398d05c795ba.json is a retained derived
archive; finalized state was regenerated rather than forcing compatibility.
Output/contribution contains nine finite case ledgers, summary, report and
percentage-point/log-wealth accounting. They regenerate from frozen inputs;
no TTL, growing cache, refresh schedule or automatic deletion is justified.
Keep raw sources, prior studies and identities. Explicit future cleanup may
target only reproducible derived artifacts, not the sole frozen source.

## Production rebound v6 identity

The current overlay default has a new v6 model ID; v5 saved plans keep their
explicit archived version. Existing model-aware feature, optimizer-checkpoint,
screening and cycle-request identities separate the two policies without cache
deletion or a wire-protocol change. Do not rewrite stored plans or old jobs.
Previously completed result snapshots remain historical results with their
own explicit overlay version; rerun calculations to produce v6 results.
V5 research parity callers now pin archived options. Their preserved derived
checkpoints include implementation hashes and deliberately reject a changed
implementation; keep outputs/state instead of forcing a resume or deleting
raw data. The finite rebound integration test reads frozen sources and ledgers
without rewriting them. No new growing cache, TTL or scheduled work is needed.

## Oscillator research progress and attribution

Research data/oscillator-entry/grid.json and data/oscillator-filter/grid.json
are finite derived61/23-row checkpoints. Atomic10-case commits and strict
source/implementation/design/ordered-policy checks support idempotent resume;
preserve incompatible state for explicit investigation. Matching output
directories retain scalar summaries and selected ledgers. Separate finite
output/oscillator-filter-audit diagnostics regenerate from frozen inputs and
selected target hashes, not a growing cache. No TTL, automatic cleanup or
scheduler is justified for these bounded runs. Preserve prior studies and raw
backups; future explicit cleanup may target these reproducible derived outputs.

## Dual-return scalar progress and reports

Research data/dual-return/grid.json and data/dual-return-extension/grid.json
are bounded derived91/55-row checkpoints, atomically committed every10 cases.
Validate exact source/code/design/ordered policy identities before reuse;
preserve incompatible state instead of silently migrating/deleting it. The
second stage does not overwrite the first stage's state or outputs. Selected
ledgers, combined scalar reports and finite omission diagnostics live under
matching output directories and can regenerate from frozen sources. No growing
cache, TTL, scheduler or automatic deletion is needed. Retain earlier raw data,
checkpoints and research; explicit cleanup may target only derived artifacts.

## SMA20 replacement and rebound artifacts

Research output/sma20-fallback holds20 finite derived case ledgers, identity-
checked summary, design and flat/blocked-turn diagnostics. Output/sma20-
fallback-audit separately holds six post-result cases and finite omission/
single-event diagnostics. There is no growing market cache, new checkpoint,
TTL, scheduled refresh or automatic deletion. Atomic outputs regenerate from
the frozen source on explicit rerun; interrupted finite work reruns rather
than accepting partial summaries. Retain every original case, prior study,
checkpoint and raw/frozen backup; no cleanup outside these derived outputs.

## Explicit-mode supplemental proposal artifacts

The finite577-case data/supplemental-repair/grid.json under the research folder
is derived scalar resume state, not a growing market cache. Atomic20-case
commits and strict source/code/design/menu identities protect restart. Retain
the checkpoint for reproducibility; do not silently overwrite incompatible
state. Use an explicitly separate derived directory for incompatible reruns.
Selected full ledgers, causal mode CSV, reports and finite omission audits in
output/supplemental-repair can be regenerated from frozen inputs. No TTL,
scheduled refresh or automatic deletion is needed for this bounded study.
Preserve raw/frozen backups and all earlier research/checkpoints; no cleanup
may remove them as part of this experiment.

## MA segmentation and derivative artifacts

`research/nikkei-overlay-stability/output/ma-atr-segmentation` and
`output/ma-derivatives` hold finite derived JSON/CSV/reports and three PNGs
per study. They are regenerated deterministically from frozen input rather
than appended to growing history. No new cache, TTL, scheduler or automatic
deletion is introduced. Atomic text/JSON output avoids partial generations;
charts may be rerendered after interruption. Preserve the initial prototype,
raw backups, previous research and sizing checkpoints. Explicit regeneration
may replace only these derived outputs, never their frozen source.

## Supplemental sizing research progress

The321-row research data/regime-sizing/grid.json checkpoint is derived scalar
state, atomically committed every20 cases and verified by source/code/policy
identity. It has no growing history or automatic refresh; retain for reproducible
resume. Incompatible state must be preserved and regenerated in a separately
named directory rather than silently accepted or deleted. Selected ledgers and
reports under output/regime-sizing are separate derived outputs. The short
common-state attribution review adds no persistent cache; its atomic artifacts
under output/regime-sizing-review regenerate deterministically. No automatic
deletion applies to raw sources, original sizing state or previous studies.

## V-bottom research metrics

The bounded386-row data/v-recovery-confirmed/grid.json under the overlay
research folder is a derived checkpoint with atomic25-row commits and strict
source/design/rule-order identity. Resume reuses completed rows. No growing
history, automatic refresh or TTL is necessary for this finite experiment;
retain earlier exploratory directories and raw/frozen inputs. Regenerate
only derived state explicitly when identities change; never silently delete
or migrate checkpoints. Finalists and reports are separate output artifacts.

## Cumulative stop-loss research metrics

`research/nikkei-overlay-stability/data/cumulative-stops/grid.json` contains at
most1368 derived metric rows with atomic50-row commits and source/design
identity checks. This one finite study adds no growing cache history or
automatic refresh. On incompatible code/design, retain frozen sources and
manually regenerate only derived metric state. Keep raw inputs and earlier
research outputs; no automatic deletion applies. Output and checkpoints are
separate and reproducible using the documented command.

## Expanded overlay drawdown metric checkpoint

`research/nikkei-overlay-stability/data/drawdown-expansion/grid.json` is a
bounded975-row derived cache with atomic50-row commits and explicit source/
design identity. Keep the immutable full-screen sources and prior research
outputs. The pre-summary checkpoint is retained as
`grid.before-simple-summary.json`; no growing generations or auto-refresh
are added. Derived metric caches may be manually regenerated on incompatible
identities, preserving raw data. This single-study finite retention replaces
the need for a time-based TTL; no automatic deletion is performed.

## Completed full-screen overlay grid

`research/nikkei-overlay-stability/data/full-screen-6-15/` retains one frozen
source, raw bars/queue, registry and two bounded derived checkpoints (1293
signal rows and 8000 scalar metric rows). Keep raw/frozen source artifacts.
Signals and grid may be manually regenerated on identity changes; no automatic
deletion or TTL applies to reproducibility inputs. Initial derived checkpoints
before a type annotation correction are preserved as `*.before-typecheck.json`.
Atomic replacement and source/design hashes prevent mixed-version resume.
The separate `output/full-screen-6-15/` report/ledgers are reproducible output,
and the older quick-screen caches/results remain unchanged.

## Expanded overlay window grids

`research/nikkei-overlay-stability/data/block-cache/` contains146 bounded numeric
grids for the declared5..16 menu and11 lengths, about46 MiB plus a single full
grid partial checkpoint. Atomic replacement and source/design identity make
same-command resume idempotent. These are derived local Git-ignored caches;
retain original source snapshots and previous experiment output. No automatic
TTL or deletion is introduced. Explicit research regeneration may remove only
these derived caches after an incompatible implementation/design change.

## 2000-session overlay stability research

`research/nikkei-overlay-stability/data/input.json`, `data/raw/bars.bin` and its
source registry are immutable local reproducibility artifacts, not TTL caches.
Retain them. The bounded signal checkpoint is one overwrite record; one5839-row
grid uses46 atomic binary chunks of at most128 rows, roughly94 MiB total.
Only derived `output/cache/` may be manually regenerated after an incompatible
design/implementation error; no raw source or original engine job is deleted.
The source/design identity rejects accidental stale reuse. Compact summary,
CSV, PNG/SVG and HTML outputs are replaceable and bounded by the declared menu.
No automatic deletion, new refresh interval or scheduler is introduced.

## Overlay preferences and derived features

Current `quantscope-position-overlay-v3:research` and `:cycle` store the three
independent boolean choices for model `ema7-sma11-wma14-v1`. First load preserves
v2 explicit choices, otherwise v1 choices with the third flag default true.
Older keys remain recoverable. The current model is explicit in active settings
and ordinary cache identities, while old saved plans without a model retain
legacy behavior. Feature WeakMaps isolate current/legacy models per bar array.

`quantscope-sma12-position-overlay-v2:research` and `:cycle` each retain one
set of three booleans, with no history or automatic expiration. Version-1
preferences retain the older two explicit choices and initialize the new gate
to true. Explicit version-2 false values override the defaults. Legacy keys
remain recoverable; storage failures are shown.
Pure indicator arrays and original cycle report signals use WeakMaps keyed by
immutable bar/snapshot identities; garbage collection bounds their lifetime.
No disk cache, raw-source deletion, new endpoint or durable queue is added.
Ordinary checkpoint/library/history identities include enabled settings;
cycle task identity excludes report-only overlay choices.

## Missed-rally research retention

Retain `research/nikkei-cycle-rallies/data/input.json` and its source registry as
reproducibility inputs, without TTL or automatic deletion. The bounded variant
checkpoint is one overwrite record; the fixed ledger outputs, summaries,
diagnostics and allocation CSV are derived and regenerable. Limit source reads
to 2048 jobs, 10000 bars, 16 MiB per result and 32 MiB for frozen inputs. No
additional production cache, server process or market-data refresh is added.

## Retired parameter-library storage

The quick-screening modules and all runtime library reads/writes have been
removed. Existing `quantscope-screening-parameters` browser records are inert;
no destructive browser-database cleanup is performed. New result-model6
identities prevent old optimizer/results/tasks from being reused as the new
six-finalist/all-family search. Historical source/research/job artifacts retain
their existing retention policy and are not relabeled or overwritten.


## Nikkei fixed-primary date-gap repair

Nikkei repair uses existing refresh cadence and canonical IndexedDB state.
There is no new expiring server cache, source-switch schedule or cleanup job.
An unresolved recent gap triggers an uncached official ten-bar tail request;
after insertion, the canonical dates themselves make repeated repair
idempotent. Holiday hints may re-probe on later normal refreshes but never
insert dates absent from official data. Existing completed OHLC stays locked.
Per-bar official OHLC source/fetched-time metadata follows the canonical bar's
retention; the small committed wire-row fixture is traceability data and is
not deleted automatically.

## Nikkei cycle close-replay update

Explicit cycle start/continue requests only five latest daily bars when full
canonical history is present. Source validation and immutable completed-bar
merging remain shared with the main workspace. Incomplete current bars remain
in canonical storage but are excluded from cycle inputs until complete.
Cached history can still restore reports and evaluation bounds. The cycle
model signature `nikkei-completed-close-v3` prevents restoration of old reports
under changed timing; optimizer checkpoints and engine protocol are unchanged.
Task signatures additionally require conflict policy
`incoming-current-signals-on-conflict-v1`. Same-model tasks with the previous
policy key migrate their signature and rebuild the report from saved winners;
screening results, frozen parameter tuples, and queue mappings are preserved.

`research/nikkei-cycle-conflicts/data/input.json` is a frozen reproducibility
artifact, not an expiring cache. Its state checkpoint is one bounded overwrite
record, and `output/` is replaceable derived data. Retain frozen inputs and raw
source hashes; no automatic deletion is authorized. If local screening caches
expire, reruns remain possible from the frozen input. No network refresh or
scheduled execution occurs in this study.
The delayed-confirmation study keeps its own bounded `data/delayed-state.json`
checkpoint and replaceable `output/delayed-*.json` summaries under the same
retention policy. Its implementation is not part of product execution.

QuantScope uses HTTP caching, one page-memory canonical series, and
device-local IndexedDB stores for canonical history, provider snapshots,
references, fingerprints, and source health. It has no server-side market-data
disk cache or scheduled cleanup job.

## HTTP behavior

### History

`/api/market?mode=history` uses the default upstream request cache and returns:

```text
Cache-Control: public, max-age=3600, stale-while-revalidate=86400
CDN-Cache-Control: public, max-age=3600, stale-while-revalidate=86400
Cloudflare-CDN-Cache-Control: public, max-age=3600, stale-while-revalidate=86400
```

`strictProvider=1` controls provider routing but does not disable history
caching. The route key includes provider, provider symbol, asset type, interval,
and mode. Daily history begins at 2000-01-01 when the provider has coverage and
is capped at 10,000 normalized bars. Native one-minute history uses the
provider-supported recent range and is capped at 1,500 bars; it is never
resampled from another interval.

### Latest bars

`/api/market?mode=latest` passes `cache: no-store` upstream and returns
`no-store` response directives. Latest limits are clamped to 2-10 bars; the
workspace requests five. A provider may still publish a delayed or incomplete
bar even though QuantScope does not cache the response.

The caller schedules these requests only while the page is visible. Known
regular venues use five minutes until 30 minutes after close and then stop.
The visible one-minute workspace uses a one-minute minimum during the same
session boundary and refreshes only the current instrument; daily shortcut
refresh and backup/reference audits do not run from that mode.
COMEX/NYMEX proxies follow the Sunday-Friday Globex session and skip their
daily maintenance break and weekend closure; unknown venues use 15 minutes.
Focus and visibility events cannot bypass that interval. A primary
failure immediately tries backups, and only a complete-chain failure invokes
15/30/60-minute backoff. This scheduling is request control, not HTTP caching.

### Search and audits

`/api/search` is fresh for 30 seconds and stale-while-revalidate for 120
seconds. Backup audits use strict provider routing. An expected upstream audit
failure is returned as an error payload without a browser resource error, then
recorded in source health; primary requests retain normal failure status.

## Canonical IndexedDB

`lib/market/canonical-cache.ts` owns
`quantscope-canonical-market` with separate stores:

- `canonicalSeries`: canonical key, interval, series, fingerprint, write time;
- `sourceSnapshots`: provider/mode/date-isolated normalized source snapshots;
- `referenceSnapshots`: close-only reference observations;
- `sourceHealth`: lifetime attempts/success/failure, bounded 31-day individual
  attempts, rolling 7/30-day availability inputs, latency, safe error,
  persistent demotion time, and quality.

Daily source health uses the canonical instrument key. One-minute source
health uses a separate `canonical-key:1m` namespace so a short-lived minute
endpoint failure cannot demote the daily source. The health error value is a safe classification rather than an upstream
response body. Credential-invalid/expired, access-denied, quota-limited,
not-configured, and generic upstream states remain distinct.

Automatic effective-source selection requires enough recent observations.
Configured-primary degradation is triggered by three latest consecutive
failures or at least five 7-day attempts below 80%. A candidate backup needs at
least three 7-day and five 30-day attempts, at least 95% and 90% availability,
and a passing price-quality snapshot. A demoted configured primary is probed no
more often than hourly and is restored only after seven elapsed days plus a
95%-healthy 7-day window. Recent samples retain 31 days (maximum 2,048);
lifetime counters remain for diagnostics.

Canonical writes require an exact profile key and current-primary source
match. Reads key by canonical instrument and interval, so a locked record from
a deliberately superseded primary may render before the new-primary refresh
completes. Completed OHLC cannot be overwritten. A refresh from the same source
may enrich a cached zero-volume date with a newly published positive value
without changing any locked price field. One recent isolated gap triggers at
most one full-history repair attempt per browser session. Provider audits write
only their provider-specific store. Every stored series or reference carries a
SHA-256 fingerprint.

The source snapshots are exact normalized provider series, not literal wire
payloads. They are same-origin device state and can be removed through browser
site-data controls. They are not D1 user records.

## Legacy migration

`lib/market/client-cache.ts` remains for older browser profiles. It previously
stored at most 32 provider/symbol/interval series. The canonical workspace may
migrate one legacy entry only when:

- it has at least 120 bars;
- its canonical instrument key matches.

A same-instrument legacy entry from a deliberately superseded primary may seed
the locked display history. It is not written as a new-primary canonical record
until a successful current-primary response is merged.

## Page-memory merge

`mergeCanonicalMarketSeries` accepts new data only from the configured primary
with matching canonical identity and interval. Existing locked history may
have been created under a prior deliberate primary assignment.

- Completed existing dates are immutable.
- The existing final date may be replaced only when its stored status was not
  `complete`.
- Newer preferred-source dates may be appended.
- A declared identity-verified or overlap-validated backup may add missing or
  newer dates and replace only an unconfirmed final date. It never rewrites a
  confirmed date.
- Rejected backups and incompatible adjustment modes never enter chart OHLC.
- Reapplying the same primary response is idempotent.

On preferred-primary failure, the page retains the canonical series and tries
configured backups sequentially. The first promotable backup may extend the
locked series; otherwise a same-key, non-stale, price-plausible temporary quote
may be shown. A validated current-session quote is merged only into the active
in-memory view as an unconfirmed bar. It is never written to canonical storage;
the retained canonical base is used again on the next refresh. The current
session also retains the newest accepted temporary quote and reapplies it when
a later refresh yields no valid replacement; a newer accepted quote or a
completed canonical bar supersedes it. Inactive shortcut refreshes use the same
separate canonical/display result and keep temporary quotes only in page
memory. Switching instruments reads a different canonical key and never
aliases unrelated data.

## Retention

- HTTP response retention follows the directives above.
- IndexedDB canonical/source/reference/health records currently have no
  time-based cleanup job.
- Committed `data/raw/` files are parser and incident fixtures, not runtime
  cache.
- D1 saved backtests, their latest 128-session return and bounded five-event
  rank/not-ranked history, and screening archives are durable user/provenance
  data, not market caches. History is capped in application code rather than
  expired by a cleanup job.
- Screening target, indicator, and order caches exist only for one Worker run
  and are discarded with that Worker.
- `quantscope-screening-checkpoint` keeps one overwrite-in-place optimizer
  checkpoint per instrument/interval namespace. A matching interrupted run
  resumes it; successful completion deletes it, and a changed request replaces
  it on the next checkpoint write. It contains compact optimizer state, not raw
  source data or display equity/trade arrays.
- Stage completion waits for the checkpoint transaction before replacing the
  Worker. The next Worker reads the same record and successful end-to-end
  validation removes it.
- Local screening defaults to `data/state/screening-engine/<job-id>/`. The
  compact request metadata and typed `bars.bin` are written once,
  `checkpoint.bin` is atomically replaced,
  and `result.json` is compact. A successful child removes its checkpoint.
  Incomplete and completed job directories expire after seven days during the
  next coordinator submission. This state is reproducible cache/continuation
  data and is excluded from Git.
- Screening result model version6 includes six execution finalists per family
  and100% eligible-family participation. A changed result-model signature cannot resume an older checkpoint or
  restore an older latest-result cache into the new search domain.
- Strategy-cycle validation may pre-submit up to its bounded 2048 units to this
  same directory. The coordinator executes an adaptively bounded child pool; queued
  requests reference one immutable batch-scoped columnar bar file plus their
  exact prefix count instead of duplicating one `bars.bin` per unit. Same-
  decision jobs share one entry-filter derivation file. Active queued/running
  references protect the batch directory from cleanup; after completion it
  follows the existing seven-day retention. Explicit Pause cancels computation
  but keeps reproducible requests/checkpoints for deterministic Continue. An
  atomic batch `queue.json` restores unfinished jobs after relay restart, while
  per-job cancellation markers keep paused work dormant until resubmission.
- `checkpoint/manifest.json` atomically commits separately serialized metadata,
  finalist, entry-filter, pair, triple, higher-order, and result sections.
  Windows rename locks receive bounded retries and a recoverable old-manifest
  backup swap; startup may read a surviving temporary or backup generation.
  Superseded generations are removed after the manifest swap. `derived.bin`
  retains request-fingerprinted entry-filter eligibility arrays.

- `lib/analysis/screening-result-cache.ts` keeps exactly one device-local
  IndexedDB record containing the latest completed full screening result. It is
  restored only for the same canonical instrument and interval, cleared when a
  replacement run starts, and overwritten when that run completes. Browser
  site-data controls can remove it.

Future retention limits must be based on measured browser storage use and must
not silently delete the only canonical copy.
