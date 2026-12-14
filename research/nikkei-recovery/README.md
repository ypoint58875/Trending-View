# Nikkei cycle reconciliation and V5 recovery study

## Plan B production check on 2026-12-13

The user selected the 10% realized-volatility weight after the historical
studies below. The [300-case report](plan-b.json) uses the weights snapshot.
It covers rule and input omissions, joint pruning, heat and risk toggles
and threshold neighbors. The unchanged model with this one weight change
matches the earlier trial. Some neighboring thresholds also increased
in-sample Sharpe. No other parameters were selected.

Run the following in PowerShell from the repository root for production
parity across all targets, effective allocations and three shorter prefixes.

```powershell
$env:VERIFY_FUSION="1"
node --max-old-space-size=512 --import tsx research/nikkei-recovery/fusion.ts --weights --plan-b
Remove-Item Env:VERIFY_FUSION
```

Without VERIFY_FUSION the same command regenerates the report. LIMIT=2
pauses after two cases on a fresh run. Clear LIMIT and repeat to continue
from the matching plan-b-progress.json in the hashed weights output folder.
Checkpoints are atomic every 20 cases and at a controlled pause. A changed
source digest starts a new replay. Use one writer and the same input bounds
as the ordered validation. The historical fusion and weights studies project
10% back to 40% to retain the original control. Ordered validation additionally
checks unmodified production against independently sized episodes, including
each of the 12 trigger prefixes. The archived findings below predate adoption.

## Ordered candidate validation on 2026-12-13

[Full results](weight-validation.json) use the frozen account described
below, including the same 3 bp commission and 2 bp slippage per side.
Returns and drawdowns are percentages. Compare each candidate with its own
control. This repeats previously screened history through 2026-12-11.

### 1. Replication of trend B and 2. Warning size

Use 2007-07-20 close decisions from fused V5-Opt, first possible execution
on 2007-07-23. Only an eligible 100 to 40 transition attributed to five-day
realized volatility changes size. Keep the 28% annualized cutoff, close
below SMA20, VIX priority, other warning weights, exits, joint risk and
recovery logic. Hold the selected weight until the original warning ends.
All targets and effective states match production before resizing. A fresh
prefix replay at each of the 12 starts reproduces the signal. A second cash
ledger checks daily equity. The last close has no subsequent fill in sample.

| Warning | Return | CAGR | Max DD | Sharpe | Last 500 | Last 250 | Last 128 | Fourfold costs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Current 40% | 1058.97 | 13.92 | 20.56 | 0.968 | 81.56 | 27.35 | -1.80 | 886.43 |
| B 10% | 1140.97 | 14.33 | 20.56 | 1.002 | 84.18 | 29.19 | -1.44 | 947.75 |
| 15% | 1127.02 | 14.26 | 20.56 | 0.997 | 83.74 | 28.88 | -1.50 | 937.36 |
| 20% | 1113.18 | 14.19 | 20.56 | 0.992 | 83.30 | 28.58 | -1.56 | 927.04 |
| Flat | 1169.21 | 14.47 | 20.56 | 1.011 | 85.05 | 29.80 | -1.32 | 968.73 |

- B changes 129 sessions. Nine of 12 isolated episodes help. The 2007-15,
  2016-21 and 2022-end returns move from 209.35/29.55/189.19 to
  225.89/29.80/193.36. Reverting B to 40% only in 2008 and 2009 gives
  1075.48%. Reverting 2026 as well gives 1058.77% for B and 1058.69% for
  flat. These counterfactuals keep the entire market history.
- B beats the matched control on return at cutoffs 26-32%, losing at 24
  and 25%. Cross 67 base, single and pair omissions with two weekly and
  two joint-risk variants. B raises return and Sharpe without worsening
  drawdown in 184/268 cases, versus 186 for 15%, 188 for 20% and 184
  for flat. These correlated trials do not provide independent samples.
- If only the additional cut is one open late, B earns 1095.16% versus
  1058.97%. If every order slips one open, B earns 675.18% versus a
  similarly delayed 677.52% control. Delaying only the nine direct
  recoveries raises drawdown to 20.74% for control, 21.24% for B
  and 21.50% for flat. Normal last-128 drawdown stays at 6.70%.

### 3. Flat execution and restoration

Keep warning state while holding zero. Nine warnings recover directly
to 100%. Three transition to a model exit, which retains the usual entry
requirements. Never buy ahead of the original 100% target. Respect the
SMA200 band, volatility, MOVE and deep joint-risk blocks on delayed buys.

