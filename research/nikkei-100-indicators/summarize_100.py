"""Merge Trend Analysis (V5-Opt) and Cycle Validation (v17) 100-indicator backtest
results, rank winners & losers, compute category averages, and write RESULTS.md.
"""
from __future__ import annotations

import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "output"

trend_data = json.loads((OUT_DIR / "trend_results_100.json").read_text(encoding="utf-8"))
cycle_data = json.loads((OUT_DIR / "cycle_results_100.json").read_text(encoding="utf-8"))

cycle_by_id = {r["id"]: r for r in cycle_data["results"]}

rows = []
for tr in trend_data["results"]:
    cy = cycle_by_id[tr["id"]]
    best_v5_dcalmar = max(tr["delta_cap40_calmar"], tr["delta_cap0_calmar"])
    best_v5_mode = "cap40" if tr["delta_cap40_calmar"] >= tr["delta_cap0_calmar"] else "cap0"
    best_v5 = tr[best_v5_mode]
    rows.append({
        "id": tr["id"],
        "name": tr["name"],
        "category": tr["category"],
        "x_provenance": tr["x_provenance"],
        "formula": tr["formula"],
        "causal_rule": tr["causal_rule"],
        "start_date": tr["start_date"],
        "pass_rate_pct": tr["pass_rate_pct"],
        "fwd20_spread_pct": tr["fwd20_spread_pct"],
        "v5_base_cagr": tr["matched_baseline"]["cagr_pct"],
        "v5_base_dd": tr["matched_baseline"]["max_dd_pct"],
        "v5_base_calmar": tr["matched_baseline"]["calmar"],
        "v5_cap40_cagr": tr["cap40"]["cagr_pct"],
        "v5_cap40_dd": tr["cap40"]["max_dd_pct"],
        "v5_cap40_calmar": tr["cap40"]["calmar"],
        "v5_cap40_dcalmar": tr["delta_cap40_calmar"],
        "v5_cap0_cagr": tr["cap0"]["cagr_pct"],
        "v5_cap0_dd": tr["cap0"]["max_dd_pct"],
        "v5_cap0_calmar": tr["cap0"]["calmar"],
        "v5_cap0_dcalmar": tr["delta_cap0_calmar"],
        "v5_best_mode": best_v5_mode,
        "v5_best_dcalmar": best_v5_dcalmar,
        "v5_best_cagr": best_v5["cagr_pct"],
        "v5_best_dd": best_v5["max_dd_pct"],
        "cy_trend_base_cagr": cy["baseTrend"]["cagr"],
        "cy_trend_base_dd": cy["baseTrend"]["maxDrawdown"],
        "cy_trend_base_calmar": cy["baseTrend"]["calmar"],
        "cy_trend_cagr": cy["filteredTrend"]["cagr"],
        "cy_trend_dd": cy["filteredTrend"]["maxDrawdown"],
        "cy_trend_calmar": cy["filteredTrend"]["calmar"],
        "cy_trend_dcalmar": cy["deltaTrendCalmar"],
        "cy_mom_cagr": cy["filteredMom"]["cagr"],
        "cy_mom_dd": cy["filteredMom"]["maxDrawdown"],
        "cy_mom_calmar": cy["filteredMom"]["calmar"],
        "cy_mom_dcalmar": cy["deltaMomCalmar"],
        "cy_avg_dcalmar": cy["avgDeltaCalmar"],
        "joint_score": round(best_v5_dcalmar + cy["avgDeltaCalmar"], 3),
    })

df = pd.DataFrame(rows)
(OUT_DIR / "merged_100.json").write_text(
    json.dumps(rows, indent=2, ensure_ascii=False), encoding="utf-8"
)

print("=== CATEGORY SUMMARY ===")
cat_sum = df.groupby("category").agg(
    count=("id", "count"),
    avg_fwd20_spread=("fwd20_spread_pct", "mean"),
    avg_v5_dcalmar=("v5_best_dcalmar", "mean"),
    v5_positive=("v5_best_dcalmar", lambda s: int((s > 0).sum())),
    avg_cy_dcalmar=("cy_avg_dcalmar", "mean"),
    cy_positive=("cy_avg_dcalmar", lambda s: int((s > 0).sum())),
).round(3)
print(cat_sum.to_string())

print("\n=== TOP 15 FOR TREND ANALYSIS (V5-Opt) ===")
print(
    df.sort_values("v5_best_dcalmar", ascending=False)[
        ["id", "category", "start_date", "pass_rate_pct", "v5_best_mode", "v5_best_cagr", "v5_best_dd", "v5_best_dcalmar", "fwd20_spread_pct"]
    ].head(15).to_string(index=False)
)

