"""Fetch free daily institutional-desk indicator series for strictly causal
Nikkei 225 backtesting (V5-Opt Trend Analysis & Cycle Validation v18):

1. Cboe official CSV (with Yahoo fallback):
   - VIX9D (9-day S&P 500 implied volatility)
   - COR1M (1-month S&P 500 implied correlation)
   - COR3M (3-month S&P 500 implied correlation)
   - VXN   (Nasdaq-100 30-day implied volatility)
   - RVX   (Russell 2000 30-day implied volatility)
2. Yahoo Finance daily:
   - ^MOVE (ICE BofA US Treasury Option Volatility Estimate)
   - ^SOX  (PHLX Semiconductor Index)
   - 1306.T (TOPIX ETF, for Nikkei/TOPIX NT Ratio)
   - RSP, SPY (Equal-Weight vs Cap-Weight breadth)
   - SPHB, SPLV (High-Beta vs Low-Vol crowding)

Raw files are saved under data/raw/ and logged with SHA-256 in data/source_registry.jsonl.
"""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import pandas as pd
import requests
import yfinance as yf

ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "data" / "raw"
PROC_DIR = ROOT / "data" / "processed"
RAW_DIR.mkdir(parents=True, exist_ok=True)
PROC_DIR.mkdir(parents=True, exist_ok=True)
REGISTRY = ROOT / "data" / "source_registry.jsonl"

CBOE_FEEDS: dict[str, tuple[str, str]] = {
    # key: (cboe_symbol, yahoo_fallback)
    "vix9d": ("VIX9D", "^VIX9D"),
    "cor1m": ("COR1M", "^COR1M"),
    "cor3m": ("COR3M", "^COR3M"),
    "vxn": ("VXN", "^VXN"),
    "rvx": ("RVX", "^RVX"),
}

YAHOO_FEEDS: dict[str, tuple[str, bool]] = {
    "move": ("^MOVE", False),
    "sox": ("^SOX", False),
    "topix_etf": ("1306.T", True),
    "rsp": ("RSP", True),
    "spy": ("SPY", True),
    "sphb": ("SPHB", True),
    "splv": ("SPLV", True),
}


def log_reg(entry: dict) -> None:
    with REGISTRY.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry) + "\n")


def parse_cboe_date(raw: str) -> str | None:
    s = raw.strip()
    if "/" in s:
        parts = s.split("/")
        if len(parts) == 3:
            return f"{parts[2]}-{parts[0].zfill(2)}-{parts[1].zfill(2)}"
    if "-" in s and len(s) == 10:
        return s
    return None


def fetch_cboe(key: str, sym: str) -> list[dict[str, object]]:
    url = f"https://cdn.cboe.com/api/global/us_indices/daily_prices/{sym}_History.csv"
    out_path = RAW_DIR / f"cboe_{key}.csv"
    try:
        resp = requests.get(url, timeout=20)
        resp.raise_for_status()
        out_path.write_bytes(resp.content)
        sha = hashlib.sha256(resp.content).hexdigest()
        lines = [ln.strip() for ln in resp.text.splitlines() if ln.strip()]
        if len(lines) < 10:
            raise ValueError("Too few lines")
        header = [h.strip().upper() for h in lines[0].split(",")]
        # Prefer CLOSE, else last numeric column
        col_idx = header.index("CLOSE") if "CLOSE" in header else len(header) - 1
        rows_map: dict[str, float] = {}
        for ln in lines[1:]:
            parts = ln.split(",")
            if len(parts) <= col_idx:
                continue
            d = parse_cboe_date(parts[0])
            if not d:
                continue
            try:
                v = float(parts[col_idx])
            except ValueError:
                continue
            if v > 0:
                rows_map[d] = v
        rows = [{"date": d, "value": rows_map[d]} for d in sorted(rows_map)]
        if not rows:
            raise ValueError("No valid numeric rows")
        log_reg(
            {
                "source": "Cboe CSV",
                "key": key,
                "symbol": sym,
                "url": url,
                "accessed_at_utc": datetime.now(timezone.utc).isoformat(),
                "rows": len(rows),
                "start": rows[0]["date"],
                "end": rows[-1]["date"],
                "sha256": sha,
                "path": str(out_path.relative_to(ROOT)).replace("\\", "/"),
            }
        )
        print(f"[OK] Cboe  {key:10s} ({sym:6s}): {len(rows):5d} rows ({rows[0]['date']} .. {rows[-1]['date']})")
        return rows
    except Exception as exc:
        print(f"[WARN] Cboe {key} ({sym}) failed: {exc}")
        return []


def fetch_yahoo(key: str, symbol: str, use_adj: bool) -> list[dict[str, object]]:
    out_path = RAW_DIR / f"yahoo_{key}.csv"
    try:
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
        s = s[s > 0]
        rows = [{"date": str(d), "value": float(v)} for d, v in s.items()]
        log_reg(
            {
                "source": "yfinance",
                "key": key,
                "symbol": symbol,
                "url": f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}",
                "accessed_at_utc": datetime.now(timezone.utc).isoformat(),
                "rows": len(rows),
                "start": rows[0]["date"],
                "end": rows[-1]["date"],
                "sha256": sha,
                "path": str(out_path.relative_to(ROOT)).replace("\\", "/"),
            }
        )
        print(f"[OK] Yahoo {key:10s} ({symbol:6s}): {len(rows):5d} rows ({rows[0]['date']} .. {rows[-1]['date']})")
        return rows
    except Exception as exc:
        print(f"[WARN] Yahoo {key} ({symbol}) failed: {exc}")
        return []


def ratio_series(num: list[dict[str, object]], den: list[dict[str, object]]) -> list[dict[str, object]]:
    dmap = {str(r["date"]): float(r["value"]) for r in den if float(r["value"]) > 0}
    out = []
    for r in num:
        d = str(r["date"])
        if d in dmap:
            out.append({"date": d, "value": float(r["value"]) / dmap[d]})
    return out


def main() -> None:
    data: dict[str, list[dict[str, object]]] = {}
    for key, (csym, ysym) in CBOE_FEEDS.items():
        rows = fetch_cboe(key, csym)
        if not rows:
            rows = fetch_yahoo(key, ysym, use_adj=False)
        data[key] = rows

    for key, (ysym, use_adj) in YAHOO_FEEDS.items():
        data[key] = fetch_yahoo(key, ysym, use_adj=use_adj)

    data["rsp_spy"] = ratio_series(data["rsp"], data["spy"])
    data["sphb_splv"] = ratio_series(data["sphb"], data["splv"])

    out_file = PROC_DIR / "pro_indicators.json"
    out_file.write_text(json.dumps(data), encoding="utf-8")
    print(f"Wrote {out_file} with keys: {list(data.keys())}")


if __name__ == "__main__":
    main()