| Restoration | Return | Max DD | Sharpe | Fills |
| --- | ---: | ---: | ---: | ---: |
| Original permission, next open | 1169.21 | 20.56 | 1.011 | 141 |
| 40% first, then 100% when eligible | 1071.70 | 20.56 | 0.987 | 152 |
| Two consecutive eligible closes | 985.25 | 21.09 | 0.967 | 138 |
| Also require close above SMA20 | 922.68 | 23.56 | 0.950 | 134 |

Keep B for prospective comparison with the 40% control and flat challenger.
Flat adds 0.14 percentage points of CAGR over B. The worst isolated missed
rebound costs 1.34% of relative wealth for flat versus 1.01% for B.
The evidence is too concentrated to change the live allocation.

### 4. Cycle output tiers and 5. Two-strategy core

Use 2,031 sessions from 2018-08-10 with the 1,309 saved decisions. Replay
the production cycle engine with the original winners and the Nikkei
close proxy. Separately map exact output tiers or resize the fixed core
in two-leg plans and allocate the balance to the tactical leg.

| Allocation | Return | Max DD | Sharpe | Fourfold costs |
| --- | ---: | ---: | ---: | ---: |
| Saved 30/60 | 563.21 | 7.78 | 1.799 | 443.42 |
| Output 10/50 | 574.31 | 7.11 | 1.818 | 451.86 |
| Output 10/60 or core 10% | 574.09 | 7.11 | 1.817 | 451.67 |
| Core 15% | 571.36 | 7.27 | 1.813 | 449.60 |
| Core 20% | 568.63 | 7.44 | 1.809 | 447.54 |

The 10/50 map changes 58 days over nine intervals, six favorable.
Reverting 2023 alone eliminates the drawdown benefit. The 10% core
reproduces the 52 changed days of 10/60. Adding 60 to 50 affects six
more days for 0.23 percentage points of cumulative gain. Combining 10%
core and 10/50 matches 10/50 alone every day here. Future plans may differ.
All tested core sizes and 10/50 leave the last 500 daily targets unchanged.
The 500/250/128 returns remain 114.00/52.26/4.71. Keep the saved account
and monitor 10/60 separately. No new screening or production adoption.

### Repeat and recover

Run from the project root with the original weights export and weights.json.

```powershell
node --max-old-space-size=512 --import tsx research/nikkei-recovery/weight-validation.ts --weights
```

Use one writer. The eight atomic stages are B, range, flat, tiers, core10,
core15, core20 and overlap. Set STOP_AFTER=B for a pause after replication.
Clear it and rerun the same command to resume. Input files and reports are
bounded to 32 MB each, plans to 2,048 and daily bars to 10,000.
See [recovery instructions](../../docs/DEBUGGING.md) for checkpoint details.

## Weight sensitivity on 2026-12-13

This is an isolated study. Keep the production fusion and the saved V19
account unchanged. [weights.json](weights.json) contains the 780 grid rows,
nine additional boundary checks, four exact cycle comparisons and event
diagnostics. Returns and drawdowns are percentages. The endpoints,
execution conventions and risk budgets of the two models differ.

| Account and test | Cumulative | Max DD | Sharpe | 500 | 250 | 128 | Last 128 DD | Fourfold costs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cycle saved | 563.21 | 7.78 | 1.799 | 114.00 | 52.26 | 4.71 | 5.11 | 443.42 |
| Cycle two-leg core 20% | 568.63 | 7.44 | 1.809 | 114.00 | 52.26 | 4.71 | 5.11 | 447.54 |
| Cycle two-leg core 10% | 574.09 | 7.11 | 1.817 | 114.00 | 52.26 | 4.71 | 5.11 | 451.67 |
| Cycle output tiers 10/50 | 574.31 | 7.11 | 1.818 | 114.00 | 52.26 | 4.71 | 5.11 | 451.86 |
| Trend current 40/40/40 | 1058.97 | 20.56 | 0.968 | 81.56 | 27.35 | -1.80 | 6.70 | 886.43 |
| Trend 40/20/40 | 1113.18 | 20.56 | 0.992 | 83.30 | 28.58 | -1.56 | 6.70 | 927.04 |
| Trend 40/10/40 | 1140.97 | 20.56 | 1.002 | 84.18 | 29.19 | -1.44 | 6.70 | 947.75 |
| Trend 40/0/40 sensitivity | 1169.21 | 20.56 | 1.011 | 85.05 | 29.80 | -1.32 | 6.70 | 968.73 |

