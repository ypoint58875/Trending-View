"""Fetch external cross-asset, FX, breadth, and macro daily series from Yahoo Finance
for the 100-indicator Nikkei 225 X-KOL provenance & backtest study.

Logs every fetched ticker to data/source_registry.jsonl with UTC access time,
endpoint, date range, row count, and SHA256 hash.
"""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import time

import pandas as pd
import yfinance as yf

ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "data" / "raw_factors"
REGISTRY = ROOT / "data" / "source_registry.jsonl"

TICKERS = {
    "usdjpy": "JPY=X",
    "eurjpy": "EURJPY=X",
    "audjpy": "AUDJPY=X",
    "dxy": "DX-Y.NYB",
    "topix_etf": "1306.T",
    "ewj": "EWJ",
    "dxj": "DXJ",
    "sox": "^SOX",
    "ndx": "^NDX",
    "spx": "^GSPC",
    "kospi": "^KS11",
    "hsi": "^HSI",
    "us10y": "^TNX",
    "us5y": "^FVX",
    "us3m": "^IRX",
    "copper": "HG=F",
    "oil": "CL=F",
    "gold": "GC=F",
    "move": "^MOVE",
    "tlt": "TLT",
}


def main() -> None:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    REGISTRY.parent.mkdir(parents=True, exist_ok=True)
    summary: dict[str, dict] = {}

    for key, symbol in TICKERS.items():
        out_path = RAW_DIR / f"{key}.csv"
        try:
            df = yf.download(
                symbol,
                start="1999-01-01",
                end="2026-11-24",
                interval="1d",
                auto_adjust=False,
                progress=False,
                threads=False,
            )
            if df is None or df.empty:
                print(f"[WARN] {key} ({symbol}): empty")
                continue
            if isinstance(df.columns, pd.MultiIndex):
                df.columns = [c[0] for c in df.columns]
            df.index = pd.to_datetime(df.index).strftime("%Y-%m-%d")
            df.index.name = "Date"
            df.to_csv(out_path)
            raw_bytes = out_path.read_bytes()
            sha = hashlib.sha256(raw_bytes).hexdigest()
            entry = {
                "key": key,
                "symbol": symbol,
                "url": f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}",
                "accessed_at_utc": datetime.now(timezone.utc).isoformat(),
                "rows": int(len(df)),
                "start": str(df.index[0]),
                "end": str(df.index[-1]),
                "sha256": sha,
                "path": str(out_path.relative_to(ROOT)),
            }
            with REGISTRY.open("a", encoding="utf-8") as fh:
                fh.write(json.dumps(entry) + "\n")
            summary[key] = entry
            print(f"[OK] {key:10s} ({symbol:8s}): {len(df):5d} rows ({entry['start']} .. {entry['end']})")
        except Exception as exc:
            print(f"[ERR] {key} ({symbol}): {exc}")
        time.sleep(0.15)

    (ROOT / "data" / "factors_manifest.json").write_text(
        json.dumps(summary, indent=2), encoding="utf-8"
    )
    print(f"Done. Saved {len(summary)}/{len(TICKERS)} series.")


if __name__ == "__main__":
    main()