print("\n=== TOP 15 FOR CYCLE VALIDATION (v17) ===")
print(
    df.sort_values("cy_avg_dcalmar", ascending=False)[
        ["id", "category", "start_date", "cy_trend_cagr", "cy_trend_dd", "cy_trend_dcalmar", "cy_mom_dcalmar", "cy_avg_dcalmar"]
    ].head(15).to_string(index=False)
)

print("\n=== TOP 15 JOINT (BOTH TREND + CYCLE) ===")
print(
    df.sort_values("joint_score", ascending=False)[
        ["id", "category", "v5_best_dcalmar", "cy_avg_dcalmar", "joint_score", "fwd20_spread_pct"]
    ].head(15).to_string(index=False)
)

print("\n=== WORST 10 JOINT (HURT BOTH) ===")
print(
    df.sort_values("joint_score", ascending=True)[
        ["id", "category", "v5_best_dcalmar", "cy_avg_dcalmar", "joint_score", "fwd20_spread_pct"]
    ].head(10).to_string(index=False)
)

# Write full RESULTS.md
lines = [
    "# Nikkei 225 100-Indicator X-KOL Provenance & Backtest Report",
    "",
    f"- **V5-Opt Full Baseline (2007-07-20 .. 2026-11-17, 5bp)**: "
    f"`{trend_data['v5_opt_full_baseline']['total_return_pct']}%` total, "
    f"`{trend_data['v5_opt_full_baseline']['cagr_pct']}%` CAGR, "
    f"`{trend_data['v5_opt_full_baseline']['max_dd_pct']}%` MaxDD, "
    f"`{trend_data['v5_opt_full_baseline']['calmar']}` Calmar, "
    f"`{trend_data['v5_opt_full_baseline']['sharpe']}` Sharpe.",
    f"- **Cycle Validation v17 Baselines (2007-07-20 .. 2026-11-17, 5bp close-proxy)**: "
    f"`sma-cross+v17`: `{cycle_data['fullBaseline']['trend']['cagr']}%` CAGR, "
    f"`{cycle_data['fullBaseline']['trend']['maxDrawdown']}%` MaxDD, "
    f"`{cycle_data['fullBaseline']['trend']['calmar']}` Calmar; "
    f"`roc-momentum+v17`: `{cycle_data['fullBaseline']['mom']['cagr']}%` CAGR, "
    f"`{cycle_data['fullBaseline']['mom']['maxDrawdown']}%` MaxDD, "
    f"`{cycle_data['fullBaseline']['mom']['calmar']}` Calmar.",
    "",
    "## Category Summary",
    "",
    "| Category | Count | Avg 20d Fwd Spread (%) | Avg V5-Opt dCalmar | V5-Opt Positive | Avg Cycle v17 dCalmar | Cycle v17 Positive |",
    "|---|---:|---:|---:|---:|---:|---:|",
]
for cat, r in cat_sum.iterrows():
    lines.append(
        f"| {cat} | {int(r['count'])} | {r['avg_fwd20_spread']:+.3f} | {r['avg_v5_dcalmar']:+.3f} | "
        f"{int(r['v5_positive'])}/{int(r['count'])} | {r['avg_cy_dcalmar']:+.3f} | {int(r['cy_positive'])}/{int(r['count'])} |"
    )

lines += [
    "",
    "## Complete 100-Indicator Table (Sorted by Joint dCalmar)",
    "",
    "| # | ID | Category | X Provenance | Start | Pass% | 20d Spread% | V5 Best | V5 dCalmar | Cycle Trend dCalmar | Cycle Mom dCalmar | Joint Score |",
    "|---:|---|---|---|---|---:|---:|---|---:|---:|---:|---:|",
]
for idx, r in enumerate(df.sort_values("joint_score", ascending=False).itertuples(), 1):
    lines.append(
        f"| {idx} | `{r.id}` | {r.category} | {r.x_provenance} | {r.start_date} | {r.pass_rate_pct:.1f} | "
        f"{r.fwd20_spread_pct:+.2f} | {r.v5_best_mode} | {r.v5_best_dcalmar:+.3f} | "
        f"{r.cy_trend_dcalmar:+.3f} | {r.cy_mom_dcalmar:+.3f} | {r.joint_score:+.3f} |"
    )

(OUT_DIR / "RESULTS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"\nWrote {OUT_DIR / 'RESULTS.md'}")