### Model boundaries and trial definitions

- Cycle uses the actual 2018-08-10 through 2026-12-11 Nikkei ten-session
  layered account with total-return objective, up to six strategies,
  original parameters, filters, roles, incoming winner and two-bar signals.
  The new export matches the completed task and its full price digest.
  The 1,309 decisions include 13 locks and 407/731/54/62/35/7 plans with
  one through six strategies respectively. No candidate search is rerun.
  The weight tests are conditional on the actual saved selections. A full
  historical re-optimization could pick different strategies.
- The 50 layers jobs cross saved or 10%-90% two-leg core shares with five
  tactical exponents for three to six legs. The remainder goes to the
  other leg. A higher exponent concentrates the original relative tactical
  weights. The core allocation of a multi-leg plan is held constant.
  Recompute each multi-leg decision causally from its own history prefix.
  With two positive legs the direction and active states are invariant to
  resizing. Only the intermediate signal target changes. Replay all V19
  requests, pending reductions, actual fills, range protection and deferred
  cuts at the cycle close proxy. Reject lost locks. Cross-check all daily
  targets and fills against full production reports for saved, core 10%,
  core 20%, and core 10% with squared tactical weights.
- The 24 tiers jobs separately remap confirmed 30% and 60% cycle outputs
  without changing the inner state. The 10/50 case changes just nine
  intervals. Two-leg core 10% changes seven intervals, five positive.
  There is no difference in the last 500 sessions. A 10% core does not
  cap the entire account at 10%. Both active legs can still reach 100%.
- V5-Opt uses the production fused close decisions from 2007-07-20 with
  next-open execution. The 512 warning jobs use weights of 10%-80% by
  the reason at the start of a 40% episode. The order is VIX spike,
  five-session realized volatility, elevated downtrend. The first
  applicable reason takes priority. Freeze the weight until the next
  model transition. The 17/12/14 episodes are separate from ATR exits.
  The realized-volatility case requires a below-SMA20 close and at least
  28% annualized realized volatility. Existing protections still apply.
  The 0% variant is a separate flat execution experiment with the inner
  warning state preserved. It would need explicit design before adoption.
- Each model also has 70 confidence tests and 27 entry-source tests.
  Positive increments are scaled with floors of 50% or 75% plus the
  remaining fraction times weighted support. Weights sum to one in
  quarter steps. Cycle votes use WMA7 direction, EMA7 direction, SMA11
  growth and close above SMA20. Trend votes use confirmed weekly direction,
  SMA20, prior VIX versus its mean and HYG/IEF versus its mean.
  Source weights of 50/75/100% distinguish plan, EMA and other supplemental
  entries for cycle, or normal, VIX and RSI recovery for trend. The caps
  neither add on a hold nor increase on a reduction. Both families failed
  to improve return and Sharpe together at unchanged or smaller drawdown.
- All trials use 3 bp commission and 2 bp slippage per side. Rebalance
  only on target change. The fourfold stress reruns the native cycle
  layers with higher costs, including the range check. Output-only
  simulations use separate ledgers. All results use close-marked equity,
  252-session annualization and zero cash yield. The final trend target
  has no observed next-open fill.

### Robustness and interpretation

The walk fields use expanding training data and the next calendar year
from 2022 for cycle or two-year blocks from 2016 for trend. The last fold
ends on December 11. Select the best training Sharpe with return no lower
and drawdown no higher than the control. A tie retains the control.
Forward figures compound the selected shadow ledgers' segment returns
without an extra switch fee. They describe model selection, not a live
switching account. The reduced grids were chosen after reviewing the
broader grid. They consistently selected 10% core or 40/10/40 and had
no switches. Cycle compounded 237.49% versus 233.21% in the five later
years. Trend compounded 280.79% versus 274.65% in six later blocks.
Only two blocks improved in each case, with the others tied.

The grid's largest trend return, 1243.48% at 80/10/80, came with 12.49%
recent drawdown versus 6.70% for production. Prefer studying one parameter.
The 40/10/40 case changed 129 sessions in 12 episodes. Nine helped.
Replacing its three best episodes with control targets leaves 1078.31%
versus 1058.97%. The comparable cycle result is 563.67% versus 563.21%.
The followUp section reruns every single-event exclusion and selected
calendar exclusions. Its 5,000 fixed-seed episode resamples are descriptive.
They assume exchangeable episodes and do not account for repeated searches.
The fixed lower bounds are arbitrary. Neither 10% value is an identified
optimum. Prefer prospective observation before changing any exposure.

