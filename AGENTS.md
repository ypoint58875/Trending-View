# QuantScope Project Rules

## Desktop-only product scope

- This application supports desktop computers only, by explicit user request.
- Do not create or retain a mobile app, mobile-specific UI, phone/tablet
  layouts, mobile navigation, or mobile-specific acceptance requirements.
- Keep desktop chart/sidebar layouts side by side. Narrow windows may scroll
  horizontally rather than switching to a phone layout.
- Preserve desktop accessibility, reduced-motion support, and desktop-window
  sizing adjustments. These are not a mobile implementation.

## Default autonomous execution

- Proceed autonomously by default once the requested outcome and scope are clear.
- Do not pause for step-by-step confirmation during routine, reversible, in-scope work. Share concise progress updates and continue.
- Stop for confirmation only before high-risk actions, including destructive or difficult-to-reverse changes, secret exposure, external publishing or communication, security or privilege changes, or material scope ambiguity.
- Planning, research, and verification requirements remain mandatory, but they are not approval gates unless a high-risk action is involved.

- Keep source code, tests, logs, and internal documentation in English.
- Keep Chinese user-facing copy in `app/i18n/zh-CN.ts`.
- Add market providers behind `lib/market/` adapters and normalize output to
  `MarketSeries`.
- Add indicators and strategies through the registries in `lib/analysis/`.
- Close-derived target signals are evaluated at bar close and execute no
  earlier than the next bar open. Price-order strategies may place stop orders
  from completed-bar data for execution inside the following bar.
- Exception: the Nikkei-only strategy-cycle validation page uses completed
  daily bars and the screening day's Nikkei close as an explicit proxy for
  China-market operations after 14:30 and before 15:00 UTC+8. Preserve its
  two-bar sequence rules and do not extend this exception to ordinary
  backtests or optimizer ranking. See `docs/ARCHITECTURE.md`.
- Cycle conflicts execute the incoming winner's current-date
  two-bar signals. Do not enable delayed three-bar confirmation. The main
  report/chart follows this policy; previous-winner returns are research-only.
- Never hard-code credentials. The default Eastmoney website adapter requires
  no private credential.
- Run `npm test` before handing off a feature change.
- Update `docs/CODEX_STATE.md` and `docs/FEATURE_MAP.md` when feature status or
  linkage changes.

## Research workspace isolation and handoff

- Exploratory studies, parameter sweeps, ablation checks, and backtest
  experiments for newly proposed rules may be developed and executed under
  `research/<topic>/`.
- **Mandatory ablation and combination backtest rule**: Before adopting or
  adding any new indicator or rule into Trend Analysis (`V5-Opt`) or Cycle
  Validation, you MUST run both:
  1. **Full-model leave-one-out ablation backtests** across **every active
     indicator and rule in the entire model** (all existing entry,
     holding/protection, risk-exit, and macro rules — never limited only to the
     newly added indicator) to identify any redundant (zero/negligible impact)
     or counterproductive (reverse) components; and
  2. **Full-model combination and pruning optimization backtests** evaluating
     both pruning subsets of existing redundant/weak/reverse rules and
     combining with existing or candidate rules to verify whether a pruned or
     combined rule set produces superior risk-adjusted returns.
  - **Trend Analysis (`V5-Opt`)** may be evaluated via full-history (`2007-07-20`
    onward) and subperiod (`2007-2015`, `2016-2021`, `2022-present`) causal
    replays against the canonical Nikkei series and auxiliary snapshots.
  - **Cycle Validation** MUST NOT rely on a single-strategy proxy: it MUST be
    evaluated against a read-only export of the real multi-strategy layered
    validated cycle account stored in the browser's IndexedDB
    (`quantscope-validated-cycle-strategies`, up to 6 layered strategies with
    EMA slope refinement and the saved screening objective), verified across
    both the full saved evaluation interval and trailing 500/250/128-session
    sub-windows.
- Once a researched rule or feature is adopted and integrated into the main
  application (`lib/`, `app/`, `scripts/`, `tests/`), it must be completely
  decoupled from `research/`: production code, scripts, and tests must contain
  zero imports or runtime dependencies pointing into `research/`.
- Keep any test-only parity comparators needed for regression tests under
  `tests/helpers/` rather than importing from `research/`, so `research/` can
  be archived or removed at any time without affecting runtime, builds, or
  `npm test`.

## Screening-engine protocol linkage

- Treat the local screening-engine protocol as one linked feature boundary.
  Its version has one source of truth in
  `config/screening-engine-protocol.json`; do not introduce numeric protocol
  literals in clients, coordinators, launchers, maintenance scripts, or tests.
- A protocol or endpoint change must inspect and update together, when
  affected: `lib/analysis/screening-local-engine-{protocol,client}.ts`,
  `scripts/screening-engine-{coordinator.mjs,child.ts}`,
  `scripts/market-relay.mjs`, `scripts/start-local.ps1`, cycle-validation
  orchestration and localized errors, maintenance scripts, and their launcher,
  coordinator, client, and route tests.
- Protocol incompatibility must terminate polling with an actionable error.
  It must never leave a UI marked as running without an active child process.
- Before handing off a protocol change, verify the application and relay health
  contracts, stale-relay replacement, incompatible-client failure, queue/result
  recovery, and full `npm test`.
