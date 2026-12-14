"""Merge Trend Analysis (V5-Opt) and Cycle Validation (v17) results into
output/RESULTS.md and output/merged_results.json.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "output"


def fmt(v: float, prec: int = 3) -> str:
    return f"{v:+.{prec}f}"


def main() -> None:
    v5_data = json.loads((OUT_DIR / "trend_v5_results.json").read_text(encoding="utf-8"))["results"]
    cy_payload = json.loads((OUT_DIR / "cycle_v17_results.json").read_text(encoding="utf-8"))
    cy_by_id = {r["id"]: r for r in cy_payload["results"]}

    merged = []
    for v5 in v5_data:
        cy = cy_by_id[v5["id"]]
        v5_all_pos = (
            v5["p1_mode_dcalmar"] >= 0
            and v5["p2_mode_dcalmar"] >= 0
            and v5["p3_mode_dcalmar"] >= 0
            and v5["v5_best_dcalmar"] > 0
        )
        cy_all_pos = (
            cy["p1DCalmar"] >= 0
            and cy["p2DCalmar"] >= 0
            and cy["p3DCalmar"] >= 0
            and cy["bestAvgDCalmar"] > 0
        )
        merged.append({
            **v5,
            "cy_best_mode": cy["bestMode"],
            "cy_avg_dcalmar": cy["bestAvgDCalmar"],
            "cy_trend_dcalmar": cy["trendDCalmar"],
            "cy_trend_dcagr": cy["trendDCagr"],
            "cy_trend_ddd": cy["trendDDd"],
            "cy_mom_dcalmar": cy["momDCalmar"],
            "cy_mom_dcagr": cy["momDCagr"],
            "cy_mom_ddd": cy["momDDd"],
            "cy_p1_dcalmar": cy["p1DCalmar"],
            "cy_p2_dcalmar": cy["p2DCalmar"],
            "cy_p3_dcalmar": cy["p3DCalmar"],
            "v5_all_sub_nonneg": v5_all_pos,
            "cy_all_sub_nonneg": cy_all_pos,
            "joint_score": round(v5["v5_best_dcalmar"] + cy["bestAvgDCalmar"], 3),
        })

    merged.sort(key=lambda x: x["joint_score"], reverse=True)
    (OUT_DIR / "merged_results.json").write_text(
        json.dumps({"results": merged}, indent=2), encoding="utf-8"
    )

    lines = [
        "# Nikkei 225 4-Pillar Study: Derivatives, Credit, Corporate Bonds & US Dollar",
        "",
        "- **Evaluation Window**: `2007-07-20 .. 2026-11-17` (5bp fee/slippage, strictly causal `obs_date < nikkei_date`, max 10-day stale gap).",
        "- **V5-Opt Baseline**: `12.56%` CAGR, `-26.18%` MaxDD, `0.480` Calmar.",
        "- **Cycle Validation v17 Baseline**: `sma-cross+v17` `7.97%` CAGR / `-38.79%` MaxDD / `0.205` Calmar; `roc-momentum+v17` `5.37%` CAGR / `-53.70%` MaxDD / `0.100` Calmar.",
        "- **Data Note**: FRED OAS endpoints (`fred.stlouisfed.org`) timed out on this network; all 8 Yahoo Finance series (`^VIX3M`, `^SKEW`, `^VVIX`, `LQD`, `HYG`, `IEF`, `SHY`, `EMB`) plus existing `DX-Y.NYB`, `JPY=X`, `^MOVE`, `VIX`, and `HYG/IEF` completed cleanly.",
        "",
        "## Complete 32-Rule Results (Sorted by Joint dCalmar = V5-Opt + Cycle v17)",
        "",
        "| # | ID | Group | Stress% | V5 Mode | V5 dCalmar (dCAGR / dDD) | V5 Sub [P1/P2/P3] | Cycle Mode | Cycle dCalmar (T / M) | Cycle Sub [P1/P2/P3] | Joint |",
        "|---:|---|---|---:|---|---|---|---:|---|---|---:|",
    ]
    for i, r in enumerate(merged, 1):
        v5_sub = f"{fmt(r['p1_mode_dcalmar'])}/{fmt(r['p2_mode_dcalmar'])}/{fmt(r['p3_mode_dcalmar'])}"
        cy_sub = f"{fmt(r['cy_p1_dcalmar'])}/{fmt(r['cy_p2_dcalmar'])}/{fmt(r['cy_p3_dcalmar'])}"
        v5_flag = " *" if r["v5_all_sub_nonneg"] else ""
        cy_flag = " *" if r["cy_all_sub_nonneg"] else ""
        lines.append(
            f"| {i} | `{r['id']}` | {r['group']} | {r['stress_pct']:.2f}% | "
            f"{r['v5_best_mode']} | {fmt(r['v5_best_dcalmar'])}{v5_flag} ({r['v5_best_dcagr']:+.2f}%/{r['v5_best_ddd']:+.2f}%) | "
            f"{v5_sub} | {r['cy_best_mode']} | {fmt(r['cy_avg_dcalmar'])}{cy_flag} ({fmt(r['cy_trend_dcalmar'])}/{fmt(r['cy_mom_dcalmar'])}) | "
            f"{cy_sub} | {fmt(r['joint_score'])} |"
        )

    lines += [
        "",
        "`*` indicates all three subperiods (`P1: 2007-2015`, `P2: 2016-2021`, `P3: 2022-2026`) are non-negative (`>= 0`) under the selected mode.",
        "",
        "## Key Group Averages",
        "",
        "| Group | Count | Avg V5 Best dCalmar | V5 All-Sub NonNeg | Avg Cycle Best dCalmar | Cycle All-Sub NonNeg |",
        "|---|---:|---:|---:|---:|---:|",
    ]
    for grp in sorted({r["group"] for r in merged}):
        g = [r for r in merged if r["group"] == grp]
        avg_v5 = sum(r["v5_best_dcalmar"] for r in g) / len(g)
        avg_cy = sum(r["cy_avg_dcalmar"] for r in g) / len(g)
        v5_ok = sum(1 for r in g if r["v5_all_sub_nonneg"])
        cy_ok = sum(1 for r in g if r["cy_all_sub_nonneg"])
        lines.append(f"| {grp} | {len(g)} | {fmt(avg_v5)} | {v5_ok}/{len(g)} | {fmt(avg_cy)} | {cy_ok}/{len(g)} |")

    (OUT_DIR / "RESULTS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("Wrote output/RESULTS.md")
    for grp in sorted({r["group"] for r in merged}):
        g = [r for r in merged if r["group"] == grp]
        print(f"  {grp:22s}: n={len(g):2d}, avgV5={sum(r['v5_best_dcalmar'] for r in g)/len(g):+.3f}, avgCy={sum(r['cy_avg_dcalmar'] for r in g)/len(g):+.3f}")


if __name__ == "__main__":
    main()