Calendar concentration is substantial. Replacing only the 2008 and 2009
trend decisions with control targets leaves 1075.48%. Also reverting 2026
leaves 1058.77%, slightly below the 1058.97% control. The incremental
benefit almost disappears outside those years. Reverting 2023 and 2024
two-leg cycle changes leaves 565.53% versus 563.21%. These checks replace
weights on the named decision dates and retain all market returns.
Both candidate grids show a boundary effect. For example, core 5% reached
576.83% and realized-volatility 5% reached 1155.03%. These extra points
were chosen after the main search and are especially vulnerable to selection
bias. There is no basis for treating a small difference as a precise optimum.

### Reproduction

Use the existing private export for exact replay. To capture a new account
instead, run the earlier export command with --weights appended. This uses
an isolated outputs/nikkei-weights directory and the same bounded read-only
Edge copy procedure. No existing recovery snapshot pointer is changed.

```powershell
node --max-old-space-size=512 --import tsx research/nikkei-recovery/weights.ts --weights
```

Use one writer. Under the snapshot prefix, weight-signals.json checkpoints
every ten tactical decisions, weights-progress.json every 50 grid rows,
and weights-parity.json after each direct replay. COMPILE_LIMIT=2 and
LIMIT=3 exercise partial runs. Clear both and repeat after interruption.
VERIFY_WEIGHTS=1 runs only the direct parity checks after compilation.
Temporary-file replacement plus input and code hashes prevent reuse of
incomplete or incompatible work. Source changes invalidate relevant state.
Bounds are 10,000 bars, 2,048 decisions, fewer than 850 grid jobs, 32 MB
per research file and 512 MiB heap. Keep the raw account private.

## Adopted fusion on 2026-12-13

This decision supersedes the earlier observation-only recommendations below
for the weekly heat filter and joint hold only. Origin reversal, staged
entries, changes to the cycle account and pruning remain outside production.

See [fusion.json](fusion.json) for the fixed pre-integration experiment.
On the same 6,598 bars, the independent research replay and production
agree at every close and next open, including truncated histories up to
2016, 2022 and the last 128-session boundary. The archived baseline uses
the unfiltered reference and frozen outer gates in study.ts.

| Model | Return % | Max DD % | Sharpe | Last 128 return % | Last 128 DD % | Fourfold costs return % |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Legacy | 980.07 | 20.56 | 0.922 | -5.60 | 9.94 | 810.97 |
| Weekly heat | 980.20 | 20.56 | 0.935 | -1.80 | 6.70 | 816.01 |
| Joint hold against published target | 1058.83 | 20.56 | 0.955 | -5.60 | 9.94 | 881.00 |
| Both with published ceiling | 1058.97 | 20.56 | 0.968 | -1.80 | 6.70 | 886.43 |

The original preview capped only the final output and returned 1007.86%
with 0.950 Sharpe. During the five directly blocked closes the uncapped
state still held 100%. Its subsequent reductions to 40% became increases
from zero on the executed path. The production hold checks the last
published ceiling instead. All 15 differing dates in previewDiff now stay
at zero. The joint hold changes 20 effective sessions versus weekly alone.
November 2008 accounts for most of the benefit. Replacing its differing
targets with weekly-only targets reduces full return to 972.50%. Replacing
September 2015 alone raises it to 1067.30%. Treat these two episodes as
weak evidence. The decision is an implementation of the requested risk
policy and makes no claim of a reliable future performance improvement.

The first 268 rows cross both gates on/off with the legacy model, every
one of its 11 single omissions and all 55 pairs. The 32 diagnostics cover
ten neighboring thresholds, seven condition variants and 15 feed or
indicator omissions. Disabling a feed also disables dependent tests. For
example, bypassing the credit predicate differs from removing the feed,
which disables joint stress. The independent VIX, MOVE and derivative
gates retain their pre-existing priorities. SKEW added no changed dates
here. Removing RSI recovery improved Sharpe to 0.978 but increased drawdown
to 21.72%. No pruned model with equal or smaller drawdown improved Sharpe.
Moving the VVIX cutoff to 1.15 or 1.25 gave 0.959 and 0.938 respectively.
Keep the specified thresholds. The performance of the best in-sample
selection failed to exceed the legacy model in either later fold.

