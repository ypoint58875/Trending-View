"""Fetch public, no-key daily series for the 4-pillar Nikkei 225 study:
1. Derivatives proxies: ^VIX3M (VIX term structure), ^SKEW (options tail skew)
2. Credit derivatives proxy (pure credit spreads): FRED ICE BofA OAS
   - BAMLH0A0HYM2 (US High Yield OAS)
   - BAMLC0A0CM   (US Investment Grade Corporate OAS)
   - BAMLH0A3HYC  (US CCC & Lower High Yield OAS)
3. Corporate bond ETFs: LQD (IG corporate), HYG (HY corporate), IEF (7-10Y Treasury)
4. US Dollar: reuses verified DX-Y.NYB and JPY=X from nikkei-100-indicators

All raw downloads are saved under data/raw/ and logged with UTC timestamp,
endpoint URL, date range, row count, and SHA-256 hash in data/source_registry.jsonl.
"""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import time
import urllib.request

import pandas as pd
import yfinance as yf

ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "data" / "raw"
REGISTRY = ROOT / "data" / "source_registry.jsonl"

YAHOO_TICKERS = {
    "vix3m": "^VIX3M",
    "skew": "^SKEW",
    "vvix": "^VVIX",
    "lqd": "LQD",
    "hyg": "HYG",
    "ief": "IEF",
    "shy": "SHY",
    "emb": "EMB",
}

FRED_SERIES: dict[str, str] = {}


def log_registry(entry: dict) -> None:
    with REGISTRY.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry) + "\n")


def fetch_yahoo(key: str, symbol: str) -> dict | None:
    out_path = RAW_DIR / f"{key}.csv"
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
        print(f"[WARN] Yahoo {key} ({symbol}): empty")
        return None
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [c[0] for c in df.columns]
    df.index = pd.to_datetime(df.index).strftime("%Y-%m-%d")
    df.index.name = "Date"
    df.to_csv(out_path)
    sha = hashlib.sha256(out_path.read_bytes()).hexdigest()
    entry = {
        "source": "yahoo",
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
    log_registry(entry)
    print(f"[OK] Yahoo {key:8s} ({symbol:8s}): {len(df):5d} rows ({entry['start']} .. {entry['end']})")
    return entry


def fetch_fred(key: str, series_id: str) -> dict | None:
    out_path = RAW_DIR / f"{key}.csv"
    url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={series_id}&cosd=1999-01-01"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "QuantScope/1.0 research-credit-dollar-derivatives"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        raw_bytes = resp.read()
    out_path.write_bytes(raw_bytes)
    df = pd.read_csv(out_path)
    date_col = df.columns[0]
    val_col = df.columns[1]
    df[val_col] = pd.to_numeric(df[val_col], errors="coerce")
    valid = df.dropna(subset=[val_col])
    sha = hashlib.sha256(raw_bytes).hexdigest()
    entry = {
        "source": "fred",
        "key": key,
        "symbol": series_id,
        "url": url,
        "accessed_at_utc": datetime.now(timezone.utc).isoformat(),
        "rows": int(len(valid)),
        "start": str(valid[date_col].iloc[0]),
        "end": str(valid[date_col].iloc[-1]),
        "sha256": sha,
        "path": str(out_path.relative_to(ROOT)),
    }
    log_registry(entry)
    print(f"[OK] FRED  {key:8s} ({series_id:12s}): {len(valid):5d} rows ({entry['start']} .. {entry['end']})")
    return entry


def main() -> None:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    REGISTRY.parent.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, dict] = {}

    for key, symbol in YAHOO_TICKERS.items():
        try:
            res = fetch_yahoo(key, symbol)
            if res:
                manifest[key] = res
        except Exception as exc:
            print(f"[ERR] Yahoo {key} ({symbol}): {exc}")
        time.sleep(0.2)

    for key, series_id in FRED_SERIES.items():
        try:
            res = fetch_fred(key, series_id)
            if res:
                manifest[key] = res
        except Exception as exc:
            print(f"[ERR] FRED {key} ({series_id}): {exc}")
        time.sleep(0.2)

    (ROOT / "data" / "manifest.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8"
    )
    print(f"Done. Saved {len(manifest)}/{len(YAHOO_TICKERS) + len(FRED_SERIES)} series.")


if __name__ == "__main__":
    main()
