# Technical Research

## 2026-12-13 Plan B adoption

The user selected 10% for the five-session realized-volatility warning.
Apply the tested episode weight at the published target boundary. Changing
the reference warning itself could also resize a new warning during a
blocked recovery. Keep the archived 40% reference and timers independent.
Use the existing 300-case fusion grid with the new weight, including
individual input omissions, rule removals and combined pruning. The
results below remain retrospective. No cycle rule or feed change.

The [300-case check](../research/nikkei-recovery/plan-b.json) reproduced
1140.97% cumulative return and 20.56% drawdown. Omitting RSI recovery
increased Sharpe but worsened drawdown to 21.57%. Two neighboring thresholds
also improved historical Sharpe. Keep them unchanged to isolate sizing.

## 2026-12-13 Ordered validation of weight candidates

Freeze the prior weights export and test the 10% realized-volatility
warning first. Compare an output-only zero weight with a stricter
re-entry policy that preserves the original 100% recovery requirement.
Contrast cycle tier mapping with a change to the actual two-leg plan.
Measure their overlap and the sensitivity to leaving out calendar years,
fees, warning cutoffs and execution timing. Annual clustering matters
with sparse events. These are retrospective tests on previously inspected
history. See [Bailey et al.](https://scholarworks.wmich.edu/math_pubs/42/)
and [CFA historical simulation](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/backtesting-and-simulation).

The [ordered validation](../research/nikkei-recovery/README.md) replicates
10% and favors the existing recovery schedule for a flat alternative.
Both rely heavily on three calendar years. Lowering the two-leg core
to 10% duplicates the 30% to 10% output change on this saved account.
Monitor these exposures separately. Production settings remain frozen.

## 2026-12-13 Weight experiments

Outcome recorded in [the research report](../research/nikkei-recovery/README.md).
780 grid jobs and nine local boundary checks favor testing lower exposure
during realized-volatility warnings and smaller two-leg core allocations.
Entry confidence weighting did not improve both return and Sharpe. The
trend advantage disappears when the 2008, 2009 and 2026 changes are removed.
Cycle changes did not affect the last 500 sessions. No production adoption.

Compare reweighting the saved cycle strategy legs with scaling the exposure
of confirmed entries. The first preserves the saved selection process but
can change two-bar direction and overlay state. The second leaves the model
state intact and sizes a separate execution ledger. V5 has no global linear
score. Compare fixed and trigger-specific warning sizes with weighted entry
confidence. Freeze selections, vary only sizing, and evaluate chronological
folds, turnover, concentration and fees. Favor simple stable neighborhoods
over the largest historical return. See [Bailey et al.](https://scholarworks.wmich.edu/math_pubs/42/)
on repeated trials and [CFA Institute](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/backtesting-and-simulation)
on backtesting. These diagnostics reuse data studied previously and cannot
replace prospective observation.

## 2026-12-13 V5-Opt fusion design

The pre-integration grid completed 300 comparisons. The linked
[fusion report](../research/nikkei-recovery/fusion.json) separates the five
direct joint holds from the 15 follow-on warning dates where the earlier
output-only approach bought 40% from flat. Use the published ceiling.
The resulting Sharpe was 0.968 at 20.56% drawdown. Removing RSI recovery
raised drawdown to 21.72%. The effect of joint stress is concentrated in
two historical intervals. The policy has limited independent validation.

Use the existing weekly branch and shared prior-observation risk mask. The
earlier [joint-risk study](../research/nikkei-recovery/README.md) identified
limited historical support. Retain the thresholds selected by the user
and evaluate their neighbors separately. The previous execution-only veto
can leave the model's ceiling at 100 while the published exposure remains
zero. A subsequent bar inside the neutral band could then admit an increase
or a 40 warning could open a position. Prefer parallel holds against the
last published target. Compare both paths before adoption. Apply the upper
filter only to weekly recovery, preserving independent VIX and RSI paths.
Do not change cycle rules or feed parameters. Use the sources and simulation
conventions of the historical conflict and recovery study below.

## 2026-12-13 Historical quote conflicts and delayed recovery

The [index publisher](https://indexes.nikkei.co.jp/en/nkave/index/profile?idx=nk225)
is already the completed-history verifier. Increasing the 32-session floor is
simple but any fixed window eventually loses a disputed quote. Compare the
saved overlap at published precision and extend the same official request's
review back to the earliest conflict. This costs a bounded linear scan per
account and must stop if the official series cannot cover the disputed suffix.
Keep the separate same-day Yahoo policy and task digest checks.

Compare the existing [SKEW](https://www.cboe.com/us/indices/dashboard/skew/)
or [VVIX](https://www.cboe.com/us/indices/dashboard/vvix/) plus investment-grade
credit mask with a check of the original recovery trigger. A broad exposure
cap affects existing holdings. A delayed-entry veto has less reach but far
fewer independent observations. Compare both and their intersections with
prior observations only, next-open execution and fixed subperiods following
[CFA historical simulation guidance](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/backtesting-and-simulation).
Treat all comparisons as exploratory and keep the production model frozen.

## 2026-12-13 Nikkei recovery study design

Outcome recorded after 300 fixed-history experiments in research/nikkei-recovery.
The weekly overextension condition improved compounded return from 980.07% to
1021.04% but changed only five effective sessions in four intervals. Omitting
ATR from that condition matched it. Removing the day-direction condition
instead reduced recent drawdown to 6.70% from 9.94% but lost its full-history
advantage without the best interval. Forward selection of the weekly filter
plus a five-session execution cap tied in 2016-2021 and underperformed from
2022 onward. Keep V5-Opt unchanged. The earlier stale-risk study's C1 held
down return but raised Sharpe from 0.911 to 0.936 in that study's own ledger.

Two reproducible approaches share saved winners and preserve their two-bar execution.
Packed worker bars and the portable task are convenient but omit optional per-bar
provenance and may predate volume repairs. Prefer a read-only snapshot of the
validated account, latest task, canonical series and auxiliary inputs from one
offline copy of the application origin. Verify the exact task digest separately
from numeric equality. Never transfer a calendar between histories silently.
See [IndexedDB transaction modes](https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/transaction).

Compare hard expiry of delayed recoveries with short staged exposure. Expiry
limits old signals but can miss rebounds. Staging keeps partial participation
at the cost of turnover. Test weekly confirmation with price, credit and
volatility conditions separately and jointly. Compare fixed chronological
subperiods, forward selection and cost stress with identical next-open fills.
Volatility scaling is a research motivation, not evidence of Nikkei performance.
See [CFA Institute](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/backtesting-and-simulation)
and [Moreira and Muir](https://www.nber.org/papers/w22208).
No production promotion on retrospective ranking alone.

## 2026-12-02 Institutional positioning and flow for Nikkei Cycle Validation

Compared two publicly available approaches with the already-tested spot,
volatility and credit families. The CFTC TFF series observes leveraged-money
net futures positions as a share of open interest. The MoF series observes
four-week nonresident inward equity and investment-fund net flow divided by
gross purchases plus sales. Positioning tests crowding, while flow measures
executed cross-border activity and has broader market coverage. Both publish
weekly and are potentially stale for a daily close action. JPX investor-type
Nikkei futures flows are closer to the instrument but need a consistently
parsed archive with dated publications. CME JPY CVOL options asymmetry is a
separate risk-pricing candidate requiring verified historical availability.

Test negative readings in the lowest fifth of the previous 52 weekly
observations. Compare CFTC short crowding with and without at least 1.25%
five-session USD/JPY depreciation using prior source dates for spot.
Compare that with USD/JPY alone, MoF net selling, and a combined gate.
Replay increase blocks and a 50% cap with native execution costs and
fourfold cost stress. Keep v18 hard exits and screening selections fixed.
CFTC and MoF observation dates use 8/14 calendar-day availability proxies,
then 15/21 for sensitivity. Exclude known unusually delayed CFTC observations
in 2018-2019, 2023 and 2025. Current historical releases may contain revisions,
so these are exploratory point-in-time approximations.

CFTC crowding plus yen appreciation at the increase gate reached +520.18%
versus +511.47%, with unchanged 8.61% drawdown and three exposure episodes.
The longer lag yielded +513.41%. Varying the spot threshold between 1% and
1.5% still relied on the same three episodes. No improvement occurred in
the last 500, 250 or 128 sessions. The MoF worst-fifth increase gate yielded
+387.95%, and USD/JPY standalone +490.12%. Retain the joint CFTC signal for
observation and require full native rule ablation and combination testing
before any integration. Run `python research/nikkei-institutional-flows/fetch.py`
then `node --import tsx research/nikkei-institutional-flows/evaluate.ts`.
The bounded weekly snapshots are reused on normal reruns. Explicit refresh
replaces the saved raw snapshots and processed output atomically by file,
so the short research run needs no job checkpoint.

## 2026-12-02 Nikkei RSI versus price speed

The Cycle Validation follow-up uses the completed local-mirror 10-session
account from 2018-08-10 through 2026-12-02. It compares holding v18's output
constant with delaying entry, delaying entries and adds, deferring ordinary
reductions, and a combined candidate. Each simulation uses the native
fill and position-sizing function at the Nikkei close with the account's
original commission and slippage. The base path reproduces the saved
return and fill count exactly. Mark-to-market drawdown uses exact daily
account equity including fills and costs.

The 5-session, equal-speed threshold deferral changed exposure on 15
sessions across six episodes from the full account. Its +537.64% return
versus +511.47% for v18 was concentrated in the later period. The
2018-2021 return fell from +87.97% to +87.57%. The same intervention raised
last-500/250/128 returns from +108.25%/+50.71%/+7.12% to
+111.31%/+52.93%/+8.69% by changing only one late session. A 25% lead
requirement kept two losing episodes with +499.81% full return. A
single-session delay covered six decision dates and returned +548.75%.
The return and sensitivity evidence is exploratory, because the candidate
does not feed actual executions back to the native stop and recovery state.
Keep the indicator available for reviewing an ordinary reduction near a
fast price decline. Run the complete native state-machine ablation and
combination study before any strategy adoption.

For direct leadership rather than terciles, compare normalized absolute
speeds at a ratio threshold of 1 within each common direction. Repeat with
a 25% lead required and exclude similar-speed observations from the spread
in that check. For falling events, positive forward returns mean rebounds.
Use absolute price move quintiles for common support and include the prior
normalization scale as an additional control. On the 2022-2026 holdout,
the 20-session matched RSI-led minus price-led spread after declines was
-2.24 percentage points (95% interval -3.77 to -0.71). Requiring a 25%
lead produced -4.27 points (-6.72 to -1.81). Price-led declines had the
larger raw 20-session rebound in four of the five holdout calendar years.
The 2007-2015 and 2016-2021 matched decline spreads had the opposite sign
and wide intervals. After common advances, the recent 10-session matched
spread was -0.75 points (-2.05 to +0.54), which widened to -2.41 points
(-4.76 to -0.07) with the 25% lead requirement. That stronger filter had
the opposite sign in 2016-2021. These results are research observations.

Compare RSI points per 1% of price appreciation with the same ratio after
dividing each speed by its own previous 252-session median absolute move.
The raw ratio is interpretable, but a small price return makes it unstable.
Require at least +0.5% prior return in the primary five-session specification,
freeze tercile thresholds in 2007-2015, and vary the RSI period, speed window,
and denominator floor for sensitivity. The result is an event study, with
returns measured from the next open to the horizon close before costs.

Use the 2016-2021 validation and 2022-2026 holdout periods without updating
the thresholds. Adjust high-minus-low spreads for starting price momentum,
signal-day RSI, 20-session realized volatility, and distance from SMA200.
The common-support check adds development price-gain quintiles and drops
quintiles with fewer than eight observations per comparison group. Use
20-session Newey-West standard errors on the trading calendar for overlapping
forward outcomes. Sensitivity specifications overlap and their nominal tests
are exploratory.

The normalized 10-session high-minus-low matched holdout spread was -2.14
percentage points (95% interval -3.96 to -0.32). At 20 sessions it was -2.28
(-4.58 to +0.02). The same matched comparisons were close to zero in
2016-2021. A high ratio is a candidate medium-horizon weakness marker in the
recent sample, with no evidence of a stable standalone entry or exit rule.

Source checks, thresholds, forward return distributions, split-level spreads,
and a plot live under `research/rsi-price-speed/`. The finite study downloads
one bounded raw snapshot when absent or explicitly refreshed. Reruns reuse
the cached snapshot and atomically replace processed files, with no need for
a job checkpoint. See [official RSI calculation](https://www.tradingview.com/support/solutions/43000502338-relative-strength-index-rsi/)
and [Nikkei historical data](https://indexes.nikkei.co.jp/en/nkave/archives/data).

## 2026-12-02 Nikkei cycle close verification

After the 2026-11-12 close mismatch, two options were evaluated. Rechecking only
the two latest primary rows minimizes requests, but fails when the same feed
repeats a stale value. A strict request for the existing Nikkei Indexes CSV
provides independent daily OHLC and can verify a bounded tail; publication
must wait if the official feed has no confirmed session. Use the official CSV
for the latest 32 completed sessions and all sessions since the oldest
selected account anchor when the gap is longer. Keep the primary volume and
existing strategy rules. See `DATA_SOURCES.md` for the endpoint and access record.

## 2026-11-23 (PM): 100-Indicator X-KOL Nikkei Study (Trend Analysis V5-Opt & Cycle Validation v17)

Following the multi-batch factor screening pattern in the sibling `GOLD` project, an isolated study in `research/nikkei-100-indicators/` traced 100 Nikkei 225 indicators across 8 X (Twitter) KOL / Japanese equity chart categories (`1_Macro_FX_Carry` 15, `2_Global_Tech_CrossAsset` 14, `3_Japan_Breadth_NT_Flow` 12, `4_Volatility_Credit` 13, `5_Trend_MA_Systems` 14, `6_Momentum_Oscillators` 12, `7_Regime_PriceAction` 12, `8_Calendar_Anomalies` 8) and backtested every indicator causally (strictly prior-day `obs_date < N225_date` for US/FX/global series) against both **Trend Analysis (`V5-Opt`)** (`818.18%` total, `12.56%` CAGR, `-26.18%` MaxDD, `0.480` Calmar over `2007-07-20..2026-11-17`, 5 bp) and **Cycle Validation (`v17` / `SmaPositionOverlay`)** (`sma-cross+v17`: `7.97%` CAGR / `-38.79%` MaxDD / `0.205` Calmar; `roc-momentum+v17`: `5.37%` CAGR / `-53.70%` MaxDD / `0.100` Calmar):

- **Trend Analysis (`V5-Opt`)**: Only 4/100 indicators improved `V5-Opt` Calmar (`vol_vix_spike_cap` `+0.036` to `0.516` Calmar / `-23.26%` DD; `xasset_copper_gold_up` `+0.018` to `0.498` Calmar / `-18.07%` DD; `xasset_kospi_above_sma50` `+0.018` to `0.498` Calmar / `-20.06%` DD; `reg_bias25_not_overheat` `+0.005` to `0.485` Calmar). Naive technical/MA/oscillator filters (`Close > SMA20`, `RSI14 > 50`, `Donchian20`) degraded `V5-Opt` Calmar by `-0.20` to `-0.22` due to whipsaw de-risking inside `V5-Opt`'s already-calibrated regime bands.
- **Cycle Validation (`v17`)**: Macro/FX carry (`9/15` positive, avg `+0.011` ΔCalmar) and Japan breadth/NT-ratio/flow (`8/12` positive, avg `+0.008` ΔCalmar) consistently improved `v17` entry gating: `jp_jgb10y_no_spike` (`+0.213` trend ΔCalmar / `+0.123` avg, `2021-2026`), `jp_nt_ratio_roc20_pos` (`+0.076` avg ΔCalmar, `2009-2026`), `macro_us10y_below_sma60` (`+0.053` avg ΔCalmar), `jp_nt_ratio_above_sma20` (`+0.043` avg ΔCalmar), `fx_eurjpy_above_sma50` (`+0.030`), `jp_ewj_above_sma50` (`+0.030`), `xasset_copper_gold_up` (`+0.027`, #1 joint winner across both Trend + Cycle with `+0.045` joint ΔCalmar).
- **Contrarian / Anti-Myth findings**: Naive Nikkei VI ceilings (`vol_nikkei_vi_below_24`, `vol_vi_vix_spread_calm`) and `jp_breadth_above_50` hurt both `V5-Opt` (`-0.71` to `-1.03` ΔCalmar) and `v17` (`-0.17` to `-0.37` ΔCalmar) because elevated VI and washed-out breadth mark contrarian recovery zones rather than sell signals. Full tables are in `research/nikkei-100-indicators/output/RESULTS.md`; no production rules were changed.
- **Subperiod OOS (`2007/2009–2015` vs `2016–2026`) & `HYG/IEF` Orthogonality Check**:
  - `xasset_copper_gold_up` failed subperiod stability and `HYG/IEF` orthogonality: `V5-Opt` 20d spread flipped from `+1.635%` (P1) to `-0.244%` (P2), risk-off Jaccard overlap with `HYG/IEF` is `43.9%` (`φ = 0.337`), pure orthogonal `V5-Opt` Cap-40 dropped Calmar `0.480 -> 0.453` (`-0.027`), and Cycle `v17` flipped from `+0.040` (P1) to `-0.049` (P2). **Rejected.**
  - `jp_nt_ratio_roc20_pos` failed `V5-Opt` (`-0.340` P1 / `-0.081` P2, orthogonal `-0.116`), passed single-strategy `v17` in both subperiods (`P1: +0.034`, `P2: +0.096`), **but failed the 10-day rolling full-grid `v17` comparison** (`40,087` candidates across `2,774` decision dates `2009-02-03..2026-11-17` in `rolling_10d_nt_comparison.ts` -> `rolling_10d_nt_comparison.json`): Full sample CAGR dropped `6.25% -> 4.59%` (`-1.66%`), MaxDD worsened `-42.38% -> -45.85%` (`-3.47%`), Calmar dropped `0.147 -> 0.100` (`-0.047`), driven by `P2 (2016–2026)` collapsing from `8.14% -> 2.65%` CAGR (`-0.161` Calmar) when blocking TOPIX/value-led rallies. **Rejected; no new indicator promoted to production.**
- **20-Year MOF JGB 10Y Deep-Dive (`1986-07-05 .. 2026-11-19`, `9,982` rows in `study_jgb10y_20y.py` & `eval_jgb_v17.ts`)**:
  - `jgb10y_no_spike_15bp` (`20d chg < +15bp`) failed `V5-Opt` across the full 20-year window (`-0.017` ΔCalmar, `20d` spread `-1.065%`) and hurt `V5-Opt` during `2021–2026` (`-0.103` ΔCalmar). On Cycle `v17`, it had `0.000` impact during `2007–2015` and `2016–2020` (virtually dormant under ZIRP/YCC), with all `+0.124` avg ΔCalmar concentrated solely in `2021–2026` (`Exit-YCC`). `jgb10y_below_sma60` improved `v17` full-sample avg ΔCalmar (`+0.045`) but passed only `23.5%` of sessions in `2021–2026` (`-0.121` on `roc-momentum`) and degraded `V5-Opt` (`-0.170`). **Kept as an informational Trend Analysis observation panel only; no production rule change.**

## 2026-11-23 V5-Opt 0%->40% breakdown ablation, non-blocking risk hydration, and portable cycle state

1. **V5-Opt transition matrix and `BIAS200 < -6%` ablation (`2007-07-20..2026-11-19`, 6,583 daily bars)**:
   - In `buildV5OptReferenceContext`, `0% -> 40%` never occurs (`0` times) because `elevated` requires `target > 40`. However, when `buildV5OptContext` overlaid the symmetric `BIAS200 ∈ [-6%, +6%]` increase cap, breaking downward below `BIAS200 < -6%` while the reference state machine had stepped down from `100%` to `40%` (`elevated` / `vix-spike`) caused a passive `0% -> 40%` increase on a falling breakdown day (`2010-06-29`, `2018-12-20`, `2019-06-03`, and `2026-11-20` when `VIX = 28.44` and `BIAS200 < -6%`).
   - Removing the `40%` tier completely degrades performance: mapping `40% -> 100%` worsens maximum drawdown from `26.70%` to `41.38%` (Calmar `0.46 -> 0.29`, True LBO `801.9% -> 726.5%`), while mapping `40% -> 0%` underperforms the 3-tier model across all three post-2012 subperiods (`2013-2017`, `2018-2021`, `2022-2026`), under 10 bp / 20 bp transaction costs, and under True LBO (`794.0%` vs `801.9%`) due to `25%` higher turnover across the `77.8%` (`42/54`) of yellow episodes that recover directly to `100%`.
   - Across seven `BIAS200 < -6%` handling policies, blocking `100%` recovery signals below `-6%` (requiring `close > SMA20`, delaying 1 day on crossover, or blocking `normal-recovery`) reduces net return from `819.7%` to `458.1%..598.4%` because V-shaped pullbacks in confirmed weekly uptrends briefly pierce `-6%` for a single session before rebounding back inside `[-6%, +6%]`. By contrast, prohibiting only `0% -> 40%` warning-tier increases (`row.target === 40 && cap === 0`) eliminates all historical and `2026-11-20` Red-to-Yellow anomalies, preserves all 35 oversold `-> 100%` recoveries, reduces maximum drawdown from `26.70%` to `26.18%`, improves Calmar (`0.46 -> 0.47`), reduces switches (`169 -> 164`), and improves 20 bp net return (`665.4%` vs `664.9%`).
2. **Startup latency and chart rendering optimization**:
   - `/api/trend-auxiliary` previously awaited live Cboe VIX (8 s timeout) and Yahoo `HYG`/`IEF` (12 s timeout) requests on cold start before returning `auxiliary`, delaying the `V5-Opt` Red/Yellow/Green chart regions on Research, Cycle Validation, and Trend Analysis. Hydrating immediately from the verified seed and local D1 `trend_risk_cache` while running upstream refresh asynchronously in the background (plus client `localStorage` risk caching in `WorkspaceMarketProvider`) reduces initial `V5-Opt` region rendering latency to near-zero.
   - Separating `PriceChart` static series/indicator/strategy/quantile memoization (`baseChart`) from `activeZoomWindow` and `contextAreas`, preserving confirmed `MarketSeries` reference identity in `completedContextSeries`, memoizing `buildV5OptContext` by input signature, and removing per-bar `Date.UTC` allocations in `buildContextQuantiles` eliminate redundant 6,583-bar indicator recomputations during startup, tab switches, and zoom/pan interactions.
3. **Rule-locked decision date screening-skip acceleration (`SmaPositionOverlay` v17)**:
   - Exhaustive state-invariance audit across all 16,489 rule-locked `(bar, state)` pairs on the 6,583-bar Nikkei history confirmed 0 mismatches in post-bar allocation and every internal state field (`pending`, `entryIndex`, `entryClose`, `flatStart`, `lastSupplement`, `recoveryTarget`, `stoppedAt`, `blockedUntil`, `lastRiskExitReason`, `rangeEpisode`) across all 6 possible signal branches (`none`, `neutral`, `increase 1.0`, `increase 0.6`, `reduce 0.4`, `reduce 0`) under 4 pre-screen conditions:
     - Flat (`previousCloseAllocation == 0`, `allocation == 0`, `pending == null`) during post-stop cooldown without an eligible day 4-5 bullish engulfing (`"stop-wait"`).
     - Flat (`previousCloseAllocation == 0`, `allocation == 0`, `pending == null`) with declining `WMA7` (`!entryAllowed`) and neither bullish engulfing nor recovery (`"wma-gate"`).
     - Invested (`previousCloseAllocation > 0`, `allocation > 0`) within 1..5 sessions of entry with cumulative close loss `>= 4%` (`"early-stop"`).
     - Invested (`previousCloseAllocation > 0`, `allocation > 0`) with `close < EMA7` and daily drop `>= 2 * prevATR14` (`"atr-shock"`).
   - Across five full 2,000-session (1,287 scheduled decision days) chronological trials, skipping rule-locked decision dates skips `256..270` out of `1,287` screens (`19.9%..21.0%` of all screening days) while producing 100.0000% identical total return, rebalance fills, and checkpoints. In daily continuation (`继续验证`), any new completed session that is a non-decision strong-trend day or a rule-locked decision day resolves immediately (<50 ms) without launching the local screening engine.

## 2026-11-21 Nikkei ten-session continuation and parameter coverage

Read a temporary copy of the loopback application's confirmed IndexedDB account
`index:N225:1d:10`, revision 18. Its 1,301 dated plans from 2018-08-10 through
2026-11-19 contain 2,494 strategy legs and 1,006 distinct current-grid tuples.
All 54 active daily strategies and all 35 registered primary indicator IDs appear.
The ordered snapshot SHA-256 is
`3137972acc7d39d053bd4e5a3120097736c187d4d01745b5e648160b88ab4896`.
Count every populated plan slot. Exclude provisional candidates, prior report
backups and duplicate submissions. Primary indicator IDs are registry labels.

The first 879 dates end in 2023. Even keeping every parameter for strategies
with zero training wins, retaining only previously winning tuples excludes the
original plan on 230 of the next 422 dates. Recombining individually observed
axis values still excludes 79 plans. Seven strategies first appear after the split.
These are plan coverage counts. They do not measure investment performance.

The selected rule requires 30 winning dates per strategy, includes the default
and the observed minimum through maximum on each axis, and pads both ends by
the larger of two grid steps or 25% of the original step count rounded up.
All intermediate values remain eligible. With the full calibration account
this changes four grids, removing 818 of 40,087 tuples before volume exclusions.
Apply the frozen bounds only after calibration ends to Nikkei daily ten-session
total-return cycle searches with a six-strategy ceiling. Use a compact versioned
selector in job and checkpoint identities. Winner eligibility does not guarantee
the same finalist pools or future winner.

An isolated current-model run on the 6,583-bar 2026-11-19 prefix with a ten-day
scoring window evaluated 1,400,049 candidates in 432.60 s. The single stage
took 70.20 s, pair discovery 271.27 s and pair allocation 69.78 s. Historical
model-7 request/result timestamps span 4.6 to 12.6 minutes across eight saved
jobs and include queuing or retries. The isolated run constructs 30 checkpoint
callbacks but excludes disk writes, child rotation, market refresh and browser
rendering. Digest plus 2,000-session scheduling took 44 ms on this prefix.

The pair timeline can start after a prior core-inactive close. Its closed gate
and empty tactical layer determine the next transition for either tactical mode.
Keep the requested predecessor and its intrabar fills. A volatility cap alone
does not reset the two-leg gate. Fall back to the entire prefix when there is
no reset. A matched 723-evaluation search with actual bars, close and stop-order
strategies produced identical full output digests with 10- and 128-session scoring
windows. Timings were 2.52 to 0.34 s and 2.45 to 0.33 s, respectively. These
are bounded two-leg experiments. Native threads would add pool and deterministic
reduction costs while leaving repeated prefix replays in place.

A chronological check calibrated through 2023 retains the original winner
on 419 of the next 422 dates with the padded rule. The three misses are
2024-12-20, 2026-01-16 and 2026-02-18. On the full calibration account,
all 1,006 distinct winning strategy tuples remain eligible.

The same isolated screening input took 90.79 s with the exact replay
optimization and full grid. All 1,400,049 candidates and the complete output
digest matched the baseline. Pair discovery took 2.47 s and allocation
0.57 s. Forcing the profile on that input for measurement took 89.14 s,
evaluated 1,399,231 candidates and returned the same winning plan. This
measurement excludes storage, browser rendering and market refresh.

Use `research/cycle-continuation-performance/` for offline export, coverage
and profiling. Keep private account exports and temporary profile copies local.
Profiling and concurrency references accessed 2026-11-21:
[Node Inspector](https://nodejs.org/api/inspector.html#cpu-profiler) and
[Node worker threads](https://nodejs.org/api/worker_threads.html).

## 2026-11-19 Cycle v17 and V5-Opt ablation and leave-best-episode-out validation

Evaluated Cycle Validation (`2018-08-09..2026-10-26`, 2,000 sessions, 10-day
rolling window preserved) and Trend Analysis (`V5-Opt`, `2007-07-20..2026-11-05`,
4,715 daily bars) using full counterfactual path replay (True Leave-Best-Episode-Out,
where removing the single strongest episode also removes its downstream compounding
and state shifts), next-open execution sensitivity, and 20 bp per-side transaction
cost stress tests:

1. **Cycle Validation**:
   - Archived `v16` improved headline return (`444.56% -> 461.66%`) solely via one
     historical date (`2022-10-07`); under True LBO its return (`442.92%`) falls
     below `v15` (`444.56%`).
   - Removing `v16`'s 3-condition weak-first-entry gate, removing the flat `rebound`
     supplemental branch (`0%` post-stop win rate in cycle mode), and reverting from
     dynamic holding-day bearish rescreening (`1,425` screens) to the regular
     screening calendar (`1,293` screens) yields `495.05%` net return (`v17`),
     True LBO `478.69%`, maximum drawdown `8.84%`, Sharpe `1.64`, Calmar `2.85`,
     next-open execution return `502.49%`, and 20 bp cost stress return `398.51%`.
2. **Trend Analysis (`V5-Opt`)**:
   - Removing the seven-condition `severe` 0%-allocation branch while retaining
     `atr-shock`, `vix-spike`, `realized-volatility`, `elevated`, and the
     `BIAS200 ±6%` increase cap improves 19-year net return from `735.5%` to
     `819.7%` (True LBO `801.9%`, winning 9 of 11 divergent episodes and improving
     every 5-year subperiod: `2007-2012`, `2012-2017`, `2017-2022`, `2022-2026`).
   - Adding a stale-VIX guard (`currentVix !== null || !below20` on the weekly-up
     branch of `normal-recovery`) prevents expired VIX snapshots (`vix === null`)
     from prematurely restoring 100% target allocation while price remains below
     SMA20 (fixing the `2026-11-13` transition when VIX expired past 7 calendar days).

## 2026-11-18 SMA200 rule adoption

The user selected two independently researched rules. Cycle validation uses
v16 to skip only an ordinary first entry when the three SMA200 and SMA20
conditions agree. The prior retrospective gain was concentrated in one 2022
entry, and the fixed-winner upgrade can have a different result than the
dynamic-calendar research study. The symmetric 6% V5-Opt limiter preserves
all reductions and uses the original 0/40/100 state machine independently.
The limited and reference paths remain separately available for comparison.
See the sibling PE cycle entry and asymmetric threshold reports for the frozen
inputs, tested alternatives, and measured outcomes.

## 2026-11-16 Allocation backgrounds at the chart edge

Date-based MarkArea endpoints sit at candle centers and collapse when an
interval starts on the latest date. A custom series can use each candle's
category width to fill every covered session. Its dimensions can be excluded
from axis extent and data zoom filtering, so an interval crossing the zoom
window can be clipped to the plot without losing the interval. This
projection is shared by all three charts.
[Apache ECharts custom series options](https://github.com/apache/echarts-doc/blob/master/en/option/series/custom.md)

## 2026-11-16 shared V5-Opt visualization

Compared embedding the report and porting its risk replay. Embedding would
preserve the frozen chart and its benchmark statistics, but would create a
second price history and could not consistently replace the research and cycle
backgrounds. The native replay uses the existing price and auxiliary
boundaries and shares one set of states across all three views.
[ECharts step lines](https://echarts.apache.org/handbook/en/how-to/chart-types/line/step-line/)
can show the next-open allocation transition without interpolating an
intermediate position. The
[Cboe VIX history](https://www.cboe.com/tradable_products/vix/vix_historical_data)
describes the US daily closing series; the port uses the report's existing
snapshot and strictly prior source dates, without plugging in a new provider.
The tradeoff is that snapshot coverage must be disclosed and expired VIX
values cannot support VIX-dependent signals.

## 2026-11-11 v12 entry and exit precedence

Compared a fully independent priority simulator with bounded probes of
the existing v12 Stepper. The former can express unrestricted orders but
would duplicate stop, hold, range, pending, fee, and fill semantics.
The chosen approach evaluates explicit conflicts against the same native
checkpoint and isolates the changed decision. A fixed-calendar pass
exposes the rule mechanism. A second pass recalculates holding-dependent
screening to capture later eligibility changes. All 103 cases had the
required cached winners.

TradingView's strategy documentation distinguishes order timing and
position effects. The study preserves the existing Nikkei completed-close
proxy. The multiple-testing paper motivates retaining control and
single-factor outcomes and reporting the chronologically later segment.
The frozen history has been studied repeatedly. The current November 11
account is a point-in-time mechanism check with no evaluated future return.

- [TradingView strategy documentation](https://www.tradingview.com/pine-script-docs/concepts/strategies/)
- [The Probability of Backtest Overfitting](https://escholarship.org/uc/item/4w1110bb)

## 2026-11-10 bounded parallel holding-rescreen precomputation

User requested higher CPU utilization during the running study. Compare splitting
one optimizer traversal versus computing independent future causal-prefix jobs.
The former changes checkpoint/traversal machinery and risks tie-order drift;
the latter reuses the exact existing disposable child and request identity.
Choose a5-worker speculative sidecar plus the unchanged sequential main child.
This uses the existing process-isolation pattern,no new library or unfamiliar
framework. Current host:8logical CPUs,64GiB total,51.2GiB free before launch.

Precompute at most32future downtrend-bearish candidates,leaving current/immediate
next work to main. Do not use future results to determine past holdings. Main
still decides eligibility from actual chronological state;unused flat-date
precomputations have no economic effect. Exact-request successful results move
atomically from private staging to main only if main has not claimed the date.
Contending main directories win;stop superseded sidecar work and keep raw/state.
Main source/execution/optimizer hash and identity remain unchanged. Sample after
launch:6live children,CPU80%,5sidecar children1.7GiB total,no errors. Not a fixed
speedup claim. Low-memory checks,3GiB child/1.5GiB parent limits and owner markers
bound resources;existing checkpoint75 restarts and future-date resume remain.


## 2026-11-10 holding-dependent full-screen supplementation

User confirmed full new-winner screening on held, normally filtered downtrend
bearish dates, rather than the earlier current-winner signal diagnostic.
Compare full recomputation of all dates with reusing original-date winners and
optimizing only newly eligible dates. Selection uses causal prices, fixed costs
and an empty training account, independently of the live account. Therefore
original winners remain reusable under the same optimizer definition; verify
an original winner with a fresh full optimizer before supplementing. Choose
incremental supplementation plus a complete alternative-account replay.
Git comparison from27597c1 to checkpoint c037d4a shows no changes in strategy
definitions,indicators,optimizer/search,combination or validation modules.
Backtest changes extract the unchanged rebalance arithmetic and extend optional
overlays,which are absent in optimizer settings. Fresh original2018-08-09 full
screening reproduces the archived winning plan and relative-long choice.

Eligibility must use the alternative's actual pre-close units, not the baseline
holding mask: a new winner can change future holdings and pending requests.
Keep strong-uptrend skips unchanged. Reuse the existing Stepper, production
two-bar resolver, v11 controller, checkpoint identity and disposable child.
This is established local code, with no new framework, provider or unfamiliar
algorithm requiring online research. Frozen prices end2026-10-26. No production
adoption follows automatically from a historical return comparison.


## 2026-11-10 native three-page integration decisions

User approved replacing the display's old20/60/200-day context with the
standalone4/12/40-week/daily-node rule, and requested shared sources plus all
18 indicator tabs. Compare embedding a frozen standalone HTML versus native
React/ECharts using existing canonical daily history. The native option shares
identity/close gating, receives latest prices and uses one UI/runtime; the
frozen iframe would duplicate data and rule ownership. Choose native.

For navigation compare mounting all three complete workspaces continuously
versus existing native routes under a shared layout. Choose routes plus a
bounded shared-series provider and existing IndexedDB recovery. This avoids
keeping all charts/workers mounted; existing durable cycle jobs remain owned
by their coordinator/store. No framework/dependency/protocol migration.
Official references checked during planning:
- https://nextjs.org/docs/app/getting-started/layouts-and-pages
- https://nextjs.org/docs/app/api-reference/functions/use-pathname
- https://react.dev/reference/react/useContext
The project uses vinext, so actual routing/render/state recovery is verified
in its own runtime instead of assuming all Next-specific behavior.

Independent approved-reference comparison:6570 dates,38864 finite curve
values,max absolute difference0,state differences0. This establishes a faithful
rule port on identical prices, not a prediction or trading-return improvement.
MACD reference uses histogram without2x; trend panel divides the existing
shared indicator's2x histogram by2. The two-axis six-line overview separates
BIAS percentages from weekly mean-difference index points.


## 2026-11-10 rule-only screening skip versus hindsight neutrality

The user requested skipping only when all possible screening signals leave
fills, pending state, carried strategy and risk state unchanged. Compare a
pre-screen universal gate with same-state retrospective omission of actual
saved winners. The latter supplies evidence but cannot serve as the former:
its label depends on a result that has already been computed. No framework,
new integration or external research is needed for this local code contract.

Production always retains the selected winner even if account guards prevent
trading. That carried-plan dependency has no rule-based locking gate. Audit
1,293 frozen dates: 1,247 no fill difference, 949 full account/risk-neutral,
157 also plan-neutral, zero rule-only before-screen certified. All 157 together
preserve the observed 2,000-day path, but their 12.14% hindsight reduction is
not an achievable causal speedup. Valid normalized signal witnesses refute
full state independence on each date; they do not enumerate or rank all
possible alternative optimizer winners.

Reuse the production controller and source/code-hashed atomic replay pattern.
Retain the current trigger and do not adopt a skip rule. Any future reduction
must separately prove winner equivalence or explicitly change strategy policy.
See research/nikkei-screening-skip-audit/FINDINGS.md for category counts, date
CSV, production equality, 24 tests, prefix/restart checks and Python audit.
Frozen source ends 2026-10-26; this is not a current browser-account export.

## 2026-11-10 local downtrend signal-check alternatives (no adoption)

User requested impact evidence before changing the trigger. Compare retaining
current frozen winners and checking their signals on skipped invested downtrend
dates versus state-dependent full rescreening. The former isolates the missed
exit hypothesis without new optimizer jobs;the latter can select new winners
and changes subsequent eligibility,so this replay cannot estimate its results.
No framework,integration or unfamiliar implementation choice is introduced;
online research is unnecessary for this deterministic local diagnostic.

Within retained-winner replay compare broad holding-down checks,close-down
entry followed by uninterrupted declining closes,and bearish-body entry/run.
Keep production two-bar sequence semantics,guards,costs and actual execution.
Baseline463.09228%/128fills;respectively350.59114%/141,462.90483%/130 and
exactly unchanged. Narrow-body2 dates have only buys;close-down4 dates include
one guarded clear and one partial sale. Broad results do not support automatic
adoption. Current MA2 trigger skips94 bullish-to-bearish transitions,41 invested,
which separately conflicts with a simple sign-flip interpretation.

research/nikkei-downtrend-signal-review/FINDINGS.md records definitions,dates,
same-state attribution and limits. Actual source/code-hashed restart,12 causal
prefixes/serialized resumes and independent8000-observation Python accounting
pass. Frozen2000 dates end2026-10-26;current browser account was not exported.
No policy,shared architecture,provider or production change adopted.

## 2026-11-06 adopted BIAS-only same-close add restriction

User explicitly selected A alone,current-day effect. Adopt versioned v11 and
archive v10 rather than silently changing saved-model meaning. Reuse native
causal BIAS calculation and account replay/backup patterns;no new framework,
source or integration. Prior gate study compares BIAS,slope,AND,OR and timing.
Frozen same-close BIAS463.09% versus v10lag1458.46%,sameDD10.88% andfinal500
99.85%. Timing-sensitivity caution remains;implementation follows user choice,
not a guarantee of improved future returns. Dynamic upgrades replay the same
saved winners atomically. Research v10 source imports are pinned explicitly.

## 2026-11-06 same-day gate replacement isolation

Follow-up compares BIAS-only,slope-first-turn,AND,OR holding-add masks acting
at current Nikkei close against current BIAS lag1. An additive experiment
cannot answer replacement-condition attribution. Keep those controls separate.

Options:extend production's constructor/configuration,or isolate an experimental
derived mask in research. Selected per-instance feature/policy clone with a
strict structural assertion,retaining actual v10 range/risk execution. This
avoids adding an unadopted public API but depends on a private implementation
shape,so tests enforce native parity and unchanged shared cache/other instances.
No source/config/model-version changes. Future adoption would require a normal
production contract and complete linked verification.

See GATE_RESULTS.md:BIAS/OR tie463.09%,slope/AND tie455.65%,current458.46%;
identical final50099.85%,DD10.88%. Same-close historical advantage reverses
under next-open sensitivity. No new provider/library/framework research needed;
this is a bounded local attribution experiment on already verified formulas.

## 2026-11-06 BIAS/six-curve exposure study

Compared integrating reductions into the native v10 controller versus a
separate exposure sleeve. Integration alters entry age,cost/range protection,
stop/recovery paths; a sleeve isolates allocation on existing strategy signals
but cannot establish production state-feedback parity. Selected sleeves for
half/clear/regime attribution, native replay for add-gate/timing diagnostics.
Compare both native-increase recovery and immediate condition-clear recovery
to avoid attributing slow reentry losses to the signal alone. No adoption.

Primary first-turn and broad falling conditions are distinct. Retained six
confirmation labels only subsequent returns. Fixed historical segments,
next-open and20bps costs are sensitivities, not untouched validation. Reviewed
primary methodological reference on2026-11-06: Bailey et al., The Probability
of Backtest Overfitting,https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf.
Repeated selection weakens claims from the previously inspected final500.
See research/nikkei-bias-six-sizing/DESIGN.md and RESULTS.md for alternatives,
definitions and all15 results. No framework,provider or shared pattern changes.

## 2026-11-06 user-adopted range3 full-exit protection implementation

User explicitly selects the all-ordinary contract, including delaying original
strategy clears; no further approval gate. Add version10 and retain archived v9.
Compared deriving range from controller intents with receiving actual economic
fills: choose actual fill notifications from allocation/single backtests and
cycle ledgers, including summary-only paths. Predicted close costs or next-open
future prices would change the researched anchor or introduce lookahead.
First actual fill cost includes fee/slippage; post-entry extrema only, adds
retain, full exit resets. An inherited initial position with unknown entry
provenance has no invented range protection until a real new entry.

Capture at most one pre-request daily state; after native close, veto only an
ordinary full exit below3%, retain pending0 and holding/risk state. Early4%/ATR
bypass; native buys still cancel pending. Actual fill range and a bounded daily
snapshot serialize in model10 checkpoints; incompatible old checkpoints require
full saved-selection replay. Existing current-rule worker/atomic promotion and
one backup handle upgrades. Verify exact range3 research targets/fills458.46%,
archived v9 parity, actual costs, next-open/intrabar causality and resume before
full npm test. See new range-position-policy tests and linked architecture.
Completed verification:492 unit tests, production build,4 rendered tests and13
archived adoption/integration tests passed. Frozen458.4631387547417%/129-fill
path reproduced exactly; independent single/allocation next-open equity matches
for320 bars. This validates execution consistency on the fixed sample, not
future profitability. Final live page/health checks return200.

## 2026-11-06 range3/range10 holding and rebalance integration rerun

Compare all-ordinary exit protection with base-signal-priority protection,
holding current v9/winners/fees/timing fixed. Existing research already retained
native holding guards, but a post-native veto can override an explicit ordinary
strategy clear. New isolated research/nikkei-range-exit-integration declares
five cases and same-state native/no-original/no-pending probes, pending lineage
and full deferred-spell outcomes. Do not silently reinterpret the original rule
or sum spell price changes as portfolio PnL. Reuse production controller/ledger
and prior research engine as equality oracle; no new framework/network data.
Main baseline445.342093% and all-ordinary range3/10 must fully reproduce before
interpreting priority controls. No source newer than frozen2026-10-26 or untouched
holdout claim; no production adoption. See DESIGN.md for exact contract/bounds.

Completed:prior range3/10 targets/state/fills exactly reproduce458.46%/482.44%.
Range3's4 vetoes all override original base clears/pending, so base-priority
control equals native445.34% with133 fills. Range10 base-priority suppresses
one controller sale on2022-12-19 and ATR exits next day after2.46% further price
decline; full431.94%,unchanged133 fills. Blanket range10's128 vetoes/43 spells
include116 explicit/necessary pending base-clear attempts;5 spells lose>=4%
after early-stop age, worst entry floating loss5.30%. Reproduced headline gain
therefore depends on overriding ordinary base instructions. Do not describe it
as maintaining that priority. Partial-order undo risk is covered synthetically,
but no such cases occurred in sample. No adoption; full trace/independent audit
and actual report parity are retained. Frozen history remains conditional.

## 2026-11-06 small-move ordinary full-exit protection design

User requests cost-distance AND post-entry range across multiple amplitudes.
Freeze21 cases: baseline plus each definition at0.5/1/1.5/2/3/4/5/6/8/10 percent.
Cost-distance can reactivate near entry after an excursion; accumulated range
cannot. Protect only ordinary full exits, retain pending0 and native holding/
buy guards; partial sells and native early4%/ATR hard exits pass. Anchor at first
actual entry unit cost including fees/slippage; adds do not reset, full flat
does; range excludes pre-entry extrema. Reuse existing checkpoint/risk/economic
ledger research patterns. Exact definitions, seven-source linkage, qualification
and bounded recovery in research/nikkei-small-move-exit/DESIGN.md. No new cooldown
is combined. AQR primary background accessed2026-11-06:
https://www.aqr.com/-/media/AQR/Documents/Insights/Working-Papers/AQR--Craftsmanship-Alpha.pdf
compares turnover savings with stale-position cost, not these untested thresholds.

Completed42 replays: archived v8 and current-v9 cycle lag1, same21 cases.
V9 baseline445.34%/DD10.88%/133 fills. Cost-distance all worsen DD. Range2/3
454.81%/458.46% retain DD/final500 but affect only2/4 exit attempts. Range5
446.80%/DD10.18%/113 fills has final50099.12% versus99.85%,development80.51%
versus85.79%. Post-hoc range10 full482.44% trades off DD11.87% and fails
development tolerance. No v9 qualification; range2/3 fail5% development-turnover
reduction, not return comparison. V8 range5 selection455.16% loses most benefit
under v9 interactions. Do not copy old-version parameters or select by full
history/audit after inspection. Sparse reused episodes do not justify adoption.

## 2026-11-06 v9 adoption timing check before implementation

User explicitly adopts smoothed BIAS20 declining3 days as a holding-add gate,
clarifying only this rule is next-session; cycle fills retain their close proxy.
Compared signal-close flag with prior-close flag before production edits.
Frozen baseline440.98%/DD10.88%; same-close gate444.10%; chosen next-session
cycle gate445.34%/DD10.88%,2 blocked adds. Ordinary next-open baseline465.36%,
adopted gate473.38%/DD9.28%,4 blocks. Final500 is unchanged in each timing.
Independent literal20-close means and3-point smoothing agree on13,132 gate
checks; five paths pass prefix/serialized resume. Production v9 subsequently
matches both researched target paths AND final states and the actual cycle
report. Small reused historical effects remain limited evidence, not a forward
performance guarantee. No external integration/framework selection involved.

## 2026-11-06 post-reduction increase cooldown design

User proposes an X-session increase ban after reductions. Compare request-only
suppression with accepted-allocation gating; choose the latter so supplemental,
shape, rebound and native recovery buys cannot bypass the rule. Shared economic
ledger must confirm an actual sale before arming the clock. FreezeX=0/1/2/3/5/7/10
and trading-session boundaries in research/nikkei-reduction-cooldown/DESIGN.md.
Partial and full sales reset the clock; restrictions can extend native stop
reentry waits but never block risk exits. No automatic catch-up. Reuse original
winners/current-v8 state and existing isolated resumable research pattern.
Primary background accessed2026-11-06:
https://www.aqr.com/-/media/AQR/Documents/Insights/Working-Papers/AQR--Craftsmanship-Alpha.pdf
Trading-cost savings trade off against stale-position opportunity cost. Exact
cooldown performance is an unverified local hypothesis until the declared run.

Completed seven-case result: allX>0 reduce fills but lower full net return;
X3 359.26%/DD11.98%/115 fills versus440.98%/10.88%/134. It blocks18 flat entry
decisions versus4 holding adds and reduces <=7-session sell-buy pairs29->9.
No train/validation candidate qualifies; next-open full sensitivity also favors
baseline. All buys obey their actual-sale deadlines. Independent112 metric
groups/fills and native baseline agree. Fixed ban removes timely reentry as
well as churn; do not deploy based on lower trade counts. User explicitly
confirmed that reopening after a full exit is included. See study RESULTS/README.

## 2026-11-06 declining context gates and smoothed-speed onset

User clarified onset of falling MA-speed SMA3, not speed becoming negative.
190 fixed increase-gate cases compare periods/smoothing/streaks/entry-add scopes.
20-smoothed-speed onset restricting holding adds improves440.98%->442.59%
close-proxy and465.36%->468.46% next-open, unchanged close DD, but only2 early
events and no final500 effect. Restricting flat entries instead381.85% and
worse DD. Smooth BIAS20 declining3 sessions and raw200-speed declining gates
also show small holding-add effects. Largest post-hoc BIAS-down flat-entry
gain reverses under next-open.31 preliminary-screen IDs permit3pp development
return loss;8 improve both full timings, with duplicate paths. Reused sample,
selection breadth and rare affected events preclude robustness/adoption claims.
See research/nikkei-context-entry-gates for exact causal definitions/evidence.

## 2026-11-06 weighted versus conjunctive BIAS90 tests

Weighted study adds37 fixed cases and18 same-threshold/scope context ablations.
Some local pairs improve: executed-partial-reduce threshold4 C0/C1 gives
416.23%/430.12% close-proxy full return, unchanged98.99% final500, still below
baseline440.98%/99.85% with worse DD. One additional2020-12-11 action and later
state changes drive this paired difference. Next-open C1470.06% vs465.36%
baseline, but DD11.24% vs9.44% and final500104.06% vs106.91% are worse.
Other score contributions can degrade results. No non-no-op case passes
declared conditions under both timings; no reliable scoring adoption. Do not
confuse improvement over a weaker score with improvement over the original
strategy. See WEIGHTED_DESIGN/WEIGHTED_RESULTS in the existing study directory.

## 2026-11-06 replacement-turnover research design (before execution)

Compare switch-date direction consensus with minimum allocation-delta vetoes,
using incoming baseline and previous-current-signal conflict control. Consensus
can discard new information; allocation bands can miss large reversals. Existing
execution already inherits positions, so plan identity changes alone cause no
forced liquidation. Diagnose actual economic fills before claiming switch churn.
Reuse current v8, frozen winners and production account state; no new optimizer,
three-bar delay or product adoption. Seven cases, qualification rules, same-state
probes and bounded atomic recovery are fixed in
research/nikkei-switch-turnover/DESIGN.md. AQR primary background accessed
2026-11-06 discusses trading cost versus stale-position opportunity cost:
https://www.aqr.com/-/media/AQR/Documents/Insights/Working-Papers/AQR--Craftsmanship-Alpha.pdf
The local candidates are hypotheses, not conclusions from that paper.

Completed result:1112 replacements yield only134 baseline economic fills. Local
switch-current/pending mechanisms cover22/31 fills;27 of42 <=7-session opposite
fill pairs have such a leg. Switch-only consensus reduces fills but degrades
return/DD; reduce-only377.52%/DD-14.67%/105 fills versus440.98%/-10.88%/134.
Old-on-conflict302.95%/141 fills does not reproduce the older shorter archive's
favorable impression. Positive10/25pp request bands find no eligible changes.
Do not suppress equal-target increases, which cancel pending reductions. Zero
cases qualify on the declared train/validation rules; next-open full sensitivity
also favors baseline. No adoption. Same-date probes identify local mechanisms,
not an additive causal loss decomposition; overlapping pairs and reused samples
remain conditional historical evidence. See the study README/RESULTS.

## 2026-11-06 P90 plus falling SMA20 speed: role and combination evidence

Compared same-day versus armed conditions and raw versus SMA3 speed, preserving
production quantile history. Speed falling is deceleration, not necessarily a
negative SMA change. With raw BIAS armed, raw/smooth exits261.87%/300.70% full
versus440.98% baseline, with worse close-proxy DD. Price20 sessions after sales
averages+2.39%/+1.95%. Primary-source background: moving averages lag price,
https://www.fidelity.com/quick-content/etf/help/research/etf/advancedChart.shtml.
The precise statistics and implications above are local historical evidence.

User-authorized23-case extension combines two declines, EMA7/SMA20 price breaks,
SMA60 speed, four-of-six, WMA7, original hold/trend/growth guards and half caps.
None passes declared return/drawdown conditions under close and next-open
timings. Smooth two-day+EMA7 half cap reduces full DD10.88% to9.79% but return
440.98% to356.15%, final50099.85% to85.83%. A descriptive high-position
deceleration reminder remains plausible as a label, but an actionable severity
ladder is not validated. No tuning, adoption or prospective claim. See
research/nikkei-bias90-exit/{DESIGN,RESULTS,COMBINED_RESULTS,README}.md.

## 2026-11-06 below-SMA20 rebound gate comparison

Compared nine fixed alternatives using current-v8 production state transitions,
not archived v5/v6 headline returns. Above-SMA20 confirmation415.85% full and
DD-11.38% trails current440.98%/DD-10.88%. Disabling this fallback or requiring
previous-high/nondeclining-SMA20 yields450.90% with unchanged DD, but removes
the same single losing entry. All final500 paths are identical. Four EMA7 rises
and additional WMA14 do not change the baseline. No robust winner or adoption.
The <= gate is intentional below-average rebound coverage; SMA/EMA are lagging
price summaries, not proof of continuation. Primary background reference:
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/sma
Exact rules, frozen cases and local evidence: research/nikkei-rebound-gate-review.

## 2026-11-06 whipsaw grid evidence and limits

Completed the predeclared153-case ER+low-width, ER-only and initial-request-price
ATR buffer screen against frozen v8. Every alternative reduces total fills;
none beats the baseline full net return. No family passes the predeclared
training/validation constraints. Keep baseline and disclose failed validation
leaders, full grid and post-hoc best separately. This is conditional historical
research, not an untouched holdout or proof that every volatility filter fails.

The proposed detector does not capture the intended failure population well:
only1 of10 <=7-session closed rounds started with ER20<=.25 and width rank<=.35.
Nine short rounds lose, but holding length is a future outcome. Do not encode
it as an entry-time predictor. Reducing costs alone is insufficient when many
profitable entries are removed. Next research should diagnose signal provenance
before declaring another parameter grid. No extra grid was added after results.

## 2026-11-05 frozen-v8 low-volatility trade reduction screen

Compare conditional ER+low-BB-width confirmation with an ATR directional price
buffer, plus ER-only controls. ER distinguishes directionality from raw movement
size; width contraction alone can precede a breakout. Official indicator-source
references and the153-case declared grid are frozen in
research/nikkei-chop-filter/DESIGN.md. Post-processing a fixed baseline path is
rejected because it leaves entry/stop state tied to unexecuted trades. Reuse
production controller checkpoints and accepted-state replay instead. Risk exits
always bypass filters. No production code is modified. Select using first1000
and next500 sessions only; final500 is a conditional historical audit because
these frozen selections and v8 rules have already been studied repeatedly.

## 2026-11-05 independent periods, percentiles and 1..6 reversals

Compared grouped three-period panels with six independent period tabs.
Both use native ECharts axes and shared zoom; the user explicitly chose
independent tabs. Retain grouped registry compatibility and select one period
using chart-only state, avoiding preference or strategy migrations.
Compared full-sample percentiles with the supplied BIAS report's rolling bands.
Choose the existing report's prior three-calendar-year raw BIAS distribution,
linear interpolation, exclusion of the current bar and minimum 252 values.
Full-sample fitting would introduce future information. This implementation
uses bounded sorted windows rather than sorting a new complete history daily.

For disagreement, compare first-departure events with later first visits to
each exact reversal count. Keep these cohorts separate; an episode ends only
at a fresh three-day confirmation. All counts 1..6, initial directions,
fixed 1/3/5/10/20-session horizons, time splits and a >20-session-spaced
sensitivity are reported. No most-profitable count is adopted. Restored
unanimity, three-day reconfirmation and opposite confirmation are different
outcomes. The curves share price inputs and are not independent votes.

Local reference: ../BIAS/tools/study_market_context.py rolling_bands and
../BIAS/src/biaslab/analysis.py quantile. Primary references accessed2026-11-05:
https://echarts.apache.org/en/option.html (multiple grids/legends/dataZoom),
https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm (Wilson intervals).
Wilson intervals in the exported tables are descriptive; overlapping events
and repeated dataset inspection prevent treating these as untouched independent
predictive trials. No statistical significance or universal grade is claimed.

## 2026-11-05 six-curve market context

Compared embedding the external static HTML with native registered indicators.
An iframe preserves the old snapshot but has independent zoom, file-origin
constraints and stale prices. Native ECharts panes reuse canonical MarketSeries,
shared zoom and locale metadata; choose native biasContext/smaSlopeContext.
Both display BIAS20/60/200 and SMA20/60/200 daily first differences, each with
an unweighted trailing three-session mean. Compare adjacent smoothed values,
not their zero-line signs. Strict equality is disagreement; no fitted deadband.
Use the requested fixed three consecutive sessions, retaining the last confirmed
direction through disagreement or an unconfirmed opposite candidate.

Primary references accessed 2026-11-05:
- https://echarts.apache.org/en/option.html (multiple legends and axis-linked dataZoom)
- https://apache.github.io/echarts-handbook/en/concepts/axis/ (multiple axes)
- https://library.tradingtechnologies.com/trade/analytics/charts/technical-indicators/disparity-index/ (relative close/average distance)

Local references: ../BIAS/output/nikkei-market-context.html,
../BIAS/src/biaslab/{analysis,direction}.py and
../BIAS/tools/study_confirmation_days.py all-turn. Existing research is
retrospective and does not establish predictive reliability or an optimal
universal wait. This implementation is descriptive monitoring only.
Independent Python/reference versus TypeScript replay of 6570 observations
(2000-01-04..2026-10-30) matched every daily vote and retained confirmation:
zero mismatches, 1458 unanimous-up days, 1427 unanimous-down days, 256 confirmed
direction changes. Source SHA-256:
df8c1c139c4b3984299de21d7b4eb33d42b076f7c23c41db63eedd6987bff5bd.

## 2026-10-27 user-adopted shared account synchronization

Root cause of v7 shortcut/v8 report mismatch: preview-only display preserved old
shared account settings/report. User explicitly requires synchronization, so
compare cosmetic label override with full atomic account promotion. Reject label
override: positions, markers and future appends would still use v7. Reuse existing
worker replay and revision-CAS commit, retain one old-rule backup, and move
orchestration to the hook used by both pages. No new framework or data source.
Two-page browser proof compares the same persisted report and future continuation
tests verify v8 inheritance. A per-click chart reset key solves stale zoom without
changing data. Remove the specifically rejected banner and its unused locale copy.

## 2026-10-27 cycle startup and versioned execution display

Local diagnosis: startup Promise.all tied IndexedDB restoration to the static
shortcut API. Shared account hydration was already independent, but initial
instrument selection waited for that network response. Decouple optional refresh,
derive instrument locally and reuse shared persisted report before any replay.
For a rule upgrade, compare synchronous re-screen/replay versus a derived worker
view over saved winners. Use the latter: preserves confirmed account/ranking,
keeps UI responsive and caches one result by revision/current-rule identity.
No new external integration or unfamiliar framework is introduced. Reuse existing
Worker/new-URL and IndexedDB transaction patterns. Pure worker dependencies must
not import the client constructor, avoiding recursive worker bundling. Frozen
v7-to-v8 integration and blocked/failed API browser smoke verify the boundary.

## 2026-10-27 first overbought RSI10 pullback

Compare early first momentum decline after strict overbought crossing against
confirmed cross-back to threshold. TradingView uses above70/falling RSI as a
sell component; Fidelity notes strong trends can remain overbought. Neither
establishes usefulness of this one-shot rule. Reuse shared Wilder RSI/current v8
state machine and test guarded versus forced priority rather than assuming risk
reduction.54 variants and per-event omissions fail promotion; exact definitions
and results in RSI_FIRST_PULLBACK_DESIGN/RESULTS. Preserve production v8.
Sources accessed2026-10-27:
- https://www.tradingview.com/support/solutions/43000614331-technical-ratings/
- https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/RSI

## 2026-10-27 user-adopted RSI shape overlay v8

User explicitly adopts Entry E plus four-decreasing-high/RSI10<35 guarded exit.
Reuse the current versioned overlay/account rather than a parallel execution
engine; add cached causal RSI7/10 shape features, preserve v7 as an explicit
archived model, and compare every frozen target/return with the selected research
row. Existing signals/cooldown/recovery and ordinary next-open timing remain.
The guarded exit uses the existing pending-reduction machinery and native buys
cancel/veto it; Entry E is after native recovery, not before it. Research code
pins archived v7 to prevent baseline drift after the default changes. Existing
versioned saved plans and dynamic accounts are not silently rewritten. New UI
copy explains exact entry/exit priorities and labels retained account versions.
Previously documented event concentration and holdout failures remain unresolved
limitations, not claims of robustness established by production adoption.

## 2026-10-27 RSI parameters and thresholds

Reuse cached shared Wilder RSI instead of a parallel implementation. Optional
per-side research settings preserve legacy14/40/50/70 defaults and allow separate
entry/exit periods. A28621-row bounded grid distinguishes7..20 calculation
periods from5/10/14/20 historical lookbacks.128-row hashed chunks and an atomic
manifest avoid quadratic whole-grid rewrites. Definitions, bias controls and
limits are in research/nikkei-overlay-stability/RSI_PARAMETER_DESIGN.md.

## 2026-10-27 descending OHLC sequence extension

Extend strict rolling comparisons to3..6 observations of each OHLC field instead
of adding a pattern-library dependency. Reuse shapeReplay's optional research
policy metadata; retain existing menu/parity and native account state.193 rows
cover16 shapes,3 priorities and4 RSI filters plus baseline. Definitions, execution
timing, source bounds and durable resume are in DESCENDING_SEQUENCE_DESIGN.md.
This remains an additive research experiment, not a production rule change.

## 2026-10-27 shape priority and RSI research

Compare independent shape replacement against augmenting the frozen v7 account;
choose augmentation to attribute incremental rule effects without losing native
hold, cooldown and recovery state. Compare causal four-close breakout entries
after5..10% drawdown, four descending-open exits, nearby high/low shapes, explicit
priority modes and RSI14 filters. Preserve same-close proxy versus next-open
sensitivity and disclose multiple-testing bias. Definitions, bounds, checkpoint
policy and official references are in research/nikkei-overlay-stability/
SHAPE_PRIORITY_DESIGN.md. Production behavior is excluded from this experiment.

## 2026-10-27 continuing validated cycle shortcuts

Compared a static saved-backtest record containing the last winner with a
separate IndexedDB registry containing frozen selections, bars and account
settings. The static record loses historical switches and inherited overlay
state and would require an unrelated server schema migration. Choose the
registry, replaying the existing cycle account without rerunning optimization.
IndexedDB transactions provide atomic revision checks; BroadcastChannel and
same-window events notify mounted views. This is origin/device-local durable
state, not a server backup. No new package or screening protocol is required.

Official references consulted: https://www.w3.org/TR/IndexedDB/,
https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB,
https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction,
https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API and
https://react.dev/reference/react/useSyncExternalStore.

Only matching canonical Nikkei daily, single sample-window winners continue
the same validated account. Keep original execution costs/overlay, record the
research winner as a new selection, and never change optimizer ranking.
Missing market sessions block continuation and require cycle-validation repair.
Intraday candidates replace a separate provisional tail; completed-close
history is immutable. Replay remains anchored at the original evaluation start.
Bound profiles and bars, commit only complete records, and reject stale writes.

## 2026-10-27 explicit adoption of priorATR2 exit

User explicitly selects the previously tested ATR2 candidate despite the
documented one-event concentration and unchanged final500 performance. Default
v7 reproduces the frozen2000-bar candidate target path exactly: close-proxy
393.1430%/98.1439%/DD10.8753%, with six extra exits. Archived v6 remains
388.5473%/98.1439%/DD12.0187%. Next-open return parity is checked separately;
the much smaller next-open DD advantage and failed episode-omission robustness
remain limitations, not claims resolved by integration. No new parameter search,
RSI, future-data source or external integration is introduced.

## 2026-10-27 neighboring parameters and episode concentration

Frozen historical comparison, with no new external data: contrast bounded
entry-loss protection (ages6..15, loss3.5/4/4.5%) against completed-close shocks
(belowEMA7, decline>=1.75/2/2.25/2.5 times previous WilderATR14), waits0/5,
and loss4%-age10 OR/AND ATR2. Preserve native exits and actual account state.
292 cases collapse to52 paths;20 overlapping controls match the prior study.

Current EMA3 loss4%-age7..15 and loss4.5%-age10 share a single extra exit.
Their396.0757% full return and10.9044% drawdown look locally stable but all
advantage disappears when the2022-12-20..2023-02-13 extra-exit episode is
suppressed. ATR2 gains4.5957 percentage points versus baseline; without that
episode it loses2.8882 points and the full drawdown improvement disappears.
ATR1.75/2.25/2.5 all lose full return. OR/AND supply no independent path.

First1500-only selection maximizes return subject to no-worse development
drawdown. EMA3 selects ATR1.75; enabling it only at the final500 boundary with
baseline inherited state yields88.4510% versus98.1439%, DD equal8.2462%.
All292 cases fail strict improvement in both full and final500 returns with
no-worse full DD. Prior next-open sensitivity also removes the loss-age DD
advantage. Recommendation: retain production, keep these as unvalidated risk
hypotheses, and require independent periods/events rather than further tuning
the same episode. Chronological checks on repeatedly inspected history are
diagnostics, not untouched holdouts. Full evidence: output/risk-exit-validation
under research/nikkei-overlay-stability.

## 2026-10-27 prioritize ordinary sells or narrow risk overrides

Compare causal pending-original-zero releases against independent trend weakness,
priorATR shocks and extended entry-loss protection. Native sell delays occur
frequently but are not automatically harmful: EMA3 has600 pending-zero held
days,103 protected by hold7,511 by SMA11 and491 by WMA7, with overlap. Freeze
26 exit methods*2 waits across four models plus controls=212 cases. Do not
change entries, source, original buy-cancellation or partial-sell meaning.
All exits operate in one actual account and clear pending/entry/recovery state.

No pending-original-sell priority method improves full return on any model;
EMA3 immediate release96.9876%/30.5259%/DD14.6458%, WMA-negative release
163.9656%/31.2566%/18.0616%, versus388.5473%/98.1439%/12.0187%. Ordinary
guards remain important. An exception is independent entry-loss risk: extend
the4% first-five stop through age10,wait0. Native/turn4/RSI/EMA3 full returns
become390.1380/443.9578/446.6330/396.0757%, final500 unchanged; native/EMA3 DD
falls12.0187->10.9044%, other two DD unchanged. Current all-age4% stop instead
gives364.8515%/98.1439%/DD13.0091%, so permanent extension is not equivalent.

Age10 adds one actual exit on2022-12-20, age7, close loss4.7775%, without a
pending sell. The problem on that date is expired risk protection rather than
blocked strategy intent. Its pre-exit targets match baseline; reentryJan17,
2023 differs from baseline's eventualFeb13 full exit. This is retrospective
account-path evidence, not independently additive profit or a4% fill guarantee.
ATR2 (daily decline>=2*previous completed WilderATR14, close<EMA7) includes the
same date and five others; current full393.1430%, final50098.1439%,DD10.8753%.

Age10 next-open current400.2211%/97.4190%/DD9.5006% versus baseline395.1418%/
97.4190%/DD9.5006%; DD benefit disappears. ATR2 next-open401.6104%/97.4190%/
DD9.4428%, only a small DD difference. Both final500 target tails exactly equal
baseline and neither fixes recent performance. First1500-only native/EMA3
selection chooses ATR1.5 with poor final500 outcomes. Some lower-DD/no-worse-
return cases exist, but strict full/final500 gains with no-worseDD cases remain0.
Do not adopt automatically on one shared event/four correlated models.

Preserve212-case state and all182 paths, selected costs/drawdown dates and the
separate finite audit. Ten new/all179 related tests, typecheck and212-row resume
pass. No external data, rescreening or production change.

## 2026-10-27 finer rolling peak windows5..20

User requests every integer5..20 held-close window at2/3/4/5/6% drawdown.
Retain the four specified models and wait0/5, yielding644 cases. Reuse the
actual-account reset and native-only reentry architecture; change only the
shared window TypeScript type, not runtime semantics or older numeric outputs.
Separate new progress instead of forcing old implementation-hash compatibility.
All44 overlapping baseline/rolling20 paths exactly match frozen references.

All640 additions trigger,188 paths total. None improves full/final500 return.
Twelve cases improve fullDD, so shorter-window behavior differs from the prior
episode/20 scan. Highest-full active choices for every model are N6/X6%/wait0:
native349.3250%/89.4100%/DD10.9044%, turn4 384.4642%/80.3821%/13.1082%, RSI
401.1157%/93.6149%/10.9044%, EMA3 354.7683%/91.9630%/10.9044%. EMA3 N7 tiesN6.
By threshold, EMA3 best-full wait0 windows are N5 at2%,N6 at3%,N5/6 at4%,N5 at
5%,N6/7 at6%; all are below unchanged388.5473%/98.1439%. First1500-only choice
remains baseline for all models. Multiple outcomes are correlated, not644
independent validations.

EMA3 N6/X6% exchanges33.7790 total-return pp and6.1809 final500 pp for1.1142pp
less close-proxy DD. Matching next-open comparison370.0600%/90.8489%/DD9.5006%
versus395.1418%/97.4190%/DD9.5006% removes the DD advantage. Lowest close-proxy
DD setting,N5/X2%/wait5, sacrifices returns to144.3321%/23.3491% withDD10.1242%.
These are tradeoffs on repeatedly explored history, not deployment evidence.
No production rule adopted. All169 related tests, typecheck and644-row resume
pass; old state is preserved and correctly rejects changed-source resume.

## 2026-10-27 additional peak exits for native/turn4/RSI/EMA3

User clarified the four historical models, not the previous nine contribution
controls. Compare actual held-episode highest close with held rolling20 highest
close, ten thresholds2..15%, and native-only reentry with wait0 or5. Both peak
definitions exclude pre-entry prices and remain completed-close causal. Choose
an actual account reset rather than masking an independently running shadow
controller: clear pending sells, holding/entry/recovery state and reset the flat
boundary. Native early stops retain their previous policy; new peak exits do
not fabricate automatic recovery. Do not assume market-price drawdownX% caps
account drawdown or gives an intraday threshold fill.

All164 declared cases produce57 target paths. Every model has28 affected
policies, all with lower full return;12 wide-threshold cases are inactive.
No tested parameter improves full/final500 return or full/final500 DD versus
its own unchanged model. First1500-only choice is baseline for all four.
Episode6%/wait0 gives native338.1578%/final50089.4100%/DD12.3376%, turn4
372.4227%/80.3821%/13.1082%, RSI388.6604%/93.6149%/12.3376%, adoptedEMA3
343.4649%/91.9630%/12.3376%. Best affected total returns,8%/wait0, remain below
their controls.10/12/15% add no exits. Preserve adverse4% and2% outcomes too.

Recent gains do not justify overall losses: EMA3 episode6%/wait5 has recent
+1.0461% but full298.2945%, final50069.5019%, DD17.3409%. On the6%/wait0
EMA3 path,June8,2026 liquidation is followed byJune12 entry3.1167% higher.
This demonstrates changed exposure and reentry, not independently additive
trade-profit blame. Fixed4/6/8% selected next-open/double-cost comparisons
also lose full return against their matching controls. No untouched validation
or claim about all possible recovery mechanisms/peak definitions is made.

Use separate main scan/audit reports; never hide degradation behind a best-full
selector that returns the unchanged control. Seven new/all165 related tests,
typecheck and164-row same-command resume pass. Production rules stay unchanged.

## 2026-10-27 entry/exit signal-source proportions

Compare execution-day original-signal presence with causal intention tracking.
Presence-only classification mislabels deferred original sells as autonomous
rule exits. Prefer actual before/after target transitions and the first still-
pending original zero request. Keep partial reductions distinct from liquidation,
preserve cancellation/repetition rules and let actual hard stops take precedence.
Trace existing research policy only with every2000 targets verified against
unchanged production and the frozen contribution ledger. No external fetch.

Full57 entries:20 original(35.09%),30 native EMA7/SMA20(52.63%),4 engulf(7.02%),
3 rebound(5.26%);37 rule-originated entries(64.91%). Full57 exits:7 immediate
original(12.28%),49 deferred original(85.96%),1 rule hard stop(1.75%). Thus
98.25% of exit intentions still come from dynamic strategies, although rules
delay most execution dates. Forty-five exits have no original signal on the
day:44 are prior original requests releasing and one is an autonomous stop.
Five deferred exits also have same-day original signals; preserve earlier
request origin rather than resetting it. Delays median5/mean6.7143/max20 bars.

Final500 entries original2/10, rules8/10; exits all11 original intentions,
10 delayed and1 immediate. Entry/exit counts differ because a position is
inherited across the boundary, not a missing transaction. PostJuly21 has one
rule entry and one original immediate exit. All126 target changes reconcile
57/57 full transitions and4/8 partial adds/reductions. Among37 rule-entered
closed episodes,36 exits still use original strategy intentions; only one stops.
This supports complementary entry/intention/timing roles, not a causal profit
allocation or independent forward validation. Five new tests/all158 related
tests and typecheck pass. Production rules and prior research artifacts unchanged.

## 2026-10-27 frozen-winner screening/overlay attribution

Compare removal-only attribution with a2x2 dynamic/fixed and raw/covered design.
Removal alone credits all interactions to whichever component is removed;
prefer2x2 plus both order-averaged percentage-point and log-wealth diagnostics.
Use two prospectively knowable controls: first decision winner held fixed and
preset SMA10/30. Do not select a full-history best fixed strategy. Retain the
same1293 decision opportunities, two-bar sequences, source and costs. These
counterfactuals evaluate existing frozen winners, not a reoptimized no-overlay
selector or proof over all fixed alternatives. No external market fetch.

Nine cases: dynamic raw/v6/v5; first-known raw/v6; SMA10/30 raw/v6; no-original
v6; buy-hold. Dynamic raw full33.3828%, final50033.0594%, DD33.6405%; v6 full
388.5473%, final50098.1439%, DD12.0187%. First fixed raw85.9455%/35.8150%,
covered207.3937%/65.9328%; preset raw113.1680%/45.3968%, covered212.0616%/69.3768%.
Dynamic screening alone underperforms both controls, but with the same coverage
beats them by176.4857..181.1536pp full and28.7672..32.2111pp final500. Overlay
marginal on dynamic355.1645pp is much larger than its fixed-control marginal;
interaction233.7163..256.2709pp rules out naive independent-profit allocations.

Behavior changed materially:37 of57 v6 entries occur without original signals
(including recovery),20 with originals;241 deferred original-reduction request-
days;1074/2000 target days differ from raw; fills fall270->126. These are
behavioral counts, not causal profit shares. Overlay-only has one entry and
1977 held days,174.2529% versus buy-hold175.0575%, since all ordinary original
sell requests disappear too. It is not a complete independent exit strategy.
Recent v6-1.8093% versus raw-0.0222% prevents universal-period superiority claims.

Next-open dynamic covered395.1418%/97.4190% versus preset covered194.4770%/61.5592%;
double-cost360.1876%/96.0743% versus204.3567%/68.4477% preserve the conditional
screening advantage. The adopted rebound's isolated increment remains only
5.8476pp full/2.6352pp final500 versus v5. Evaluate future screening candidates
inside the actual shared controller; do not infer that standalone screening
is validated by combined-model returns. No strategy or rule is changed here.

Five new tests and all153 combined related tests pass, typecheck passes; both
fixed-control1293-row resumes verified. Keep the initial derived-cache archive,
final strict identities and all failed/neutral control outcomes.

## 2026-10-27 production adoption of no-RSI dual-return candidate

User explicitly selected daily4-ema3-baseline: full388.5473%, final50098.1439%,
DD12.0187%, not turn4 or RSI35-to40. No new indicator research or external data
is needed; reuse the frozen measured rule and existing execution architecture.
Compare modifying v5 in place against adding a new version: both can expose the
same new default, but in-place changes reinterpret saved plans and alias caches.
Choose versioned v6, preserve v5 model/options, and use the existing shared model
registry/normalizer and both pages' constant default hook. No protocol change.

Only add a daily flat-only rebound exception belowSMA20, with causal decline5%/
rebound4%, three risingEMA7 slopes and nonnegativeWMA7. Keep all original
entries and exits. RSI/Bollinger, segmentation, partial sizing and exit tuning
are excluded. Native recovery must precede the extra full-allocation entry.
Cache only state-independent features; retain actual flat boundaries per
account and scan at most10+10 closes. No new unbounded workload/checkpoint is
introduced. Archived research must use explicit v5 options; preserved old
checkpoint code hashes must reject changes rather than silently resume.

Frozen-source integration verifies all2000 target values for v5 and v6, selected
close-proxy returns/DD, final500 and next-open sensitivity. Synthetic tests
cover inclusive rebound threshold, flat-history boundary, native priority,
hold7, stop/cooldown, next-open timing and completed-prefix causality. The
small number of added trades and lack of recent-period improvement remain
limitations despite explicit user approval to adopt the historical candidate.
Verification:148 combined rebound/research tests pass; full npm test passes
typecheck,414 unit tests, production build and4 rendered-route tests. The final
focused run also includes the additional native partial-recovery priority case.

## 2026-10-27 RSI and Bollinger flat-entry alternatives

User asks whether RSI or Bollinger can improve the SMA20-blocked flat entries.
Compare RSI14 recovery after an observed oversold reading, Bollinger20/2
re-entry after a completed lower-band breach/touch, and fixed AND/OR combinations.
Retain native v5 entries and all exits/stops; only add a zero-position fallback.
Compare below-SMA20 and any-missed scopes and three momentum confirmations.
Freeze61 cases before evaluation; keep full/final500 dual-return acceptance.

Fidelity guides accessed2026-10-27:
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/RSI
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/bollinger-bands
RSI measures momentum; traditional30 oversold can persist in strong trends.
Bollinger bands describe relative price/volatility, conventionally20 periods
and2 standard deviations; price can hug or exceed bands for prolonged trends.
Therefore compare recovery conditions, not unconditional oversold/touch buys.
RSI can repair momentum earlier than SMA20, while band re-entry can still lag
or result from widening volatility. Add observed price/rising-RSI evidence and
existing WMA gate, not an assumed reversal from either indicator alone.

Reuse existing Wilder RSI and population-standard-deviation Bollinger functions
without changing product indicators. Historical oversold/breach evidence must
be inside the actual flat episode and preceding10 completed bars, excluding
today. No future divergence/pivot labels or new minimum-profit assumptions.
Known failure of the unmodified coordinator recovery test remains separate;
this research will use focused causal/priority/parity tests and typecheck.

Measured result: none of61 independent oscillator entrances improves both
native full382.6997% and final50095.5087%. Best RSI full392.3474%, best band
full389.6667%, both with unchanged final500. Do not call them replacements.
Compare a separately declared23-case second-stage alternative: use the same
ten profiles as filters on existing turn4 and daily4-ema3 rebound branches,
preserving native SMA20/original/engulf/recovery entries and all exits.

RSI35-to40 on turn4 gives full438.3372%, final50099.8490%, fullDD10.9044%,
recent+1.0461%, versus unfiltered435.7026%/86.1901%/DD13.1082% and native
382.6997%/95.5087%/DD12.0187%. Conditions apply only to the extra decline5%/
rebound4% branch: preceding10 completed actual-flat bars minimumRSI14<=35,
currentRSI14>=40 and above priorRSI14, with fresh positiveEMA7 turn and WMA7>=0.
Low is the latest minimum preceding10 actual-flat closes, excluding today;
peak is the maximum10 closes strictly before that low. No future pivot labels.
Adding lower-band recovery to25% of band width yields exactly the same target
path, so Bollinger adds complexity without demonstrated incremental benefit.
Pure band filters do not improve both unfiltered turn4 metrics. Prefer further
RSI-filter validation over standalone RSI/band replacement, not live adoption.

Limitations: just five extra entries; removingJuly31 makes final50094.2015%
and loses the dual goal. RemovingApril2025 improves performance. RecentDD7.4717%
is worse than native3.3479%. First1500-only selection chooses unfiltered turn4
and fails final500, so the better filter is not an untouched chronological
validation result. Minimum35.453 onSeptember2024 narrowly misses threshold35.
Single-date rejection effects can be negative despite the joint filter's gain;
subsequent native/recovery/extra-entry paths change. Never sum these actual-
account interventions or claim RSI simply deletes losing trades. Double-cost
and next-open dual improvements survive versus their matching native controls;
a common-final500-start fork reproduces99.8490%. These are robustness checks
on repeatedly explored history, not proof of prospective profitability.

Keep61/23 designs/checkpoints, full failed-case tables, selected ledgers and
finite attribution outputs separate. Verified both resume paths, all136 overlay
research tests and typecheck. No production/default/indicator modification.

## 2026-10-27 dual-return constrained rebound continuation

User requires full2000 and final500 returns both strictly above the unchanged
v5 baseline. Treat this as historical acceptance, never a future guarantee.
Previous hybrid-x4's additional April2025/March2026 entries are early; July2026
adds useful exposure. Compare causal extra-entry confirmation against exits
scoped to new rebound episodes, instead of global MA/regime replacement.
Retain fixed baseline costs, source and evaluation boundaries.

Approach A adds two/three consecutive positive EMA7 slopes, two complete
rebound/trend observations or a prior-two-high breakout to the independent
low-rebound entrance. Native buys remain unchanged. It can avoid premature
entries but misses fast recoveries. Approach B shortens only tagged hold or
pending-reduction protection, or applies EMA weakness, profit-activated fixed
giveback, ATR giveback or maximum age. It addresses profit surrender but can
truncate durable trends. Compare91 fixed cases including baseline; no date-
specific live conditions or blanket modification of native entries/exits.

Official sources checked2026-10-27: Fidelity describes ATR as nondirectional
volatility and discusses volatility-based exit distances:
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/atr
Investor.gov explains trailing stops and that triggers do not guarantee fill:
https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-15
These support method comparison, not profitable thresholds. All new guards
use completed closes and observed-close proxy fills, with next-open and
double-cost sensitivity against corresponding baselines. Prior full-history
research prevents calling the final500 untouched validation. Preserve failures.

Results:91 initial+54 scope extensions=145 comparisons/102 distinct targets.
Sixteen dual-goal cases are only3 qualifying paths; all keep fullDD no worse.
Best simplest path daily4-ema3-baseline: full388.5473% versus382.6997%,
final50098.1439% versus95.5087%, identical fullDD12.0187%/final500DD8.2462%.
Independent EMA3 confirmation avoids the early entries; extra profit/ATR/time
exits do not improve this path. Full2 happens to produce identical entrances.
The extra54 any-missed scope variants do not add qualifying paths, and no
case improves full/final500/postJuly21 together. Broadening the entrance does
not reliably improve results. The predeclared EMA2 primary fails total return.

Three added entrances are2019-01-09,2022-06-29 and2025-04-16. Candidate first1500
146.5618% trails baseline146.8942%, while chronological selection instead picks
turn4-baseline, which fails final500. Candidate recent remains-1.8093%, so do
not claim a fix for postJuly21 recognition. OmittingApril16's one-session head
start removes all final500 gain and leaves full382.0499% below baseline;
omittingJanuary2019 also breaks the full goal. This concentration defeats a
robustness claim despite double-cost/next-open dual improvements. Keep as a
frozen observation candidate, not a default replacement. Historical acceptance
is verified, but this repeated search cannot guarantee prospective performance.

## 2026-10-27 SMA20 replacement versus low-rebound fallback

User redirects research to actual flat-account opportunities blocked by SMA20,
not global regime classification or second adds. Compare faster EMA20/EMA14,
a fixed0.5% SMA20 tolerance and removal of the price filter against retaining
SMA20 plus a separate causal low-rebound fallback. A turn-only OR-rebound
ablation separates a softer gate from an independent later entry opportunity.
Keep original exit/hold7/first-five stop/wait5/recovery behavior unchanged.

Fidelity's EMA guide (accessed2026-10-27) explains stronger recent-price
weighting, faster response and more short-term changes:
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/ema
For EMA7, positive one-bar slope is algebraically equivalent to close>EMA7;
using that price test alongside the existing positive turn adds no independent
confirmation. EMA20/14 are meaningful faster alternatives, but not assumed
superior. A rebound fallback addresses a different failure: price remains
below a lagging SMA20 or passes it after the one-day EMA turn has disappeared.

The CFTC's trading-system advisory (accessed2026-10-27) cautions about selected
hypothetical trades, execution assumptions and costs:
https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/fraudadv_tradingsystem.html
Freeze20 cases, including all failures, before evaluation. Use one inherited
account, not a new independent sleeve; restrict fallback to flat/no-native-entry
states and preserve hard vetoes. Compare inherited and common-state recent
results, first1500 selection, doubled costs, next-open timing and added-episode
losses. Previously explored frozen winners are not untouched validation.

Measured20 cases: direct EMA20/EMA14/remove-price-gate gives full returns
256.695%/282.728%/269.650%, all below baseline382.700% with worse DD. A0.5%
SMA20 band gives354.659%. Do not treat SMA20 as a useless filter merely
because it blocks the two visible recent turns. The declared primary daily
fallback-x3 gives367.558% and worse DD. Turn-only hybrid-x4 is stronger than
daily fallback-x4 (435.703% versus406.829%), suggesting a fresh turn remains
useful in this finite menu. It is first1500's choice, not merely a recent winner.

Hybrid-x4: fullDD13.108% versus12.019%; recent1.046% versus-1.809%, but recent
DD7.472% versus3.348%; first1500 return187.718% versus146.894%, final50086.190%
versus95.509%. Double-cost full404.404%/recent0.804%; next-open427.247%/3.668%.
No original case meets full return/no-worse-DD and recent improvement jointly.
Eight added episodes diversify the earlier sleeve's single-event dependence;
individual whole-account omissions retain full return above baseline, not
proof of future robustness. Per-episode net return includes native trades and
must not be equated with its marginal contribution.

Two recent blocked turns differ: July31 is4.766% above a low after10.643%
decline; September18 is2.418% above a low after4.391% decline. Single-day price
gate removal in an otherwise baseline account gives recent1.046% forJuly31
but-2.802% forSeptember18 (baseline-1.809%). The latter reaches8.713% favorable
price excursion and still exitsOctober15 around-1.011% net under unchanged
protection. Removing a blocker is not equivalent to capturing profitable gains.
Six post-result background3% cases explicitly test the new5% bottleneck:
X2 admitsSeptember but worsens results/risk; X3/4 outcomes stay unchanged.
Keep the5% background/4% rebound hybrid as a research tradeoff, not an automatic
replacement or universal optimal threshold. Future study must separately
evaluate whether exits preserve recovered gains, without hiding these failures.

## 2026-10-27 explicit-mode independent supplemental proposal

Compare the earlier single inherited-account overlay with an unchanged main
controller plus a separately managed sleeve permitted only when the main
target is zero. The latter isolates main signal timing while still executing
one real target ledger, preserving main-priority allocation and not scaling
shadow returns. It can still lose money and change total account equity.
Compare no segmentation against explicit range/wide-range hysteresis; use
curvature only with pending reduction intent and price weakness. Freeze577
cases and all mode entry/exit/rearming definitions in SUPPLEMENTAL_REPAIR_DESIGN.
Queued-turn cancellation differs from earlier lastTurn windows by cancelling
on ordinary reductions. Formalize these differences before replaying results.
Methods reuse references already checked2026-10-27: Fidelity ATR/DMI,
StockCharts efficiency/ADX and OpenStax derivative signs. No plugin or new
market source is required; local frozen prices and exact signal archives are
the source of truth. No default/model changes are implied by this proposal.

Measured577 cases produce28 full/recent/final500 improvement cases but only14
distinct qualifying target paths. Observation candidate wide-queued-a50-percent-
age10-wma has full return389.735%/DD-12.019% versus baseline382.700%/-12.019%,
and recent0.784% versus-1.809%. Double-cost recent0.633% and next-open1.235%
remain positive. The best declared unsegmented policy has full364.473%,
DD-12.554% and recent-0.513%; segmentation is useful within this menu, not
proven universally necessary. WMA and curvature target paths coincide for
the50% candidate, so remove the unproductive D2 execution condition here.

Attribution defeats a robustness claim: only3 added episodes; omit the2026
September24 episode and full return falls to377.132%, below baseline. The
first1500-only selector keeps baseline (146.894% versus144.047%). Allocation
75/100% and age20 neighbors are disclosed sensitivity, not new validation.
Recommendation is a frozen50% research/observation candidate, with exact mode
and position exits, not a replacement default. Preserve the failing historical
episodes and old comparisons rather than optimizing them away. The audit
reruns actual targets with one episode removed and holds all other signal
schedules fixed; counterfactual impacts are nonadditive. See the generated
RECOMMENDATION.md and audit-summary.json for complete evidence and limitations.

## 2026-10-27 EMA20 curvature as an auxiliary warning layer

User refines the segmentation purpose and explicitly requests second derivatives.
Retain the initial3-close EMA20 prototype:205 segments in last2000 but late
direction changes. Add a separately declared backward-difference study rather
than overwriting its outputs or treating future extrema as available labels.
D1=(M[t]-M[t-h])/(h*priorATR14) and D2=(M[t]-2M[t-h]+M[t-2h])/(h^2*priorATR14).
Using one ATR denominator avoids conflating changes in volatility with MA
curvature. Compare h1/h3, with/without ER and curvature at fixed thresholds.
The mathematical sign distinction is supported by OpenStax (accessed2026-10-27):
https://openstax.org/books/calculus-volume-1/pages/4-5-derivatives-and-the-shape-of-a-graph
Positive D2 while D1 is negative means declining deceleration, not an uptrend.

Three-session differences produce217 complete opposite-slope curvature alerts
in last2000:137 match a same-direction D1 zero-cross within10 sessions, but only
103 unique later crossings;80 alerts remain unconfirmed. Median matched lead3
sessions, forward5 price-direction agreement55.3%, versus50.9% on a different
D1-cross sample. This is not an independent-event accuracy comparison or proof
of profitable predictive improvement. One-session curvature produces508 alerts
and52.0% directional agreement. Curvature adds fragmentation: combined-h3 makes
592 detailed segments/284 single-day segments versus efficiency-h3's560/279.
Prefer a broad background plus observed burst/acceleration attributes; do not
use every curvature sign change as a trading-regime switch. Recent background
has51/64 range days (37 wide,14 normal), with13 rapid-up and13 rapid-down
sub-move days in the detailed layer. Prototype, no optimality/adoption claim.

## 2026-10-27 MA/ATR segmentation for bursts versus ranges

Purpose is directional rapid moves versus back-and-forth ranges, not merely
high/low volatility. Compare MA slope+ATR alone with MA/ATR plus ER and shock
events. ATR supplies amplitude, while path efficiency guards against labeling
wide oscillations as one-way moves. ADX/DMI is a mature alternative, but ADX
is trend strength rather than direction and introduces extra smoothing.
Prefer EMA20/ATR14/ER10 with explicit5-session displacement and3-session
confirmation as an interpretable first prototype. Sensitivity across12 fixed
MA/confirmation configurations diagnoses fragmentation, not profitability.
Freeze definitions and no-backfill timing in SEGMENTATION_DESIGN.md.
References accessed2026-10-27:
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/atr
https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators/average-directional-index-adx
https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/kaufmans-adaptive-moving-average-kama
Fast2-ATR/2% close shocks are separate observed event markers; never infer an
earlier regime boundary from a later price extreme. No production rule changes.

## 2026-10-27 supplemental sizing and volatility-aware exits

Compare fixed partial entry with inverse ATR-percent entry sizing. The former
is transparent and limits initial exposure; the latter varies the budget with
observable volatility but depends on the estimator and can miss rebounds.
Compare pending-reduction confirmation with a profit-activated ATR giveback
exit. Freeze321 cases in REGIME_SIZING_DESIGN.md before evaluating results.
Use actual account allocations, preserve ordinary absolute targets and record
restoration/stop interactions. Do not multiply shadow returns by an allocation.
References accessed2026-10-27:
https://www.nber.org/papers/w22208
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/atr
Moreira/Muir motivates evaluating lower risk during high volatility; this study
does not reproduce their factor portfolio, inverse-variance scaling or claimed
performance. Fidelity describes ATR-adaptive stops; observed daily closes and
next-open diagnostics remain necessary. Production remains unchanged.

All321 genuine full-history policies fail simultaneous return/DD improvement;
first1500-only selection retains baseline. Fixed75/weak-wide/current-turn
returns361.797% versus382.700%, full DD unchanged12.019%, recent-1.287%
versus-1.809%. Initial recent-best is+4.857% but full181.550%/DD21.795%.
Its July31 buy is an earlier stop recovery, so append a separately declared
common-state attribution review, preserving original source and checkpoint.
After identical baseline state throughJuly21, fork-best delayed3/ATR1.5/WMA
returns+2.839% recent with2.222% DD; double cost+2.659%, next-open+2.318%.
The corresponding genuine full-path policy returns158.296%/DD24.889%.
Local entry/exit mechanics improve, but broad feature detection does not
establish safe deployment across history. Fork rankings are retrospective;
no date switch or conditional policy is adopted.

## 2026-10-27 market-characteristic diagnosis before tuning

Compare volatility-only ATR with direction-efficiency ER plus volatility.
ATR captures amplitude/gaps but cannot identify noisy versus efficient trends;
ER captures path efficiency but not direction or absolute volatility. Prefer
separate descriptive diagnostics and causal ER20/ATR-percent regime detectors.
References accessed2026-10-27:
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/atr
https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/kaufmans-adaptive-moving-average-kama
Freeze13 baseline/regime-action combinations in REGIME_TUNING_DESIGN.md.
Use previous-close detector state, historical-only volatility ranks, hysteresis
and two-day confirmation. Retain one continuous account and select by first1500
only. Whole64-session similarities are retrospective diagnostic labels, never
runtime classifiers or untouched validation. Production behavior is unchanged.

Observed recent64-session ATR-percent is2.3607 versus historical-block median
1.3772 (30 blocks); meanER20 is0.1528 versus0.2190 and aboveSMA60 share29.69%
versus60.16%. Sign reversals47.62% versus50.79% do not support an unusually
frequent-flip explanation. Feature-conditioned delayed entries/faster exits
still reduce full-period return; first1500 selection retains baseline.
One wide-noise/direct-exit case improves mean return in the five retrospective
analogues (3.12% versus2.79%) but worsens full return/DD, illustrating why an
analogue-only score cannot establish a broadly better rule. No candidate is
adopted; retain all13 cases and cost/next-open sensitivities for review.

## 2026-10-26 SMA14..20 and missed turn diagnosis

Compare changing only the supplemental price average with extending EMA7 turn
eligibility3/5 sessions or accepting any positive EMA7 slope. The first changes
trend filtering but cannot recover a turn missed solely because WMA or original
signals blocked its only eligible day. Extended eligibility can recover delayed
confirmation, but can also buy a later weak rebound. Keep original, reversal,
exit and risk rules fixed. Declare28 cases in SMA_ENTRY_DESIGN.md before replay.
Use full history plus pre/post2026-07-21 inherited-account boundaries; retain
pre-cutoff selection and cost/next-open sensitivity. No production replacement
is inferred from an isolated recent fit. References accessed2026-10-26:
https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/sma
https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html
Fidelity explains shorter/longer trend horizons and smoothing lag; scikit-learn
documents chronological evaluation to avoid training on future observations.

Observed: current-turn SMA19/20 recent paths coincide and beat SMA14..18;
delayed SMA20 identifies August5/September24 entries missed by a turn-only
rule but worsens recent realized return. September28 reduction is held under
the seven-session lock; October7 WMA is positive; October13/14 SMA11 slopes
are0.1883%/0.2483%, above0.075%, delaying exit untilOctober15. Improving entry
recognition alone therefore does not resolve exit latency. Keep SMA20/current
defaults; joint entry/exit experiments need a separate declared comparison.

## 2026-10-26 unintended chart wheel zoom

Browser reproduction without any market refresh narrows the price window from
roughly0.83% to0.033% after unmodified wheel events over the canvas; only a few
candles remain visible. Current inside zoom enables wheel input unconditionally,
with no daily minimum span. Compare a minimum daily span (bounds extreme zoom
but still changes the user's window during page scrolling) with modifier-gated
wheel zoom (prevents accidental changes while retaining deliberate close-up).
Choose native `zoomOnMouseWheel: "ctrl"`, supported by the installed ECharts
InsideZoomModel declaration; keep slider and explicit zoom operation. Ordinary
scrolling should bubble to the page, independent of market session status.

## 2026-10-26 missed V-bottom entries around fixed v4

Freeze entry-delay, rebound/breakout/body-reversal, holding, exit-confirmation
and risk-recovery menus in V_RECOVERY_DESIGN.md. Compare fixed-gate V entry
with a V-only exemption, since slow averages can filter initial reversal days.
Enforce a peak before the lowest open and measure decline as1-low/priorPeak;
never use future extrema or trade an intraday threshold inferred from OHLC.
Keep original signals and cooldown priority. Confirm386 predefined rules;
also retain the292-rule exploratory and386-rule sequencing artifacts rather
than overwriting prior outputs. Stage-two interactions are exploratory.
Only first1500 selects the chronological diagnostic candidate; final500 was
already studied and is not an untouched holdout. Sources accessed2026-10-26:
https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf
https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html
These references motivate bounded declared menus and chronological analysis;
no prospective optimality or measured overfitting probability is claimed.

## 2026-10-26 additive held-peak six-percent exit

Compare adding a full-episode peak-close exit with replacing the existing
first-five entry-loss exit. Primary comparison preserves early4%, wait5,
trend recovery and all v4 gates. Highest held close resets only on a fresh
episode, not on an add or partial reduction; this protects unrealized profit
but can exit temporary pullbacks. Frozen five-case design and implementation
live in `research/nikkei-overlay-stability/TRAILING_STOP_DESIGN.md` and
`trailing-stop-six.ts`. SEC Investor.gov's stop-order bulletin confirms that
trigger prices do not guarantee execution prices (accessed 2026-10-26):
https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-15
Use observed closes and next-open diagnostics, never hypothetical threshold
fills. No production changes are implied by this descriptive comparison.

## 2026-10-26 cumulative loss versus peak drawdown stop grid

User clarifies that the loss need not occur within one day. Compare initial
position-episode close loss with highest-held-close drawdown; retain one-day
close loss only as a control. Episode loss measures loss relative to entry,
whereas peak drawdown also protects unrealized profit. Both causal close-based
rules can gap beyond their threshold and are not fills at the threshold price.
Compare whole-episode protection versus only its first five intervals, explicit
post-stop cooldown and optional trend recovery. Freeze1..10% by0.5% before
running, reuse hold5 and the SMA20/WMA research base, report neighboring
thresholds and first1500-selected versus final500 outcomes. Extend no production
risk behavior. Methodology and already-explored-data limitations remain as
documented in the previous risk studies.

## 2026-10-26 expansion under simultaneous return/drawdown constraints

User rejects buying lower drawdown with lower return. Retain hold5 as the
production baseline and require full-period return >=228.4374% with drawdown
better than -23.6207% for descriptive eligible alternatives. Compare quality
gates that avoid poor supplemental entries, partial rather than full risk
exits, profit-activated trailing protection, and causal trend recovery after
risk reductions. Cross these with current / WMA-negative / EMA-nonpositive
pending-sell confirmation. This can improve trade distribution rather than
only reducing exposure, but expands multiple-testing risk. Freeze the975-row
menu in `DRAWDOWN_EXPANSION_DESIGN.md`; inspect first1500-only selections and
next-open/double-cost sensitivity, disclose all rows and avoid treating final
500 as untouched data. Keep all expanded risk rules research-only.

## 2026-10-26 drawdown control after supplemental hold5

Compare explicit emergency close stops, early release of the supplemental
holding lock on trend weakness, and smaller supplemental initial allocation.
Stops can exit without an original sell and bypass protection, but may incur
whipsaw and gap losses. Early unlock only permits an already pending reduction
and retains the SMA guard; partial initial entry scales risk but can reduce
upside. Declare the39-rule menu in `DRAWDOWN_DESIGN.md`, use first1500-only
risk selection with90% development-return retention, and report final500 as
an already-explored diagnostic. Keep the authorized hold5 change separate
from these research-only conditions. Close stops are not intraday stop fills.
Use the same methodology sources and limitations as the bounded rule study.

## 2026-10-26 bounded entry/exit rule exploration

Compare two approaches before the follow-up experiment: maximize a fixed-rule
grid over all 2000 sessions, or select only on earlier chronological observations
and examine the later segment. Both reuse exact selected plans and a continuous
account. Full-period maximization is descriptive and vulnerable to repeated
selection; chronological selection reduces direct use of later returns but
still shares the already explored data and full-period-chosen base parameters.
Recommend a declared small rule menu, first1500-only selection, separately
reported final500 and expanding 500-session deployment diagnostics. Do not
call the final500 an untouched holdout or claim a fresh end-to-end strategy.

Official methodology references checked on 2026-10-26:
- https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html
- https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf

The former supports time-ordered splits; the latter explains why selection
among many backtests can overfit. Neither endorses a particular trading rule.
Test state versus turn entry, causal trend-confirmed release of pending sells,
and short supplemental-entry protection. Preserve original two-bar sequence
resolution, one account, pending target minima and unchanged source costs.
Keep source and rule identities, report all configurations, verify baseline
production parity and test rule cancellation/release/causality. This is isolated
research, not a production change, external integration or new market download.

## 2026-10-25 production integration of exact replay and resume acceleration

User authorized the first two measured improvements, conditional on unchanged
best-strategy selection. Compare persisting a new physical cursor/schema with
deriving a row/block offset from the existing checkpoint stage, completed
ordinal, cumulative counts and restored finalist pools. Choose the latter:
skip entire completed stages, seek within ordered candidate rows and preserve
the existing checkpoint/wire/search-model identities. Restore failed counts
as well as evaluated/total counts; no past stage is re-ranked or re-evaluated.

Initialize three-or-more-leg replay lazily on its first requested index. Only
an earlier inactive core or zero risk cap proves an allocation reset; advance
at least one transition after that reset to preserve requested signal events.
Without a proven reset, replay all history. Keep two-leg intrabar execution,
full-history signal construction, role selection and volatility warm-up intact.

Freeze complete pre-edit output hashes on a bounded all-stage matrix covering
all three objectives, ties, direction changes, gaps and different windows.
Compare full ranked results/parameters/weights and counts, not merely a winning
return. Exercise old-format atomic checkpoints at stage boundaries and inside
stages, failures, repeated interruption, multi-window consumers and full npm
tests. Keep the earlier audit snapshot and baseline source for independent
production differential measurements. No new network dependency or provider
access is needed; official Node profiling/recovery references and the measured
alternative comparison are recorded in the preceding review below.


Implemented in `lib/analysis/strategy-combinations.ts` after isolated
verification. No candidate domain, beam, weight grid, ordering/comparator,
execution rule, schema or version change is introduced. Removed the old
per-candidate skip branches because committed counters plus stage/row seeking
replace that recovery work. Restored failed counts now survive interruption.

Verification evidence:

- 36 frozen pre-change full-result hashes match for all three objectives,
  flat/rising/falling/volatile data and 10/128/160-bar windows. The hash covers
  all output rows, ordering, parameters, allocations, metrics and counts.
- 144 stage-interior/boundary checkpoint continuations match uninterrupted
  complete outputs under all three objectives on flat and volatile data.
  Additional repeated interruption/failure-count checks and five interior
  allocation cursors cover the complete production weight grids.
- An independent before/after timeline comparison on the frozen 4,677-bar
  actual source passes all 200 cases, including 108 inherited positions.
  Twelve complete range/sample/multi-range/rolling validation outcomes match
  across all objectives, with multi-year rolling folds.
- Completing the actual checkpoint's remaining 100,000 six-leg allocations
  yields identical complete outputs and 1,256,829 total evaluations. Baseline
  takes 31.068 s; integrated code takes 3.698 s (about 8.4x for this final
  stage including recovery/materialization, not the complete search).
- Same-cursor 8,227-evaluation samples take 5.385/5.728 s before and
  0.370/0.379 s after; result hashes match. A zero-new-evaluation recovery
  probe takes 3.244 s before and 0.023 s after with identical partial output.
  These comparisons use the original committed stage boundary, rather than
  the earlier audit's synthesized next-stage progress metadata.
- Scoped ESLint passes. The first full run passes all 384 unit tests and
  the production build, then exposes one old rendered/source assertion tied
  to `strategyBIndex = strategyAIndex + 1`. Updated that linked contract to
  verify the subsequent-candidate slice and exact row seek; all four rendered
  tests pass independently. No assertion is removed; the structural check
  remains backed by exact runtime selection/continuation tests.
- The final full `npm test` rerun passes typecheck, all 384 unit tests,
  the production build and all four rendered/source checks. Final diff checks
  pass, and the live seven-child queue remains healthy without error jobs.

`tests/screening-exact-performance.test.ts` and its synthetic fixture preserve
the independent pre-edit evidence. Ignored local reproduction scripts and
measurements live under `outputs/performance-integration-2026-10-25/`:
`benchmark.mjs`, `complete-parity.mjs`, `kernel-parity.mjs`,
`validation-parity.mjs` and their JSON/log outputs. The original audit input
and baseline are retained; production jobs, market data and caches are not
manually deleted or rewritten. Existing child rotation adopts the equivalent
core naturally without resetting the queue.

## 2026-10-25 exact screening performance review

Scope: read-only review of production computation, with disposable local
experiments under `outputs/performance-review-2026-10-25/`. Do not change active
jobs, source bars, production search breadth, execution rules or ranking.

Compared approaches before prototyping:

1. Optimize the existing serial kernel while preserving candidate order. The
   summary streaming timeline currently advances from index zero even for a
   ten-session scoring window. For three or more legs, a prior inactive core
   or zero volatility cap forces allocation to zero independently of older
   hysteresis. An exact reset-point start may avoid most prefix replay. Keep
   full causal signal construction, role selection, volatility warm-up and a
   full-history fallback. Equivalence must include inherited positions,
   signals, costs, return, drawdown and deterministic retained rankings.
2. Add intra-job Worker threads or raise job concurrency. Workers suit CPU
   work, but require bounded pools and deterministic reduction. The live host
   already advertises seven concurrent children on eight logical CPUs; this
   leaves less parallel headroom and adds merge/memory complexity. Prefer
   measuring and removing repeated work first.
3. Separate checkpoint persistence from compulsory process rotation. Current
   checkpoints always abort/restart the child. Adaptive rotation could retain
   JIT state while preserving atomic recovery, but needs actual heap/resource
   measurements and bounded fallbacks before implementation.

Use Node's in-process Inspector CPU profiler for a bounded isolated sample;
do not attach to or interrupt an active child. Record source identities,
profile limitations, measurements and prototype parity before recommending a
production change. Local artifacts are bounded, replaceable audit outputs;
no new recurring pipeline, cache or durable task is introduced.

Findings and bounded verification:

- Host: i7-9700, eight logical CPUs, approximately 64 GiB RAM. The existing
  relay health endpoint reports seven screening children. Leave the active
  pool and queued jobs unchanged during this review.
- A committed model-7 checkpoint from job `91892abf80d6b7359d94fc04`
  contains 4,677 causal Nikkei bars through 2019-01-24, with a ten-session
  scoring window starting 2019-01-10. The completed sextuple-discovery
  boundary supplies an isolated start of sextuple allocation. The original
  committed metadata is retained separately in the local snapshot.
- The audit-only reset prototype preserves full signals and risk caps and
  starts the three-or-more-leg state machine after its last guaranteed zero
  before the requested predecessor state. It retains full-history fallback,
  and leaves two-leg execution unchanged. All 200 comparisons across two
  through six legs, both tactical modes and five window lengths match exactly
  for requested timeline states, signals, chart fills, costs and performance;
  108 cases inherit an opening position.
- Two same-cursor optimizer samples each evaluate 8,227 new allocations.
  Baseline wall times are 5.613 and 6.138 seconds; prototype times are 3.356
  and 3.605 seconds. CPU times are 5.860/5.921 versus 3.563/3.547 seconds.
  Complete returned-result hashes match in all four samples. This is about
  1.69x wall speed, or 41% less time, for this resumed sample only.
- A separate 8,192-candidate six-leg kernel comparison takes 2.592 seconds
  versus 0.292 seconds, approximately 8.88x, with matching result hashes.
  This excludes cursor restoration and is not an end-to-end speed claim.
- The resume-cursor probe still spends 3.348 seconds reaching its first
  progress callback after only 35 new evaluations. Earlier completed work
  comprises 1,156,829 evaluations; current resume code revisits its nested
  loops, eligibility checks and ordinal skips. This probe includes setup and
  those 35 evaluations, not a pure isolated cursor-restoration measurement.
- In the sampled baseline CPU profile, `stateAt` and descendants account
  for about 38% of sampled elapsed time. The remaining profile includes
  completed-stage traversal and retention/setup. TSX emits anonymous/minified
  frames, so exact attribution of every anonymous frame is unavailable.
- Lower-priority code opportunity: compare scalar candidate rank before
  eagerly constructing `compactTarget`, compact order-fill maps and signal
  horizons for rejected standalone/entry-filter candidates. A bounded,
  immutable-input indicator cache is another opportunity. Neither has a
  measured speedup here. Do not introduce unbounded target caches.

Recommended production order is exact three-to-six-leg reset initialization,
direct restoration of completed-stage cursors/counters, then lazy finalist
materialization. Adaptive child rotation is secondary: observed checkpoint
writes are only about 15-26 ms, and restart/JIT benefits were not isolated.
Do not reduce the six-finalist/all-family domain or change ranking semantics.
A production implementation still needs full-suite execution, interruption/
resume parity and representative longer-history/multi-window validation.

Reproduce with
`node --import tsx outputs/performance-review-2026-10-25/audit.mjs`.
The saved input is hash-bound to the reviewed source; a changed source fails
explicitly. `summary.json`, two CPU profiles, the frozen local input and both
generated module copies remain under that ignored output directory. The
bounded audit completes in tens of seconds and uses approximately 300 MB RSS;
no new checkpoint/resume machinery is justified for the audit itself. These
are replaceable local review artifacts, with no automatic cleanup of source
jobs or raw data. Production code is unchanged; `npm test` is not rerun for
this documentation/audit-only task.

Primary documentation checked on 2026-10-25 (the local runtime is Node 24.11.1):

- https://nodejs.org/api/inspector.html#cpu-profiler
- https://nodejs.org/docs/latest-v24.x/api/worker_threads.html
- https://nodejs.org/api/v8.html#v8getheapstatistics


## 2026-10-25 remove quick search and widen full search by explicit request

Compared hiding the quick UI while keeping its library/search branches with
removing the complete feature boundary. The user explicitly chose removal.
Keeping dormant branches would preserve historical-library timing risks and
an alternative search policy. Remove controls, client/storage modules, metric
capture, transport fields and quick parent expansion; retain a rejection guard
for stale clients/jobs. No new framework, data provider or external integration
is introduced, so the existing shared optimizer/ledger architecture suffices.

Six finalists per family replace three, and all completed eligible families
replace the former95% ranking gate. Pair crossings grow from9 to36; higher
levels retain their previous full-mode beams and allocation search. Wider
search can cost more time and memory and does not prove future return gains.
Use a new shared search-result model to isolate older caches/checkpoints/tasks;
persist it in child metadata and cycle signatures. Retain old files and dormant
browser records rather than perform destructive data cleanup. No engine wire
protocol version or endpoint change is required for current full requests.

## 2026-10-25 choosing segmentation length with an expanded overlay grid

User corrected the earlier experiment: expand periods to5..16 and infer a
segment length instead of treating100/300 as fixed. Compare retrospective full
optimization with strict previous-block/next-block deployment, retaining the
latter as the test of periodic retuning. Rechecked official TimeSeriesSplit
and Bailey backtest-overfitting references on2026-10-25; same URLs below.
Declare11 segment lengths before evaluation; all use matching1500-day ranges,
development-only length selection, independent flat training starts and one
continuous live account. Explicit current-distance tie-breaking handles identical
training paths without silently selecting arbitrary periods.40-session training
has a median72 tied winners, highlighting effective information scarcity.

13824 full-period settings still select EMA8/SMA10/WMA14/0.10%,166.2851%,
below holding176.7222%. Development selects252-day blocks; its last500 return
17.0804% and common1500 return60.3530% trail holding65.8165% and169.5463%.
Every declared block policy trails holding on both ranges. Frozen age profiles
show no dependable initial edge from which to estimate a profitable expiry.
These are conditional findings, not proof that all unequal train/update pairs
or all future strategies fail. The quick-library vintage and prior-observation
limitations remain. Design/code and source hashes identify new independent
derived window caches; original research outputs are preserved.

## 2026-10-25 2000-session overlay calibration stability

User confirmed the latest ten-session-window run used quick screening. Compare
fixed retrospective parameter sensitivity with chronological rolling calibration;
the latter is preferred for estimating deployment degradation, but both remain
conditional on original quick winners and unverified historical library vintages.
Primary references checked 2026-10-25: scikit-learn TimeSeriesSplit,
https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html;
Bailey et al., https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf.
The references inform chronology and multiple-testing caution; they do not
validate any particular parameter or justify an independent holdout claim.

`research/nikkei-overlay-stability/DESIGN.md` declares 5839 fixed configurations,
four 500-session segments, five calibration histories, seven cadences and two
selection scores before calculation. The same inherited account and pending
sells continue through parameter changes. Training ends before deployment day.
The actual 1293 quick selections cover 2018-08-08..2026-10-23. Candidate
fingerprints change from 159 to171 tuples on 2024-11-22. Underlying historical
library-training dates cannot be verified from the persisted request evidence.

Current mixed controls return128.6533%/-30.3825% drawdown; holding176.7222%/
-31.7989%. Full-grid best EMA8/SMA10/WMA14/0.10% returns166.2851%/-29.0334%,
but only23/81 adjacent settings exceed current; adjacent median is118.8389%.
The development-selected 756-session history/252-session cadence returns29.8558%
in development but10.0244% in the final500, versus current45.8243%. The whole
common-period best cadence (60 sessions) is a post-selection diagnostic and
also trails current in the final500. No dependable automatic cadence is proven.

Supplementary one-dimensional diagnostics were added after the primary results
and are labeled post hoc. EMA8 alone is selected using the first1500 among
entry periods7..15; it returns152.5533%/-28.4933%, final50058.0582% versus
current45.8243%. Next-open sensitivity120.1782% exceeds current106.7989%,
conditional on unchanged original winners. This is a minimal forward-testing
candidate, not a production change. Other single-dimension training winners
fail to beat current in the final block. Frozen-vintage age bands overlap;
their modest first120-session mean advantage and later decline do not identify
a statistically established expiry date. No new external market data was used.

## 2026-10-24 overlay average-type experiment

Two approaches were assessed: replace all three overlay averages uniformly,
or independently select their types/periods. Uniform replacement is easier to
interpret but cannot isolate entry, gate and exit interactions. Independent
replacement provides matched controls and flexibility but raises multiple-test
risk. Research compares both, without changing production rules.

Reuse existing `sma`, `ema` and `wma` from `lib/analysis/indicators.ts` rather
than introducing a second formula implementation. EMA seeds from the full
source history, WMA gives the latest window's newest close the greatest weight.
Only SMA permits the exact close(t)-close(t-N) sign identity. All three use
consecutive normalized average changes for exit thresholds. Prefix-causality,
strict threshold equality, production parity and resume identity tests pass.
The 7..15 / eight-threshold menu is user-directed. No external data or library
selection is involved. Baseline reconciliation and next-open sensitivity expose
implementation/execution differences; neither resolves same-sample overfitting.

## 2026-10-24 shipping the fixed SMA11 flat-entry gate

Reuse the shared account controller instead of adding separate page-specific
target rewrites. The fixed gate uses the exact SMA slope sign identity, rejects
negative slopes only, and checks native buys against preceding completed data.
The production cycle10 three-flag ledger reconciles the research 83.05769%
result and all 57 fills. The user chose a default-checked independent control;
this product choice does not add independent validation of the historical best.

## 2026-10-24 shipping independent SMA12 controls

Compared duplicating research replay in each page versus extracting a shared
account state machine. Choose the shared controller so ordinary next-open and
cycle-close callers preserve their distinct execution contracts. Native order
fills keep their price and consult only completed previous-bar indicators.
Cycle selections remain unchanged to reproduce the tested 74.6273% account;
ordinary research optimizes candidates with its own enabled settings and may
select different winners. Defaults are checked by explicit user direction.
The earlier AQR/overfitting references supply research context, not approval
or evidence of prospective performance. No additional integration is introduced.

## 2026-10-24 deferred exit guards capped at SMA12

Compare slope-only, price-only, and conjunctive guards on the same inherited
SMA12 supplemental-entry account. Pending sells release daily when protection
fails; discard-only and supplemental-only rules are separate diagnostics.
User superseded the initial longer-average grid with SMA7..12. Daily slopes
are normalized SMA ratios, not chart angles. Thirty fixed guards plus four
policy/stability diagnostics are disclosed, including failures. Favor pending
requests for interpretability; do not ship a historical highest-return rule.
SMA12 >0.1% improves range coverage but slightly reduces full return and worsens
drawdown versus unguarded SMA12. Raising the threshold loses the second rally.
All sample splits have been seen and do not establish independent validation.
Primary references rechecked 2026-10-24: trend persistence background,
https://www.aqr.com/insights/research/journal-article/a-century-of-evidence-on-trend-following-investing;
multiple-testing risk, https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf.
Neither source validates this particular instrument, guard or threshold.

## 2026-10-24 missed Nikkei rallies and allocation ensembles

- Current clarified design: combine current selected-strategy states from
  independent trailing windows with the existing cycle10 evidence into one
  account decision; do not split funds or assume future phase switches.
  A 22-tuple registered trend menu is screened causally at 298 dates over
  20/40/60/80/120 sessions. Nine joint rules plus twenty-one confirmation rules
  are disclosed. Primary candidate 40/80 + ADX14>=20/+DI>-DI gives 48.89%,
  still below close-proxy holding 57.32%; larger full-grid validation remains
  unavailable. The menu is not represented as exhaustive engine output.
- Additional primary indicator reference accessed 2026-10-24:
  https://www.tradingview.com/support/solutions/43000502250-directional-movement-dmi/
  distinguishes ADX strength from +DI/-DI direction. An explicit persistence
  follow-up tests this interpretation without fitting per-window boundaries.
  All rounds share already seen data and have selection bias.
- User supplied four retrospective rally intervals. Compare multiple trailing
  screening horizons against an independent fixed trend core plus the existing
  ten-session tactical account. The former preserves optimizer architecture but
  can share the same empty-position failure; the latter is inexpensive and keeps
  trend exposure independent of recent-window reversal winners.
- Primary references accessed 2026-10-24: AQR Hurst/Ooi/Pedersen trend-following
  research, https://www.aqr.com/insights/research/journal-article/a-century-of-evidence-on-trend-following-investing;
  Bailey et al. backtest-overfitting paper,
  https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf.
  These justify hypotheses and validation discipline, not specific Nikkei returns.
- Research implementation is isolated in `research/nikkei-cycle-rallies/`.
  Freeze exact current source prefixes/winners, reconcile the primary ledger,
  disclose all thirty fixed alternatives, test close/next-open conventions,
  retain costs and compare the full period as well as selected rally intervals.
- Results do not establish benchmark outperformance. The 70% EMA10/30 plus
  30% cycle10 candidate improves full return to 40.80% but buy-and-hold returns
  57.32%; drawdowns are -12.81% and -22.70%. This is a conditional research
  allocation design, not a validated alpha claim. The four intervals were
  supplied after observing prices, so they cannot serve as holdout validation.
- Archived 20/40-cycle results cover three intervals under a different ranking
  model/strategy ceiling. Exact prefix and complete shared-date checks permit
  an explicitly exploratory comparison only. Both miss the fourth rally.

## 2026-10-24 period-specific quick screening

Official references accessed 2026-10-24:
https://scikit-learn.org/stable/modules/grid_search.html and
https://scikit-learn.org/stable/common_pitfalls.html#data-leakage.
Exhaustive grids and bounded candidate searches both rerank on the active data;
reusing parameter-selection data does not establish independent validation.
Compared: (1) infer ranges from winner-only archives, which is cheap but misses
all losing families and cannot reconstruct their top ten; (2) retain compact
per-family top-ten complete tuples during exhaustive traversal. Choose (2).
It adds at most ten metric records per family, preserves parameter dependencies,
and leaves ordinary full mode unchanged. The user clarified that quick mode
uses the top three distinct execution finalists in combination search and expands
each category's top thirty allocated parents; it does not reuse the ordinary
three-finalist/95-percent/wider-parent policy.
Existing cycle results are supplemental winner observations only, never a complete
library. The user chose future full runs to create libraries rather than rerunning
this active batch. A missing/incomplete library blocks quick mode explicitly.
Use the latest complete single-window screen for each instrument/window/objective/
cost/exclusion/model key; do not compare raw returns across different windows.
Freeze the chosen tuples for a run and persist them with resumable cycle tasks.
Quick results never retrain their own library. Reusing a later library over earlier
historical decisions is adaptive research, not independent out-of-sample evidence.
The optional candidate transport uses existing JSON options forwarding; no endpoint
or required protocol change, relay restart, or active-batch migration is necessary.


The user initially requested ten quick tuples per family. The N225 grid has
53 eligible volume-excluded families and 39,934 tuples; retaining ten would
produce 503 standalone tuples but 123,869 pair crossings, substantially more
than ordinary top-three pairing. After reviewing that trade-off, the user
changed quick mode to three tuples. It now traverses 159 standalone tuples,
a 99.6% reduction at that stage, uses 3 x 3 crossings and expands only the
previous category's thirty best allocated parents. Compact full-run libraries
still retain ten metric rows for compatibility; only their top three are loaded
for quick work. Overall speedup is not a guaranteed percentage.

### Detailed five-strategy cost audit

Read-only local audit on 2026-10-24 of batch
`4055816d2e7c57dd0388e9fa`: 298 ten-session units, maximum five strategies,
no EMA-refinement filters. Twenty-five requests exclude four volume-dependent
families (53 families); 273 use all 57. The earlier 53-family-only illustration
is not the scope of every unit in this batch.

Captured ordinary checkpoint: job `3a7d0dfecfbc1f1991662189`, completed
quintuple discovery at 557,896 evaluations. Its remaining five-strategy
allocation replay is 864 * 125 = 108,000, yielding 665,896 evaluations.
The stored finalist pools contained 55 combination-eligible families, 165
parameter finalists, 1,483 pair finalists, 744 triple parents and 864 finalists
each for triples, quadruples and quintuples. Allocation-grid sizes for two
through six legs are respectively 10, 36, 84, 126 and 126. The reference
allocation is already evaluated during discovery; replay uses grid size minus
one, avoiding double counting.

| Stage | Ordinary checkpoint-derived evaluations | Quick conservative bound |
| --- | ---: | ---: |
| Standalone | 45,196 | 57 * 3 = 171 |
| Pair discovery | 1,483 * 9 = 13,347 | 1,594 * 9 = 14,346 |
| Pair allocation replay | 1,483 * 9 = 13,347 | 1,594 * 9 = 14,346 |
| Triple discovery | 117,987 | 30 * (57 - 2) * 3 = 4,950 |
| Triple allocation replay | 864 * 35 = 30,240 | 30 * 35 = 1,050 |
| Quadruple discovery | 134,391 | 30 * (57 - 3) * 3 = 4,860 |
| Quadruple allocation replay | 864 * 83 = 71,712 | 30 * 83 = 2,490 |
| Quintuple discovery | 131,676 | 30 * (57 - 4) * 3 = 4,770 |
| Quintuple allocation replay | 864 * 125 = 108,000 | 30 * 125 = 3,750 |
| Total | 665,896 | 50,733 |

Quick pair sets are C(57,2) minus two declared-equivalent pairs = 1,594;
ordinary C(55,2) minus those pairs = 1,483 for this checkpoint. Quick three-
and higher-leg discovery bounds exclude used IDs but ignore equivalence
exclusions, so actual quick counts may be lower. Its top-thirty pools are
assumed full; fewer valid results also reduce work. Reduction versus this
ordinary example is 92.3812%, or 7.6188% of the evaluation count. Per-stage
costs are not equal, so 13.1255x fewer evaluations is not a speed claim.

At the 231-completed-unit audit snapshot, 53-family results had a median
584,049 evaluations (25 observations), and 57-family results a median 665,512
(206 observations). The quick bound with 53 families is 45,717 evaluations.
Using those observed medians to estimate the entire frozen request manifest:
ordinary = 25 * 584,049 + 273 * 665,512 = 196,286,001;
quick bound = 25 * 45,717 + 273 * 50,733 = 14,993,034.
This projects 92.3616% fewer evaluations across the 298-unit batch, rather
than reporting the unfinished ordinary jobs or unrun quick jobs as measured.
The dominant savings come from replacing hundreds of intermediate parents
with thirty, not merely limiting final display to thirty. Search results can
differ because candidate pruning is not an equivalent-result acceleration.

## 2026-10-24 successful but date-lagged Nikkei primary

- Reproduced the live failure: Yahoo daily requests returned through 2026-10-22
  with successful HTTP/status-complete while official CSV/archives already
  included 2026-10-23 (open 62667.05, high 62786.89, low 61462.61, close 62693.16).
  Official source checked 2026-10-24:
  https://indexes.nikkei.co.jp/en/nkave/archives/data and
  https://indexes.nikkei.co.jp/nkave/historical/nikkei_stock_average_daily_en.csv.
- Compared source replacement with missing-date insertion. Replacement would
  switch health/source identity and can truncate full Yahoo history because
  the official recent CSV has raw metadata and shorter coverage. Chosen approach:
  keep the configured primary, compare two overlapping completed OHLC bars,
  and insert only missing official dates with per-bar provenance.
- Recent weekday gaps and the last completed Tokyo weekday only trigger a
  verification request. A holiday, unavailable publication, price mismatch,
  insufficient overlap or unclosed bar never generates an invented candle.
- Reuse the existing official adapter and canonical merge for later primary
  catch-up. No new provider credential, scheduler, or persistent server cache is
  needed. The repair is bounded to the ten-bar official tail and 10,000 retained
  canonical bars; older unresolved holes require separate history recovery.

## 2026-10-24 conflict-only next-day confirmation experiment

- Compared immediate incoming-winner, immediate previous-winner, conflict-only
  one-day wait with a two-bar next-winner lookback, and the requested three-bar
  lookback. Non-conflict decisions remain on two bars in both wait variants.
  Reused exact causal prefixes, existing directional/sequence rules and shared
  close-price ledger; no new external library or market feed is required.
- Of 37 archived replacement conflicts, 27 have an exact next-session winner
  (14 dates). Ten cannot be evaluated and are not filled with stale winners.
  Paired 10-session outcomes at 50% inherited exposure and 5 bps commission plus
  5 bps slippage: three-bar delay versus two-bar delay is 0 wins, 14 losses,
  13 ties, averaging -1.330 percentage points. Versus immediate previous-winner,
  it is 5 wins, 21 losses, one tie, averaging -2.759 points.
- Thirteen continuous histories containing conflicts have every required next
  winner: delayed-three beats old-on-conflict in four and loses in nine. These
  histories overlap. Missing next-session results exclude eight other histories.
  No universal statistical conclusion is justified by 14 distinct dates.
- The user chose to retain old-on-conflict for product execution. Delayed-three
  remains a reproducible research artifact only. Its assumptions and results
  are documented in `research/nikkei-cycle-conflicts/DELAYED_CONFIRMATION.md`.

## 2026-10-24 Nikkei cycle same-day proxy execution

- Verified JPX's current cash session closes at 15:30 JST (14:30 UTC+8),
  following the 2024-11-05 extension from 15:00 JST. SSE closes at 15:00 UTC+8.
  Sources accessed 2026-10-24:
  https://www.jpx.co.jp/english/equities/trading/domestic/01.html and
  https://www.jpx.co.jp/english/corporate/news/news-releases/1030/20241103-01.html
  and https://english.sse.com.cn/start/trading/schedule/.
- Compared default next-open execution with explicit close execution. TradingView
  documents `process_orders_on_close`; Backtrader documents `set_coc`. Both
  distinguish close simulation from ordinary next-open orders:
  https://www.tradingview.com/pine-script-docs/concepts/strategies/ and
  https://www.backtrader.com/docu/broker/.
- Choose a cycle-only close-price replay using the existing allocation executor's
  explicit price fills. This reuses costs, account continuity, and marker semantics
  without changing ordinary backtests or historical optimizer rankings. A global
  execution-policy change would also alter ranking, checkpoint compatibility, and
  every other feature; that broader migration is excluded.
- Only Nikkei 225 completed daily bars qualify. The last two bars end at the
  screening decision itself. Include the final evaluation close. Never apply a
  new target retroactively to the return that ended at that close.
- Nikkei close is a user-requested proxy for a later China-market operation,
  not an executable index quote or a domestic ETF NAV/price guarantee. Currency,
  premium, calendars, data delivery, and computation latency are not modeled.
- Conflict policies must be fixed before observing future returns. Compare both
  from the same inherited account, report overlapping event samples separately,
  and never choose a winner per event using its future performance.

## 2026-10-03 evidence-based standalone-rank pruning

### Question and evidence

The local hypothesis was that winning multi-strategy plans use only the highest
ranked standalone strategy families, so lower-ranked families could be removed
before pair and higher-order screening. The reproducible command
`npm run analyze:screening-pruning` reads existing local-engine checkpoint
generations without mutating them. For each job it ranks each family by its
best standalone finalist under the production comparator, then asks whether
every leg of each stored two- through six-strategy category winner is inside a
candidate percentile.

The current state contained 215 checkpoint generations. Twenty-seven had both
at least 50 completed standalone family rankings and completed combination
results, producing 85 strategy-count categories: 27 pairs, 27 triples, 14
quadruples, 9 quintuples, and 8 sextuples. All usable jobs optimized total
return, so the evidence does not establish the same cutoff for balanced-score
or Sharpe runs.

| Standalone-family cutoff | Exact winner retained | Objective-equivalent stored alternative | Worst observed return loss | Theoretical pair-space reduction |
| --- | ---: | ---: | ---: | ---: |
| 50% | 60.0% | 69.4% | 1.189 percentage points | 74.6% |
| 80% | 77.6% | 83.5% | 0.970 percentage points | 34.9% |
| 90% | 85.9% | 91.8% | 0.284 percentage points | 17.3% |
| 95% | 98.8% | 100.0% | 0.000 percentage points | 7.1% |

The median winning combination needed a rank-22 component and the 90th
percentile needed rank 53 of 57. Low standalone rank therefore does not imply
that a signal is irrelevant inside a core/tactical or core-satellite plan.
Some low-ranked legs are inactive or weak alone but alter timing, allocation,
or diversification when paired. The proposed small `x` is not supported.

### Approaches compared

1. **Hard standalone percentile.** Deterministic, simple, and shared by every
   validation mode through the central optimizer. It directly reduces pair and
   expansion candidates, but can discard complementary legs. A 95% cutoff is
   the smallest tested value with an eligible, objective-equivalent stored
   alternative in every observed category; 90% and below produced measured
   losses.
2. **Successive halving or Hyperband.** These methods allocate increasing
   budgets to promising configurations. They can save substantial work when a
   cheap low-fidelity score predicts the final score, but daily strategy
   screening has no verified fidelity that preserves full-history causal state,
   opening exposure, and the selected-window objective. Truncating history or
   bars would change the problem rather than accelerate the same problem.
3. **No rank pruning; optimize execution only.** This preserves every
   complementary family and the prior result contract, but cannot deliver the
   requested candidate-count reduction. Existing bounded beams, checkpoints,
   compact targets, and process isolation remain necessary regardless of the
   percentile decision.

Primary references: the original successive-halving formulation in
[Jamieson and Talwalkar (AISTATS 2016)](https://proceedings.mlr.press/v51/jamieson16.html),
the adaptive resource-allocation extension in
[Li et al., Hyperband (JMLR 2018)](https://www.jmlr.org/papers/v18/16-558.html),
and the portfolio complementarity foundation in
[Markowitz, Portfolio Selection](https://doi.org/10.2307/2975974).

### Decision

Keep the complete 45,196-parameter standalone and EMA-refinement stages so the
family ranking remains exact. Before every pair, triple, and higher-order path,
retain `ceil(95% * completed standalone families)` under the active production
objective, with a minimum of two. With the current 57-family catalog this keeps
55 families. The shared optimizer makes the rule apply to period, range,
multi-period, rolling, shortcut-batch, and cycle-validation screening without
duplicating orchestration logic. Increment the result model so older
checkpoints and latest-result caches cannot mix with the changed search domain.

This is a conservative reduction, not a claim of large end-to-end speedup. The
7.1% theoretical pair-space reduction overstates total savings because the
standalone grid remains exhaustive and later search is already beam-bounded.
Revisit a lower cutoff only after the same report contains enough balanced and
Sharpe jobs and a predeclared loss tolerance.

## 2026-10-02 disconnect-safe cycle execution

The observed failure cancelled 1,529 unfinished units at the same instant that
the browser page reloaded into an unhydrated state. The application and relay
processes stayed healthy, so a browser connection close was incorrectly being
treated as an explicit cancellation command.

Two recovery models were compared:

1. Keep connection ownership but add a reconnect grace timer. This reduces
   short-refresh failures, but a sleeping or discarded tab can outlast any
   chosen timer and still cancel a valid bounded run.
2. Make the already-persisted coordinator queue authoritative until completion
   or an explicit Pause/reset request. The browser connection becomes an
   advisory progress stream; a restored `running` IndexedDB task automatically
   reattaches to deterministic job IDs after reload. This was selected because
   queue size, child concurrency, checkpoints, retention, and cancellation are
   already bounded independently of the page.

Node documents a response `close` as a connection-lifecycle event, including
premature socket closure, not evidence of user intent. MDN also documents that
`beforeunload` and `pagehide` are not reliable session boundaries. Protocol v8
therefore removes cancellation from both signals. Explicit Pause and reset
still use the durable batch-cancellation endpoint, while a disconnected queue
continues and survives coordinator restart through its atomic manifest.

Primary references, accessed 2026-10-02:

- Node.js HTTP connection and response-close behavior:
  `https://nodejs.org/api/http.html`
- MDN `pagehide` lifecycle and reliability notes:
  `https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event`
- MDN `beforeunload` reliability and lifecycle guidance:
  `https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event`

## 2026-09-26 cycle screening-period range and combination ceiling

Two range models were compared: one optimizer request containing multiple
sample periods, which would aggregate ranks and lose a distinct winner per
period, and independent `(decision date, screening period)` units sharing the
existing immutable bar batch. Independent units preserve the requested
per-period full-backtest results and reuse the current resumable queue, so that
model was selected. The inclusive range is expanded deterministically from
start/end/step, and the 2048-unit bound limits total work.

For the combination ceiling, filtering six-leg results after a full run would
still spend time and could discard the best eligible lower-order result during
winner selection. Passing the ceiling through the shared screening options and
stopping staged expansion was selected instead. The default remains six, so the
research workspace retains its existing behavior while cycle validation can
choose any maximum from two through six.

The 2048-unit frontend ceiling must match every loopback batch endpoint. Keeping
the coordinator at 512 rejects a valid 672-unit request before any job is
created; splitting the request would also require multiple leases and partial
submission recovery. The coordinator boundary was therefore raised to 2048 as
one atomic batch, and protocol v7 forces the launcher to replace stale v6 relay
processes that still enforce the old limit.

## 2026-09-26 trend-triggered strategy-cycle screening

The cycle product previously screened on a fixed integer cadence. The requested
operating model instead treats a strong same-direction trend candle as unlikely
to justify an expensive exhaustive reselection and screens on a contrary candle,
doji, or neutral short trend. Two implementation shapes were compared:

1. Keep the fixed decision grid and discard completed screening results after
   detecting continuation candles. This preserves the old queue shape but does
   not reduce computation.
2. Derive the causal decision grid from OHLC before submitting jobs. Always
   screen once before evaluation, then submit only eligible dates. This reduces
   both optimization work and stored winners and was selected.

A visual chart angle was rejected because it changes with axis scale. The
selected definition uses the one-bar percentage slope of MA(2), maps one percent
per bar to one slope unit, and applies `atan` before comparing with 30 degrees.
Every submitted job still ranks candidates over the complete configured trailing
screening window.

Two position-transition designs were also compared. Immediately adopting a new
plan's current historical target can invent a rebalance whose originating signal
predates selection. Resetting each plan to cash breaks continuous-account costs
and state. The selected method inherits the prior account allocation and inspects
only the new plan's final two bar-to-bar target changes. Same-direction sequences
use the final target, reduce-then-increase holds, and increase-then-reduce may
only reduce. Directional clamps ensure an action label cannot reverse the actual
inherited position. The report therefore needs one strategy account and one
buy-and-hold benchmark rather than the prior four strategy hypotheses.

This is a repository-local execution-policy change with no new dependency. It
reuses the existing point-in-time screening, continuous allocation backtester,
bounded local queue, and prior walk-forward/look-ahead research documented
below.

## 2026-09-25 existing cycle state cleanup

The user's corrected retention target is the current completed 356-result
N225 task, not all 1,124 old cycle results. The device task record shows
356/356, 504 evaluation sessions, N225, 128-session total-return screening,
and a 2026-09-25 last bar. The matching local batch has exactly 356 complete,
contiguous decision jobs (6169-6524). Keeping all old results in compressed
archives would preserve unused candidate duplication; deleting blindly by age
could remove the current task. The chosen procedure validates the exact batch
manifest, compacts its results to their unchanged winners, then prunes every
other job and batch directory. One-result replay proved the procedure can
continue after interruption. This is a local data-retention decision based on
the current task record and coordinator state; no external source is involved.

## 2026-09-25 cycle result storage and chart scope

The local job result files contained 1,132 JSON results totaling about 1,179 MiB. A sampled 1.1 MiB result held about 0.99 MiB in 210 combination candidates, while cycle validation consumed only the highest-ranked candidate. Two local options were considered: compress every result file or persist only the selected cycle winner. Compression preserves unused candidates and adds decompression and format migration; winner-only persistence follows the existing consumer and preserves the full format for other screening workflows. The winner-only result remains a valid screening outcome with one populated winner array and unchanged summary fields. Existing files remain readable. This is a local data-shape correction based on repository evidence and required no external technical dependency.

The pair chart now receives one shared market series in the page and derives OHLC candles for its selected window. This avoids copying market bars into each transition and keeps the report focused on frozen forward return comparisons and rebalance dates. The chart span and minimum evaluation history share the screening-window + 20 + 1 rule.

## 2026-09-24 daily strategy stability and champion transitions

The requested question is how long a selected 128-session winner remains
stable and whether a newly selected winner justifies replacing the old plan.
Two validation designs were compared:

1. Treat the next screening winner as a retrospective oracle and compare its
   rebalance events with the prior winner. This diagnoses signal timing but
   moves a future-selected plan backward, so it cannot measure causal plan
   lifetime or executable replacement value.
2. Screen causally every session, merge consecutive exact winners into
   stability episodes, and freeze every old/new winner transition for forward
   5/10/15/20-session replay. This preserves the daily selection path and makes
   the future comparison genuinely out of sample relative to the change date.

Option 2 was selected. Both plans use the same cash start and configured costs;
a later winner does not censor an earlier comparison. Recommendations require
multiple complete transitions and a material majority rather than responding
to one selected winner. This matters because exhaustive selection reuses the
same history across many candidates: White's Reality Check describes the
resulting data-snooping risk, while the Deflated Sharpe Ratio literature shows
why the best observed Sharpe is inflated by multiple testing and non-normal
returns. The first implementation therefore uses transparent empirical gates
instead of presenting one in-sample rank change as proof of superiority.

Primary references, accessed 2026-09-24:

- Halbert White, “A Reality Check for Data Snooping”:
  `https://doi.org/10.1111/1468-0262.00152`
- David H. Bailey and Marcos López de Prado, “The Deflated Sharpe Ratio”:
  `https://doi.org/10.2139/ssrn.2460551`

## 2026-09-23 adaptive multi-CPU screening

The cycle-validation batch contains independent `(decision, screening window)`
optimization jobs, but the coordinator previously ran only one child process.
Two parallelization boundaries were compared:

1. Split one optimizer traversal across Worker threads. Node documents Worker
   threads as appropriate for CPU-intensive JavaScript and capable of shared
   memory, but QuantScope's later stages mutate ranked finalist beams in stable
   ordinal order. Parallel reduction would require a new deterministic merge
   kernel and would weaken the existing disposable-process heap boundary.
2. Keep each job's exact traversal unchanged and run independent queued jobs
   in separate Node child processes. This reuses the existing checkpoints,
   watchdog, cancellation, and OS-level heap reclamation while allowing the OS
   to schedule work across CPUs.

Option 2 was selected. The pool uses `os.availableParallelism()` rather than
`os.cpus().length`; Node explicitly recommends the former for application
parallelism. It reserves one logical CPU, reserves 25% of physical memory with
a 2 GiB floor, assigns a conservative 4 GiB budget to each child, and caps the
automatic pool at eight. The resulting policy stays at one child on an 8 GiB
host, selects three on a 16 GiB host even with many CPUs, and selects seven on
an 8-CPU/64-GiB host. These are startup resource bounds, not claims that every
stage scales linearly; shared disk bandwidth and unequal job durations can
reduce speedup.

Primary references, accessed 2026-09-23:

- Node.js `os.availableParallelism()` and guidance not to use CPU-array length:
  `https://nodejs.org/api/os.html#osavailableparallelism`
- Node.js child-process isolation and per-process V8 memory:
  `https://nodejs.org/api/child_process.html#child_processforkmodulepath-args-options`
- Node.js Worker threads for CPU-intensive JavaScript and shared memory:
  `https://nodejs.org/api/worker_threads.html`

## 2026-09-23 background-safe strategy-cycle scheduling

The original browser loop submitted one optimization only after the preceding
result returned. Background-tab suspension therefore left the local engine
idle between units even though each individual optimization was resumable.

Two corrections were compared. A new server-owned cycle-analysis service
could select winners and build reports without a browser, but it would move
TypeScript analysis semantics into a second runtime boundary and require a new
durable task/result protocol. The smaller alternative is to pre-submit the
already bounded set of independent `(decision, screening window)` jobs to the
existing loopback coordinator in one compact full-series batch. It already
provides durable execution, checkpoint restarts, cancellation, and seven-day
retention. The second option
was selected: it changes scheduling ownership without duplicating selection or
portfolio logic. IndexedDB stores deterministic job IDs so the page can later
collect results; report construction remains in the shared browser analysis
modules.

The queue is still local-machine work. A local relay restart pauses automatic
advancement until the page is reopened and Continue re-registers the persisted
requests. Cross-device and hosted unattended execution remain out of scope.

### Exact compute and memory reuse

The first batch implementation uploaded bars once but wrote a sliced
`bars.bin` into every unit directory. Three exact alternatives were compared:

1. Hard-link one file into every unit. Node supports `fsPromises.link`, but the
   links still expose the complete series to every child and couple retention
   to platform-specific link behavior.
2. Use `SharedArrayBuffer` or parallel Workers. Shared memory avoids copies
   within one agent cluster, but cycle computation uses disposable Node child
   processes for heap reclamation; shared-memory synchronization would weaken
   that isolation and does not survive restarts.
3. Keep one immutable batch file and place a validated prefix count in each
   unit request. The child deserializes the columnar buffer and constructs only
   prefix bar objects. This preserves process isolation, checkpoint recovery,
   and future-bar exclusion while reducing bar-input disk use from approximately
   `O(units * history)` to `O(history + unit metadata)`; independent result and
   checkpoint files remain per unit.

Option 3 was selected. The same-decision windows also reuse the four
range-independent EMA entry-filter eligibility arrays, and checkpoint identity
hashes the decision prefix once. A joint multi-window optimizer was not used:
after standalone ranking, each window can retain different parameter finalists
and therefore different pair and higher-order beams. Sharing those window-
specific stages would change results; holding every raw target for later reuse
would also trade CPU for an unbounded cache. The exact bounded design shares
only immutable inputs and range-independent derivations.

Primary references, accessed 2026-09-23:

- Node.js `fsPromises.link`:
  `https://nodejs.org/api/fs.html#fspromiseslinkexistingpath-newpath`
- MDN transferable objects and zero-copy `ArrayBuffer` ownership transfer:
  `https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects`
- MDN `SharedArrayBuffer` synchronization and sharing semantics:
  `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer`

## 2026-09-22 strategy-cycle validation orchestration

The feature must repeatedly select a strategy using only information available
at a historical decision date, then measure how long that selection remains
useful. Walk-forward analysis and time-series cross-validation both preserve
chronological order; random folds would leak future regimes into selection.
QuantConnect's walk-forward overview describes periodic re-optimization, while
scikit-learn's `TimeSeriesSplit` documents expanding chronological training
sets and a gap option. QuantScope therefore uses inclusive historical prefixes
and next-bar execution at every decision.

Two implementation options were compared. A browser page can reuse the current
screening client/local engine, needs no schema migration, and can checkpoint
after each expensive unit, but it schedules new units only while open. A new
server-side queue could continue after page closure and coordinate across
devices, but it would require durable job/result schemas, ownership, service
lifecycle, cancellation, retention, and migration work. The browser
orchestrator was selected for this first version because it keeps selection
semantics identical to one-click screening and is reversible. Its limitation
is explicit in the UI and docs; unattended orchestration remains a separate
future feature.

The comparison grid shares each historical `(date, window)` winner across all
update intervals, then evaluates every cell as one continuous allocation
account. This preserves transaction costs and position state. A 512-unit cap,
eight-value limits, serial optimization, and one latest IndexedDB task bound
memory, queue size, and retained state.

Primary references, accessed 2026-09-22:

- QuantConnect walk-forward optimization:
  `https://www.quantconnect.com/docs/v2/writing-algorithms/optimization/walk-forward-optimization`
- scikit-learn time-series split:
  `https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html`

## 2026-09-21 Stable 164824, TOPIX availability, and KS11 memory

Problem: `164824` switched through an unstable Eastmoney primary, exact TOPIX
availability was unclear, and the approximately 6,680-bar Yahoo `^KS11`
history could exhaust memory during full one-click screening on an 8 GiB host.
Instrument navigation also cancelled the active job rather than only changing
the visible workspace.

Source option 1 kept Eastmoney primary and added retries. It preserved the old
identity but could not repair a semantically valid HTTP response with
`rc=102`, and every fail/recover cycle still changed the effective source.
Source option 2 fixed the already integrated Tencent unadjusted series as
primary and retained Eastmoney as a verified raw backup. A read-only
2026-09-21 comparison returned valid Tencent daily rows/current quote while
Eastmoney returned `rc=102`. Option 2 was selected because both histories are
raw, Tencent has complete coverage from the fund's 2018 launch, and fixed
ownership removes routine source oscillation. This is reversible in the
canonical profile if provider behavior changes.

TOPIX option 1 used Yahoo `^TOPX`; its chart endpoint returned HTTP 404 in the
2026-09-21 probe. Option 2 used JPX exact data; JPX documents current/historical
index delivery through TMI/J-Quants/licensed services, while its freely
published historical page is not a continuing no-key daily feed. Option 3
kept Yahoo `1306.T`, a listed TOPIX-linked ETF. Option 3 remains the only
loadable no-key choice in current scope and stays explicitly labelled as a
proxy, not the exact index. A future exact adapter requires user-approved JPX
credentials/licensing and a separate canonical methodology.

Memory option 1 truncated history or reduced candidate/finalist breadth. It
would change causal warm-up, opening state, or ranking and was rejected.
Option 2 raised the Node heap, which risks host-wide pressure on an 8 GiB
machine and does not help the browser fallback. Option 3 applies the same
smaller exact checkpoint interval in both engines: 2,048 evaluations for at
least 6,000 bars or at most 9 GiB physical memory. Option 3 was selected; it
preserves every bar and candidate while releasing the heap more frequently.

Primary references and observations:

- JPX TOPIX overview and historical/licensed-data links:
  `https://www.jpx.co.jp/english/markets/indices/topix/`
- JPX historical data delivery overview:
  `https://www.jpx.co.jp/english/markets/paid-info-equities/historical/`
- Yahoo chart probes for `^TOPX` and `^KS11`, accessed 2026-09-21.
- Eastmoney `0.164824` and Tencent `sz164824` public website probes, accessed
  2026-09-21. No raw response or credential was committed.

## 2026-09-16 Domestic direct routing and shortcut batch screening

Problem: Eastmoney and Tencent must remain directly reachable when a system
VPN or environment proxy is active, while foreign providers keep their current
route. Shortcut-wide screening must also survive interruption without retaining
all instruments and results in memory.

Option 1 extends `NO_PROXY` in the launcher. It uses Node's documented bypass
list, but depends on the Node version and every process launch inheriting the
same environment. Option 2 uses core `http`/`https.request` with `agent: false`
only for reviewed domestic hosts. It is launch-independent but requires an
explicit timeout, size cap, redirect validation, and error containment.

Decision: use option 2 for allowlisted Eastmoney and Tencent hosts only. Keep
TLS verification enabled and keep Yahoo/other foreign sources on the existing
fetch route. Process shortcut indexes sequentially, persist one bounded
configuration-bound checkpoint after each complete save-and-folder assignment,
and reuse the existing per-instrument screening-engine checkpoints.

Primary references:

- https://nodejs.org/api/http.html#built-in-proxy-support
- https://nodejs.org/api/https.html#httpsrequesturl-options-callback

## 2026-08-22 screening heap isolation

Compared approaches:

1. Keep module Web Workers and rotate them at optimizer checkpoints. This has
   the lowest transport overhead and remains the compatibility fallback, but
   every heap still belongs to the browser process tree and a browser-level OOM
   can terminate the page before continuation is useful.
2. Run the unchanged shared core in disposable Node child processes behind the
   existing loopback relay. Node documents `child_process.spawn()` as
   asynchronous process creation with explicit lifecycle events. Process exit
   gives the OS a hard heap-reclamation boundary, so this is the selected local
   default. Source: https://nodejs.org/api/child_process.html

Checkpoint state uses `node:v8` serialization because the optimizer contains
Maps and typed arrays. Node documents this format as structured-clone
compatible and backward-compatible for disk storage. Source:
https://nodejs.org/api/v8.html#serialization-api

The child writes a temporary checkpoint/result and then replaces the stable
path with `fsPromises.rename()`, rather than exposing a partially written
destination. Source: https://nodejs.org/api/fs.html#fspromisesrenameoldpath-newpath

The trade-off is one disk serialization and process startup per checkpoint.
The architecture therefore checkpoints every 4,096 exact evaluations and at
existing stage boundaries, passes only progress scalars over stdout, and reads
bars from the immutable job request rather than retransmitting them. It does
not reduce candidate count, finalist breadth, parameter grids, objective math,
or validation windows.

Measured follow-up retained deterministic single-child stage traversal. The
combination stages mutate bounded finalist sets in original ordinal order; a
parallel reduction would need to buffer and merge results in that exact order
to preserve tie behavior, while duplicating large target/finalist graphs across
workers. Until an ordered shared-memory kernel proves bit-identical output, the
safe adaptive concurrency value for one screening job remains one. Speed is
instead improved without ranking risk through binary transport, frozen-section
checkpoints, derived-filter reuse, and a coarser dedicated-process yield cadence.

## 2026-08-22 core-satellite positioning with volatility risk caps

### Sources

- Moreira and Muir, *Volatility Managed Portfolios*, NBER Working Paper 22208,
  checked 2026-08-22. The paper finds that reducing risk when volatility is high
  can improve risk-adjusted outcomes because expected return does not generally
  rise in proportion to volatility. <https://www.nber.org/papers/w22208>
- Gennotte and Jung, *Investment Strategies under Transaction Costs: The Finite
  Horizon Case*, Management Science 40(3), checked 2026-08-22. The paper
  describes a no-transaction region and trading to a boundary only after the
  portfolio leaves that region.
  <https://pubsonline.informs.org/doi/10.1287/mnsc.40.3.385>
- Muhle-Karbe, Reppen, and Soner, *A Primer on Portfolio Choice with Small
  Transaction Costs*, checked 2026-08-22. The survey develops the same
  no-trade-region principle for proportional costs.
  <https://arxiv.org/abs/1612.01302>

### Compared approaches

1. Keep binary weighted consensus and change only its entry/exit thresholds.
   This remains low-turnover but cannot retain a long-cycle core while tactical
   evidence weakens.
2. Give every strategy an independently tradable sleeve. This reflects every
   signal but turns short-cycle disagreement into frequent small rebalances.
3. Use one horizon-selected core plus one aggregated tactical sleeve, discrete
   exposure levels, hysteresis bands, and a causal volatility cap. This permits
   immediate large risk changes without trading on every individual signal.

### Decision

Use option 3 for three-through-nine-leg plans. The longest average active-run
leg is the core gate. When it is inactive the target is zero; when active the
core floor is 60%, while normalized non-core judgment weight selects 60%, 80%,
or 100% through 30%/70% outer thresholds and 40%/60% hold bands. A causal
5-versus-20-bar EWMA true-range ratio caps exposure at 80%, 60%, or 0% under
elevated, high, or severe volatility. Risk reductions apply immediately;
loosening a cap requires two consecutive completed bars. This is a fixed
execution policy, not another screening grid, so candidate counts do not grow.

## 2026-08-21 resumable screening checkpoints

### Sources

- MDN IndexedDB API, checked 2026-08-21: IndexedDB is available inside Web
  Workers and stores structured-clone-compatible objects.
  <https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API>
- MDN structured clone algorithm, checked 2026-08-21: the same clone model is
  used by Worker messages and IndexedDB, including arrays, plain objects, and
  maps, but not functions.
  <https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm>

### Compared approaches

1. Save only UI progress and completed display rows. This is small and simple,
   but cannot resume optimization because the next stage needs retained target
   arrays, order fills, wide discovery finalists, and stage-specific settings.
2. Save an optimizer checkpoint in IndexedDB from the screening Worker. This
   can resume from the last atomic stage boundary and keeps large structured
   state off the UI thread, but requires a versioned checkpoint schema, strict
   request/data fingerprint validation, quota/error fallback, and explicit
   stage-transition tests.

### Decision

Use Worker-owned IndexedDB checkpoints for genuine continuation, not a UI-only
progress snapshot. Commit only after a stage is fully complete; never resume a
partial stage. Key compatibility by checkpoint schema version, canonical
instrument, interval, market-data fingerprint, and normalized screening
settings. A new manual run replaces the prior checkpoint, successful completion
removes it after writing the final-result cache, and storage failure falls back
to a normal uninterrupted run. Performance fixes remain independent because a
checkpoint reduces lost work but does not make an oversized stage faster.

## 2026-08-21 Six- through nine-strategy screening boundary

Problem:

- Extending weighted-consensus screening beyond five strategies increases both the strategy-set search space and the risk that an apparently superior in-sample combination was selected by trying more alternatives rather than by adding durable information.
- Positive 10% weights that sum to 100% provide a natural upper bound of ten legs, but a ten-leg plan has only one equal-weight allocation and leaves no room to express relative evidence strength.

Option 1: exhaustively enumerate every six- through nine-strategy set.

- Strengths: can identify the best in-sample result under the tested catalog and objective.
- Limitations: the combination count becomes unsuitable for an interactive browser worker, and evaluating more configurations increases selection-overfitting exposure. Bailey et al.'s Probability of Backtest Overfitting framework specifically treats selection across many tried configurations as a source of false discoveries.

Option 2: continue bounded forward expansion from retained finalists.

- Strengths: reuses the deterministic pair-to-five-stage architecture, cancellation and progress reporting; keeps several parent paths; and constrains latency while still testing every eligible next strategy for each retained parent. Weighted voting remains a standard ensemble mechanism for combining heterogeneous signals.
- Limitations: it is an approximate beam search and can discard a weak lower-order parent that would have become a strong higher-order combination.

Decision:

- Extend bounded forward expansion through six, seven, eight, and nine strategies. Retain the best 30 results independently for each strategy count and replay all positive 10% allocations available at that count: 126, 84, 36, and 9 respectively.
- Stop at nine strategies for now. Nine still permits differentiated weights; ten collapses to a single 10%-per-leg allocation while expanding the opportunity for redundant signals and selection bias.
- Keep the existing weighted-consensus execution rule: extra strategies improve one portfolio judgment and do not create independently traded sleeves. Treat higher in-sample performance as a candidate for multi-range or out-of-sample validation, not proof that adding more strategies will continue to improve results.

Primary references accessed 2026-08-21:

- https://scikit-learn.org/stable/modules/ensemble.html
- https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2326253

## 2026-08-21 Multi-strategy judgment versus independent trading sleeves

Problem:

- The first three-to-five-strategy implementation interpreted each strategy's optimized weight as a separately tradable sleeve. It improved signal diversity but could create a partial rebalance whenever any sleeve changed, conflicting with the product goal that more strategies should improve judgment rather than increase trading frequency.

Option 1: retain independent sleeves.

- Strengths: preserves each strategy's exact position contribution and supports gradual exposure changes.
- Limitations: one strategy transition can cause one portfolio rebalance, so transaction count tends to grow with strategy count.

Option 2: unweighted majority voting.

- Strengths: produces one portfolio decision and is easy to explain.
- Limitations: discards the allocation search's evidence about relative strategy importance and treats a weak finalist the same as a strong one.

Option 3: weighted consensus with entry/exit hysteresis.

- Strengths: uses optimized allocations as judgment weights, requires a strategy-count majority plus at least 60% active weight to enter, exits only below 40% active weight or when support falls below half, and holds the prior decision in the ambiguous band. Individual strategy changes therefore do not trade unless the combined decision changes. Scikit-learn's official ensemble documentation describes majority voting and weighted aggregation as standard ways to balance weaknesses across different estimators.
- Limitations: weights no longer represent independently tradable position slices, and three-to-five-strategy price-order evidence is confirmed through the combined bar state for next-open execution rather than producing per-strategy intrabar fills.

Decision:

- Use option 3 for plans with three through five strategies. The portfolio target is binary (0% or 100%); optimized positive 10% allocations are voting weights. Require strict count majority and 60% weighted support to enter. Exit at 40% or less weighted support, or when fewer than half of the strategies remain active. Hold the prior state between those boundaries.
- Keep single-strategy execution and the existing two-strategy core/tactical allocation behavior unchanged. Three-to-five-strategy candidate allocations need only one execution mode because tactical-sleeve modes are not part of consensus execution.
- The change is reversible at the shared timeline boundary and requires no persistence migration; existing allocation fields become consensus weights when three or more slots are present.

Primary references accessed 2026-08-21:

- https://scikit-learn.org/stable/modules/ensemble.html#voting-classifier
- https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html

## 2026-08-21 Four- and five-strategy screening search

Problem:

- Extending the current 57-strategy search from triples to four- and five-strategy plans makes an exhaustive strategy-set traversal impractical in a browser Worker. There are `C(57, 4) = 395,010` four-strategy sets and `C(57, 5) = 4,187,106` five-strategy sets before parameter, allocation, tactical-mode, and validation-window replay.
- Flexible positive 10% allocations that sum to 100% add 84 allocations for four strategies and 126 allocations for five strategies. The later weighted-consensus decision above removes the redundant tactical-mode duplication for plans with three or more strategies.

Option 1: exhaustive unordered strategy sets and allocations.

- Strengths: evaluates every permitted set and preserves a global optimum under the selected objective.
- Limitations: Python's official `itertools.combinations` documentation confirms that the output count is `n! / (r! * (n-r)!)`; at the current catalog size, multiplying millions of sets by allocation and validation replays is not an acceptable interactive workload.

Option 2: staged forward expansion with bounded finalists.

- Strengths: extends the existing pair-to-triple architecture, preserves deterministic ordering and cancellation, and evaluates every eligible next strategy only for retained parent plans. Scikit-learn documents forward sequential selection as a greedy procedure that repeatedly adds the best next feature under the chosen score; a bounded finalist beam keeps several parents instead of only one, reducing the brittleness of a single greedy path.
- Limitations: it is approximate and cannot guarantee that a weak pair or triple which later becomes an exceptional five-strategy plan survives the parent cutoff.

Option 3: introduce a general combinatorial solver.

- Strengths: Google OR-Tools provides mature constraint, integer, and combinatorial optimization solvers.
- Limitations: QuantScope's objective is produced by a path-dependent backtest with non-linear drawdown, Sharpe, entry filtering, and tactical state. It cannot be expressed as a simple linear or constraint objective without replacing the existing replay semantics, and a new solver would add a large runtime dependency.

Decision:

- Continue the existing deterministic staged forward search: retain bounded triple parents, extend them with every non-equivalent fourth strategy, retain bounded four-strategy finalists, replay all positive 10% four-way judgment weights, then repeat from bounded four-strategy parents for the fifth strategy and five-way weights.
- Keep the top 30 displayed results independently for one, two, three, four, and five strategies. Parent/finalist bounds are implementation controls, not claims of exhaustive four- or five-strategy optimality.
- Keep the generalized A-E plan schema. The later decision above supersedes independent tactical sleeves for three-to-five-strategy plans with one weighted consensus decision.
- The decision is reversible: the stage limits can be increased or a later search backend can replace candidate generation without changing the normalized plan/result contract.

Primary references:

- `https://docs.python.org/3/library/itertools.html#itertools.combinations`
- `https://scikit-learn.org/stable/modules/feature_selection.html#sequential-feature-selection`
- `https://developers.google.com/optimization/introduction`

## 2026-08-20: TradingView ports and explicit multi-range screening

TradingView's current [execution model](https://www.tradingview.com/pine-script-docs/language/execution-model/) executes default strategies on confirmed closes and normally fills market orders at the next bar open. Its [repainting guidance](https://www.tradingview.com/pine-script-docs/concepts/repainting/) distinguishes confirmed close calculations from mutable open-bar values. QuantScope therefore keeps the next-open policy, makes imported pivots visible only on their right-side confirmation bar, and never lets a visual back-offset enter a signal array.

Two port approaches were compared. A literal Pine emulator would reproduce displaced plots, reversals, and a second broker model, but would conflict with the host's long-only and no-backpainting invariants. A registry-based formula-and-signal port preserves causal calculations, translates short reversals to exits, and reuses manual backtests, screening, combinations, guidance, and saved plans. The registry approach was selected. Twenty strategies are now included: the prior seventeen plus HalfTrend, QQE Mod, and Schaff Trend Cycle. Ten missing indicators are registered: the prior Keltner, Donchian, Choppiness, Aroon, and TRIX ports plus HalfTrend, QQE Mod, Schaff Trend Cycle, Session Volume Profile, and Anchored VWAP.

The second comparison pass used the original open-source [HalfTrend by everget](https://www.tradingview.com/script/U1SJ8ubc-HalfTrend/), [QQE MOD by Mihkel00](https://www.tradingview.com/script/TpUW4muw-QQE-MOD/), the classic open-source [Schaff Trend Cycle](https://www.tradingview.com/script/dbxXeuw2-Indicator-Schaff-Trend-Cycle-STC/), an open-source [Session Volume Profile](https://www.tradingview.com/script/uDRS8vr5-Session-Volume-Profile-Open-Source-CantoLab/), and the HLC3-based [Anchored VWAP](https://www.tradingview.com/script/L1tWQjgR-Anchored-VWAP/) as primary references. HalfTrend preserves recursive trend/next-trend extrema state; QQE preserves paired Wilder-length RSI-volatility paths and recursive bands; STC preserves the two stochastic normalization passes. Their bearish states clear long exposure instead of opening shorts. The profile distributes volume by exact bar/bin price overlap, expands value area from POC toward the larger adjacent row, and renders the developing current session. Anchored VWAP uses a persisted explicit date-time input rather than an unstable bars-back anchor. All close-derived transitions retain next-open execution.

Two multi-range approaches were compared. Concatenating disjoint bars is cheap but creates false adjacency, contaminates indicator and position state across gaps, and produces an invalid continuous equity curve. Independent interval replay preserves real preceding history. QuantScope now builds a bounded pool on the encompassing history, replays every retained candidate in each explicit interval, normalizes objective ranks per interval, and averages ranks equally. The latest interval supplies coherent visible metrics/equity, while the validation report stores every interval and aggregate statistics. At least two non-overlapping intervals with three bars each are required; the UI allows up to eight and persists mode and dates locally.

Research date: 2026-07-24.

Additional research date: 2026-07-25.

## Charting

### Option A: TradingView Advanced Charts

TradingView documents 13+ chart types and 100+ indicators, but requires
applications to provide their own datafeed. Its integration library does not
support Pine Script, Strategy Tester, Bar Replay, or TradingView market data.
The library also has distribution and attribution conditions.

Sources:

- https://www.tradingview.com/charting-library-docs/latest/getting_started/
- https://www.tradingview.com/charting-library-docs/latest/resources/Frequently-Asked-Questions/
- https://www.tradingview.com/charting-library-docs/latest/ui_elements/indicators/

### Option B: Apache ECharts

ECharts supports candlesticks, lines, bars, multiple grids, connected axes, and
data zoom. It is Apache-licensed, npm-distributed, and works with a custom
strategy UI.

Sources:

- https://echarts.apache.org/en/api.html
- https://echarts.apache.org/handbook/en/concepts/axis/
- https://apache.github.io/echarts-handbook/en/concepts/dataset/

Decision: use ECharts. It provides the required rendering primitives without
implying access to TradingView-only scripting or strategy features.

### Slider zoom interaction

ECharts exposes two relevant slider interaction modes. With `brushSelect`
enabled, dragging the slider background selects a new range and the selected
fill is intentionally silent; moving the existing range is then limited to the
narrow move control. With `brushSelect: false`, ECharts makes the selected fill
the draggable move zone while retaining the two handles for resizing.

Sources:

- https://echarts.apache.org/en/option.html#dataZoom-slider.brushSelect
- https://github.com/apache/echarts/blob/master/src/component/dataZoom/SliderZoomView.ts

Decision: disable brush selection for the price-chart slider, enlarge the
timeline to 22 pixels, and make the handles visually explicit. This matches the
expected timeline behavior: drag the selected range to pan and drag its edges
to change the visible period.

## Market data

### Option A: Eastmoney website endpoints

AKShare documents Eastmoney-backed daily and intraday interfaces and identifies
the corresponding Eastmoney quote pages. Direct website endpoints require no
private token and returned current index and ETF daily/minute data during the
research check.

Source:

- https://github.com/akfamily/akshare/blob/main/docs/data/stock/stock.md

Risk: no public endpoint SLA or commercial-use guarantee.

### Option B: Yahoo Finance chart and search endpoints

Yahoo provides broad global symbol discovery and multiple chart intervals
without an application key. It returned multi-year SOX and N225 daily history
during research, but the chart endpoint can reject some regional or automated
clients with HTTP 403.

Sources:

- https://finance.yahoo.com/quote/%5ESOX/history/
- https://finance.yahoo.com/quote/%5EN225/history/

### Option C: Nasdaq historical endpoint

Nasdaq's website endpoint returned 1,254 SOX daily rows and daily history for
supported US indexes and ETFs. It does not replace a general intraday feed and
does not cover every global index.

Sources:

- https://www.nasdaq.com/market-activity/index/sox/historical
- https://www.nasdaq.com/market-activity/etf/spy/historical

### Option D: Tushare Pro

Tushare publishes stock/index daily and minute interfaces, but access is gated
by accounts and point tiers; index daily access is documented at a 2,000-point
threshold.

Sources:

- https://tushare.pro/document/1?doc_id=108
- https://tushare.pro/document/1?doc_id=234

Decision: use Eastmoney first, Yahoo for broader discovery/history, and Nasdaq
as a supported daily-history fallback. Preserve a shorter Eastmoney response if
both longer-history sources fail. Recommend an exchange-licensed global feed
for production.

### Dividend and split normalization

#### Option A: raw prices plus explicit distribution/split events

An event-aware portfolio engine can keep raw prices, process splits and cash
distributions separately, reset/warm indicators around discontinuities, and
credit or reinvest distributions. QuantConnect documents this explicit model,
including split-aware indicator handling and dividend reinvestment.

Source:

- https://www.quantconnect.com/docs/v2/writing-algorithms/securities/asset-classes/us-equity/corporate-actions

This is the richer ETF accounting approach, but it requires event histories,
cash-ledger rules, and provider-consistent instrument mapping that the current
manual index/ETF/commodity chart workspace does not have. Operating-company
fundamentals and events remain outside the product scope.

#### Option B: one adjusted price series

TradingView documents dividend-adjusted chart data as a way to remove the
price reduction caused by a distribution from the visible history. A
consistently adjusted OHLC series also prevents indicators and rules from
reacting mechanically to a distribution or split discontinuity.

Source:

- https://www.tradingview.com/support/solutions/43000590597-how-to-adjust-data-for-dividends/

Decision: use the provider's adjusted Eastmoney daily output (`fqt=1`) and
scale each Yahoo daily OHLC bar by a validated finite positive
`adjclose / raw close`. If any parsed Yahoo daily factor is missing or invalid,
keep that bar raw and mark the entire result raw. Keep Yahoo intraday raw
internally and Nasdaq raw as the daily fallback. Never rescale volume.
`MarketSeries.priceAdjustment` is the UI authority. For ETFs, the intent is a
distribution/split-adjusted price history. For indexes, it is the provider's
price-index or total-return-index methodology; the adapter does not convert
one methodology to the other or process constituent-company events and
fundamentals. The shared normalized bars do not constitute separate
cash-distribution accounting or a synthetic total-return ledger.

## Backtesting

### Option A: browser-local TypeScript engine

Benefits: no second runtime, immediate parameter feedback, Cloudflare
compatibility, and straightforward deterministic tests. Cost: fewer
institutional execution models and slower very-large searches.

### Option B: Python engine

Backtesting.py supports commission, spread, exclusive orders, and configurable
close execution. vectorbt supports vectorized signals, fees, slippage, and
large parameter grids.

Sources:

- https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html
- https://vectorbt.dev/api/portfolio/

Decision: keep the transparent TypeScript engine for deterministic local
simulation and immediate chart integration. Move to a queued Python service
for durable multi-user jobs, walk-forward studies, or materially larger search
spaces.

### Stop-order execution

Option A converts every strategy condition into a close-derived target and
fills the change at the next open. It is simple and remains appropriate for
market orders created after a completed bar, but it delays strategies whose
orders were already resting at predefined breakout prices.

Option B adds a typed, bar-aligned stop-order plan beside the existing target
contract. It keeps one deterministic engine and lets a price order created from
completed-bar data fill inside the following OHLC bar. TradingView documents
that predefined stop orders can fill partway through a bar, and that a stop
crossed in the gap between bars fills at the current open.

Option C is a full broker-emulator event queue with persistent order IDs,
cancel/replace behavior, pyramiding, bracket groups, and lower-timeframe Bar
Magnifier data. It can reproduce more complex templates, but materially expands
state, data, and test requirements.

Sources:

- https://www.tradingview.com/pine-script-docs/concepts/strategies/
- https://www.tradingview.com/pine-script-docs/faq/strategies/
- https://www.tradingview.com/support/solutions/43000599828-channel-breakout-strategy/
- https://www.tradingview.com/support/solutions/43000601862-price-channel-strategy/
- https://www.tradingview.com/support/solutions/43000599890-volty-expan-close-strategy/

Decision: use Option B for Channel BreakOut, Momentum, Pivot Reversal, Price
Channel, and Volty Expan Close. Retain Option A for close-derived strategies.
Long-side stops open a position and reference short-side stops close it. Use the
open for gap fills, do not exit and re-enter on the same bar, and reserve Option
C for Greedy-style pyramiding and bracket fidelity.

## Parameter optimization

### Multi-horizon hierarchical strategy combinations

Research distinguishes slow and fast trend signals rather than treating every
indicator as an equal vote. Slow signals tend to retain persistent moves but
react later, while fast signals react earlier and produce more false changes.
The momentum-turning-point research reports that the intersection of slow and
fast signal directions contains information, which supports making the slow
signal the regime gate and using the fast signal only inside that gate.

Sources:

- https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3489539
- https://www.aqr.com/Insights/Research/Alternative-Thinking/Should-Your-Portfolio-Protection-Work-Fast-or-Slow

Three implementation approaches were considered:

1. Treat long and short rules as equal votes.
   This is simple but allows a fast rule to open exposure when the slow trend
   is flat and does not express the requested hierarchy.
2. Require both rules to be long and otherwise hold cash.
   This creates a strict intersection but lets every fast false negative remove
   the long-horizon core position.
3. Use the long rule as an exposure gate and let the short rule select a core
   or full allocation inside the gate.
   This preserves the hierarchy and keeps some exposure through short
   pullbacks.

Decision: use approach 3. The combined target is 0% when the long rule is flat,
a configurable core allocation (60% by default) when the long rule is long and
the short rule is flat, and 100% when both are long. The allocation is not
automatically optimized.

For parameter search, a full Cartesian product of all long and short parameter
sets is impractical and increases selection bias. Backtesting.py documents
constrained grid search, absolute evaluation caps, deterministic seeds, and
partial position closing, while its examples explicitly warn about
overfitting.

Sources:

- https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html
- https://kernc.github.io/backtesting.py/doc/examples/Parameter%20Heatmap%20%26%20Optimization.html

Decision: retain two standalone parameter finalists per registered strategy,
then evaluate the bounded Cartesian product of long-horizon and short-horizon
finalists. Reuse the current scalar objective, deterministic tie-breaks,
chunked progress, and cancellation. All combined targets execute from the
prior completed daily bar at the next open.

### Option A: constrained exhaustive grid with a hard cap

Backtesting.py's official optimization interface supports grid search,
cross-parameter constraints, and an absolute `max_tries` boundary. Its heatmap
example also exposes parameter combinations for sensitivity analysis. This
approach is reproducible and easy to audit, but runtime grows with the grid.

Sources:

- https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html
- https://kernc.github.io/backtesting.py/doc/examples/Parameter%20Heatmap%20%26%20Optimization.html

### Option B: randomized or model-based search

Randomized search can cover a large space with fewer evaluations, while
model-based optimization can prioritize promising regions. Both reduce
evaluation count but make the selected sample less transparent and require
seed, convergence, and exploration-policy controls before results are
reproducible.

### Browser execution approaches

A single uninterrupted main-thread search is simple but blocks rendering and
input. MDN defines browser long tasks as uninterrupted main-thread work of at
least 50 milliseconds and recommends splitting work into smaller tasks or
using workers for expensive computation.

Sources:

- https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript

Decision: use constrained deterministic grids with a user-configurable hard
cap of 2,500 combinations per strategy. The current default spaces expand to
32,518 valid combinations across 34 strategies. Spaces smaller than the cap
are evaluated completely; larger spaces are sampled evenly while preserving
the default parameters. Execute small asynchronous chunks, report progress,
allow cancellation, and retain only the best full result per strategy. Use a
Web Worker or durable queue if measured job duration or concurrent usage
outgrows this browser-local design.

### Optimization objective selection

Approach A is a selectable scalar objective. Backtesting.py accepts either a
named result metric or a custom numeric function and always maximizes the
result, which produces one deterministic best parameter set that can be
applied directly.

Approach B is true multi-objective optimization. Optuna represents this with
multiple optimization directions and returns Pareto-front trials. This
preserves trade-offs without arbitrary weights, but it yields a set of
non-dominated answers rather than the single ranking required by the current
one-click Apply workflow.

Sources:

- https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html
- https://optuna.readthedocs.io/en/stable/reference/generated/optuna.study.create_study.html
- https://optuna.readthedocs.io/en/stable/reference/visualization/generated/optuna.visualization.plot_pareto_front.html

Decision: expose five scalar targets: the existing balanced score, total return
divided by absolute drawdown, total return, maximum drawdown closest to zero,
and Sharpe ratio. Every target uses the same deterministic tie-break chain.
Reserve a Pareto-front view for a future workflow where the user chooses among
multiple trade-off candidates instead of applying rank one immediately.

### Nearby-parameter stability

#### Option A: choose the best local parameter

Rerunning nearby values and applying the highest historical return is simple,
but it turns a sensitivity check into another in-sample optimizer. QuantConnect
warns that parameter choices which perform very well historically yet are
sensitive to small value changes are a form of overfitting; it also recommends
testing selected parameters on recent out-of-sample history or using
walk-forward optimization.

Source:

- https://www.quantconnect.com/docs/v2/writing-algorithms/optimization/parameters

#### Option B: report local sensitivity without selection

Perturb one parameter at a time to the immediately adjacent values already
defined by the constrained screening domain, omit invalid combinations, and
compare the resulting backtests with the unchanged base rule. This is bounded,
deterministic, and transparent, but it is only a local diagnostic and does not
estimate future performance.

Decision: use Option B. Report nearby return-sign agreement and the return,
drawdown, and trade-count ranges across the base and valid variants. Require at
least one valid variant. Label a rule stable only when at least 75% of valid
variants share the base return sign, the total-return range is no wider than 15
percentage points, and the worst drawdown is no more than 10 percentage points
below the base drawdown. Also report current-rule returns under up, sideways,
and down regimes classified without future data from a 60-day SMA and its
20-bar slope. Never select or apply a parameter from this diagnostic.

## TradingView strategy reference boundary

TradingView's official built-in-strategy support directory listed 20 templates
on 2026-07-24:

1. BarUpDn Strategy
2. Bollinger Bands Strategy
3. Bollinger Bands Strategy Directed
4. Channel BreakOut Strategy
5. Consecutive Up/Down Strategy
6. Greedy Strategy
7. InSide Bar Strategy
8. Keltner Channels Strategy
9. MACD Strategy
10. Momentum Strategy
11. OutSide Bar Strategy
12. Parabolic SAR Strategy
13. Pivot Extension Strategy
14. Pivot Reversal Strategy
15. Price Channel Strategy
16. RSI Strategy
17. Stochastic Slow Strategy
18. Supertrend Strategy
19. Technical Ratings Strategy
20. Volty Expan Close Strategy

Sources:

- https://www.tradingview.com/support/folders/43000587406-built-in-strategies/
- https://www.tradingview.com/support/solutions/43000599828-channel-breakout-strategy/
- https://www.tradingview.com/support/solutions/43000681749-strategy-report/

The Strategy Report documentation distinguishes built-in strategies from free
community strategies. Community scripts are an open-ended, user-published
collection with independent licensing, so "complete" cannot be represented as
a stable finite list. The product therefore implements and catalog-tests all 20
official built-in templates while preserving its 12 existing extended
strategies.

The implementations are independently written, bar-aligned equivalents. The
product uses long-only positions: positive signals buy or hold, while negative
reference signals sell to cash rather than open short positions. Close-derived
signals fill at the next open. Five auditable price-triggered templates use
completed-bar stop plans with OHLC and gap-aware fills. The local engine does
not reproduce pyramiding, multi-order brackets, lower-timeframe Bar Magnifier
fills, or TradingView's private Technical Ratings aggregation exactly.

## Saved backtest persistence

### Option A: browser local storage

The Web Storage API persists data for an origin after the browser closes, but
the record remains device- and browser-local. It is not an authoritative
cross-device store and can be cleared by the user or browser.

Source:

- https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API

### Option B: Cloudflare D1

D1 is a managed serverless SQL database with SQLite semantics and direct Worker
bindings. Prepared statements and bound parameters keep ownership filters and
record mutations explicit. Drizzle provides a D1 driver plus generated SQL
migrations for schema traceability.

Sources:

- https://developers.cloudflare.com/d1/
- https://developers.cloudflare.com/d1/worker-api/prepared-statements/
- https://orm.drizzle.team/docs/get-started/d1-new

Decision: use D1 because saved backtests are user data expected to survive
sessions and devices. Scope every list, upsert, and delete by authenticated
email. Retain one latest snapshot per owner and instrument so the shortcut bar
stays compact.

Update on 2026-07-25: the product requirement now treats the bar as a strategy
library rather than an instrument picker. D1 and owner scoping remain, but the
instrument uniqueness/upsert decision is superseded: each explicit save
inserts a snapshot, and the owner/provider/instrument columns use a non-unique
lookup index so one instrument can retain multiple strategies.

2026-07-25 indicator-state extension: keep general indicator editing
preferences in device-local storage because they are personal display state.
When the user explicitly saves a backtest shortcut, copy only the ordered
visible indicator configurations and exact parameters into a nullable D1 JSON
column beside the strategy plan. This preserves cross-device shortcut fidelity
without turning every parameter keystroke into a database write. Legacy null
values map to an empty visible collection.

## Position-aware strategy plans and commodity proxies

Research date: 2026-07-25.

The allocation representation in this section records the first implemented
core/maximum model. The later **Explicit two-layer position sizing** decision
supersedes that allocation shape while retaining the commodity conclusions.

### Position optimization

#### Option A: bounded discrete allocation ladder

Treat allocation as another explicit strategy parameter and evaluate a small
deterministic ladder. Backtesting.py documents fractional order size between
zero and one as a fraction of available liquidity. Its optimizer supports
exhaustive grid search, admissibility constraints, and an absolute evaluation
limit. These semantics match QuantScope's existing bounded browser optimizer
and next-open allocation engine.

Sources:

- https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html
- https://kernc.github.io/backtesting.py/doc/examples/Parameter%20Heatmap%20%26%20Optimization.html

Advantages:

- Each result has an immediately executable manual allocation.
- The search is deterministic and the extra evaluation count is known.
- Endpoints have clear meanings: zero core allocation means short-horizon
  timing controls flat/full exposure, while 100% core allocation means the
  long-horizon rule controls exposure and the short rule does not reduce it.

Trade-off: a coarse ladder can miss an in-sample optimum between steps.

#### Option B: continuous or model-based allocation search

Optuna supports categorical and stepped floating-point suggestions and could
search a finer allocation range without exhaustively evaluating every point.
This is useful for expensive or high-dimensional studies, but it adds sampling
behavior and false precision to a manual workflow whose user can only rebalance
approximately.

Source:

- https://optuna.readthedocs.io/en/stable/reference/generated/optuna.trial.Trial.html

Decision: use Option A with core-allocation candidates
`0%, 20%, 40%, 60%, 80%, 100%`. Keep maximum planned allocation fixed at 100%
inside one-click combination screening. The strategy lab separately allows the
user to reduce maximum allocation. Do not optimize maximum allocation because,
without an explicit cash return or risk budget, scaling positive exposure
mostly scales the same return path and does not answer the long-versus-short
control question.

### Commodity market representation

#### Option A: exchange-traded commodity trusts and funds

GLD states that its shares seek to reflect gold bullion less expenses and
trade on NYSE Arca. SLV states that it seeks to track silver bullion and offers
exchange-traded exposure without directly purchasing physical silver. These
products already fit QuantScope's ETF path, adjustment rules, and manual
trade-price interpretation.

Sources:

- https://www.ssga.com/us/en/individual/etfs/spdr-gold-shares-gld
- https://www.ishares.com/us/products/239855/ishares-silver-trust-fund

Advantages:

- Directly tradable through an ordinary securities account.
- Existing adjusted-price and ETF search behavior remains applicable.

Trade-offs:

- Trust expenses, tracking differences, market hours, and premiums or
  discounts mean the chart is not the commodity itself.

#### Option B: commodity futures quote proxies

CME identifies GC as its benchmark gold futures contract and describes
standardized exchange-traded futures. On 2026-07-25, the existing Yahoo website
search returned `GC=F`, `SI=F`, `CL=F`, and `HG=F` as `FUTURE` quotes; its chart
endpoint returned 1,260 daily observations for each requested five-year
window. This reuses the current Yahoo adapter without adding credentials or a
fourth upstream.

Sources:

- https://www.cmegroup.com/markets/metals/precious/gold.contractSpecs.html
- https://query1.finance.yahoo.com/v1/finance/search
- https://query1.finance.yahoo.com/v8/finance/chart/GC%3DF

Advantages:

- A direct commodity-linked price proxy rather than a fund wrapper.
- Gold, silver, crude oil, and copper can share the normalized daily OHLCV
  pipeline.

Trade-offs:

- The public Yahoo website endpoint has no supported data SLA.
- QuantScope does not receive a documented continuous-contract methodology.
- The current cash-allocation backtest does not model contract multipliers,
  margin, expiry, delivery, or roll yield and must not be presented as a real
  futures-account simulation.

Decision: support both paths. Preserve GLD, SLV, and other accepted
exchange-traded products as ETFs. Add `commodity` as an asset type for Yahoo
`FUTURE` results plus a deterministic catalog for `GC=F`, `SI=F`, `CL=F`, and
`HG=F`. Label these records as commodity futures quote proxies and keep their
series-level adjustment metadata authoritative. Do not add spot-price claims,
contract accounting, leverage, or futures margin.

### Commodity discovery

Relying only on remote Yahoo search is small but can return similarly named
equities before the desired futures symbol. A local catalog alone is stable
but would hide other valid Yahoo commodity futures.

Decision: merge both. Search the deterministic commodity catalog first, accept
remote Yahoo `FUTURE` results as `commodity`, de-duplicate through the existing
instrument key, and keep the current equity rejection. Chinese aliases remain
localized UI copy and are canonicalized to English search terms before calling
the search API.

## Explicit two-layer position sizing

Design review date: 2026-07-25.

The requested holding rule has four transitions: the long-horizon buy signal
establishes allocation A, the short-horizon buy signal adds allocation B, the
short-horizon sell signal removes B, and the long-horizon sell signal clears
the complete position. Two representations were compared.

### Option A: store two target levels

The existing plan stores a core target and a maximum target. Allocation B is
implicit as `maximum - core`. This is mathematically sufficient, but it makes
the second buy look like an abstract maximum rather than an independently
chosen layer and encourages legacy sleeve terminology.

### Option B: store two explicit sleeves

Store `longAllocation` as A and `shortAllocation` as B. The combined target is
zero outside the long gate. A fresh long entry establishes A; a later fresh
short entry adds B; the corresponding short exit removes B; and the long exit
clears both layers. A short signal that was already active at the long entry is
not inherited, so the first position is never promoted directly from zero to
A+B. This event-driven representation makes every user action and saved value
directly auditable.

Decision: use Option B. Validate both values in `[0, 1]` and require their sum
not to exceed one. The revised manual-position constraint allows A at 0%, 40%,
or 60% and B at 40% or 60%, while actual dual-plan holdings must remain
0%, 40%, 60%, or 100%. The valid dual choices are therefore `(0%,40%)`,
`(0%,60%)`, `(40%,60%)`, and `(60%,40%)`. A first entry never uses 100%;
full exposure is reachable only when a valid short-entry transition adds B.

Position sizing must be evaluated inside every combination backtest rather
than applied after ranking. Allocation changes alter exposure, commission,
slippage, equity, drawdown, and Sharpe, so the selected optimization objective
cannot be calculated correctly without replaying the A/B target series through
the allocation engine.

The manual allocation engine acts only when the planned state changes. It does
not trade each day to correct weight drift caused by price movement. Daily
recentring creates transactions without a new strategy signal, breaks the
short-buy/short-sell pairing shown to the user, increases costs, and does not
match the intended low-frequency manual workflow.

Two bounded search shapes were compared after chart history expanded. An
exhaustive retained-pair-by-allocation pass preserves the best result inside
the retained parameter set but repeats the allocation replay for every pair.
A three-stage pass first ranks pairs at the default 60%/40% reference and can
bound how many proceed to the remaining allocations. A tight shortlist is
faster but can miss a pair that performs poorly at the reference allocation and
strongly at another allocation. Decision: retain two parameter finalists per
strategy and cap pair finalists at 1,024. The current 15-long by 17-short
catalog yields at most `30 * 34 = 1,020` retained pairs, so the cap preserves
every pair and every allowed allocation while leaving a future safety bound.
The result is exhaustive within retained parameters, not a global optimum over
the full parameter Cartesian product.

The standalone pass and combination pass should not be exposed as separate
actions because the latter already depends on the former. Reuse one objective,
one per-strategy cap, one progress stream, and one cancellation controller.
Return the best standalone result from stage one for each strategy, while
keeping the second finalist internal for combination diversity. In the final
combination list, compare all retained parameters and A/B choices for the same
long-strategy/short-strategy ID pair and expose only the best one. This removes
allocation-driven duplicate rows without reducing the internal search.

This initial design proposed 500 pre-range bars as causal warm-up. D-018
supersedes it because persistent strategy state can outlive any fixed prefix.

Two historical execution choices were compared:

1. prior completed-bar signal at the next open, which is conservative and
   avoids using the completed close as both signal and fill;
2. current dynamic daily signal at the same-day close, which approximates a
   manual tail-session rebalance but can differ from the final official signal.

Decision: close-derived buy, sell, add, and reduce signals execute at the
following bar's open. The later hybrid review supersedes the treatment of
causal predefined price orders: those may execute on the touched bar under
D-003. Wall-clock time does not select an execution model.

Saved JSON uses the explicit A/B fields. Existing plan JSON remains readable
by converting `coreAllocation` to A and
`maximumAllocation - coreAllocation` to B. No D1 table migration is required
because the plan is already stored in a nullable JSON column.

## Daily history beginning in 2000

Research date: 2026-07-25.

The workspace previously requested 1,000 bars, while each provider adapter
retained no more than 1,500 bars and Yahoo daily requests used `range=5y`.
Two expansion approaches were compared.

### Option A: request a larger count only

This is simple for Eastmoney and Nasdaq, but Yahoo's five-year range still
prevents older bars from reaching the adapter. A count also does not express
the product requirement and drifts as calendar time advances.

### Option B: request an explicit start date with a safety cap

Use one shared 2000-01-01 boundary, translate it to provider-specific date
parameters, and retain a 10,000-bar output cap. This expresses the desired
coverage, keeps payload growth bounded, and leaves the existing five-bar
latest refresh unchanged.

Decision: use Option B. Eastmoney receives `beg=20000101`, Yahoo receives
`period1=946684800` plus a current `period2`, and Nasdaq receives
`fromdate=2000-01-01`. Internal intraday requests retain their smaller
provider-supported ranges and 1,500-bar cap.

A live read-only Yahoo N225 request returned 6,627 daily timestamps from
2000-01-04 through 2026-07-24. The Eastmoney endpoint closed the connection in
the current environment during the same read-only check, so deterministic URL
contract tests cover its date and limit parameters while normal runtime
fallback continues to Yahoo. Instruments launched after 2000 begin at their
first provider-available bar.

Sources checked:

- `https://query1.finance.yahoo.com/v8/finance/chart/%5EN225`
- `https://push2his.eastmoney.com/api/qt/stock/kline/get`
- `https://api.nasdaq.com/api/quote/{symbol}/historical`

## Arbitrary two-strategy overlays

Research date: 2026-07-25.

The previous combination model assigned different authority to fixed catalog
groups. The new product requirement keeps the hierarchy but removes the fixed
eligibility boundary: any two distinct registered strategies can be paired,
and the relatively slower signal must become the long-cycle gate.

Three role-resolution approaches were compared.

### Option A: compare parameter names or catalog labels

The largest period-like parameter is easy to calculate, but strategy parameter
names and meanings are not comparable. A 14-bar oscillator, a 3-bar candle
count, and a volatility multiplier cannot be placed reliably on one scale.
Reusing fixed catalog labels would also preserve the restriction the feature
is intended to remove.

### Option B: use realized average signal duration

Build both strategies' existing long/flat targets over the selected backtest
window. Count every active run and divide active bars by active-run count. The
strategy with the longer average active run becomes the relative long-cycle
gate. If averages tie, the strategy with fewer target transitions wins; a
final exact tie resolves deterministically to Strategy A.

Backtrader's official TradeAnalyzer reports position length in bars, including
total, average, maximum, and minimum values. QuantConnect makes an Insight's
expected period explicit and passes combined Alpha signals to Portfolio
Construction. These contracts support treating signal duration as a property
that can be measured separately from target position sizing.

Sources:

- https://www.backtrader.com/docu/analyzers-reference/
- https://www.quantconnect.com/docs/v2/writing-algorithms/algorithm-framework/alpha/key-concepts
- https://www.quantconnect.com/docs/v2/writing-algorithms/algorithm-framework/portfolio-construction/key-concepts

Trade-off: this role is descriptive of the selected historical window, so it
must be displayed and must be recomputed when the date range or parameters
change. It is not a claim that one strategy is intrinsically long-cycle in all
markets.

### Option C: independent sleeves or equal voting

Independent sleeves let either strategy open exposure outside the other
signal. Equal voting or an AND rule removes the requested long-gate/short-layer
relationship. These models are valid for different portfolio designs but do
not match the corrected manual swing rule.

Decision: use Option B for role resolution and retain the hierarchy. A fresh
relative-long entry establishes its assigned allocation without inheriting an
already-active relative-short signal. A later fresh relative-short entry adds
its allocation, its exit removes that layer, and a relative-long exit clears
both layers.

Keep the standalone screening stage unchanged. For combination discovery,
retain two parameter finalists per registered strategy and form every unordered
pair of non-equivalent strategy IDs regardless of catalog horizon. Keep
mathematically identical variants as standalone choices, but do not spend a
pair slot combining the same signal with itself. Evaluate the two manual
full-allocation assignments `(60%,40%)` and `(40%,60%)`. With 34 current
strategies, two finalists each, and two equivalent ID pairs excluded, the
retained parameter-pair count is:

```text
(choose(34, 2) - 2) * 2 * 2 = 2,236
```

Use an internal safety bound of 4,096 so the current catalog remains
exhaustive across retained finalists. Keep only the best parameter/allocation
result for each unordered strategy-ID pair in the presentation list. Strategy
A and Strategy B are stable selector labels; relative long and relative short
are derived roles shown for each result.

Close-confirmed target changes execute at the following daily open and causal
price orders may execute on the touched bar. Ordinary allocation drift still
does not create a maintenance trade. New saved JSON uses strategy A/B fields,
while the data boundary
converts existing long/short plan JSON to the new shape without a database
migration.

## 2026-07-25 hybrid execution and full-history state review

TradingView's official strategy documentation distinguishes market orders
created after bar-close calculation from predefined price orders. A
close-derived market order normally fills on the next available tick, which is
the following bar open in a default historical daily simulation. A stop or
limit order whose price was already known can fill partway through the active
historical bar. TradingView also documents a broker-emulator limitation: daily
OHLC supplies only an assumed intrabar path unless lower-timeframe Bar
Magnifier data is available.

QuantConnect's official stop-market documentation likewise treats the stop as
a trigger, not a guaranteed fill price. A gap can produce a fill worse than the
stop. Its fill-model documentation makes the execution model an explicit
reality-model boundary rather than part of signal calculation.

Primary sources:

- https://www.tradingview.com/pine-script-docs/faq/strategies/
- https://www.tradingview.com/pine-script-docs/concepts/strategies/
- https://www.quantconnect.com/docs/v2/writing-algorithms/trading-and-orders/order-types/stop-market-orders
- https://www.quantconnect.com/docs/v2/writing-algorithms/reality-modeling/trade-fills/supported-models/latest-price-model

Two implementation choices were compared:

1. Convert every signal to a following-open market order. This is conservative
   for manual close-confirmed rules but introduces a full-bar delay for a
   breakout or protective stop that was known and could have been resting
   before the session.
2. Use a typed hybrid contract. Close-confirmed target changes fill at the
   following open; causal entry/exit prices built from prior completed data
   fill on the touched bar, with the active open used after a gap.

Decision: use the typed hybrid contract in direct backtests, stability,
screening, applied charts, combinations, and saved metrics. For multiple
different same-bar stop prices, use a deterministic conservative OHLC path:
process entry stops from lower to higher, then exit stops from higher to lower,
with the relative-long layer first at an identical price. This preserves
causal touched fills without choosing the favorable ordering. Latest guidance
shows the active bar's entry and exit condition prices and never labels an
untouched level as a fill. When one flat strategy's own entry and exit stops
are both touched, use the conservative entry-then-exit sequence; this avoids
selecting the favorable path while preserving the fact that both resting
conditions were reachable.

Signal-state construction is a separate concern from performance-window
selection. A fixed warm-up prefix is adequate for finite-lookback indicators
but not for sticky long/flat strategies whose last transition can be arbitrarily
old. Therefore targets are generated over complete loaded history and only
trades/equity/metrics are date-filtered. A target already active before the
selected start initializes exposure at the first selected open; pre-range P&L
is not imported. To bound memory, only the two retained targets per strategy
are cached for combination replay. Regression tests make screening-card/
application result identity an explicit contract.

## 2026-07-25 causal open and stop strategy review

TradingView's Greedy definition opens its initial direction from a gap between
the active open and the prior bar's high or low. That condition is fully known
at the active open. Candle color is not known until the bar closes. Treating
both branches as one close-derived target incorrectly delays the gap and lets a
candle-body filter block an otherwise valid open event.

TradingView defines Parabolic SAR strategy changes when SAR switches from one
side of price to the other. The projected SAR for the active bar can be derived
from completed state before checking the active high or low. Therefore the
projected value is a causal stop level; waiting for the completed close adds a
different confirmation rule.

Sources:

- https://www.tradingview.com/support/solutions/43000599876-greedy-strategy/
- https://www.tradingview.com/support/solutions/43000645065-parabolic-sar-strategy/
- https://www.tradingview.com/support/solutions/43000754944-mastering-stop-market-orders/

Two implementation choices were compared:

1. Replace the existing Donchian and Supertrend close rules with touched-price
   behavior. This is simpler but breaks saved meaning and silently changes
   every historical result.
2. Preserve the close-confirmed IDs and add explicit causal-trigger variants.
   This makes the execution assumption visible and allows both versions to be
   screened without conflating them.

Decision: use option 2. Add Donchian Intrabar and Supertrend Stop as extended
strategies, keep the prior close-confirmed IDs, execute Greedy gaps at the
observed open while shifting candle-color decisions to the next open, and
execute Parabolic SAR at its projected touched stop. Route all order-state
replay through one shared resolver so direct backtests, combinations, and live
guidance use identical gap and position precedence. Expose the Greedy
completed-candle direction as a pending next-open instruction and explicitly
allow an opposite qualifying open gap to override it.

## 2026-07-26 daily-bar completion and local history-cache review

Official exchange material defines regular cash-market closes rather than one
universal 15:00 boundary. Shanghai closes at 15:00 local time. JPX extended
cash-equity trading to 15:30 from November 5, 2024. Nasdaq regular market hours
end at 16:00 Eastern Time. HKEX's closing-auction documentation uses 16:00 for
a full day and 12:00 for a half day.

Primary sources:

- https://www.sse.com.cn/lawandrules/sselawsrules2025/stocks/exchange/c/c_20260424_10816482.shtml
- https://www.jpx.co.jp/english/equities/trading/strengthening/dreu250000004sar-att/dh3otn000000a8rq.pdf
- https://www.nasdaq.com/docs/nasdaq-global-trading-hours-faqs
- https://www.hkex.com.hk/-/media/HKEX-Market/Services/Trading/Securities/Overview/Trading-Mechanism/Information-Books/Trading-Mechanism-of-CAS-in-the-Securities-Market.pdf

Two completion approaches were compared:

1. Use only a fixed per-exchange regular close. This is available for every
   adapter and is deterministic, but it cannot recognize exchange holidays or
   half days by itself.
2. Use only provider session metadata. This can represent the current session
   precisely, but the field is not available from every provider.

Decision: use provider regular-session end metadata when Yahoo supplies it,
otherwise use the documented exchange close. Treat an unknown same-date
session as unknown and freeze close-confirmed live signals at the preceding
completed state. Past-date bars are complete. This conservative rule can delay
a half-day Eastmoney signal, but it cannot fabricate a completed close.
Prior-completed-bar stop orders remain eligible for same-bar execution.

For device-local history, MDN distinguishes synchronous Web Storage from
asynchronous IndexedDB. Web Storage is intended for smaller key/value data and
can block JavaScript while large values are read or written. IndexedDB stores
significant structured datasets asynchronously and supports indexed,
transactional retention.

Primary sources:

- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB

Two cache approaches were compared:

1. Serialize each full series into `localStorage`. This has a small API surface
   but synchronously parses and writes thousands of bars and has tighter
   practical capacity.
2. Store structured `MarketSeries` records in IndexedDB. This adds a small
   adapter but keeps reads/writes asynchronous and isolates entries by key.

Decision: use IndexedDB for a processed, non-authoritative shortcut cache.
Limit it to 32 series, evict only the oldest surplus records, display a hit
with its last successful write time immediately, and always perform the normal
background history/latest refresh. The original 180-day rejection was removed
because an old, clearly timestamped local preview is more useful than an empty
chart during a network failure. Storage failure falls back to the in-memory
session cache and network path.

## 2026-07-26 primary/deputy strategy shortlist and recent review

Selecting several top backtests without accounting for repeated components or
co-moving equity paths creates a false impression of independent confirmation.
Bailey and Lopez de Prado's Deflated Sharpe Ratio research identifies selection
bias and multiple testing as sources of inflated backtest performance. The
Model Confidence Set literature addresses uncertainty by retaining a
data-dependent set of plausible models rather than asserting that one observed
winner is certainly best.

Primary sources:

- https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2460551
- https://academic.oup.com/jrsssb/advance-article/doi/10.1093/jrsssb/qkag066/8676743

The local `C:\Users\Administrator\Desktop\code\Ni225` project was also reviewed
as a read-only product reference. Its public effectiveness page independently
monitors already-selected strategies over a recent entry-aligned window,
compares them with same-period buy-and-hold, requires at least two executions,
and explicitly avoids claiming that the status proves validity.

Three implementation approaches were compared:

1. Display the first three candidates under the selected objective. This is
   fast and transparent but commonly repeats one strategy component or one
   equity path.
2. Keep the objective winner as primary and select deputies with a bounded
   blend of objective rank, equity-return correlation, and shared-component
   penalties. This remains deterministic, reuses existing result equity, and
   adds negligible work after screening.
3. Add Deflated Sharpe, bootstrap Model Confidence Sets, or a full
   development/holdout re-optimization pass. These are stronger statistical
   research tools but materially increase assumptions, runtime, and UI
   complexity; repeatedly inspecting the holdout would also weaken its
   out-of-sample meaning.

Decision: use option 2 for the manual-swing shortlist. Eligible means positive
return, positive Sharpe, and at least two reported trades. The primary remains
the active-objective winner. Deputy quality rank supplies 68% of the selection
score, positive equity-return diversification supplies 32%, and sharing any
strategy component applies an additional penalty. The exact coefficients are a
transparent product heuristic, not an optimized trading rule.

Add a separate Ni225-inspired monitoring badge after selection: compare the
latest 30 aligned sessions of strategy equity with the instrument, require two
strategy executions inside that window, and require both 30-session and
63-session underperformance plus worse recent drawdown before showing
review-required. Do not use that badge to rerank candidates. It is recent
diagnostic evidence, not prospective or out-of-sample validation. A future
append-only frozen-strategy ledger remains the correct path for genuine live
validation.

## 2026-07-26 market-refresh identity and chart-interaction reliability

Apache ECharts documents periodic data updates through repeated `setOption`
calls and component/data diffing:

- https://echarts.apache.org/handbook/en/how-to/data/dynamic-data/

Inspection of the installed ECharts 6.1 runtime also shows that `TooltipView`
keeps the last pointer coordinates and restores an axis tooltip after a normal
refresh, but that state cannot survive a full `notMerge` component recreation.

Three chart update approaches were compared:

1. Keep `notMerge: true`. This removes stale variable components reliably but
   recreates tooltip and axis-pointer state on every market refresh.
2. Use normal option merging with `replaceMerge` only for the variable grids,
   axes, data zooms, and series. This still removes obsolete panes/series while
   retaining ECharts' interaction components and built-in tooltip restoration.
3. Capture pointer coordinates and manually dispatch `showTip` after every
   update, or force `alwaysShowContent`. This adds custom state and changes
   mouse-leave behavior that the product did not request.

Decision: use option 2 and keep the existing data-zoom restoration. A real
browser check verified that the active price tooltip remains visible while a
focus-triggered latest refresh completes.

The refresh outage had a separate identity defect. A long-history request
could begin as Eastmoney `100.N225`, win through Yahoo fallback, and mark the
series source/provider as Yahoo while retaining `secid=100.N225`. The next
latest request then sent an Eastmoney identifier to Yahoo. Two fixes were
compared:

1. Special-case the client refresh URL. This repairs one caller but leaves
   cached histories and saved shortcuts with contradictory provider identity.
2. Normalize the winning provider symbol inside the Yahoo adapter and retain a
   compatibility translation for already-saved Eastmoney-shaped Yahoo IDs.

Decision: use option 2. In addition, treat a primary Yahoo network or JSON
exception like a non-success response and continue to the existing query2
backup host. This keeps provider identity internally consistent and makes
history, latest refresh, cache aliases, and saved shortcuts share one request
path.

## 2026-07-26 saved-shortcut grouping and reordering

The HTML Drag and Drop API provides native draggable sources, explicit
drop-target opt-in through `dragover`, and a `DataTransfer` channel without a
runtime dependency:

- https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Drag_operations

Three ordering approaches were compared:

1. Native HTML drag and drop plus keyboard Up/Down controls. This is the
   smallest dependency-free desktop implementation and retains a direct
   accessible alternative.
2. Pointer-event tracking with custom hit testing. This supports richer touch
   behavior but adds capture, movement threshold, scrolling, and cancellation
   state that this desktop shortcut bar does not need.
3. A sortable component library. This offers polished multi-input behavior but
   adds a new dependency and integration surface for a small bounded list.

Decision: use option 1. Dragging is enabled only on dedicated handles, record
drops are isolated from their parent group, and the complete optimistic order
is persisted through an owner-scoped API. An explicit `display_order` column
keeps presentation order separate from snapshot timestamps.

The WAI-ARIA Authoring Practices accordion pattern requires each header control
to expose `aria-expanded` and reference its panel with `aria-controls`:

- https://www.w3.org/WAI/ARIA/apg/patterns/accordion/

Use one disclosure header per canonical instrument and render the concrete
saved strategy/indicator rows only while expanded. Keep the entire collection
inside one bounded scroll region instead of paginating it.

## 2026-07-26 deputy independence gate correction

The original shortlist treated correlation and component overlap as soft
penalties. That could still assign a deputy role to a candidate with
correlation at or above 0.90 when its objective rank was strong, contradicting
the UI promise that deputies were low-overlap.

Three correction options were compared:

1. Keep the weighted score and only rename the similarity badge. This is
   internally consistent but does not make a deputy an independent
   recommendation.
2. Reject only high-overlap candidates while continuing to allow medium or
   unmeasurable overlap. This removes the clearest contradiction but still
   presents unverified diversification as independent.
3. Require every deputy to share no selected strategy component and to have a
   measurable maximum aligned daily equity-return correlation below 0.75.
   Leave missing deputy slots unfilled and label high-overlap candidates as
   same-family alternatives.

Decision: use option 3. The existing 0.75 moderate-correlation boundary becomes
the deputy admission threshold. The quality/diversity heuristic remains useful
only for ordering candidates that pass the gate. A high-overlap candidate may
fill an otherwise empty visual slot as an `alternative`, but it never counts
as a deputy. The UI must explicitly report when screening did not produce two
independent deputies.

## 2026-07-26 out-of-sample and rolling screening validation

Time-series validation must preserve chronology. Scikit-learn's
`TimeSeriesSplit` documents that ordinary cross-validation is inappropriate
for time-ordered data because it can train on future observations and evaluate
past observations. Its successive train sets grow forward in time, while
`max_train_size` provides a fixed-width alternative:

- https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html

QuantConnect's research guidance recommends walk-forward optimization and
out-of-sample testing to reduce backtest overfitting. Its warm-up documentation
also separates earlier state preparation from the period in which orders may
execute:

- https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/research-guide
- https://www.quantconnect.com/docs/v2/writing-algorithms/historical-data/warm-up-periods

Bailey et al. describe why repeated strategy selection can overfit even when
each rule is deterministic: the selection process itself searches historical
noise:

- https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2326253

Four implementation approaches were compared:

1. A multi-period trailing selector inside the active backtest range. Optimize
   before the longest window, freeze candidates, replay several nested recent
   windows, and combine within-window ranks with explicit recency weights. It
   balances adaptation and persistence but turns those windows into selection
   inputs rather than independent holdouts.
2. A fixed train/selection/test split. Optimize parameters only on the training
   interval, rank the frozen candidates only on the selection interval, and
   show the test interval without reranking. This is easy to audit and leaves
   one genuinely untouched final interval, but produces only one regime split.
3. An expanding-window walk-forward. Each annual validation fold keeps all
   earlier history in the next training set. It uses the most data but can let
   very old regimes dominate and does not expose a single intuitive window
   length.
4. A fixed-width annual walk-forward. Optimize on the previous N complete
   calendar years, freeze parameters, allocations, and relative long/short
   roles, validate on the following calendar year, and advance by one year.
   This is more expensive but directly measures repeated chronological
   selection under changing regimes.

Decision: expose option 1 as the default `sample` mode with three adjustable
64/128/256-session windows and 40%/35%/25% defaults. Unequal-duration raw
returns are not comparable, so each window converts the combined standalone
and combination objective order to a tied 0-to-100 percentile rank. Positive
weights are normalized before aggregation. Parameters, allocations, and
relative roles are selected before the 256-session default window and frozen
through every selection-window replay. The weighted score drives result and
primary/deputy order.

Display-contract correction on 2026-07-26: the saved shortcut reports the
strategy lab's complete selected-range return, so showing only the shortest
window in the result table made two correct but non-comparable values appear
inconsistent. After weighted selection, replay every retained candidate over
the complete lab range with the lab's normal role resolution. Use that replay
for result-table, shortlist-path, applied-lab, and saved-shortcut metrics
without feeding it back into the weighted order. Keep all three frozen-window
metrics in the validation report as the actual selection evidence.

Expose option 2 as `range` validation with defaults of 2000-01-01 to
2015-12-31 for training, 2016-01-01 to 2019-12-31 for selection, and
2020-01-01 through the latest available bar for final testing. Expose option 4
as `rolling` validation with a default nine-year training window and a
one-calendar-year out-of-sample fold. The current partial calendar year is
allowed but explicitly labelled partial.

All modes may use bars before an evaluation boundary for indicator warm-up,
but count no transactions or metrics before that boundary. Multi-period
windows deliberately feed selection, so their report is comparative recent
evidence rather than independent out-of-sample proof. Range results remain in
selection-period order while showing final-test performance; rolling results
remain in latest-training order while showing the next fold. Neither range nor
rolling holdout performance feeds back into displayed rank or shortlist.

## 2026-07-26 moving-average-slope entry filter

The requested right-side condition was evaluated before implementation rather
than assumed beneficial. The local adjusted Yahoo N225 series contained 6,505
daily bars from 2000-01-04 through 2026-07-24. With every registered strategy
at default parameters, EMA(7), a 0% minimum normalized slope, the hybrid
execution policy, and selected-range inherited openings excluded:

- Full history produced 8,008 buys, of which 2,478 (30.94%) occurred while the
  causal EMA slope was negative; 28 of 34 strategies had at least one such
  entry. Filtering improved total return for five strategies and worsened it
  for 23; maximum drawdown improved for 13 and worsened for 14.
- From 2020 onward, 587 of 1,997 buys (29.39%) were negative-slope entries and
  30 strategies were affected. Return improved for three strategies and
  worsened for 22.
- Across the latest 500 sessions, 168 of 594 buys (28.28%) were affected across
  23 strategies. Return improved for five strategies and worsened for 18,
  while drawdown improved for 11 and worsened for four.

The feature therefore has real targets, but it is not a universal quality
filter: it can remove early breakout entries and the intended oversold entries
of reversal or pullback rules. Two design choices were compared:

1. Raw slope, `MA[t] - MA[t-1]`, is visually intuitive but its threshold changes
   meaning with the instrument's price level.
2. Normalized slope, `(MA[t] / MA[t-1] - 1) * 100`, expresses percent per
   session and keeps a threshold comparable across instruments. Pandas
   documents the same fractional-change convention:
   https://pandas.pydata.org/docs/reference/api/pandas.Series.pct_change.html

For execution, TradingView documents that close-calculated strategy orders are
normally available no earlier than the following bar, while completed-history
warm-up is a separate concern in QuantConnect's indicator guidance:

- https://www.tradingview.com/pine-script-docs/concepts/strategies/
- https://www.quantconnect.com/docs/v2/writing-algorithms/indicators/supported-indicators/exponential-moving-average

Decision: implement normalized SMA/EMA/WMA slope as an optional rule with the
control off by default and an EMA(7), 0%/session preset. It blocks only new
entries, preserves sells, and uses the completed signal bar for following-open
targets or the prior completed bar for active-bar price/open orders. Keep it
fixed for one screening run rather than optimizing it as another search
dimension, and persist it with every applied or saved plan for reproducibility.

## 2026-07-27 licensed daily fallback and staged exhaustive screening

### Market-data resilience

Three viable additions were compared against the existing Eastmoney/Yahoo/
Nasdaq website chain:

1. EODHD documents 150,000+ tickers, 70+ exchanges, 30+ years of history,
   indexes and ETFs, a symbol-search endpoint, and token-authenticated EOD
   history. Its daily response includes adjusted close and fits the existing
   adapter contract with a server-only token.
2. Twelve Data documents broad index coverage and a common `time_series`
   endpoint. It is a viable future provider, but adding a second licensed
   contract now would increase normalization and operational scope without
   improving the first fallback path.
3. Alpha Vantage documents daily history and index endpoints, but full daily
   history and several major-index data paths are premium-limited. It is a
   weaker default fit for the required deep daily index/ETF fallback.

Primary sources:

- https://eodhd.com/financial-apis/quick-start-with-our-financial-data-apis
- https://twelvedata.com/indices
- https://www.alphavantage.co/documentation/

Decision: add EODHD as the optional licensed daily index/ETF source, enabled
only by `EODHD_API_TOKEN`. Keep public providers operational when the token is
absent. Use the shared `MarketSeries` normalization boundary, a 12-second
timeout, one transient retry, asset filtering, and all-or-nothing adjusted
OHLC. This improves source diversity and traceability but cannot guarantee
availability or data correctness.

### Screening computation

The previous deterministic 120-set sample could omit materially better
parameters, as demonstrated by the Channel BreakOut case. Two computation
shapes were compared:

1. Expand filter and combination dimensions across every raw parameter set.
   This is exhaustive but needlessly multiplies the expensive search and
   encourages filter-specific parameter mining.
2. Traverse the complete finite raw grid first, refine only the top 30
   unfiltered candidates for explicitly suitable strategy families under
   EMA5-8, then combine one unique final winner per strategy.

Decision: use option 2. The current registry contains exactly 37,131 valid
parameter combinations. EMA is not a universal rule: the earlier empirical
review found that it often damaged reversal and pullback families, so the
screening family is explicit and includes trend, breakout, and momentum rules,
including Channel BreakOut and Price Channel. Each eligible strategy compares
its unfiltered winner with `Top 30 x EMA(5..8)`. Combination screening then
always runs over 559 unique non-equivalent winner pairs and compares 60/40 with
40/60. This makes combination work small relative to parameter traversal.

Current amendment (2026-08-20): the winner-only pairing shape could miss a
second- or third-ranked standalone parameter set whose behavior complements a
different strategy. The production optimizer now retains the top three final
sets per strategy, evaluates all `3 x 3` crossings for each of 1,594 current
non-equivalent strategy-ID pairs, and retains one best crossing per pair before
the ten allocation/tactical-mode replays.

### Saved-shortcut chart identity

Provider identity is not instrument identity. A saved N225 record may carry a
Yahoo alias while the current successful N225 series came from Eastmoney or
EODHD. Switching provider state before comparing canonical instruments can
blank a valid chart even though no market change was requested.

Decision: compare the saved, active, and active-series canonical keys first.
Preserve the non-empty successful active series for a match and restore only
plan-derived state. Use the normal cache/network pipeline only for a different
canonical instrument or missing active series.

## 2026-07-27 recent-adaptive window selection and boundary continuity

The product workflow intentionally reruns screening weekly or every few weeks
and prioritizes recent configured-window fit over an independent holdout claim.
Two boundary models were compared:

1. Reset every indicator and position at each window start. This makes each
   interval self-contained, but the first bars are dominated by indicator
   initialization and a strategy that was already active is incorrectly forced
   flat.
2. Build indicators, targets, and opening state from available earlier bars,
   while restricting transactions and all performance metrics to the active
   window. This models a continuously running strategy while keeping the
   ranking interval exact.

TradingView documents that scripts execute sequentially over accessible
historical bars and that history references are unavailable on the dataset's
first bar. Backtrader separately exposes minimum-period handling for indicators.
These support option 2 as the less artificial boundary model:

- https://www.tradingview.com/pine-script-docs/language/execution-model/
- https://www.backtrader.com/docu/inddev/

The earlier train/selection/test and walk-forward design remains statistically
stronger for an independent generalization claim. Scikit-learn's
`TimeSeriesSplit` documents chronology-preserving train/test splits for that
purpose:

- https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html

That is not the current product objective. Decision: use one N-session period,
one custom range, or equal-rank fixed-width rolling windows over one custom
total interval. Keep earlier bars only for continuous indicator and position
state, never for active-window return, Sharpe, drawdown, or score. Describe all
three as recent-adaptive in-sample screening rather than out-of-sample
validation. Remove trade count from balanced score; retain it only for result
display and candidate/observe-only status.

## 2026-07-27 dedicated screening worker and durable run archive

### CPU execution and run-local reuse

Two execution approaches were compared:

1. Continue cooperative yielding on the browser main thread. This allows
   React to repaint between chunks, but every strategy target, filter, and
   backtest still competes with input, chart, and stop-button work.
2. Move the existing pure screening coordinator into one dedicated module Web
   Worker. Progress and cancellation cross a small message protocol, while
   the current analysis functions remain the single calculation engine used
   by tests and direct backtests.

Vite recommends the standard module-worker constructor
`new Worker(new URL(..., import.meta.url), { type: "module" })`. MDN documents
that worker messages use the structured clone algorithm, which supports the
plain market/result objects used here but not callback functions or DOM
objects:

- https://vite.dev/guide/features.html#web-workers
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm

Decision: use option 2 and keep the core optimizer browser-independent. The
worker owns one `AbortController`; the page sends serializable input and
receives progress, result, cancellation, or error messages. A direct-core
fallback is retained only where `Worker` is unavailable.

Two cache scopes were also compared:

1. Persist prior screening results or candidate output in browser storage.
   This makes a later run appear faster but risks stale rankings and conflicts
   with the requirement that every run recompute from current data/settings.
2. Keep only run-local computation maps inside the worker: EMA allowed-state
   arrays are keyed by filter, and raw target/order execution is retained only
   for the bounded EMA and rolling finalist pools. The maps disappear when
   the worker terminates.

Decision: use option 2. No IndexedDB/local-storage screening-result cache is
introduced. A SHA-256 market-data fingerprint is calculated from normalized
OHLCV input for provenance; MDN documents `SubtleCrypto.digest()` for this
non-authentication checksum use:

- https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest

### Durable audit history

Two persistence shapes were compared:

1. Store one large JSON document in device storage. It is simple but not
   owner-scoped, is easy to lose, and cannot reliably distinguish multiple
   devices or deployed sessions.
2. Store one compact owner-scoped run row in the existing D1 database. Keep
   indexed identity/date columns for retrieval and compact JSON only for
   settings, retained rankings, and the selected report.

Cloudflare recommends indexes for frequently filtered multi-column access and
documents a 2 MB maximum row/string size. D1 prepared statements provide
bound parameters and its batch API provides transactional multi-statement
writes:

- https://developers.cloudflare.com/d1/best-practices/use-indexes/
- https://developers.cloudflare.com/d1/platform/limits/
- https://developers.cloudflare.com/d1/worker-api/prepared-statements/
- https://developers.cloudflare.com/d1/worker-api/d1-database/#batch

Decision: use option 2 with an `(owner_email, instrument_key, created_at)`
index. Archive only the complete retained ranking shown/used after selection,
not equity curves or all 37,131 raw trials. The archive records provider,
adjustment, fetch time, last bar, bar count, fingerprint, validation config,
objective, costs, ranking, and report. It is audit-only: it is never loaded
into the current result tables and is never an input to calculation. The UI
compares the new run with the immediately previous run for the same canonical
instrument, exposing winner changes and top-ranking overlap.

## 2026-07-27 automatic market-source reconciliation

The previous latest-bar guard correctly refused to splice different providers
or adjustment modes, but it left the chart on old data after a fallback source
successfully returned a newer bar. Two recovery approaches were compared:

1. Estimate a scale ratio from overlapping closes and rescale the latest
   window into the active history. This is inexpensive, but a short overlap
   cannot prove equal index methodology, closing timestamps, corrections, or
   corporate-action treatment. It would also make the series-level source
   label inaccurate because the resulting bars came from multiple providers.
2. Pin the provider that produced the valid latest response, disable fallback
   for one complete-history request, and atomically replace the active series.
   Merge the latest window only when the strict history reports the same
   adjustment mode. This costs one full request only during a source change,
   but preserves one provider and one declared adjustment mode per series.

TradingView documents that dividend-adjusted charts change historical prices,
and that split handling recalculates historical prices for timeline
consistency. Polygon's official split documentation similarly distinguishes
adjusted and unadjusted aggregate views:

- https://www.tradingview.com/support/solutions/43000590597-how-to-adjust-data-for-dividends/
- https://www.tradingview.com/support/solutions/43000765406-what-are-stock-splits/
- https://polygon.io/docs/rest/stocks/corporate-actions/splits

Decision: use option 2. Keep direct latest merging strict on interval, source,
and `priceAdjustment`. On mismatch, request complete history with
`strictProvider=1` and `no-store` for the latest winner. If that request
succeeds, replace the whole series and cache the unified result locally; if it
fails, retain the prior complete history and show a recovery warning. Never
infer or persist a cross-provider OHLC multiplier.

## 2026-07-27 canonical market data and global coverage

This section supersedes the automatic source-replacement decision immediately
above. Replacing a whole chart when the available source changes is internally
consistent for one response, but it still lets the same saved instrument show
different historical OHLC, adjustment, close boundary, and index methodology
on different days.

Three runtime models were compared:

1. Continue selecting the currently successful provider and atomically replace
   the full chart. This maximizes immediate availability but does not provide a
   stable historical identity.
2. Estimate cross-provider scale factors and merge bars. This is fast but
   cannot reconcile methodology, sessions, corrections, or corporate actions.
3. Assign one canonical primary per instrument, lock confirmed primary bars,
   store every source independently, and limit backups to audit plus a
   temporary quote. This can show an explicit unavailable state before the
   first successful primary load, but it makes every later chart reproducible.

Decision: use option 3. N225 is pinned to Eastmoney, SOX to Nasdaq, and the
built-in continuous commodity proxies to Yahoo after the verified relay
coverage described below. Eastmoney commodity identifiers remain independent
backups. Other search-selected
instruments keep their selected provider. Backup history never overwrites
canonical OHLC. The browser persists canonical, source, reference, health, and
fingerprint records in separate IndexedDB stores.

### Source candidates

The credential-free direct path was compared with proxy-friendly and licensed
paths:

- Eastmoney returned deep daily history for tested Asian, European, US, Indian,
  Brazilian, Swiss, Taiwanese, and Singaporean indexes, US ETFs, and four
  continuous commodity proxies. Its website endpoints have no SLA and can
  close TLS connections or rate-limit burst traffic. The adapter therefore
  prefers HTTPS, retries the same host over HTTP only after transport failure,
  and relies on cache/canonical persistence rather than high request volume.
- Nasdaq returned 6,828 SOX and NDX daily rows and 2,514 rows for each tested
  US ETF. It is a strong direct SOX primary and ETF audit source, but not a
  general commodity-futures source.
- Yahoo offers broad symbols and explicit adjusted-close arrays, but direct
  requests returned regional HTTP 403 during this test. It remains a
  proxy-friendly audit definition.
- EODHD is a licensed token-based index/ETF source already integrated as an
  optional path.
- FRED `NIKKEI225` is a close-only reference. FRED does not provide OHLC and
  must never be expanded into synthetic candles.
- Sina's public global-futures history was tested but rejected as canonical
  OHLC: multiple rows used the prior close in the `open` field, causing open
  values outside the published high/low range.
- Stooq's CSV path returned a JavaScript verification page in this network and
  was not integrated.

Licensed future candidates were compared through official documentation:

- Twelve Data documents exchange-local daily time zones and explicit
  adjustment choices:
  https://twelvedata.com/docs
- EODHD documents broad exchange/index/ETF coverage and token authentication:
  https://eodhd.com/financial-apis/quick-start-with-our-financial-data-apis
- Financial Modeling Prep documents full historical index endpoints:
  https://site.financialmodelingprep.com/developer/docs/stable/index-historical-price-eod-full
- Polygon documents a dedicated indices REST product:
  https://polygon.io/docs/rest/indices/overview
- FRED documents series observations and NIKKEI225:
  https://fred.stlouisfed.org/docs/api/fred/series_observations.html
  and https://fred.stlouisfed.org/series/NIKKEI225

Recommendation: retain the credential-free canonical paths for the local
edition, keep EODHD optional, and use a reviewed licensed provider before
claiming an external availability SLA or redistributing provider history.

### Global exchange normalization

Eastmoney market `100` is an overseas-index bucket, not JPX. Two approaches
were compared:

1. Keep one venue for the whole bucket and classify same-day completion
   approximately.
2. Map known global index codes to their real venue/time zone and leave unknown
   codes as `OTHER`.

Decision: use option 2 through one shared exchange module consumed by
Eastmoney, Yahoo, EODHD, API validation, and saved-record validation. This
prevents DAX, FTSE, CAC, SPX, KOSPI, and other indexes from inheriting the JPX
close boundary.

### Local Worker proxy routing

Live diagnosis found that Python and Node 24 with environment-proxy support
could reach Yahoo while the local Worker runtime still received HTTP 403.
Three approaches were compared:

1. Pass proxy addresses into Worker bindings and implement proxy tunneling in
   Worker code. This expands secret exposure and couples production code to a
   local network route.
2. Disable the Worker-compatible local runtime and run API routes under Node.
   This would diverge from the deployment runtime and local D1 architecture.
3. Keep the Worker runtime and add a loopback-only relay process with a strict
   provider host/path allowlist. The relay owns proxy routing; Worker code sees
   only a fixed localhost endpoint.

Decision: use option 3 only when `HTTP_PROXY` or `HTTPS_PROXY` is configured.
The relay forwards only Accept, language, referer, and user-agent headers. It
rejects non-HTTPS targets, non-allowlisted hosts or paths, oversized requests,
and non-loopback binding. Proxy values are never passed into Worker bindings.
Direct source requests remain unchanged without a configured proxy.

Cloudflare documents proxy environment support for Wrangler and explains that
local Worker code runs under the local workerd runtime:

- https://developers.cloudflare.com/workers/wrangler/configuration/#proxy-support
- https://developers.cloudflare.com/workers/local-development/

The 2026-07-27 live relay matrix returned valid OHLC history for 16 Yahoo
indexes, 11 Yahoo ETFs, and four Yahoo commodity aliases. Independent Nasdaq
checks returned 11 of 11 US ETFs. Eastmoney had already passed the direct
global matrix earlier in the session, then rate-limited the burst test; this is
why canonical persistence and primary-request backoff remain mandatory.

## 2026-07-27 Yahoo-first canonical policy

The previous fixed assignments split global history across Eastmoney for N225,
Nasdaq for SOX, and Yahoo for commodities. Two source policies were compared:

1. Keep provider-specific primaries. This preserves the original assignment
   but leaves the same global workflow dependent on three symbol conventions,
   close-publication paths, and outage modes.
2. Prefer Yahoo only where an exact Yahoo-discovered symbol or deterministic
   reviewed mapping exists. Keep unsupported instruments on their selected
   provider and retain Eastmoney, Nasdaq, EODHD, and FRED as isolated
   backups/references.

Option 2 gives supported indexes, ETFs, and commodity proxies one symbol and
normalization path without guessing unsupported exchange suffixes. It also
keeps direct and credentialed alternatives available for audit. A blanket
conversion of every code was rejected because a code such as a JPX-listed ETF
requires an exchange suffix that cannot be inferred safely from an arbitrary
non-Yahoo record.

Availability still requires multiple network routes. During the research
check, Yahoo's official N225 and SPY history pages returned HTTP 429 to the web
client, while Nasdaq's official SOX historical page displayed that data was
temporarily unavailable. The local adapter's reviewed loopback relay,
query1/query2 hosts, and direct fallback therefore remain necessary.

Official pages:

- https://finance.yahoo.com/quote/%5EN225/history/
- https://finance.yahoo.com/quote/%5ESOX/history/
- https://finance.yahoo.com/quote/SPY/history/
- https://www.nasdaq.com/market-activity/index/sox/historical

The local strict-provider matrix then validated the actual application route.
All 31 cases passed: 16 Yahoo indexes, 11 Yahoo ETFs, and four Yahoo commodity
proxies. N225 returned 6,506 bars from 2000-01-04 through 2026-07-27; SOX
returned 6,679 bars from 2000-01-03 through 2026-07-24. The default N225 API
request returned Yahoo `^N225`, and Yahoo-first search returned the same exact
identity.

Decision: adopt option 2. Search de-duplication prefers Yahoo exact symbols.
N225, SOX, verified global mappings, Yahoo-discovered instruments, and the
existing commodity proxies use Yahoo as primary. Unsupported mappings retain
their selected provider. A deliberate source-policy change reuses locked
same-instrument canonical history, while current-primary writes remain strict
and confirmed dates remain immutable.

## 2026-07-28 Global index fallback promotion

Repeated refresh failures for both N225 and the SSE-listed 513310 ETF exposed a
policy gap rather than only a provider-coverage gap. QuantScope already had
Yahoo, Eastmoney, Nasdaq, optional EODHD, and FRED adapters, but the workspace
used only the configured primary for canonical OHLC. Backups were audited and
could supply a temporary quote, yet they could not restore an empty chart or
append a verified new daily bar. Repeated refreshes therefore retried the same
failed primary.

The following approaches were compared:

1. Add one hard-coded source per reported symbol. This is quick for N225 but
   does not improve other indexes or ETFs and duplicates failover rules.
2. Replace the primary globally with another free provider. This only moves the
   single point of failure and loses the reviewed Yahoo mappings that passed the
   31-instrument coverage matrix.
3. Keep one preferred primary per canonical profile and permit a declared
   backup to become the active canonical source when it passes explicit
   promotion rules. A trusted deterministic mapping may recover an empty chart;
   a candidate mapping requires overlap with retained canonical bars and a
   bounded OHLC error. Completed cached dates remain immutable, provider
   snapshots remain isolated, and the preferred primary is tried again later.

Decision: use option 3. This makes the existing multi-provider registry useful
for every canonical index and ETF instead of only N225. A fallback is selected
by freshness and profile order. It may fill missing dates or replace only an
unconfirmed last bar; it never rewrites confirmed history. The UI reports that
the preferred source is unavailable and identifies the active verified backup.

Additional provider research:

- Nikkei Indexes publishes an official no-key CSV containing three years of
  daily N225 OHLC. It is suitable as a trusted N225-specific backup, not as the
  general solution. Nikkei states that wider display or non-display business
  use can require a license.
- EODHD already supports global index and ETF end-of-day OHLC through a
  server-only key. Its free plan is limited, so it remains an optional
  credentialed backup.
- Twelve Data exposes a general `/time_series` OHLC endpoint and a global index
  catalog, but production use requires an API key and plan-dependent credits.
- Alpha Vantage documents daily OHLC for more than 200 major indexes through
  `INDEX_DATA`, but classifies the index endpoint as premium.
- Financial Modeling Prep exposes stable symbol search and historical EOD
  endpoints. The configured account returned N225 daily OHLC but did not resolve
  SSE ETF `513310`.
- Marketstack's configured plan returned adjusted SPY ETF EOD rows, while index
  listing was forbidden and `513310` was unsupported. It is suitable only as an
  exchange-verified ETF backup.
- Zhitu's free certificate returned recent CSI 300 daily bars through its
  documented SSE/SZSE index path. Its fund API does not document historical ETF
  OHLC and the `513310` probe failed, so it is index-only.
- The reviewed ClawHub Tencent Finance skill wraps
  `https://qt.gtimg.cn/q={symbol}`. It is fast, no-key, and resolved
  `sh513310`, but exposes only a current quote rather than historical daily
  bars. It is useful as a final temporary-quote source, not as a backtest or
  canonical-history provider.
- Polygon documents more than 10,000 indexes and aggregate bars, but is
  credentialed and its strongest coverage is US index families.
- Stooq's no-key download endpoint returned a browser-verification page during
  the live server-side check, so it is not suitable for unattended canonical
  recovery.

Implementation uses the official Nikkei CSV for N225 and adds credentialed
EODHD, Twelve Data, Financial Modeling Prep, Alpha Vantage, Marketstack, and
Zhitu adapters behind the shared canonical registry. Deterministic mappings use
`verified-identity`; Alpha Vantage and Nasdaq use overlap gating where the
mapping or methodology is not strong enough to recover an empty chart.
Credentialed sources are called sequentially only after the preferred source
fails.

The `513310` probes were decisive: EODHD returned valid SSE daily bars; Twelve
Data search found the ETF but daily series returned 404; Alpha Vantage was
sparse and ambiguous; FMP did not resolve it; Marketstack returned 422; Zhitu
returned 404. EODHD is therefore the first proven credentialed recovery source
for that ETF rather than treating every configured key as interchangeable.

Other evaluated candidates:

- Finnhub resolved `513310.SS`, but historical stock candles returned 403 under
  the supplied entitlement and the official API labels that capability premium.
- EIA is authoritative for US energy statistics but is not exchange OHLC.
- iTick offers a time-limited free personal tier with REST history and a
  five-calls-per-minute limit. It requires an account key that is not yet
  configured.
- AKShare API starts an AKTools Python service and largely wraps the same public
  Chinese websites already represented. It adds useful breadth but also a
  sidecar, dependency, and duplicated-source failure mode.
- TuShare Pro requires a token and points; relevant index/ETF endpoints have
  feature-specific point thresholds, so it is not a zero-configuration source.
- Sina Finance ZYHub publishes a global daily-K tool covering China, Hong Kong,
  US, and global indexes, authenticated by `X-Auth-Token`. The configured
  account returned an insufficient-balance response, so the key is retained
  locally but the runtime adapter is intentionally not enabled.

Primary references:

- https://indexes.nikkei.co.jp/en/nkave/index?type=download
- https://indexes.nikkei.co.jp/nkave/data/index.en.html
- https://indexes.nikkei.co.jp/nkave/license/index.en.html
- https://eodhd.com/financial-apis/api-for-historical-data-and-volumes
- https://twelvedata.com/docs/introduction/overview
- https://twelvedata.com/indices
- https://www.alphavantage.co/documentation/
- https://site.financialmodelingprep.com/developer/docs/stable/index-historical-price-eod-full
- https://marketstack.com/pricing/
- https://www.zhituapi.com/hsindexapi.html
- https://clawhub.ai/ezio-xiang/skills/tencent-finance
- https://www.cnblogs.com/doseoer/p/20048143
- https://www.itick.org/en
- https://docs.itick.org/en/getting-started
- https://pypi.org/project/akshare-api/
- https://tushare.pro/document/1?doc_id=13
- https://zyhub.finance.sina.cn/help/api
- https://polygon.io/docs/rest/indices/overview

## 2026-07-28 Session-aware refresh and credential-state handling

The fixed one-minute visible-page refresh was compared with two mainstream
approaches:

1. A browser-side session policy using the Page Visibility API, venue-local
   clocks, one shared last-attempt timestamp, and exponential backoff. This is
   simple, reversible, and matches QuantScope's local single-user/manual
   product boundary, but it stops when the page is closed and needs explicit
   exchange schedules.
2. A durable server scheduler or push stream. This can continue with no open
   page and centralize quota allocation across devices, but it adds background
   infrastructure, durable job state, authentication, and operating cost that
   the current manual workspace does not need.

Decision: use option 1. Known regular venues refresh every five minutes while
open and for 30 minutes after close. The current COMEX/NYMEX proxies follow the
Sunday-Friday Globex session and skip the daily maintenance break and weekend
closure; unknown venues use 15 minutes. The page must be visible. Focus and
visibility reuse the same minimum interval. A primary failure immediately tries
backups; 15/30/60-minute backoff begins only after every source fails. Manual
all-shortcut refresh is sequential, progress-reporting, and cooldown-protected.

The Page Visibility API is the standard browser signal for avoiding background
work in hidden documents:

- https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API
- https://html.spec.whatwg.org/dev/interaction.html
- https://www.cmegroup.com/trading/metals/files/fact-card-gold-futures-options.pdf

For credential state, two approaches were compared:

1. Periodically probe every stored key. This can produce an early status but
   consumes quota, can trigger rate controls, and may incorrectly classify a
   symbol, entitlement, or regional 403 as an expired key.
2. Classify failures only when an implemented provider is used, retain a safe
   status code, and keep credentials and response bodies server-side.

Decision: use option 2. HTTP 401 and explicit invalid/expired-key messages map
to a credential warning; 403 access denial, 429 quota/rate limitation, missing
configuration, and generic transport/upstream failure remain separate. This
cannot validate an unintegrated provider merely because its key exists.

Additional candidate review:

- Tiingo's official symbology documents supported US equities, mutual funds,
  ETFs, and China equities. It does not establish the required global-index or
  commodity-futures coverage, so it is not added to the current fallback
  registry.
- AllTick's official K-line specification defines commodity endpoint
  `quote.alltick.co/quote-b-api/kline`, daily type `8`, and a 500-row maximum;
  its commodity list maps gold to `GOLD`. This is sufficient for an adapter,
  but not for assuming identity with Yahoo continuous futures. The supplied
  token returned HTTP 401. A replacement seven-day trial token then returned
  nine current daily bars through 2026-07-28. Its nine-date Yahoo overlap
  passed the 2%/3% price gate, so AllTick is formally integrated as a currently
  usable overlap-required gold backup with explicit local expiry.
- FMP's official commodity EOD endpoint accepts `GCUSD`. A live read-only probe
  returned 1,330 daily rows through 2026-07-28, so FMP is the first
  overlap-required credentialed gold backup.

For automatic source selection, two approaches were compared:

1. A lifetime cumulative success rate is simple, but old successes hide a new
   outage and a recovered source can oscillate with a backup.
2. Bounded 7/30-day attempt windows react to current behavior. Minimum sample
   counts, price-quality gates, asymmetric demotion/restoration thresholds, and
   periodic configured-primary probes add state but make decisions auditable.

Decision: use option 2. Demote after three consecutive failures or a sub-80%
7-day rate with at least five attempts. Require a backup to reach 95% over
seven days, 90% over 30 days, minimum observations, and passing quality. Probe
the configured primary hourly and require seven elapsed stable days before
restoration.

Primary references:

- https://www.tiingo.com/documentation/general/overview
- https://www.tiingo.com/documentation/end-of-day
- https://www.tiingo.com/documentation/appendix/symbology
- https://all-tick-official-website.vercel.app/en/docs
- https://github.com/alltick/realtime-forex-crypto-stock-tick-finance-websocket-api
- https://github.com/alltick/alltick-realtime-forex-crypto-stock-tick-finance-websocket-api/blob/main/http_interface/kline_query.md
- https://github.com/alltick/alltick-realtime-forex-crypto-stock-tick-finance-websocket-api/blob/main/product_code_list_commodities_gold.md
- https://site.financialmodelingprep.com/developer/docs/stable/commodities-historical-price-eod-full

## 2026-07-28 API allowances and final Chinese quote fallback

The stored credentials were reviewed against current official provider pages.
Two quota-recording approaches were compared:

1. Encode every published free-tier number as a hard runtime limit. This is
   simple to inspect, but it can incorrectly constrain a paid, promotional, or
   grandfathered account and becomes stale when a provider changes pricing.
2. Keep a dated documentation register for every provider and add a runtime
   gate only where QuantScope actually consumes a small known account bucket.
   The account dashboard remains authoritative, while low-quota integrations
   can still fail closed before wasting requests.

Decision: use option 2. `.env.example`, `SECRETS.md`, and `DATA_SOURCES.md`
record the current free/starter baselines, reset periods, and integration
status. Exact account allowances that are not publicly visible are labeled
dashboard-dependent. QuantScope does not probe dormant keys merely to discover
their plan because those probes consume quota and can misclassify entitlement
errors.

Officially confirmed baselines:

- EODHD Free: 20 calls/day and 20 requests/minute.
- Twelve Data Basic: 8 API credits/minute and 800/day, with the daily bucket
  reset at 00:00 UTC. Endpoint weight and symbol count determine actual credit
  use.
- Alpha Vantage Free: 25 requests/day.
- Financial Modeling Prep Basic: 250 calls/day, reset at 15:00 US Eastern, plus
  a 500 MB trailing-30-day bandwidth limit.
- Finnhub documents a 30 requests/second hard ceiling on top of plan limits,
  but its current public pages do not state one fixed free-account minute
  allowance. The account dashboard must decide the usable plan limit.
- U.S. EIA does not publish a fixed daily bucket. Its FAQ recommends a
  sustained rate below about 9,000/hour and bursts below 5/second, while
  warning that complex routes can throttle earlier.
- Marketstack Free: 100 requests/month; each requested symbol consumes one
  request.
- Zhitu Free: 200 requests/day and 300 requests/minute.
- Tiingo Starter: 50 requests/hour, 1,000/day, 500 unique symbols/month, and
  1 GB/month.
- AllTick Free is a seven-day trial with 10 API calls/minute.
- Juhe's current stock-product account allowance is 50 calls/day, while its
  product page states a five-minute data update frequency and product-specific
  request-limit errors.
- Sina Finance ZYHub exposes balance and product entitlement through the
  account service, but no fixed public free allowance was found. The supplied
  account returned insufficient balance.

For the Juhe integration, three recovery positions were compared:

1. Use Juhe as a regular credentialed history source. The product returns
   current quotes, not a reproducible historical daily series, and its small
   allowance makes routine audit unsuitable.
2. Place Juhe before Tencent. This spends a limited credentialed call even when
   the no-key website quote is healthy.
3. Keep Tencent first and Juhe last, skip Juhe after a valid Tencent quote, and
   prevent quote-only providers from becoming effective primaries.

Decision: use option 3. The adapter is restricted to SSE/SZSE indexes and ETFs,
returns one raw bar, preserves canonical identity, and never recovers an empty
chart or persists history. A Shanghai-day in-process counter is capped at 50.
Optional date/offset environment variables account for same-day calls made
outside QuantScope, but the upstream provider remains authoritative after a
server restart. A live strict `513310` request returned a complete
2026-07-28 quote.

Primary references:

- https://eodhd.com/financial-apis/quick-start-with-our-financial-data-apis
- https://twelvedata.com/pricing
- https://support.twelvedata.com/en/articles/5615854-credits
- https://www.alphavantage.co/support/
- https://site.financialmodelingprep.com/pricing-plans
- https://www.finnhub.io/docs/api/country
- https://www.eia.gov/opendata/faqs.php
- https://marketstack.com/contact
- https://zhituapi.com/gettoken.html
- https://www.tiingo.com/about/pricing
- https://blog.alltick.co/how-to-obtain-a-free-alltick-api-key-for-testing/
- https://www.juhe.cn/docs/api/id/21
- https://www.juhe.cn/vip

## 2026-07-28 Windows runtime-port lifecycle

The local launcher has two persistent loopback listeners: the vinext
application on port 3000 and the market relay on port 3001. Three startup
approaches were compared:

1. Stop every process that owns a registered port. This is simple but can
   terminate an unrelated application or another checkout.
2. Select a different free port automatically. This avoids termination but
   changes the browser origin, device-local storage boundary, documented URLs,
   and fixed relay binding.
3. Keep fixed ports, probe each role's health, map the listener to its owning
   PID, verify the exact current-checkout command and role arguments, and stop
   only a verified unhealthy owner.

Decision: use option 3 through one PowerShell runtime-port registry. Healthy
application and relay services are reused. An unhealthy current-checkout
listener is released before restart even when its launcher parent still
exists. Another checkout, a mismatched command, and an unrelated owner remain
untouched; the launcher reports the unresolved PID. The application probe
allows ten seconds because an initial development render can exceed the former
two-second request window. This extends the existing relay identity pattern to
every persistent runtime port while retaining the fixed localhost origin.

Microsoft documents `Get-NetTCPConnection` as exposing local ports and owning
process IDs. `Win32_Process` exposes `CommandLine` and `ParentProcessId`, with
the warning that process IDs can be reused, so PID lookup alone is not treated
as identity. `Stop-Process` supports stopping one exact local PID after those
checks.

Primary references:

- https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection
- https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-process
- https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/stop-process

## 2026-08-02 saved-shortcut rank history and stable price axes

### Problem

Saved shortcut strategies need comparable latest-128-session returns, the newest
five ranks for each canonical instrument, and a K-line axis that does not change
only because a different strategy overlay is visible. A rank event must represent
one completed one-click screening, cover every saved strategy in that generic
canonical instrument group, remain owner-scoped and bounded, and work for future
instrument groups without symbol-specific branches.

### Persistence approaches

1. Store the bounded rank array on each `saved_backtests` row as JSON, together
   with the latest rolling return and a deduplication snapshot key.
2. Create a normalized child table with one row per rank event and prune it to
   five records per saved strategy.

Both approaches support durable history and owner-scoped writes. A child table
is preferable for unbounded audit queries, event timestamps, and cross-run SQL
analytics, but adds joins, pruning statements, foreign-key lifecycle work, and
more D1 statements. The UI always reads the whole history and the requirement is
strictly bounded to five integers, so row-local JSON is the smaller schema and
request contract. D1 prepared statements and bound parameters remain the normal
safe query boundary; D1's documented per-query bound-parameter and statement
limits are far above this bounded cohort, but the existing 200-row product cap
still constrains payload size.

Decision: use additive nullable/defaulted columns on `saved_backtests`. Rank by
latest-128-session total return descending with saved ID as a deterministic
tie-breaker. Market refresh updates the durable rolling return but does not create
a rank event. A successful screening-run archive request must submit exactly the
complete saved-ID cohort for its canonical instrument; it appends one rank under
the inserted run ID and retains five entries in application code. Old rows are
backfilled from exact archived candidate matches when available, with a current
rolling-cohort baseline for unmatched rows, so all existing shortcut groups gain
an initial numeric rank without inventing repeated screening events.

### Price-axis approaches

1. Let ECharts autoscale the main value axis across candles, indicator overlays,
   strategy reference lines, and marker coordinates.
2. Calculate explicit axis bounds from visible OHLC lows/highs and update them
   from the shared data-zoom window.

Both preserve ECharts' value-axis rendering and linked data zoom. Autoscaling is
simpler but makes the same candles appear at different vertical scales when a
strategy emits an outlying reference. Explicit visible-OHLC bounds keep candle
comparisons stable while retaining zoom-dependent detail; overlays outside the
range remain presentation data rather than scale inputs.

Decision: use option 2 with four-percent padding and retain the current zoom
window in `PriceChart`. ECharts continues to own rendering and zoom interaction,
while the application owns the financial comparison rule for the price axis.
Floor/ceiling bounds and an integer label formatter prevent decimal values from
appearing on the K-line vertical axis.

Primary references accessed 2026-08-02:

- https://developers.cloudflare.com/d1/worker-api/prepared-statements/
- https://developers.cloudflare.com/d1/worker-api/
- https://developers.cloudflare.com/d1/platform/limits/
- https://echarts.apache.org/handbook/en/concepts/axis/

## 2026-08-02 Nasdaq 100 alias and volume recovery

### Evidence

The local search endpoint returns the Eastmoney Nasdaq-100 identity as
`100.NDX100`, while Yahoo returns `^NDX`. A strict local Yahoo request for
`^NDX` succeeded through 2026-07-31 and its recent daily bars carried positive
volume. Nasdaq's strict `NDX` website history returned valid prices but zero
volume. Both tested SOX sources returned zero volume, so missing index volume is
also an upstream capability boundary and must not be fabricated.

The failure occurred before source-quality selection: Yahoo parsed its response
symbol into code `NDX`, but canonical validation still compared it with the
selected code `NDX100`. The correct primary was rejected as a different
instrument. The same structural risk exists for SPX/GSPC, DJIA/DJI,
SENSEX/BSESN, and SX5E/STOXX50E.

Nasdaq's official NDX overview confirms `NDX` as the index symbol. Its official
historical page reported data unavailable during the 2026-08-02 check, which
reinforces keeping Yahoo as the configured primary rather than promoting the
website history merely because it is official.

### Approaches compared

1. Add an NDX-only exception inside the market route or Yahoo parser.
2. Normalize all known global-index aliases at the canonical identity boundary,
   use that key for search/cache/profile validation, and pass canonical provider
   symbols through each backup definition.

The first option is smaller but repeats provider knowledge and allows the same
bug to recur for every alias pair. The second uses the existing Yahoo mapping as
the shared identity registry, prevents duplicate search groups, and lets a
provider response change its display code without changing canonical ownership.

Decision: use option 2. Nasdaq requests honor their definition's `secid`. A
same-session merge also retains an already published positive volume when a
later response reports zero, while never carrying volume from another date.

Primary references accessed 2026-08-02:

- https://indexes.nasdaq.com/Index/Overview/NDX
- https://www.nasdaq.com/market-activity/index/ndx/historical

## 2026-08-09 saved-shortcut folders and disclosure interaction

The shortcut bar needs organization at two known boundaries: canonical
instrument groups at the root and saved strategy rows within one instrument.
It does not need arbitrary recursive nesting.

### Approaches compared

1. Store a generic recursive tree with `parent_id`, attach any saved object to
   any node, and expose treeview keyboard interaction. This is flexible, but it
   adds cycle prevention, cross-level validation, recursive ordering, and the
   complete WAI-ARIA treeview keyboard contract for only two required levels.
2. Store normalized folders with a fixed `instrument` or `strategy` scope and
   a context key. Saved rows retain nullable instrument-folder and
   strategy-folder IDs. Existing instrument disclosures remain disclosures,
   while simple selectors move groups or rows between folders.

Both approaches provide rename, ordering, and durable owner-scoped grouping.
The fixed-scope model is smaller, makes invalid cross-instrument strategy moves
easy to reject, and retains the established disclosure interaction. D1 enforces
foreign keys and supports `ON DELETE SET NULL`; D1 batch statements execute as
transactions, so the delete route also clears both nullable affiliations in
the same batch before deleting the folder.

Decision: use option 2. Folder deletion means unfile, never delete content.
Group and row reordering remains within the current folder section. Empty
folders remain visible so users can rename, delete, or populate them.

Primary references accessed 2026-08-09:

- https://developers.cloudflare.com/d1/sql-api/foreign-keys/
- https://developers.cloudflare.com/d1/worker-api/d1-database/
- https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- https://www.w3.org/WAI/ARIA/apg/patterns/treeview/

## 2026-08-09 long-only tactical allocation modes

The requested sequence is not short selling. The position target always stays
inside `[0, 1]`: a relative-long signal opens exposure, while the
relative-short signal only adjusts a tactical sleeve inside that long
position.

Two implementation shapes were compared:

1. A general event/allocation sequence editor. This can express arbitrary
   pyramiding, but greatly expands invalid states, screening candidates,
   persistence validation, and same-bar execution ambiguity.
2. Two explicit causal modes over the existing long/base/full state machine:
   `add-on-short-entry` starts at the long-cycle base allocation and adds the
   tactical sleeve on a fresh short-cycle entry; `reduce-on-short-exit` starts
   at full allocation, removes the sleeve on a short-cycle exit, and restores
   it on the next entry.

Decision: implement option 2. Both modes use the same five A/B splits and are
screened automatically. The new mode can raise return when the long-cycle entry
is early and valid, but it also increases initial market exposure and may
increase drawdown. Therefore it is ranked by the existing return/Sharpe/drawdown
objective instead of being assumed superior. Single-strategy behavior remains
100% long or flat.

Primary reference accessed 2026-08-09:

- https://www.tradingview.com/pine-script-docs/concepts/strategies/

## 2026-08-09 TradingView community catalog review and indicator menus

TradingView's signed-out chart catalog was inspected on 2026-08-09. The
application exposed separate `Editors' picks`, `Top`, and `Trending` community
sections plus Indicator/Strategy tabs. These rankings are mutable discovery
feeds, not evidence that a script is causal, robust, or suitable for daily
long-only index research.

The current Top 20 were: Smart Money Concepts; Squeeze Momentum; MacD Custom
MTF; SuperTrend; Williams Vix Fix; Support and Resistance Levels with Breaks;
WaveTrend Oscillator; Market Structure Break & Order Block; UT Bot Alerts; ICT
Killzones + Pivots; Trendlines with Breaks; Bollinger + RSI Double Strategy;
GainzAlgo Suite; Support Resistance Channels; ADX and DI; Swing high/low
support and resistance; LuxAlgo Signals & Overlays; Support/Resistance High
Volume Boxes; Ultimate MA MTF; and Sessions.

The Trending view currently rendered 19 entries: Adaptive Regression Breakout
Map; XG Boost Lite Reversals; Probabilistic ICT Order Blocks; HalfTrend Signal
Engine; Reversal Trap Probability Bands; Universal Signal Backtester; Smart
Ichimoku; RSI Divergence Entry Engine; Luxy UT God Mode; Elliott Impulse
Engine; HTF Power of 3; Reactive Trail System; two Liquidity Sweep Hunter
variants; Nadaraya-Watson Trend; Liquidity Rejection Auto Target; Strong
Liquidity Outlook; Auto-ATR Volatility Spike & Trend Tracker; and Order Flow 3D
Delta Profile.

The current Editors' picks Top 20 were: Regression Toolkit; Time-of-Day/Session
Performance Stats; Universal Signal Backtester; Smart Trader Isotropic Trend
Lines; MACD with HTF Panels; Chess; Directional Volume Shapes; IQ Trend Beams;
TASC agricultural selling model; Machine Learning Neural Network Engine;
Intrabar Profile; Kinetic Slippage Index; Session Edge Profiler; Supertrend
Parameter Sensitivity 3D; ExprLib; Chart Patterns Screener; Machine Learning
RSI; Polynomial/Linear Regression Volume Profile; Whale Liquidity and
Absorption Profile; and Fractional EMA Kalman Filter.

Suitability for this product:

- Strong candidates are confirmed support/resistance breaks, Supertrend,
  ADX/DI, moving-average families, Bollinger/RSI confluence, ATR volatility
  tracking, and causal trendline/channel breaks. They fit daily OHLC and the
  existing long-only, next-open execution contract.
- Useful after intraday mode exists are session performance, killzones,
  intrabar profiles, and slippage diagnostics. Daily bars cannot evaluate their
  intended behavior.
- Regression, divergence, WaveTrend/Squeeze, and Nadaraya-Watson concepts need
  separate causal/stability review before inclusion. Centered smoothing or
  retrospective pivots must not repaint.
- Invite-only suites, opaque machine-learning scores, order-flow/delta studies,
  and volume-box/liquidity scripts are deferred. They are not reproducible from
  this app's daily OHLCV contract, and index volume is often unavailable.

Copying a community Pine implementation was rejected. The selected pilot is an
independent, price-only confirmed-pivot implementation inspired by the public
concept: support/resistance becomes visible only after the configured right
confirmation bars have closed, and break markers require a later close through
the known level. It is added to the default favorites list but remains hidden
until the user enables it. The registry now categorizes moving averages, trend,
volatility/channel, momentum, volume, and structure/breakout studies; favorites
remain device-local.

Primary references accessed 2026-08-09:

- https://www.tradingview.com/chart/
- https://www.tradingview.com/scripts/editors-picks/
- https://www.tradingview.com/script/JDFoWQbL-Support-and-Resistance-Levels-with-Breaks-LuxAlgo/
- https://www.tradingview.com/support/solutions/43000761245-tradingview-social-network/
- https://www.tradingview.com/support/solutions/43000555216-how-to-try-indicators-and-strategies-from-the-community-on-your-chart/

## 2026-08-09 native one-minute research mode

The accepted product scope is exactly daily and one minute; 5/15/30/60-minute
bars are out of scope. Two viable approaches were compared:

1. Use the current providers' native one-minute endpoint. This reuses the
   normalized `MarketSeries`, has no new credential or redistribution boundary,
   and is immediately testable, but recent-history depth and volume coverage
   remain provider-dependent.
2. Add a credentialed one-minute vendor. FMP documents one-minute stock,
   index, and commodity chart endpoints, Twelve Data documents `1min` time
   series in exchange-local time, Alpha Vantage documents premium `1min`
   equity intraday data, and EODHD documents one-minute intraday data with
   request-unit costs. These services can improve contractual coverage but add
   credentials, quotas, symbol mapping, plan restrictions, and display or
   redistribution review.

The implemented choice is approach 1 for the local research product. The UI
has `日线` and `1 分钟` tabs only. One-minute requests are provider-native,
bounded to 1,500 bars, raw-priced, and never resampled. A tab switch aborts an
active screening run, clears the current market/range state, and loads the
interval-keyed cache. Cache, source health, fingerprint, saved plan, screening
archive, Worker request, chart reset key, latest-bar completion state, and
exact start/end time all retain the interval. Indicators and strategies keep
their selections but recalculate on the selected bars.

Minute mode refreshes the visible instrument once per minute during the venue
session and does not start daily shortcut refresh or daily multi-source audits.
Close-derived signals remain frozen until the latest minute completes; the
existing next-open/hybrid execution contract then applies to the following
minute bar. Period and custom-range screening operate on exact K-line counts.
Year-based rolling validation is disabled because the current bounded native
history cannot support a credible yearly fold. Missing provider volume is not
synthesized; volume-dependent studies are disabled when coverage is unreliable.

A live strict Yahoo N225 check on 2026-08-09 returned 1,500 native bars from
2026-08-03 12:39 through 2026-08-07 15:30. Yahoo published zero volume for this
index minute series, which the UI correctly reports as unavailable. A strict
Eastmoney N225 one-minute attempt returned an upstream 502 and was not adopted
as a fallback.

Primary references accessed 2026-08-09:

- https://site.financialmodelingprep.com/developer/docs
- https://site.financialmodelingprep.com/developer/docs/pricing
- https://twelvedata.com/docs/introduction/quickstart
- https://twelvedata.com/docs/analysis
- https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices
- https://www.alphavantage.co/documentation/
- https://eodhd.com/financial-apis-blog/intraday-api-1-minute-intervals-for-the-past-year
- https://eodhd.com/financial-apis/api-limits

## 2026-08-11 reusable TradingView community-script intake

Twelve downloaded Pine files were reviewed: nine declare `indicator()` and
three declare `strategy()`. Two implementation approaches were compared:

1. Embed or execute Pine directly. This would promise closer source parity but
   TradingView's Advanced Charts documentation states that Pine Script is not
   supported and that custom studies must be written in JavaScript. It would
   also couple QuantScope to TradingView-only visual objects, strategy settings,
   and script licensing constraints.
2. Maintain independent TypeScript formula ports behind a typed community
   catalog. This reuses normalized `MarketBar[]`, existing indicator/strategy
   registries, finite parameter spaces, and the host execution engine. It
   requires explicit compatibility notes but is testable, causal, and suitable
   for future downloaded-file or page-referenced additions.

Approach 2 was selected. Each item now records kind, filename, license header,
compatibility level, causality, and omissions. Confirmed pivots publish on the
confirmation bar. MTF support/resistance is explicitly chart-timeframe-only
until a normalized aggregation adapter exists. Close-derived strategy targets
use the existing following-open execution contract even when a downloaded Pine
strategy requested same-close processing; TradingView documents the following
bar open as the default strategy fill and warns that same-close fills can be
misleading in some contexts.

The visible ranking UX was separately compared with a validation-first design.
Ordinal position is unstable when the strategy catalog or parameter grid grows,
whereas the existing 30-session excess-return/drawdown check plus 63-session
confirmation directly answers whether a selected strategy is still behaving as
expected. QuantScope therefore keeps objective ordering only as an internal
search mechanism. Result tables and shortcuts show four explicit statuses:
favorable, short/mid-term disagreement, review required, or insufficient
executions. Saved-rank reads/writes/backfills were removed; legacy database
columns remain inert for a reversible storage migration.

Primary references accessed 2026-08-11:

- https://www.tradingview.com/charting-library-docs/latest/resources/Frequently-Asked-Questions/
- https://www.tradingview.com/pine-script-docs/concepts/strategies/
- https://www.tradingview.com/pine-script-docs/language/execution-model/
- https://www.tradingview.com/pine-script-docs/concepts/repainting/
- https://www.tradingview.com/pine-script-docs/concepts/other-timeframes-and-data/

## 2026-08-13 local Wrangler migration exit recovery

The Windows launcher was observed with Wrangler 4.92.0 printing
`No migrations to apply!` while the Wrangler, npm, and launcher process chain
remained alive and idle. Port 3000 was still closed, proving that the launcher
had not advanced to application startup. Cloudflare documents
`wrangler d1 migrations apply DB --local` as the supported local migration
command and notes that CI/non-interactive execution skips confirmation; it does
not define a command-exit timeout or a separate machine-readable completion
mode.

Two recovery approaches were compared:

1. Apply an unconditional timeout and continue after killing Wrangler. This is
   simple but unsafe because a slow or blocked real migration could be
   interrupted and then incorrectly treated as successful.
2. Capture and relay Wrangler output, retain normal exit-code handling, and
   start a short exit grace period only after the exact no-pending-migrations
   terminal message appears. If the process remains alive after that message,
   terminate only the migration process tree and continue. Any timeout without
   the terminal success message remains a startup failure.

Approach 2 is selected. It addresses the reproduced no-op hang without
weakening migration failure handling. Direct SQLite mutation and migration
skipping were rejected because Wrangler owns the local D1 migration registry
and rollback semantics.

Primary references accessed 2026-08-13:

- https://developers.cloudflare.com/d1/wrangler-commands/
- https://developers.cloudflare.com/d1/best-practices/local-development/
- https://developers.cloudflare.com/d1/reference/migrations/
## 2026-08-21 three-strategy hierarchy and consensus

Three implementation approaches were compared:

1. Exhaustive N-way parameter/allocation enumeration is conceptually simple
   but grows cubically before allocation replay, overweights near-duplicate
   rules, and makes interactive cancellation/progress expensive.
2. A learned market-regime router or mixture-of-experts can dynamically choose
   specialists. AlphaMix uses an uncertainty-aware two-stage expert/router
   design, and published regime-switching portfolio work shows that target
   weights can depend materially on the prevailing state. This is promising,
   but QuantScope does not yet have an independently validated regime label,
   training pipeline, or out-of-sample router evaluation.
3. A bounded hierarchical ensemble first identifies a persistent core gate,
   manages faster rules as independent tactical sleeves, and aggregates the
   already-ranked live targets only after screening. Sliding-window trading-rule
   ensemble research reports that inertia and transaction-cost control are
   important, which aligns with retaining explicit gate/tactical state instead
   of majority-voting every bar.

Decision: implement option 3. Continue from retained pair parents, add one
non-equivalent third finalist, and replay positive tenth-based allocations only
for retained triples. Keep both long-only tactical modes and the existing
execution contract. Use a separate rank-weighted consensus reducer over up to
five diversified single/pair/triple plans; it reports a current target and
action but cannot feed back into historical ranking. A learned router remains
future work until causal regime features and walk-forward validation exist.

Primary research references:

- Sun, Wang, and An, *Quantitative Stock Investment by Routing
  Uncertainty-Aware Trading Experts*:
  https://arxiv.org/abs/2207.07578
- Collin-Dufresne, Daniel, and Saglam, *Liquidity Regimes and Optimal Dynamic
  Asset Allocation*: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3099895
- *Grammatical Evolution-based ensembles for algorithmic trading*:
  https://doi.org/10.1016/j.asoc.2019.105713
# 2026-08-22 OOM-safe screening and optimizer checkpoints

The one-click optimizer was allocating a complete equity object for every bar
of every candidate, rebuilding the same selected-bar/session index on every
replay, and retaining complete fold results during validation. The dedicated
Worker reduced main-thread blocking but did not reduce the Worker's heap.

Two memory approaches were compared:

1. Reduce pair and higher-order finalist limits. This lowers work, but changes
   the search space and can change the winning strategy. It was rejected.
2. Preserve every candidate and execution rule, but run discovery with online
   return/drawdown statistics, reuse one execution context per scoring window,
   retain scalar fold evidence, and materialize complete chart/trade details
   only for displayed finalists. This preserves the optimization space and was
   selected.

Two recovery approaches were also compared:

1. Save progress counters and restart the current stage from zero. This is
   small, but is not a real continuation and repeats expensive work.
2. Save the optimizer's compact finalist maps, pair/group finalists, retained
   results, and exact stage ordinal in IndexedDB. On restart, validate a
   fingerprint covering instrument namespace, every input bar, settings,
   validation mode, objective, filters, and exclusions; replay only the cheap
   deterministic loop structure and skip every completed evaluation. This was
   selected. One record is atomically overwritten during progress, retained on
   cancellation/failure, and deleted after successful completion.

IndexedDB is available inside Web Workers and stores structured-cloneable
objects transactionally. Worker messages also use structured cloning, so the
checkpoint deliberately omits the reconstructible market execution context
and all equity/trade/rebalance arrays.

Primary references accessed 2026-08-22:

- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- https://developer.mozilla.org/en-US/docs/Web/API/WorkerGlobalScope/indexedDB
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm
- https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects

Follow-up implementation selected a structure-of-arrays `Float64Array`
transport, monotonic timeline readers, sparse order-event maps, compact result
messages, streaming Fold rank accumulation, and one Worker lifetime per
completed optimization stage. These are exact execution/storage changes; no
candidate, pair, allocation, or higher-order finalist limit is reduced.

## 2026-09-15 Asia-Shanghai daily freshness and TOPIX coverage

Two time-zone approaches were compared:

1. Keep provider/host-local dates and rely on the Windows time zone. This is
   simple but makes identical payloads render differently across hosts and can
   leave an overseas current session under the previous visible date.
2. Normalize display date identity and UI timestamps with the explicit IANA
   `Asia/Shanghai` zone, while retaining exchange-local clocks only for market
   session and close rules. ECMA-402 supports an explicit IANA `timeZone`, so
   no date library is needed. This approach was selected.

For Yahoo daily freshness, rejecting a successful response whose row array
lacks today was compared with validating the response's current-session OHLC
metadata. The metadata overlay was selected because it is same-provider,
bounded to one unconfirmed bar, geometry-validated, and replaced by the next
same-source refresh. Missing or invalid fields produce no bar.

Three TOPIX search choices were compared:

1. Yahoo `^TOPX` looks like the direct index identity but returned no usable
   OHLC rows in the live check.
2. JPX documents TOPIX as TPX and publishes an official historical workbook,
   but the free workbook ended at 2025; continuing current OHLC is part of JPX
   data services and is not a drop-in no-key runtime feed.
3. Yahoo `1306.T` provides loadable daily OHLC for a TOPIX-linked ETF. It is
   not the index, so it is exposed only with an explicit ETF-proxy name and
   asset type. This reversible option was selected over an unusable or
   mislabelled index result.

Primary references accessed 2026-09-15:

- https://402.ecma-international.org/
- https://www.iana.org/time-zones
- https://www.jpx.co.jp/english/markets/indices/topix/
- https://www.jpx.co.jp/english/markets/paid-info-equities/reference/01.html

## 2026-09-15 Eastmoney outage containment for Chinese funds

Two recovery approaches were compared:

1. Retry only the Eastmoney public history endpoint. This is reversible and
   preserves one provider, but it does not recover a sustained CDN or host
   outage. Two reviewed Eastmoney hosts both closed TLS connections during the
   live check.
2. Keep bounded Eastmoney host/transport attempts, then use Tencent's separate
   no-key raw daily endpoint for the same SSE/SZSE symbol. This adds an
   independent failure domain and can recover an empty chart. It was selected
   with verified exchange identity, the existing overlap/immutability gates,
   and a 2,000-row request cap.

The Tencent website endpoint is undocumented and has no published SLA, so the
decision improves availability without claiming licensed-feed reliability.
Live `sz164824` checks returned 1,971 rows from 2018-08-01 through 2026-09-15
and a same-day quote. Yahoo's guessed `164824.SZ` history and Nasdaq's `513800`
endpoint were rejected as usable substitutes. Yahoo query1 and query2 both
returned current gold chart payloads during the same check.

# 2026-09-23 next-rebalance event validation and refresh cadence

The existing strategy-cycle report primarily compares realized portfolio
returns. That is not aligned with the user's operational question: a position
is changed when the selected plan emits an allocation-change signal, so the
validation target should be the timing and direction of the next adjustment.

The current strategies do not forecast a calendar date at selection time.
They causally emit a signal only as later bars arrive. The honest task is
therefore *next-adjustment signal agreement*: compare the first future
executable allocation change emitted by vintage `V(t)` with the adjustment
event retrospectively identified by the next screening vintage for the same
configured screening-window length.
A true time-to-event date forecast would require a separate probabilistic
model and is outside this change.

Two label designs were compared:

1. Cadence-dependent next-vintage labels. For each candidate refresh interval
   `k`, use `V(t + k)` to define the reference event. This directly mirrors the
   chosen operating schedule, but every `k` receives a different ground truth,
   so cadence rankings are not comparable and a slow schedule can hide events
   that occur between refreshes.
2. One dense canonical vintage sequence per configured screening window. Run
   each candidate window at a five-trading-session base cadence, derive its
   common reference event stream from consecutive same-window vintages, and
   evaluate 5/10/20/40/60-session adoption policies by subsampling that same
   sequence. This costs more screening work but gives every cadence within a
   window the same events and was selected. Screening-window length remains an
   independently compared dimension; 128 sessions is not assumed optimal.

Two scoring approaches were compared:

1. Portfolio return, Sharpe, and drawdown. These remain useful safety and
   economic-impact outputs, but they mix signal direction, timing, sizing,
   market regime, and path dependence. They cannot explain whether a refresh
   cadence found the next adjustment at the right time.
2. One-to-one temporal event matching plus isolated execution regret. Match
   increase/decrease events within an explicit tolerance; report missed and
   extra events, signed lead/lag sessions, absolute timing error, direction and
   target-size agreement, and tolerance hit rates. Then replay the same action
   at predicted versus reference execution dates to attribute the net return
   difference to timing. This was selected. Research on sequential event
   evaluation warns that ordinary point precision/recall can be misleading and
   supports explicit temporal tolerance; SoftED likewise treats neighboring
   detections as partial rather than exact matches.

Recommended cadence selection is not a single return-weighted score. First
reject cadences with materially worse missed-event rate or direction
agreement; then compare median/P90 absolute lag and timing regret; finally
prefer the longest cadence that is practically non-inferior to the best timing
result, reducing computation and unnecessary strategy churn. Report total
portfolio return, drawdown, turnover, and costs as secondary guardrails. A
dense fixed schedule is the first implementation; drift-triggered refresh can
be evaluated later because adaptive retraining research shows that fewer
updates can preserve accuracy, but it adds a new detector and should not be
mixed into the initial cadence test.

The reference event must remain explicitly retrospective. `V(t + 5)` was
selected using bars unavailable at `t`, so its replay over `(t, t + 5]` is an
ex-post validation label, never an executable historical instruction. Events
should use actual execution timing: close-derived target changes execute no
earlier than the next open, while valid price orders retain touched-bar rules.
Unmatched direction changes are decision errors and must not be disguised as
timing regret. Right-censored final vintages, which have no following vintage
or no observable next event, are reported separately rather than scored as
correct no-action predictions.

The first completed real-data run exposed two necessary metric refinements.
First, a temporally close opposite-direction action must be classified as a
severe direction error before any timing score is calculated; otherwise a buy
near a reference sell can inflate the hit rate. Two- and five-session hit rates
therefore require correct direction and use all reference events as their
denominator. Second, the complete-account difference against the retrospective
next-vintage replay is not isolated timing regret: the future-selected plan has
already observed the segment over which it is replayed. That oracle-like return
gap was removed from the decision report, while paired same-direction execution
regret remains. That paired regret starts at the prior reference rebalance and
marks both paths at the later compared event date. Both arms use the same start
allocation, reference target allocation, and terminal price; their rebalance
execution date and fill are the only differences.

Primary references accessed 2026-09-23:

- Scharwächter and Müller, *Statistical Evaluation of Anomaly Detectors for
  Sequences*: https://arxiv.org/abs/2008.05788
- Salles et al., *SoftED: Metrics for Soft Evaluation of Time Series Event
  Detection*: https://arxiv.org/abs/2304.00439
- Mroziewicz and Ślepaczuk, *A Novel Approach to Trading Strategy Parameter
  Optimization, using Double Out-of-Sample Data and Walk-Forward Techniques*:
  https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6217160
- Eliades and Papadopoulos, *A Conformal Martingales Approach for Recurrent
  Concept Drift*: https://proceedings.mlr.press/v266/eliades25a.html
# 2026-09-25 interval cycle replay decision

Problem: The cycle page's daily transition summaries do not measure the total
return of the user's four specified recurring choices over one evaluation
interval. The first decision must have a complete earlier screening window.

Option 1: Reuse the daily screening schedule, sample every Nth saved winner,
and combine independent N-day returns. This can reuse old jobs, but treats the
first screening window as part of evaluation, produces unnecessary screens,
and loses the portfolio's cash/unit state at update boundaries.

Option 2: Schedule one historical screen immediately before evaluation and
then one after each completed N-session interval that has another session to
trade. Stitch four allocation timelines and replay each once through the
existing backtester. This needs a new task signature and screening run, but
keeps each decision point-in-time and preserves continuous positions and costs.

Decision: Use option 2. Compare adjacent screening winners over the same
current trailing window. The preceding winner is always the immediately
previous *screening* result, even if a portfolio chose another plan. A tie
uses the current winner. The initial decision bar is included as a flat
precursor to charge first-open entry costs. Existing local job checkpoints
and the 512-unit bound provide deterministic interruption recovery; the new
signature prevents a completed daily report from being mistaken for a rolling
report. Temporary timeline memory is bounded by four bar-aligned paths plus
the adjacent old/new plans. This does not establish that choosing the lower
historical return predicts a higher future return; the four paths are a test
of that hypothesis.

Chart follow-up: Use the allocation backtest's actual rebalance records for
markers, rather than inferring a trade from a changed screening winner. This
preserves the distinction between a plan update and an executed allocation
change. Reuse the existing `EChart` candlestick/zoom pattern and render one
selectable account at a time to avoid overlapping four sets of markers.

Primary sources accessed 2026-09-25:

- QuantConnect, Walk Forward Optimization:
  https://www.quantconnect.com/docs/v2/writing-algorithms/optimization/walk-forward-optimization
- QuantConnect, Research Guide, look-ahead bias and point-in-time data:
  https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/research-guide

## 2026-11-05 Cycle validation checkpoints

Full replay is simple and serves as the recovery baseline, but repeats historical signal and account work. A versioned end-of-day snapshot can resume a verified input prefix and replay only appended bars. Reuse the existing IndexedDB transactions and retain the latest close and two preceding closes per published report. Preserve the old reader path for records without a checkpoint. See https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing#snapshots.

## 2026-12-12 Desktop architecture boundaries

The local review found two independent copies of saved backtests, a five-date
validator for seven feeds, and scheduling in the validation screen. The five
changes share the existing desktop deployment, strategy policies and stores.

- [React context with state](https://react.dev/learn/scaling-up-with-reducer-and-context)
  and [external store subscriptions](https://react.dev/reference/react/useSyncExternalStore)
  both support shared snapshots. Keep a provider-owned hook for this single
  React tree. An external store could narrow subscriptions but adds snapshot
  caching, SSR hydration and another lifecycle to maintain.
- [HTTP validators](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag)
  can use source revisions or content digests. Revisions are cheaper but need
  reliable upstream change IDs for every series. Prefer a digest of the bounded
  response including revisions to existing dates. Keep the old snapshot on a
  failed refresh. The cost is linear in the snapshot size.
- [Worker messages](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers)
  isolate mutable state. Sending bounded risk inputs per preview costs a copy
  but avoids a second fetch and mismatched versions. Preserve durable reports.
- [TypeScript modules](https://www.typescriptlang.org/docs/handbook/2/modules.html)
  allow the existing public imports to remain stable. A separate scheduler
  process could outlive the UI but duplicates the local coordinator and
  requires a protocol migration. Use an in-process application service and
  retain the durable queue, deterministic IDs and optimizer checkpoints.
  Separate plan execution, ranking and accounting by responsibility. Check
  order-sensitive results and interruption recovery before handoff.

Each boundary can be reverted independently without migrating user accounts.
No new upstream feeds, runtime dependencies or trading rules are required.

## 2026-12-14 Japan auxiliary refresh
Compared one-time snapshot replacement with an incremental API supplement. Both
reuse MOF historical/current CSVs, Nikkei VI and Yahoo daily JPX data. Static
imports are reproducible but age between builds. Use a reproducible local seed
plus bounded refresh and retain validated observations on failure. The
[official index data page](https://indexes.nikkei.co.jp/nkave/data/index.en.html)
describes daily data availability. Live probes confirmed the historical MOF
file covers November while the current file covers December. Membership changes
require a dated universe update. Never project a new basket backwards.