Use Node with the original private snapshot, from the repository root.
The verification command reads the frozen report without overwriting it.

```powershell
$env:VERIFY_FUSION="1"
node --max-old-space-size=512 --import tsx research/nikkei-recovery/fusion.ts
Remove-Item Env:VERIFY_FUSION
```

To regenerate all 300 jobs, run the same Node command with VERIFY_FUSION
unset. This updates the report and source fingerprint. LIMIT=2 pauses a
fresh run after two jobs. Clear LIMIT and repeat to resume. Use one writer.
Checkpoints are atomically replaced every 20 jobs and on pause, exception
or completion at outputs/nikkei-recovery/<snapshot-prefix>/fusion-progress.json.
An interruption loses at most the uncommitted block. Code or snapshot
changes invalidate the checkpoint. The input limit is 10,000 bars, each
file is bounded at 32 MB and no external service is used.

## Deep recovery and credit risk follow-up on 2026-12-13

Keep V5-Opt unchanged. The joint mask warrants prospective monitoring. The
origin check is useful for attribution. Neither has enough independent support
for an execution veto. See [deep-risk.json](deep-risk.json) for the measures,
event ledger and pruning runs. No live account is written.

The same reconciled input has 793 closes with BIAS200 strictly below -6%,
96 with joint stress, 32 increases to full exposure and 10 delayed releases.
Nine delayed releases have a subsequent open. All nine were normal recovery.
The tenth is the only VIX recovery and is right-censored. There is no delayed
RSI example in the band. Do not infer effectiveness from the number of days
in the band. Observations use prior US dates, at most seven calendar days old
for the joint mask, and aligned 60/63-session means with 30 valid samples.
Signals begin 2007-07-20. Execution runs from the following open through
2026-12-11 with 3 bp commission and 2 bp slippage per side.

| Overlay inside the band | Cumulative % | Max DD % | Sharpe | Changed sessions | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 980.07 | 20.56 | 0.922 | 0 | 0 |
| Defer increases on joint stress | 1007.73 | 20.56 | 0.936 | 5 | 2 |
| Cap exposure at 40% on joint stress | 998.25 | 20.56 | 0.932 | 5 | 2 |
| Exit on joint stress | 999.80 | 20.56 | 0.935 | 10 | 2 |
| Defer reversed releases | 947.30 | 20.56 | 0.911 | 2 | 2 |
| Cap reversed releases at 40% | 960.54 | 20.56 | 0.915 | 2 | 2 |
| Defer delayed releases on either | 989.70 | 20.56 | 0.931 | 6 | 3 |
| Defer delayed releases on both | 964.63 | 20.56 | 0.917 | 1 | 1 |

Joint stress requires LQD/IEF below SMA63 and either SKEW at least 145 or
VVIX/SMA60 at least 1.20. Both deferrals came from VVIX plus credit. SKEW
plus credit and strict three-way agreement each changed zero executions.
The 2008-11-07 decision added 4.05% relative wealth in isolation. The
2015-09-04 decision cost 1.43%. Removing the first advantage lowers total
return to 964.63%. There was no realized improvement after 2015. Fourfold
costs give 0.877 versus 0.861 Sharpe. Applying the same deferral across
all zones lowers 2016-2021 Sharpe from 0.413 to 0.386.

Track the date and reason of each reference transition to 100% before outer
holds. Test loss of the original predicate separately from adverse reversal.
For VIX require a 10% rise from its trigger and loss of SMA20 support or
retracement above 85% of the original ten-session VIX peak. RSI reversal
requires falling three-session smoothed momentum plus price or credit failure.
Normal reversal requires all original weekly or calm paths to have failed
plus price or credit failure. Deferrals keep prior exposure while the condition
holds in scope. Execution overlays leave reference and outer states intact.
The July 2012 and September 2015 reversals each lost relative wealth.

On December 11 the November 30 VIX recovery was nine sessions old. Prior VIX
rose from 23.81 to 26.23, above 85% of 28.44. Price lost SMA20 and BIAS200 was
-8.01%. LQD/IEF was 1.1330 versus 1.1411. SKEW was 140.11 and VVIX/SMA60
was 1.158. Joint stress was false. At 5% and 10% the reversal check blocks
the proposed increase, at 15% it passes. All three have identical historical
returns. Retain the model output and record future occurrences before making
any threshold choice. The final close generates no fill in the study.

