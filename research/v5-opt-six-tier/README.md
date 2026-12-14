# V5-Opt 6-Tier Risk Control Exploratory Study

Completely independent research study exploring what Trend Analysis (`V5-Opt`) looks like visually and performs quantitatively when expanded from 3 tiers (`0% / 40% / 100%`) to 6 tiers (`0% / 20% / 40% / 60% / 80% / 100%`).

## Isolation

- Zero production files (`app/`, `lib/`, `scripts/`, `tests/`, `docs/`) are modified.
- Reads local canonical Nikkei daily bars (`data/state/screening-engine/batch-db41c23f9809b7a01f3fef80/bars.bin`) and processed auxiliary snapshots (`data/processed/trend-auxiliary.json`, `v5-opt-credit.json`, `v5-opt-vol-derivatives.json`).
- Strictly causal next-open execution with prefix invariance verification.

## Models Compared

1. **Baseline (3-Tier V5-Opt)**: Production `0% / 40% / 100%`.
2. **Model A (6-Tier Ladder)**: Expands `V5-Opt` states into `0%` (ATR shock), `20%` (compound stress), `40%` (elevated warning), `60%` (mild caution / initial recovery), `80%` (constrained bull under external/credit headwinds), `100%` (clean bull).
3. **Model B (6-Tier Risk-Score)**: Additive 0..5 causal stress score (weekly down, below SMA20, elevated vol, VVIX/VIX3M or MOVE stress, weak credit) mapped to `100%..0%`, with immediate `0%` ATR shock override and 5-day hysteresis.
4. **Model C (3-Tier Staged Ramp)**: Keeps production `V5-Opt` as destination anchor while smoothing large moves across `0 / 20 / 40 / 60 / 80 / 100%`.

## How to Run

```bash
npx tsx research/v5-opt-six-tier/study.ts
```

Then open `research/v5-opt-six-tier/output/preview.html` in a desktop browser to inspect the interactive 6-tier candlestick background bands, step chart, equity curve, and summary metrics.
