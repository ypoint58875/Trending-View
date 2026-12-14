"""4-Pillar Single & Joint Confluence Study for Nikkei 225:
1. Derivatives proxies (VIX/VIX3M term structure, VVIX, SKEW, MOVE)
2. Credit / Corporate Bond proxies (HYG/IEF, HYG/SHY, HYG/LQD, LQD/IEF, EMB/IEF)
3. US Dollar price (DXY, USD/JPY)

Evaluates every single-pillar and joint multi-pillar rule strictly causally
(obs_date < nikkei_date, max 10d stale) on:
- Trend Analysis (V5-Opt) across 3 integration modes:
    * cap40: cap target at 40% when stress fires
    * cap0: cap target at 0% when stress fires
    * block_inc: do not liquidate existing holdings; only block increases/recoveries
- Subperiods: Full (2007-07-20..2026-11-17), P1 (2007-2015), P2 (2016-2021), P3 (2022-2026)
- Exports boolean masks to data/processed/masks.json for exact Cycle Validation v17 replay.
"""
from __future__ import annotations

import json
from pathlib import Path
import sys

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent.parent
RAW_DIR = ROOT / "data" / "raw"
PROC_DIR = ROOT / "data" / "processed"
OUT_DIR = ROOT / "output"
PROC_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

N100_DIR = REPO / "research" / "nikkei-100-indicators"
sys.path.insert(0, str(N100_DIR))
from compute_and_backtest_trend import align_prior, simulate_v5_opt  # noqa: E402


def load_yahoo_csv(path: Path, col: str = "Adj Close") -> pd.Series:
    df = pd.read_csv(path, index_col=0)
    df.index = df.index.astype(str)
    use_col = col if col in df.columns else "Close"
    s = pd.to_numeric(df[use_col], errors="coerce").dropna()
    return s[~s.index.duplicated(keep="last")].sort_index()


def simulate_v5_block_inc(
    opens: np.ndarray,
    closes: np.ndarray,
    v5_targets: np.ndarray,
    ok_mask: np.ndarray,
    start_idx: int,
    fee_bp: float = 5.0,
) -> dict:
    """When ok_mask[t] is False, block any target increase above previous target (allow holds & reductions)."""
    adj = np.copy(v5_targets)
    prev = float(adj[start_idx])
    for t in range(start_idx + 1, len(adj)):
        desired = float(adj[t])
        if not ok_mask[t] and desired > prev:
            desired = prev
        adj[t] = desired
        prev = desired
    return simulate_v5_opt(opens, closes, adj, start_idx, fee_bp=fee_bp)


def eval_v5_modes(
    opens: np.ndarray,
    closes: np.ndarray,
    v5_targets: np.ndarray,
    ok_mask: np.ndarray,
    s_idx: int,
    e_idx: int,
) -> dict:
    sub_o = opens[:e_idx]
    sub_c = closes[:e_idx]
    sub_v5 = v5_targets[:e_idx]
    sub_m = ok_mask[:e_idx]

    base = simulate_v5_opt(sub_o, sub_c, sub_v5, s_idx, fee_bp=5.0)

    t40 = np.copy(sub_v5)
    t0 = np.copy(sub_v5)
    for i in range(s_idx, e_idx):
        if not sub_m[i]:
            t40[i] = min(t40[i], 40.0)
            t0[i] = 0.0

    m40 = simulate_v5_opt(sub_o, sub_c, t40, s_idx, fee_bp=5.0)
    m0 = simulate_v5_opt(sub_o, sub_c, t0, s_idx, fee_bp=5.0)
    m_blk = simulate_v5_block_inc(sub_o, sub_c, sub_v5, sub_m, s_idx, fee_bp=5.0)

    best_mode, best_m = max(
        [("cap40", m40), ("cap0", m0), ("block_inc", m_blk)],
        key=lambda kv: kv[1]["calmar"],
    )
    return {
        "base": base,
        "cap40": m40,
        "cap0": m0,
        "block_inc": m_blk,
        "best_mode": best_mode,
        "best_dcalmar": round(best_m["calmar"] - base["calmar"], 3),
        "best_dcagr": round(best_m["cagr_pct"] - base["cagr_pct"], 2),
        "best_ddd": round(best_m["max_dd_pct"] - base["max_dd_pct"], 2),
        "cap40_dcalmar": round(m40["calmar"] - base["calmar"], 3),
        "cap0_dcalmar": round(m0["calmar"] - base["calmar"], 3),
        "block_inc_dcalmar": round(m_blk["calmar"] - base["calmar"], 3),
    }