The grid crosses 19 overlays including control with 67 model variants
(original, all 11 single omissions, all 55 pairs). Each single omission
reduces original full-history Sharpe. The highest full-sample Sharpe of
0.956 omits weekly and RSI recovery and exits on joint stress, with 815.53%
return and 21.76% drawdown. Early-period selection reduced subsequent Sharpe
from 0.413 to 0.355. Selection through 2021 tied the 2022 onward baseline
at 1.561. These are retrospective diagnostics on one snapshot, with no
independent live confirmation or correction for multiple testing.

Run `node --max-old-space-size=512 --import tsx research/nikkei-recovery/deep-risk.ts`
from the project root. The script asserts production parity and checks three
truncated prefixes across every gate. One writer checkpoints every eight
models and at a controlled pause in deep-progress.json under the snapshot
directory. Set LIMIT=2 to pause after two models on a fresh run. Clear it
and rerun after interruption. The source and snapshot digest invalidates old
progress. Unexpected failures require manual retry after resolving the cause.
The file cap is 32 MB and the history cap is 10,000 bars.

## Decision on 2026-12-13

Retain production V19 and V5-Opt. Treat both weekly variants below as prospective observation candidates only. No new indicator, account migration or historical winner replacement is authorized by this study. The raw task digest could not be recreated. The rebuilt input is a separate, reproducible research baseline.

## Cycle evidence

One isolated read of the application origin supplied a real ten-session layered account, its completed screening task, cached risk inputs, canonical prices, the Yahoo history and the official Nikkei history. All 6,598 market dates run through 2026-12-11. The account begins 2018-08-10. Its 1,306 existing selections through December 7 keep their original order, allocations and filters. The saved objective is total return with up to six strategies. Only three further decisions were needed. The production overlay independently reproduced each WMA lock on December 8, 9 and 10. December 11 was a skipped screening session. No hypothetical winner was inserted.

The stored December 7 report matched a full replay across all daily targets, return to five decimal places and 141 fills. Reviewing all 963 available official sessions from 2023-01-04 aligns two calendar differences on 2026-10-30 and 2026-11-12. A 32-bar review alone missed the older October 21 correction in the current canonical cache. The reconstruction keeps the frozen account price history and adds primary volume to zero rows on November 19, November 20 and December 3. Seven zero-volume sessions remain in 2018-2020. None overlap a ten-session selection window containing a volume-dependent winner. This does not validate all indicator warm-ups or hypothetical rejected candidates.

| Evaluation | Return % | Max DD % | Sharpe | Fills |
| --- | ---: | ---: | ---: | ---: |
| Full extension | 563.21 | 7.78 | 1.799 | 141 |
| Last 500 sessions | 114.00 | 6.40 | 2.473 | 32 |
| Last 250 sessions | 52.26 | 6.40 | 2.456 | 20 |
| Last 128 sessions | 4.71 | 5.11 | 0.654 | 7 |

The frozen extension and volume repair had identical executed targets. Using the latest task's winners instead also reproduced the cumulative return. Eleven saved plans differ across the common dates. The task SHA-256 fails for the canonical, official-adjusted, frozen and repaired histories. Do not reuse its checkpoint or call this an exact rerun of the optimizer. No historical re-screen was run. The account keeps the incoming winner's two-bar conflict policy and the Nikkei close proxy. A generic daily or V5 trade cannot use this proxy.

## V5 results

Signals start on 2007-07-20. The first effective date is July 23. Full-history production targets and next-open allocations matched the independent baseline. Canonical and reconciled bars produced identical V5 target dates. The ledger buys or sells only on target changes using the project allocation fills, 3 bp commission and 2 bp slippage per side. Positions drift between changes. Returns are compounded cash-plus-units returns, so the earlier constant-weight approximation of 988.23% is not the comparator. Sharpe uses the population daily deviation with 252 sessions per year and zero cash yield. A window retains prior exposure, initializes drawdown at the preceding close and includes no terminal liquidation.

