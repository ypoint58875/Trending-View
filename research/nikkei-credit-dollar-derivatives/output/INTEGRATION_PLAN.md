# Integration Proposal: Derivatives & Macro Risk Gate for V5-Opt and Cycle Validation v17

## Executive Summary

Backtests across **19 years (2007-07-20 .. 2026-11-17, 5bp costs, strictly causal `obs_date < nikkei_date`)** on both **Trend Analysis (V5-Opt)** and **Real Dynamic Rolling Cycle Validation (v17, 2,957 decision dates)** converge on one unified, minimal-complexity integration principle:

> **Do not force-liquidate existing holdings on external stress. Instead, block exposure increases / premature recoveries (`block_inc` / `entry_gate`) when options vol-of-vol (`VVIX / SMA60 >= 1.20`) — optionally confirmed by options term-structure inversion (`VIX / VIX3M >= 1.00`) — is active.**

## 1. Trend Analysis (V5-Opt) Integration

### Recommended Option A (Minimal, Single New Feed: `^VVIX`)
- **Rule**: `vvixStress = (prior VVIX / SMA60(prior VVIX)) >= 1.20` (missing/stale > 7 calendar days -> `false`, permissive fallback).
- **Architectural Hook**: Same post-hoc gate as `sma200-hold` in `lib/analysis/v5-opt-context.ts`:
  - When `row.target > cap && vvixStress`, hold `cap` with reason `"vvix-hold"`.
- **Empirical Evidence**:
  - Full 19y: CAGR `12.56% -> 13.50%` (`+0.94%`), MaxDD `-26.18% -> -20.56%` (`+5.62%`), Calmar `0.480 -> 0.657` (`+0.177`), trades `-6`, stress frequency `6.29%`.
  - Parameter plateau: **30/30** tested `(N in [40..100], T in [1.15..1.30])` combinations are positive full-sample; **21/30** are positive in all 3 subperiods (`P1: 2007-2015`, `P2: 2016-2021`, `P3: 2022-2026`).
  - Subperiods (`N=60, T=1.20`): `P1 +0.162`, `P2 +0.131`, `P3 +0.008` (all positive).
  - Crisis attribution: saves `+4.35%` ret / `+3.47%` DD in 2008, `+7.36%` / `+6.27%` in 2016, `+5.83%` / `+6.36%` in 2020, `+0.42%` in 2025; only minor drag in 2015 (`-2.93%`).

### Optional Upgrade B (2-Feed Precision Gate: `^VVIX` + `^VIX3M`)
- **Rule**: `(prior VVIX / SMA60 >= 1.20) AND (prior VIX / prior VIX3M >= 1.00)`.
- **Empirical Evidence**:
  - Full 19y: CAGR `12.56% -> 13.66%` (`+1.10%`), MaxDD `-26.18% -> -20.56%` (`+5.62%`), Calmar `0.480 -> 0.664` (`+0.184`), trades `-5`, stress frequency `4.17%`.
  - Subperiods: `P1 +0.183`, `P2 +0.131`, `P3 +0.008` (all positive).

## 2. Cycle Validation (v17) Integration

### Key Finding from Real Rolling Replay (2,957 Decisions)
- Forced exits (`cap0_exit`) suffer severe whipsaws in `P3 (2022-2026)` (`-0.265` to `-0.348` dCalmar).
- Non-destructive **`entry_gate`** (block new buys/adds while stress fires; retain existing holdings and native v17 risk/trailing exits) avoids P3 whipsaws while capturing crisis protection:
  - **`drv_vvix_no_spike` (`entry_gate`)**: `#1` overall (`+0.030` dCalmar, CAGR `+1.40%`, MaxDD `+5.76%`, trades `361 -> 351`), subperiods `[+0.035, +0.027, -0.009]`.
  - **`combo_vvix_and_vix_term` (`entry_gate`)**: `+0.019` dCalmar (CAGR `+0.86%`, MaxDD `+5.76%`, trades `361 -> 355`), subperiods `[+0.028, -0.013, +0.022]`.
  - **`jnt_dxy3_and_vix_term` (`entry_gate`)**: `+0.016` dCalmar (CAGR `+0.70%`, MaxDD `+5.18%`, trades `361 -> 357`), **all 3 subperiods non-negative** `[+0.016, +0.000, +0.026]`.

### Recommended Rollout Order
1. **Phase 1 (Immediate, Low Risk, High ROI)**: Integrate `VVIX / SMA60 >= 1.20` (or `VVIX/SMA60 >= 1.20 AND VIX/VIX3M >= 1.00`) into **Trend Analysis (`V5-Opt`)** via the existing `trend-risk-inputs.ts` + `v5-opt-context.ts` pipeline (parallel to `vix` and `credit`), plus optional chart panel tab in `trend-panels.ts`. Zero impact on saved cycle accounts or screening engine protocol.
2. **Phase 2 (Optional, Versioned Cycle v18)**: Only after Phase 1 live feed (`^VVIX` / `^VIX3M`) is verified in production, optionally introduce an opt-in or versioned **v18 external stress `entry_gate`** into `sma-position-overlay.ts` / `strategy-cycle-validation.ts` (preserving v17 archived replay and rollback backup). Do **not** add external macro feeds into the 45k-candidate screening optimizer itself (keep screening pure price-based and fast).
