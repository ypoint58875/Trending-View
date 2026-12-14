"""Subperiod (2007/2009-2015 vs 2016-2026) and HYG/IEF orthogonality study
for jp_nt_ratio_* and xasset_copper_gold_up on Trend Analysis (V5-Opt).
"""
from __future__ import annotations

import json
from pathlib import Path
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from compute_and_backtest_trend import simulate_v5_opt

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
OUT_DIR = ROOT / "output"

TARGETS = [
    "xasset_copper_gold_up",
    "jp_nt_ratio_above_sma20",
    "jp_nt_ratio_above_sma60",
    "jp_nt_ratio_roc20_pos",
    "jp_nt_ratio_not_extreme",
]


def main() -> None:
    raw = json.loads((DATA_DIR / "nikkei_baseline.json").read_text(encoding="utf-8"))
    masks_data = json.loads((DATA_DIR / "indicator_masks.json").read_text(encoding="utf-8"))
    trend_res = json.loads((OUT_DIR / "trend_results_100.json").read_text(encoding="utf-8"))
    start_by_id = {r["id"]: r["start_date"] for r in trend_res["results"]}

    bars_df = pd.DataFrame(raw["bars"]).set_index("time")
    dates = bars_df.index.tolist()
    opens = bars_df["open"].to_numpy(dtype=float)
    closes = bars_df["close"].to_numpy(dtype=float)
    v5_targets = pd.DataFrame(raw["v5Opt"]).set_index("time")["target"].fillna(0).to_numpy(dtype=float)
    fwd20 = (bars_df["close"].shift(-20) / bars_df["close"] - 1.0) * 100.0

    hyg_mask = np.array(masks_data["masks"]["vol_credit_hyg_ief_sma63"], dtype=bool)
    p2_start = next(i for i, d in enumerate(dates) if d >= "2016-01-01")

    subperiod_rows = []
    ortho_rows = []

    for tid in TARGETS:
        s_date = start_by_id[tid]
        m_start = dates.index(s_date)
        mask = np.array(masks_data["masks"][tid], dtype=bool)

        # Subperiod 1: m_start .. p2_start - 1 (2007/2009 .. 2015)
        # Subperiod 2: p2_start .. end (2016 .. 2026)
        for label, s_idx, e_idx in [
            ("P1_2007_2015", m_start, p2_start),
            ("P2_2016_2026", p2_start, len(dates)),
        ]:
            sub_o = opens[:e_idx]
            sub_c = closes[:e_idx]
            sub_v5 = v5_targets[:e_idx]
            sub_t1 = np.copy(sub_v5)
            for i in range(s_idx, e_idx):
                if not mask[i]:
                    sub_t1[i] = min(sub_t1[i], 40.0)

            base_m = simulate_v5_opt(sub_o, sub_c, sub_v5, s_idx, fee_bp=5.0)
            cap40_m = simulate_v5_opt(sub_o, sub_c, sub_t1, s_idx, fee_bp=5.0)

            # 20d fwd spread in subperiod
            idx_slice = slice(s_idx, e_idx)
            f20 = fwd20.iloc[idx_slice]
            m_sl = pd.Series(mask[idx_slice], index=f20.index)
            valid = f20.notna()
            b_mean = float(f20[valid & m_sl].mean()) if (valid & m_sl).sum() > 5 else 0.0
            r_mean = float(f20[valid & (~m_sl)].mean()) if (valid & (~m_sl)).sum() > 5 else 0.0

            subperiod_rows.append({
                "id": tid,
                "period": label,
                "start": dates[s_idx],
                "end": dates[e_idx - 1],
                "pass_pct": round(100.0 * float(mask[idx_slice].mean()), 1),
                "base_cagr": base_m["cagr_pct"],
                "base_dd": base_m["max_dd_pct"],
                "base_calmar": base_m["calmar"],
                "cap40_cagr": cap40_m["cagr_pct"],
                "cap40_dd": cap40_m["max_dd_pct"],
                "cap40_calmar": cap40_m["calmar"],
                "dcalmar": round(cap40_m["calmar"] - base_m["calmar"], 3),
                "dcagr": round(cap40_m["cagr_pct"] - base_m["cagr_pct"], 2),
                "ddd": round(cap40_m["max_dd_pct"] - base_m["max_dd_pct"], 2),
                "fwd20_spread": round(b_mean - r_mean, 3),
            })

        # Orthogonality vs HYG/IEF over [m_start .. end]
        sl = slice(m_start, len(dates))
        x = mask[sl]
        h = hyg_mask[sl]
        f20_full = fwd20.iloc[sl].to_numpy()
        valid_f = ~np.isnan(f20_full)

        agree = float((x == h).mean()) * 100.0
        # Phi correlation between risk-off states (~x and ~h)
        xr = (~x).astype(float)
        hr = (~h).astype(float)
        phi = float(np.corrcoef(xr, hr)[0, 1]) if xr.std() > 0 and hr.std() > 0 else 0.0
        both_off = int((xr * hr).sum())
        either_off = int(((xr + hr) > 0).sum())
        jaccard_off = 100.0 * both_off / max(either_off, 1)

        # Conditional 20d spread INSIDE HYG/IEF == True (credit healthy)
        h_true = valid_f & h
        sp_in_hyg_ok = (
            float(f20_full[h_true & x].mean()) - float(f20_full[h_true & (~x)].mean())
            if (h_true & x).sum() > 10 and (h_true & (~x)).sum() > 10
            else float("nan")
        )
        # Conditional 20d spread INSIDE HYG/IEF == False (credit stressed)
        h_false = valid_f & (~h)
        sp_in_hyg_bad = (
            float(f20_full[h_false & x].mean()) - float(f20_full[h_false & (~x)].mean())
            if (h_false & x).sum() > 10 and (h_false & (~x)).sum() > 10
            else float("nan")
        )

        # Orthogonal V5-Opt test: apply indicator Cap-40 ONLY when HYG/IEF == True
        ortho_t1 = np.copy(v5_targets)
        for i in range(m_start, len(dates)):
            if hyg_mask[i] and (not mask[i]):
                ortho_t1[i] = min(ortho_t1[i], 40.0)
        base_full = simulate_v5_opt(opens, closes, v5_targets, m_start, fee_bp=5.0)
        ortho_m = simulate_v5_opt(opens, closes, ortho_t1, m_start, fee_bp=5.0)

        ortho_rows.append({
            "id": tid,
            "start": s_date,
            "agree_pct": round(agree, 1),
            "riskoff_phi": round(phi, 3),
            "riskoff_jaccard_pct": round(jaccard_off, 1),
            "spread_when_hyg_ok": round(sp_in_hyg_ok, 3) if not np.isnan(sp_in_hyg_ok) else None,
            "spread_when_hyg_bad": round(sp_in_hyg_bad, 3) if not np.isnan(sp_in_hyg_bad) else None,
            "base_calmar": base_full["calmar"],
            "ortho_cap40_calmar": ortho_m["calmar"],
            "ortho_dcalmar": round(ortho_m["calmar"] - base_full["calmar"], 3),
            "ortho_cagr": ortho_m["cagr_pct"],
            "ortho_dd": ortho_m["max_dd_pct"],
        })

    (OUT_DIR / "subperiod_ortho_v5.json").write_text(
        json.dumps({"subperiods": subperiod_rows, "orthogonality": ortho_rows}, indent=2),
        encoding="utf-8",
    )

    print("=== V5-OPT SUBPERIOD SPLIT (2007/2009-2015 vs 2016-2026) ===")
    print(pd.DataFrame(subperiod_rows).to_string(index=False))
    print("\n=== ORTHOGONALITY VS HYG/IEF (SMA63) ===")
    print(pd.DataFrame(ortho_rows).to_string(index=False))


if __name__ == "__main__":
    main()
