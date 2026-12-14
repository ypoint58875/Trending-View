"""Fetch daily & macro series corresponding to Acutis Capital's Macro Signals Dashboard
for strictly causal Nikkei 225 backtesting (V5-Opt Trend Analysis & Cycle Validation v18).

Series fetched (all free, public, no API key):
1. Defensive / Risk Appetite Ratios (Yahoo Finance, daily):
   - XLU (Utilities Select Sector SPDR)
   - QQQ (Nasdaq-100 ETF)
   - SPY (S&P 500 ETF)
   - TLT (20+ Year US Treasury Bond ETF)
   - HG=F (Copper Futures)
   - GC=F (Gold Futures)
2. Financial Conditions / Rates / FX (Yahoo Finance, daily):
   - ^TNX (US 10Y Treasury Yield)
   - ^IRX (US 13-Week T-Bill Yield)
   - ^FVX (US 5Y Treasury Yield)
   - JPY=X (USD/JPY exchange rate)
   - DX-Y.NYB (US Dollar Index)
3. Slow Macro / Financial Conditions / Liquidity (FRED CSV, optional if reachable):
   - DGS2 (2-Year Treasury Yield, daily)
   - NFCI (Chicago Fed National Financial Conditions Index, weekly)
   - WALCL (Fed Total Assets, weekly — proxy for US/Global Liquidity)

All raw files are backed up under data/raw/ and logged in data/source_registry.jsonl.
"""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import urllib.request

import pandas as pd
import yfinance as yf

ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "data" / "raw"
PROC_DIR = ROOT / "data" / "processed"
RAW_DIR.mkdir(parents=True, exist_ok=True)
PROC_DIR.mkdir(parents=True, exist_ok=True)
REGISTRY = ROOT / "data" / "source_registry.jsonl"

YAHOO_TICKERS: dict[str, tuple[str, bool]] = {
    # key: (symbol, use_adj_close)
    "xlu": ("XLU", True),
    "qqq": ("QQQ", True),
    "spy": ("SPY", True),
    "tlt": ("TLT", True),
    "copper": ("HG=F", False),
    "gold": ("GC=F", False),
    "tnx": ("^TNX", False),
    "irx": ("^IRX", False),
    "fvx": ("^FVX", False),
    "usdjpy": ("JPY=X", False),
    "dxy": ("DX-Y.NYB", False),
}

FRED_SERIES: dict[str, str] = {
    "dgs2": "DGS2",
    "nfci": "NFCI",
    "walcl": "WALCL",
}


def log_registry(entry: dict) -> None:
    with REGISTRY.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry) + "\n")


def fetch_yahoo(key: str, symbol: str, use_adj: bool) -> list[dict[str, object]]:
    out_path = RAW_DIR / f"yahoo_{key}.csv"
    df = yf.download(
        symbol,
        start="2000-01-01",
        interval="1d",
        auto_adjust=False,
        progress=False,
        threads=False,
    )
    if df is None or df.empty:
        print(f"[WARN] Yahoo {key} ({symbol}): empty")
        return []
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [c[0] for c in df.columns]
    df.index = pd.to_datetime(df.index).strftime("%Y-%m-%d")
    df.index.name = "Date"
    df.to_csv(out_path)
    sha = hashlib.sha256(out_path.read_bytes()).hexdigest()
    col = "Adj Close" if (use_adj and "Adj Close" in df.columns) else "Close"
    s = pd.to_numeric(df[col], errors="coerce").dropna()
    s = s[~s.index.duplicated(keep="last")].sort_index()
    # Yields can be <= 0 in edge cases, prices must be > 0
    if key not in ("tnx", "irx", "fvx"):
        s = s[s > 0]
    rows = [{"date": str(d), "value": float(v)} for d, v in s.items()]
    log_registry(
        {
            "source": "yfinance",
            "key": key,
            "symbol": symbol,
            "url": f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}",
            "accessed_at_utc": datetime.now(timezone.utc).isoformat(),
            "rows": len(rows),
            "start": rows[0]["date"] if rows else None,
            "end": rows[-1]["date"] if rows else None,
            "sha256": sha,
            "path": str(out_path.relative_to(ROOT)).replace("\\", "/"),
        }
    )
    print(f"[OK] Yahoo {key:8s} ({symbol:8s}): {len(rows):5d} rows ({rows[0]['date']} .. {rows[-1]['date']})")
    return rows


def fetch_fred(key: str, series_id: str) -> list[dict[str, object]]:
    out_path = RAW_DIR / f"fred_{key}.csv"
    url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={series_id}&cosd=2000-01-01"
    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "QuantScope/1.0 research-acutis-macro"},
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw_bytes = resp.read()
        out_path.write_bytes(raw_bytes)
        df = pd.read_csv(out_path)
        dcol, vcol = df.columns[0], df.columns[1]
        df[vcol] = pd.to_numeric(df[vcol], errors="coerce")
        valid = df.dropna(subset=[vcol]).sort_values(dcol)
        rows = [{"date": str(d), "value": float(v)} for d, v in zip(valid[dcol], valid[vcol])]
        sha = hashlib.sha256(raw_bytes).hexdigest()
        log_registry(
            {
                "source": "FRED",
                "key": key,
                "series_id": series_id,
                "url": url,
                "accessed_at_utc": datetime.now(timezone.utc).isoformat(),
                "rows": len(rows),
                "start": rows[0]["date"] if rows else None,
                "end": rows[-1]["date"] if rows else None,
                "sha256": sha,
                "path": str(out_path.relative_to(ROOT)).replace("\\", "/"),
            }
        )
        print(f"[OK] FRED  {key:8s} ({series_id:8s}): {len(rows):5d} rows ({rows[0]['date']} .. {rows[-1]['date']})")
        return rows
    except Exception as exc:
        print(f"[WARN] FRED {key} ({series_id}) failed: {exc}")
        return []


def ratio_series(num: list[dict[str, object]], den: list[dict[str, object]]) -> list[dict[str, object]]:
    dmap = {str(r["date"]): float(r["value"]) for r in den if float(r["value"]) > 0}
    out = []
    for r in num:
        d = str(r["date"])
        if d in dmap:
            out.append({"date": d, "value": float(r["value"]) / dmap[d]})
    return out


def diff_series(a: list[dict[str, object]], b: list[dict[str, object]]) -> list[dict[str, object]]:
    bmap = {str(r["date"]): float(r["value"]) for r in b}
    out = []
    for r in a:
        d = str(r["date"])
        if d in bmap:
            out.append({"date": d, "value": float(r["value"]) - bmap[d]})
    return out


def main() -> None:
    data: dict[str, list[dict[str, object]]] = {}
    for key, (sym, use_adj) in YAHOO_TICKERS.items():
        data[key] = fetch_yahoo(key, sym, use_adj)
    for key, sid in FRED_SERIES.items():
        data[key] = fetch_fred(key, sid)

    # Derived Acutis-style cross-asset series
    data["xlu_qqq"] = ratio_series(data["xlu"], data["qqq"])
    data["xlu_spy"] = ratio_series(data["xlu"], data["spy"])
    data["copper_gold"] = ratio_series(data["copper"], data["gold"])
    data["curve_10y_3m"] = diff_series(data["tnx"], data["irx"])
    if data["dgs2"]:
        data["curve_10y_2y"] = diff_series(data["tnx"], data["dgs2"])

    out_file = PROC_DIR / "acutis_macro.json"
    out_file.write_text(json.dumps(data), encoding="utf-8")
    print(f"Wrote {out_file} with keys: {list(data.keys())}")


if __name__ == "__main__":
    main()