| Research setting | Return % | Max DD % | Sharpe | Last 128 return % | Last 128 DD % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 980.07 | 20.56 | 0.922 | -5.60 | 9.94 |
| Expire after five sessions below SMA20 | 729.65 | 20.56 | 0.840 | -5.60 | 9.94 |
| Deep release, stateful three-session stage | 810.13 | 20.56 | 0.875 | -5.60 | 9.94 |
| Deep release, independent five-session cap | 955.90 | 20.56 | 0.923 | -5.60 | 9.94 |
| Weekly overextension and non-rising close | 1021.04 | 20.56 | 0.936 | -5.60 | 9.94 |
| Weekly overextension alone | 980.20 | 20.56 | 0.935 | -1.80 | 6.70 |
| Weekly non-rising variant plus five-session cap | 995.95 | 20.56 | 0.937 | -5.60 | 9.94 |

On December 11 the November 30 reference target was nine sessions old. BIAS200 reached -8.01%, releasing the 100% target while effective exposure remained zero. The last target has no observed next open in this sample. A stage would imply 40% and five-session expiry would imply 0%. No performance estimate for this particular release is available.

The weekly branch is restricted when BIAS200 exceeds +6% and ATR18/close reaches 1.8%. The non-rising variant also requires close no higher than yesterday. Other recovery branches remain independent. The non-rising variant affected five days across four episodes, three in August 2013 and one in May 2026. Without its best episode it returned 1005.02%. Removing ATR from that condition gave the same results. Threshold neighbors were indistinguishable, offering little independent evidence. The broader rule affected 52 days in four episodes and fell to 954.92% when its best episode was replaced with baseline exposure. Its recent protection came from just two 2026 episodes.

The two chronological selection checks used 2007-2015 and 2007-2021 training histories. Among unpruned variants with at least baseline return and no greater drawdown, choose the highest training Sharpe. Both selected the weekly non-rising filter plus the independent five-session cap. The 2016-2021 return tied at 29.55%. During 2022-2026 it trailed 172.54% to 182.04%. These are retrospective checks. Candidate design already considered recent history. Do not interpret the best of 300 configurations as a validated improvement.

## Experiment inventory

See [results.json](results.json). The 300 cases comprise 154 weekly/release pairs including the control, 11 single and 55 pairwise rule removals, 36 combined pruning checks, 11 threshold and component checks and 33 further leave-one-out checks across three candidate models. Cases can yield identical signals. No data from research is imported into the application.

- Weekly options cover price above SMA20, daily direction, credit, quiet volatility, price or direction, price or credit, price or low stress, rising SMA20, price or quiet volatility and the overextension rule. The original option preserves production.
- Release age counts trading sessions since the latest internal rise to 100%. Expiry requires renewed strength above SMA20. A deep release leaves the -6% band from zero. Stateful stages change published exposure and can be held longer when risk gates intervene. Execution-only caps limit the output for a fixed time without resetting published state. A reduction always takes precedence.
- An episode is a contiguous difference in effective allocations. The strongest positive relative episode is replaced with baseline allocations and the complete ledger is re-executed for the sensitivity result. The test is retrospective and uses no trade prediction.
- Each row includes full, early, middle, late, last 500/250/128 and fourfold cost stress. The early and middle boundaries are the first trading sessions of 2016 and 2022. The audit section records calendar, selection, history and risk hashes separately.

## Reproduction and recovery

Use Node 24 with project dependencies. Run commands from the repository root. The export requires local Edge and Playwright, resolved from the project or an absolute PLAYWRIGHT_PACKAGE directory. Skip export to reuse the existing private snapshot. Re-exporting uses whichever account is now present and can change the results. This study deliberately rejects incompatible versions, dates and unresolved continuations.

```powershell
node --max-old-space-size=512 research/nikkei-recovery/export.mjs
node --max-old-space-size=512 --import tsx research/nikkei-recovery/audit.ts
node --max-old-space-size=512 --import tsx research/nikkei-recovery/study.ts
node --max-old-space-size=512 --import tsx research/nikkei-recovery/verify.ts
```

Run a single instance. Each completed cycle case and each batch of ten trend cases is written by temporary-file replacement in ignored outputs/nikkei-recovery under the snapshot hash prefix. The last partial batch is also saved. Rerun the same command after cancellation, crash, timeout or reboot. STOP_AFTER=saved and LIMIT=10 allow early exits for resume testing. Unset both before final verification. No remote requests, automatic retries or external writes are needed. The raw origin copy is limited to 128 MiB and 4,096 files. The temporary Edge process is separate from the Node heap limit. The script closes it and removes its private copy after export. A local input change invalidates relevant progress. Keep the original snapshot private and preserve its latest.json pointer for exact recovery.
