"""Deep Integration & Parameter-Plateau Study for Trend Analysis (V5-Opt).

Tests:
1. 30-point parameter plateau grid for VVIX/SMA(N) >= T (N in [40,50,60,80,100], T in [1.15..1.30])
   using post-hoc block_inc (same architectural hook as sma200-hold in v5-opt-context.ts).
2. Integration hook comparison:
   - Hook A: post-hoc block_inc (parallel to sma200-hold)
   - Hook B: post-hoc block_inc only when VIX >= 18
   - Hook C: post-hoc block_inc only when Close < SMA200 or inside drawdown
   - Hook D: post-hoc cap40 (reduce to 40% on VVIX spike)
   - Hook E: post-hoc cap0 (reduce to 0% on VVIX spike)
   - Hook F: combined VVIX/SMA60 + VIX/VIX3M, VVIX/SMA60 + SKEW, VVIX/SMA60 + 2/4 vote, VVIX/SMA60 + HYG/LQD
3. Yearly & major-crisis attribution for the winning integration hook.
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
OUT_DIR = ROOT / "output"
N100_DIR = REPO / "research" / "nikkei-100-indicators"

sys.path.insert(0, str(N100_DIR))
sys.path.insert(0, str(ROOT))
from compute_and_backtest_trend import align_prior, simulate_v5_opt  # noqa: E402
from study_trend_v5 import load_yahoo_csv, simulate_v5_block_inc  # noqa: E402


def eval_block_inc_subperiods(
    opens: np.ndarray,
    closes: np.ndarray,
    v5_targets: np.ndarray,
    ok_mask: np.ndarray,
    s_idx: int,
    p2_idx: int,
    p3_idx: int,
) -> dict:
    n = len(closes)
    full_b = simulate_v5_opt(opens, closes, v5_targets, s_idx, fee_bp=5.0)
    full_m = simulate_v5_block_inc(opens, closes, v5_targets, ok_mask, s_idx, fee_bp=5.0)

    subs = []
    for a, b in [(s_idx, p2_idx), (p2_idx, p3_idx), (p3_idx, n)]:
        sb = simulate_v5_opt(opens[:b], closes[:b], v5_targets[:b], a, fee_bp=5.0)
        sm = simulate_v5_block_inc(opens[:b], closes[:b], v5_targets[:b], ok_mask[:b], a, fee_bp=5.0)
        subs.append({
            "dcalmar": round(sm["calmar"] - sb["calmar"], 3),
            "dcagr": round(sm["cagr_pct"] - sb["cagr_pct"], 2),
            "ddd": round(sm["max_dd_pct"] - sb["max_dd_pct"], 2),
        })

    stress_pct = round(100.0 * float((~ok_mask[s_idx:]).mean()), 2)
    return {
        "stress_pct": stress_pct,
        "cagr": full_m["cagr_pct"],
        "dd": full_m["max_dd_pct"],
        "calmar": full_m["calmar"],
        "sharpe": full_m["sharpe"],
        "trades": full_m["trades"],
        "dcalmar": round(full_m["calmar"] - full_b["calmar"], 3),
        "dcagr": round(full_m["cagr_pct"] - full_b["cagr_pct"], 2),
        "ddd": round(full_m["max_dd_pct"] - full_b["max_dd_pct"], 2),
        "dtrades": full_m["trades"] - full_b["trades"],
        "p1_dcalmar": subs[0]["dcalmar"],
        "p2_dcalmar": subs[1]["dcalmar"],
        "p3_dcalmar": subs[2]["dcalmar"],
        "all_sub_pos": all(s["dcalmar"] >= 0 for s in subs),
    }


def yearly_attribution(
    dates: list[str],
    opens: np.ndarray,
    closes: np.ndarray,
    v5_targets: np.ndarray,
    ok_mask: np.ndarray,
    s_idx: int,
) -> list[dict]:
    adj = np.copy(v5_targets)
    prev = float(adj[s_idx])
    blocked_dates: list[str] = []
    for t in range(s_idx + 1, len(adj)):
        desired = float(adj[t])
        if not ok_mask[t] and desired > prev:
            blocked_dates.append(dates[t])
            desired = prev
        adj[t] = desired
        prev = desired

    years = sorted({d[:4] for d in dates[s_idx:]})
    rows = []
    for yr in years:
        idxs = [i for i, d in enumerate(dates) if d.startswith(yr) and i >= s_idx]
        if len(idxs) < 20:
            continue
        a, b = idxs[0], idxs[-1] + 1
        sb = simulate_v5_opt(opens[:b], closes[:b], v5_targets[:b], a, fee_bp=5.0)
        sm = simulate_v5_opt(opens[:b], closes[:b], adj[:b], a, fee_bp=5.0)
        blk_cnt = sum(1 for d in blocked_dates if d.startswith(yr))
        rows.append({
            "year": yr,
            "blocked_days": blk_cnt,
            "base_ret": sb["total_return_pct"],
            "new_ret": sm["total_return_pct"],
            "dret": round(sm["total_return_pct"] - sb["total_return_pct"], 2),
            "base_dd": sb["max_dd_pct"],
            "new_dd": sm["max_dd_pct"],
            "ddd": round(sm["max_dd_pct"] - sb["max_dd_pct"], 2),
        })
    return rows


def main() -> None:
    raw = json.loads((N100_DIR / "data" / "nikkei_baseline.json").read_text(encoding="utf-8"))
    bars_df = pd.DataFrame(raw["bars"]).set_index("time")
    dates = bars_df.index.tolist()
    opens = bars_df["open"].to_numpy(dtype=float)
    closes = bars_df["close"].to_numpy(dtype=float)
    v5_targets = pd.DataFrame(raw["v5Opt"]).set_index("time")["target"].fillna(0).to_numpy(dtype=float)

    aux = json.loads((REPO / "data" / "processed" / "trend-auxiliary.json").read_text(encoding="utf-8"))
    vix_s = pd.Series({r["date"]: float(r["value"]) for r in aux["vix"]}).sort_index()
    cred = json.loads((REPO / "data" / "processed" / "v5-opt-credit.json").read_text(encoding="utf-8"))
    hyg_ief_s = pd.Series({r["date"]: float(r["value"]) for r in cred["values"]}).sort_index()

    vvix_s = load_yahoo_csv(RAW_DIR / "vvix.csv", "Close")
    vix3m_s = load_yahoo_csv(RAW_DIR / "vix3m.csv", "Close")
    skew_s = load_yahoo_csv(RAW_DIR / "skew.csv", "Close")
    lqd_s = load_yahoo_csv(RAW_DIR / "lqd.csv", "Adj Close")
    hyg_s = load_yahoo_csv(RAW_DIR / "hyg.csv", "Adj Close")
    ief_s = load_yahoo_csv(RAW_DIR / "ief.csv", "Adj Close")
    dxy_s = load_yahoo_csv(N100_DIR / "data" / "raw_factors" / "dxy.csv", "Close")

    a_vix = align_prior(dates, vix_s)
    a_vvix = align_prior(dates, vvix_s)
    a_vix_term = align_prior(dates, (vix_s / vix3m_s).dropna())
    a_skew = align_prior(dates, skew_s)
    a_hyg_ief = align_prior(dates, hyg_ief_s)
    a_hyg_lqd = align_prior(dates, (hyg_s / lqd_s).dropna())
    a_lqd_ief = align_prior(dates, (lqd_s / ief_s).dropna())
    a_dxy = align_prior(dates, dxy_s)

    s_idx = next(i for i, d in enumerate(dates) if d >= "2007-07-20")
    p2_idx = next(i for i, d in enumerate(dates) if d >= "2016-01-01")
    p3_idx = next(i for i, d in enumerate(dates) if d >= "2022-01-01")

    # 1. Parameter plateau grid for VVIX / SMA(N) >= T
    plateau = []
    for win in [40, 50, 60, 80, 100]:
        ma = a_vvix.rolling(win, min_periods=max(20, win // 2)).mean()
        ratio = a_vvix / ma
        for thresh in [1.15, 1.18, 1.20, 1.22, 1.25, 1.30]:
            ok = (~(ratio >= thresh).fillna(False)).to_numpy(dtype=bool)
            res = eval_block_inc_subperiods(opens, closes, v5_targets, ok, s_idx, p2_idx, p3_idx)
            plateau.append({"win": win, "thresh": thresh, **res})

    # 2. Hook & combination variants around VVIX/SMA60 >= 1.20
    vvix60_stress = (a_vvix / a_vvix.rolling(60, min_periods=30).mean()) >= 1.20
    vix_term_inv = a_vix_term >= 1.00
    skew_high = a_skew >= 145.0
    hyg_lqd_drop = (a_hyg_lqd / a_hyg_lqd.shift(20) - 1.0) <= -0.025
    hyg_ief_drop = (a_hyg_ief / a_hyg_ief.shift(20) - 1.0) <= -0.03
    lqd_ief_drop = (a_lqd_ief / a_lqd_ief.shift(20) - 1.0) <= -0.02
    dxy_spike3 = (a_dxy / a_dxy.shift(20) - 1.0) >= 0.03
    vote_2of4 = (vix_term_inv.astype(int) + hyg_ief_drop.astype(int) + lqd_ief_drop.astype(int) + dxy_spike3.astype(int)) >= 2
    sma200 = pd.Series(closes, index=dates).rolling(200, min_periods=200).mean()

    variants = [
        ("A_vvix60_120_block_inc", vvix60_stress),
        ("B_vvix60_120_and_vix18", vvix60_stress & (a_vix >= 18.0)),
        ("C_vvix60_120_and_below_sma200", vvix60_stress & (pd.Series(closes, index=dates) < sma200)),
        ("D_vvix60_120_or_skew145", vvix60_stress | skew_high),
        ("E_vvix60_120_or_vix_term", vvix60_stress | vix_term_inv),
        ("F_vvix60_120_or_vote2of4", vvix60_stress | vote_2of4),
        ("G_vvix60_120_or_hyg_lqd_drop", vvix60_stress | hyg_lqd_drop),
        ("H_vvix60_120_and_vix_term", vvix60_stress & vix_term_inv),
    ]
    hook_results = []
    for name, stress in variants:
        ok = (~stress.fillna(False)).to_numpy(dtype=bool)
        res = eval_block_inc_subperiods(opens, closes, v5_targets, ok, s_idx, p2_idx, p3_idx)
        hook_results.append({"name": name, **res})

    # 3. Yearly attribution for A_vvix60_120_block_inc
    ok_best = (~vvix60_stress.fillna(False)).to_numpy(dtype=bool)
    yearly = yearly_attribution(dates, opens, closes, v5_targets, ok_best, s_idx)

    payload = {
        "plateau": plateau,
        "hooks": hook_results,
        "yearly": yearly,
    }
    (OUT_DIR / "v5_integration_study.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")

    print("=== VVIX/SMA(N) >= T Parameter Plateau (block_inc) ===")
    pos_all = sum(1 for r in plateau if r["all_sub_pos"])
    pos_full = sum(1 for r in plateau if r["dcalmar"] > 0)
    print(f"Positive full-sample: {pos_full}/30 | Positive ALL 3 subperiods: {pos_all}/30")
    for win in [40, 50, 60, 80, 100]:
        row_str = f"  N={win:3d}: " + " | ".join(
            f"T={r['thresh']:.2f}:{r['dcalmar']:+.3f}{'*' if r['all_sub_pos'] else ' '}"
            for r in plateau if r["win"] == win
        )
        print(row_str)

    print("\n=== Integration Hook & Combo Comparison ===")
    for r in hook_results:
        print(
            f"  {r['name']:30s} | st={r['stress_pct']:5.2f}% | dCalmar={r['dcalmar']:+.3f} "
            f"(dCAGR={r['dcagr']:+.2f}%, dDD={r['ddd']:+.2f}%, dTr={r['dtrades']:+d}) | "
            f"sub=[{r['p1_dcalmar']:+.3f}, {r['p2_dcalmar']:+.3f}, {r['p3_dcalmar']:+.3f}]"
        )

    print("\n=== Yearly Attribution for VVIX/SMA60 >= 1.20 (block_inc, years with diffs) ===")
    for y in yearly:
        if y["blocked_days"] > 0 or abs(y["dret"]) > 0.01 or abs(y["ddd"]) > 0.01:
            print(
                f"  {y['year']}: blocked={y['blocked_days']:2d}d | "
                f"ret {y['base_ret']:+6.2f}% -> {y['new_ret']:+6.2f}% ({y['dret']:+6.2f}%) | "
                f"DD {y['base_dd']:6.2f}% -> {y['new_dd']:6.2f}% ({y['ddd']:+5.2f}%)"
            )


if __name__ == "__main__":
    main()