def main() -> None:
    raw = json.loads((N100_DIR / "data" / "nikkei_baseline.json").read_text(encoding="utf-8"))
    bars_df = pd.DataFrame(raw["bars"]).set_index("time")
    dates = bars_df.index.tolist()
    opens = bars_df["open"].to_numpy(dtype=float)
    closes = bars_df["close"].to_numpy(dtype=float)
    v5_targets = pd.DataFrame(raw["v5Opt"]).set_index("time")["target"].fillna(0).to_numpy(dtype=float)
    fwd20 = (bars_df["close"].shift(-20) / bars_df["close"] - 1.0) * 100.0

    # Load production VIX & HYG/IEF snapshots
    aux = json.loads((REPO / "data" / "processed" / "trend-auxiliary.json").read_text(encoding="utf-8"))
    vix_s = pd.Series({r["date"]: float(r["value"]) for r in aux["vix"]}).sort_index()
    cred = json.loads((REPO / "data" / "processed" / "v5-opt-credit.json").read_text(encoding="utf-8"))
    hyg_ief_prod = pd.Series({r["date"]: float(r["value"]) for r in cred["values"]}).sort_index()

    # Load existing DXY, USD/JPY, MOVE from nikkei-100-indicators
    dxy_s = load_yahoo_csv(N100_DIR / "data" / "raw_factors" / "dxy.csv", "Close")
    usdjpy_s = load_yahoo_csv(N100_DIR / "data" / "raw_factors" / "usdjpy.csv", "Close")
    move_s = load_yahoo_csv(N100_DIR / "data" / "raw_factors" / "move.csv", "Close")

    # Load newly fetched Yahoo series
    vix3m_s = load_yahoo_csv(RAW_DIR / "vix3m.csv", "Close")
    skew_s = load_yahoo_csv(RAW_DIR / "skew.csv", "Close")
    vvix_s = load_yahoo_csv(RAW_DIR / "vvix.csv", "Close")
    lqd_s = load_yahoo_csv(RAW_DIR / "lqd.csv", "Adj Close")
    hyg_s = load_yahoo_csv(RAW_DIR / "hyg.csv", "Adj Close")
    ief_s = load_yahoo_csv(RAW_DIR / "ief.csv", "Adj Close")
    shy_s = load_yahoo_csv(RAW_DIR / "shy.csv", "Adj Close")
    emb_s = load_yahoo_csv(RAW_DIR / "emb.csv", "Adj Close")

    # Compute raw ratios on common dates before causal alignment
    vix_term = (vix_s / vix3m_s).dropna()
    hyg_shy = (hyg_s / shy_s).dropna()
    hyg_lqd = (hyg_s / lqd_s).dropna()
    lqd_ief = (lqd_s / ief_s).dropna()
    emb_ief = (emb_s / ief_s).dropna()

    # Strictly causal alignment (obs_date < nikkei_date)
    a_vix = align_prior(dates, vix_s)
    a_vix_term = align_prior(dates, vix_term)
    a_vvix = align_prior(dates, vvix_s)
    a_skew = align_prior(dates, skew_s)
    a_move = align_prior(dates, move_s)

    a_hyg_ief = align_prior(dates, hyg_ief_prod)
    a_hyg_shy = align_prior(dates, hyg_shy)
    a_hyg_lqd = align_prior(dates, hyg_lqd)
    a_lqd_ief = align_prior(dates, lqd_ief)
    a_emb_ief = align_prior(dates, emb_ief)

    a_dxy = align_prior(dates, dxy_s)
    a_usdjpy = align_prior(dates, usdjpy_s)

    # Derived causal features (computed on aligned prior series — strictly causal)
    vix_term_inv = a_vix_term >= 1.0
    vix_term_ext = a_vix_term >= 1.05
    vvix_high = a_vvix >= 115.0
    vvix_spike = (a_vvix / a_vvix.rolling(60, min_periods=30).mean()) >= 1.20
    skew_high = a_skew >= 145.0
    move_spike = (a_move / a_move.shift(20) - 1.0) >= 0.25

    hyg_ief_below63 = a_hyg_ief < a_hyg_ief.rolling(63, min_periods=30).mean()
    hyg_ief_drop3 = (a_hyg_ief / a_hyg_ief.shift(20) - 1.0) <= -0.03
    hyg_ief_drop2 = (a_hyg_ief / a_hyg_ief.shift(20) - 1.0) <= -0.02
    hyg_shy_drop25 = (a_hyg_shy / a_hyg_shy.shift(20) - 1.0) <= -0.025
    hyg_lqd_below63 = a_hyg_lqd < a_hyg_lqd.rolling(63, min_periods=30).mean()
    hyg_lqd_drop25 = (a_hyg_lqd / a_hyg_lqd.shift(20) - 1.0) <= -0.025
    hyg_lqd_drop2 = (a_hyg_lqd / a_hyg_lqd.shift(20) - 1.0) <= -0.02
    lqd_ief_below63 = a_lqd_ief < a_lqd_ief.rolling(63, min_periods=30).mean()
    lqd_ief_drop2 = (a_lqd_ief / a_lqd_ief.shift(20) - 1.0) <= -0.02
    emb_ief_drop3 = (a_emb_ief / a_emb_ief.shift(20) - 1.0) <= -0.03

    dxy_above50 = a_dxy > a_dxy.rolling(50, min_periods=25).mean()
    dxy_spike3 = (a_dxy / a_dxy.shift(20) - 1.0) >= 0.03
    dxy_spike4 = (a_dxy / a_dxy.shift(20) - 1.0) >= 0.04
    yen_surge = (a_usdjpy / a_usdjpy.shift(5) - 1.0) <= -0.025

    # Define catalog: (id, group, name, stress_series, min_start_date)
    # ok_mask = ~stress_series.fillna(False)
    specs: list[tuple[str, str, str, pd.Series, str]] = [
        # --- Single: Derivatives ---
        ("drv_vix_term_calm", "1_Single_Derivatives", "VIX/VIX3M < 1.00 (No Backwardation)", vix_term_inv, "2007-07-20"),
        ("drv_vix_term_extreme", "1_Single_Derivatives", "VIX/VIX3M < 1.05 (No Severe Backwardation)", vix_term_ext, "2007-07-20"),
        ("drv_vvix_calm", "1_Single_Derivatives", "VVIX < 115 (Vol-of-Vol Calm)", vvix_high, "2007-07-20"),
        ("drv_vvix_no_spike", "1_Single_Derivatives", "VVIX / SMA60 < 1.20", vvix_spike, "2007-07-20"),
        ("drv_skew_calm", "1_Single_Derivatives", "Cboe SKEW < 145", skew_high, "2007-07-20"),
        ("drv_move_no_spike", "1_Single_Derivatives", "MOVE 20d ROC < +25%", move_spike, "2007-07-20"),
        # --- Single: Corporate Bonds / Credit ---
        ("bond_hyg_ief_sma63", "2_Single_CorpBond", "HYG/IEF > SMA63 (V5-Opt Credit)", hyg_ief_below63, "2007-07-20"),
        ("bond_hyg_ief_no_drop", "2_Single_CorpBond", "HYG/IEF 20d ROC > -3.0%", hyg_ief_drop3, "2007-07-20"),
        ("bond_hyg_shy_no_drop", "2_Single_CorpBond", "HYG/SHY 20d ROC > -2.5% (Duration-Neutral HY)", hyg_shy_drop25, "2007-07-20"),
        ("bond_hyg_lqd_sma63", "2_Single_CorpBond", "HYG/LQD > SMA63 (Junk vs IG)", hyg_lqd_below63, "2007-07-20"),
        ("bond_hyg_lqd_no_drop", "2_Single_CorpBond", "HYG/LQD 20d ROC > -2.5%", hyg_lqd_drop25, "2007-07-20"),
        ("bond_lqd_ief_sma63", "2_Single_CorpBond", "LQD/IEF > SMA63 (IG Corp Spread)", lqd_ief_below63, "2007-07-20"),
        ("bond_lqd_ief_no_drop", "2_Single_CorpBond", "LQD/IEF 20d ROC > -2.0% (IG Shock)", lqd_ief_drop2, "2007-07-20"),
        ("bond_emb_ief_no_drop", "2_Single_CorpBond", "EMB/IEF 20d ROC > -3.0% (USD EM Credit)", emb_ief_drop3, "2008-02-01"),
        # --- Single: US Dollar ---
        ("usd_dxy_below_sma50", "3_Single_USDollar", "DXY < SMA50", dxy_above50, "2007-07-20"),
        ("usd_dxy_no_spike_3pct", "3_Single_USDollar", "DXY 20d ROC < +3.0%", dxy_spike3, "2007-07-20"),
        ("usd_dxy_no_spike_4pct", "3_Single_USDollar", "DXY 20d ROC < +4.0%", dxy_spike4, "2007-07-20"),
        ("usd_usdjpy_no_yen_surge", "3_Single_USDollar", "USD/JPY 5d ROC > -2.5% (No Carry Unwind)", yen_surge, "2007-07-20"),
        # --- Joint: Multi-Pillar Confluence ---
        ("jnt_dxy3_and_hyg_sma63", "4_Joint_Confluence", "NOT (DXY+3% AND HYG/IEF<SMA63)", dxy_spike3 & hyg_ief_below63, "2007-07-20"),
        ("jnt_dxy3_and_hyg_drop", "4_Joint_Confluence", "NOT (DXY+3% AND HYG/IEF-3%)", dxy_spike3 & hyg_ief_drop3, "2007-07-20"),
        ("jnt_dxy3_and_vix_term", "4_Joint_Confluence", "NOT (DXY+3% AND VIX/VIX3M>=1.0)", dxy_spike3 & vix_term_inv, "2007-07-20"),
        ("jnt_dxy3_credit_vix", "4_Joint_Confluence", "NOT (DXY+3% AND HYG<SMA63 AND VIX/VIX3M>=1)", dxy_spike3 & hyg_ief_below63 & vix_term_inv, "2007-07-20"),
        ("jnt_dxy_sma50_hyg_lqd", "4_Joint_Confluence", "NOT (DXY>SMA50 AND HYG/LQD<SMA63)", dxy_above50 & hyg_lqd_below63, "2007-07-20"),
        ("jnt_yen_and_vix_term", "4_Joint_Confluence", "NOT (YenSurge-2.5% AND VIX/VIX3M>=1.0)", yen_surge & vix_term_inv, "2007-07-20"),
        ("jnt_yen_and_hyg_drop", "4_Joint_Confluence", "NOT (YenSurge-2.5% AND HYG/IEF-2%)", yen_surge & hyg_ief_drop2, "2007-07-20"),
        ("jnt_vix_term_hyg_drop", "4_Joint_Confluence", "NOT (VIX/VIX3M>=1.0 AND HYG/IEF-3%)", vix_term_inv & hyg_ief_drop3, "2007-07-20"),
        ("jnt_vix_term_lqd_drop", "4_Joint_Confluence", "NOT (VIX/VIX3M>=1.0 AND LQD/IEF-2%)", vix_term_inv & lqd_ief_drop2, "2007-07-20"),
        ("jnt_dual_credit_contagion", "4_Joint_Confluence", "NOT (HYG/LQD-2% AND LQD/IEF-2%)", hyg_lqd_drop2 & lqd_ief_drop2, "2007-07-20"),
        ("jnt_vix_term_and_move", "4_Joint_Confluence", "NOT (VIX/VIX3M>=1.0 AND MOVE+25%)", vix_term_inv & move_spike, "2007-07-20"),
        ("jnt_vote_2of4_stress", "4_Joint_Confluence", "Stress Vote < 2/4 (VIXterm, HYG-3%, LQD-2%, DXY+3%)", (vix_term_inv.astype(int) + hyg_ief_drop3.astype(int) + lqd_ief_drop2.astype(int) + dxy_spike3.astype(int)) >= 2, "2007-07-20"),
        ("jnt_vote_3of4_stress", "4_Joint_Confluence", "Stress Vote < 3/4 (VIXterm, HYG-3%, LQD-2%, DXY+3%)", (vix_term_inv.astype(int) + hyg_ief_drop3.astype(int) + lqd_ief_drop2.astype(int) + dxy_spike3.astype(int)) >= 3, "2007-07-20"),
        ("jnt_vote_2of4_with_yen", "4_Joint_Confluence", "Stress Vote < 2/4 (VIXterm, HYG/SHY-2.5%, DXY+3%, Yen-2.5%)", (vix_term_inv.astype(int) + hyg_shy_drop25.astype(int) + dxy_spike3.astype(int) + yen_surge.astype(int)) >= 2, "2007-07-20"),
    ]

    p2_idx = next(i for i, d in enumerate(dates) if d >= "2016-01-01")
    p3_idx = next(i for i, d in enumerate(dates) if d >= "2022-01-01")

    results = []
    exported_masks: dict[str, list[bool]] = {}
    exported_meta: dict[str, dict] = {}

    for sid, group, name, stress, min_start in specs:
        ok_mask = (~stress.fillna(False)).to_numpy(dtype=bool)
        s_idx = next(i for i, d in enumerate(dates) if d >= min_start)
        exported_masks[sid] = ok_mask.tolist()
        exported_meta[sid] = {"group": group, "name": name, "start_date": dates[s_idx]}

        full = eval_v5_modes(opens, closes, v5_targets, ok_mask, s_idx, len(dates))
        p1 = eval_v5_modes(opens, closes, v5_targets, ok_mask, s_idx, p2_idx)
        p2 = eval_v5_modes(opens, closes, v5_targets, ok_mask, p2_idx, p3_idx)
        p3 = eval_v5_modes(opens, closes, v5_targets, ok_mask, p3_idx, len(dates))

        # Trigger frequency & 20d forward spread
        sl = slice(s_idx, len(dates))
        f20 = fwd20.iloc[sl]
        m_sl = pd.Series(ok_mask[sl], index=f20.index)
        valid = f20.notna()
        stress_days = int((~ok_mask[sl]).sum())
        total_days = int(len(dates) - s_idx)
        ok_mean = float(f20[valid & m_sl].mean()) if (valid & m_sl).sum() > 5 else 0.0
        st_mean = float(f20[valid & (~m_sl)].mean()) if (valid & (~m_sl)).sum() > 5 else 0.0

        results.append({
            "id": sid,
            "group": group,
            "name": name,
            "start_date": dates[s_idx],
            "stress_days": stress_days,
            "stress_pct": round(100.0 * stress_days / total_days, 2),
            "fwd20_spread_pct": round(ok_mean - st_mean, 3),
            "v5_base_cagr": full["base"]["cagr_pct"],
            "v5_base_dd": full["base"]["max_dd_pct"],
            "v5_base_calmar": full["base"]["calmar"],
            "v5_best_mode": full["best_mode"],
            "v5_best_dcalmar": full["best_dcalmar"],
            "v5_best_dcagr": full["best_dcagr"],
            "v5_best_ddd": full["best_ddd"],
            "v5_cap40_dcalmar": full["cap40_dcalmar"],
            "v5_cap0_dcalmar": full["cap0_dcalmar"],
            "v5_block_inc_dcalmar": full["block_inc_dcalmar"],
            "p1_2007_2015_dcalmar": p1["best_dcalmar"],
            "p2_2016_2021_dcalmar": p2["best_dcalmar"],
            "p3_2022_2026_dcalmar": p3["best_dcalmar"],
            "p1_mode_dcalmar": round(p1[full["best_mode"]]["calmar"] - p1["base"]["calmar"], 3),
            "p2_mode_dcalmar": round(p2[full["best_mode"]]["calmar"] - p2["base"]["calmar"], 3),
            "p3_mode_dcalmar": round(p3[full["best_mode"]]["calmar"] - p3["base"]["calmar"], 3),
        })

    (PROC_DIR / "masks.json").write_text(
        json.dumps({"dates": dates, "meta": exported_meta, "masks": exported_masks}),
        encoding="utf-8",
    )
    (OUT_DIR / "trend_v5_results.json").write_text(
        json.dumps({"results": results}, indent=2),
        encoding="utf-8",
    )
    print(f"Evaluated {len(results)} single & joint indicators on V5-Opt.")
    for r in sorted(results, key=lambda x: x["v5_best_dcalmar"], reverse=True)[:12]:
        print(
            f"  {r['id']:28s} | {r['group']:20s} | stress={r['stress_pct']:5.2f}% | "
            f"best={r['v5_best_mode']:9s} dCalmar={r['v5_best_dcalmar']:+.3f} "
            f"(dCAGR={r['v5_best_dcagr']:+.2f}%, dDD={r['v5_best_ddd']:+.2f}%) | "
            f"sub=[{r['p1_mode_dcalmar']:+.3f}, {r['p2_mode_dcalmar']:+.3f}, {r['p3_mode_dcalmar']:+.3f}]"
        )


if __name__ == "__main__":
    main()
