"""Fetch full historical JGB 10Y yields (1974-2026) from Japan Ministry of Finance (MOF),
log to source_registry.jsonl, and run 20-year + subperiod + HYG/IEF orthogonality
evaluation on V5-Opt and export masks for Cycle Validation v17.
"""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import io
import json
from pathlib import Path
import sys
import urllib.request

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from compute_and_backtest_trend import align_exact_or_prior, align_prior, simulate_v5_opt

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
RAW_DIR = DATA_DIR / "raw_factors"
OUT_DIR = ROOT / "output"
REGISTRY = DATA_DIR / "source_registry.jsonl"

MOF_URLS = {
    "jgb_all": "https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/historical/jgbcme_all.csv",
    "jgb_cur": "https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/jgbcme.csv",
}


def fetch_mof_csv(key: str, url: str) -> pd.Series:
    req = urllib.request.Request(url, headers={"User-Agent": "QuantScope-Research/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        raw_bytes = resp.read()
    out_path = RAW_DIR / f"{key}.csv"
    out_path.write_bytes(raw_bytes)
    sha = hashlib.sha256(raw_bytes).hexdigest()

    text = raw_bytes.decode("utf-8", errors="replace")
    lines = [ln for ln in text.splitlines() if ln.strip()]
    header_idx = next(i for i, ln in enumerate(lines) if ln.startswith("Date,"))
    df = pd.read_csv(io.StringIO("\n".join(lines[header_idx:])))
    df["Date"] = pd.to_datetime(df["Date"], errors="coerce").dt.strftime("%Y-%m-%d")
    df["10Y"] = pd.to_numeric(df["10Y"], errors="coerce")
    df = df.dropna(subset=["Date", "10Y"])
    s = pd.Series(df["10Y"].to_numpy(), index=df["Date"].tolist()).sort_index()
    s = s[~s.index.duplicated(keep="last")]

    entry = {
        "key": key,
        "symbol": "MOF_JGB_10Y",
        "url": url,
        "accessed_at_utc": datetime.now(timezone.utc).isoformat(),
        "rows": int(len(s)),
        "start": str(s.index[0]),
        "end": str(s.index[-1]),
        "sha256": sha,
        "path": str(out_path.relative_to(ROOT)),
    }
    with REGISTRY.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry) + "\n")
    print(f"[OK] {key}: {len(s)} rows ({entry['start']} .. {entry['end']})")
    return s


def main() -> None:
    s_all = fetch_mof_csv("jgb_all", MOF_URLS["jgb_all"])
    s_cur = fetch_mof_csv("jgb_cur", MOF_URLS["jgb_cur"])
    jgb_merged = pd.concat([s_all, s_cur])
    jgb_merged = jgb_merged[~jgb_merged.index.duplicated(keep="last")].sort_index()
    print(f"Merged MOF JGB 10Y: {len(jgb_merged)} rows ({jgb_merged.index[0]} .. {jgb_merged.index[-1]})")

    raw = json.loads((DATA_DIR / "nikkei_baseline.json").read_text(encoding="utf-8"))
    bars_df = pd.DataFrame(raw["bars"]).set_index("time")
    dates = bars_df.index.tolist()
    opens = bars_df["open"].to_numpy(dtype=float)
    closes = bars_df["close"].to_numpy(dtype=float)
    v5_targets = pd.DataFrame(raw["v5Opt"]).set_index("time")["target"].fillna(0).to_numpy(dtype=float)
    fwd20 = (bars_df["close"].shift(-20) / bars_df["close"] - 1.0) * 100.0

    obs_list = [{"date": d, "value": float(v)} for d, v in jgb_merged.items()]
    jgb10y = align_exact_or_prior(dates, obs_list, field="value", max_stale_days=7)

    credit_s = pd.Series({r["date"]: float(r["value"]) for r in raw["auxiliary"]["credit"]}).sort_index()
    credit = align_prior(dates, credit_s)
    hyg_ok = (credit > credit.rolling(63).mean()).fillna(True).to_numpy(dtype=bool)

    variants = {
        "jgb10y_no_spike_15bp": ((jgb10y - jgb10y.shift(20)) < 0.15).fillna(True),
        "jgb10y_no_spike_20bp": ((jgb10y - jgb10y.shift(20)) < 0.20).fillna(True),
        "jgb10y_below_sma60": (jgb10y < jgb10y.rolling(60).mean()).fillna(True),
    }

    periods = [
        ("FULL_2007_2026", "2007-07-20", "2026-11-17"),
        ("P1_2007_2015", "2007-07-20", "2015-12-31"),
        ("P2_2016_2026", "2016-01-04", "2026-11-17"),
        ("P2a_2016_2020_YCC", "2016-01-04", "2020-12-31"),
        ("P2b_2021_2026_ExitYCC", "2021-01-04", "2026-11-17"),
    ]

    v5_rows = []
    masks_out = {}
    for vid, cond in variants.items():
        mask = cond.to_numpy(dtype=bool)
        masks_out[vid] = mask.tolist()
        for pname, s_d, e_d in periods:
            s_idx = next(i for i, d in enumerate(dates) if d >= s_d)
            e_idx = max(i for i, d in enumerate(dates) if d <= e_d) + 1
            sub_o = opens[:e_idx]
            sub_c = closes[:e_idx]
            sub_v5 = v5_targets[:e_idx]
            sub_t1 = np.copy(sub_v5)
            for i in range(s_idx, e_idx):
                if not mask[i]:
                    sub_t1[i] = min(sub_t1[i], 40.0)
            b_m = simulate_v5_opt(sub_o, sub_c, sub_v5, s_idx, fee_bp=5.0)
            c_m = simulate_v5_opt(sub_o, sub_c, sub_t1, s_idx, fee_bp=5.0)

            f20 = fwd20.iloc[s_idx:e_idx]
            m_sl = pd.Series(mask[s_idx:e_idx], index=f20.index)
            valid = f20.notna()
            sp = (
                float(f20[valid & m_sl].mean()) - float(f20[valid & (~m_sl)].mean())
                if (valid & m_sl).sum() > 5 and (valid & (~m_sl)).sum() > 5
                else 0.0
            )
            v5_rows.append({
                "id": vid,
                "period": pname,
                "pass_pct": round(100.0 * float(mask[s_idx:e_idx].mean()), 1),
                "base_cagr": b_m["cagr_pct"],
                "base_dd": b_m["max_dd_pct"],
                "base_calmar": b_m["calmar"],
                "cap40_cagr": c_m["cagr_pct"],
                "cap40_dd": c_m["max_dd_pct"],
                "cap40_calmar": c_m["calmar"],
                "dCalmar": round(c_m["calmar"] - b_m["calmar"], 3),
                "fwd20_spread": round(sp, 3),
            })

    (DATA_DIR / "jgb_masks.json").write_text(json.dumps({"dates": dates, "masks": masks_out}), encoding="utf-8")
    (OUT_DIR / "jgb_v5_20y.json").write_text(json.dumps(v5_rows, indent=2), encoding="utf-8")
    print("\n=== JGB 10Y 20-YEAR V5-OPT SUBPERIOD RESULTS ===")
    print(pd.DataFrame(v5_rows).to_string(index=False))


if __name__ == "__main__":
    main()
