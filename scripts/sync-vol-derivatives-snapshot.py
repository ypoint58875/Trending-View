"""Sync official Cboe VVIX/VIX3M CSVs and Yahoo SKEW + LQD/IEF series into
data/processed/v5-opt-vol-derivatives.json with raw backups and SHA-256 provenance.
"""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import pandas as pd
import requests
import yfinance as yf

RAW_DIR = Path("data/raw/vol-derivatives")
RAW_DIR.mkdir(parents=True, exist_ok=True)
PROC_PATH = Path("data/processed/v5-opt-vol-derivatives.json")
REG_PATH = Path("data/source_registry.jsonl")


def log_meta(meta: dict) -> None:
    with REG_PATH.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(meta) + "\n")


def fetch_cboe(url: str, raw_file: Path, expected_header: str, col_idx: int) -> tuple[dict, list[dict]]:
    resp = requests.get(url, timeout=20)
    resp.raise_for_status()
    raw_bytes = resp.content
    raw_file.write_bytes(raw_bytes)
    sha = hashlib.sha256(raw_bytes).hexdigest()
    lines = resp.text.strip().splitlines()
    if lines[0].strip() != expected_header:
        raise ValueError(f"Unexpected header {lines[0]!r}")
    rows: dict[str, float] = {}
    for line in lines[1:]:
        parts = line.split(",")
        if len(parts) <= col_idx:
            continue
        mdy = parts[0].strip().split("/")
        if len(mdy) != 3:
            continue
        date = f"{mdy[2]}-{mdy[0].zfill(2)}-{mdy[1].zfill(2)}"
        try:
            val = float(parts[col_idx])
        except ValueError:
            continue
        if val > 0:
            rows[date] = val
    values = [{"date": d, "value": rows[d]} for d in sorted(rows)]
    meta = {
        "source": "Cboe Global Markets official CSV",
        "url": url,
        "start": values[0]["date"],
        "end": values[-1]["date"],
        "rows": len(values),
        "accessedAt": datetime.now(timezone.utc).isoformat(),
        "sha256": sha,
        "rawPath": str(raw_file).replace("\\", "/"),
    }
    log_meta(meta)
    return meta, values


def fetch_yahoo_series(symbol: str, raw_file: Path, use_adj: bool) -> tuple[dict, pd.Series]:
    df = yf.download(symbol, start="2000-01-01", interval="1d", auto_adjust=False, progress=False, threads=False)
    if df is None or df.empty:
        raise ValueError(f"Yahoo returned empty data for {symbol}")
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [c[0] for c in df.columns]
    df.index = pd.to_datetime(df.index).strftime("%Y-%m-%d")
    df.index.name = "Date"
    df.to_csv(raw_file)
    sha = hashlib.sha256(raw_file.read_bytes()).hexdigest()
    col = "Adj Close" if (use_adj and "Adj Close" in df.columns) else "Close"
    s = pd.to_numeric(df[col], errors="coerce").dropna()
    s = s[~s.index.duplicated(keep="last")].sort_index()
    s = s[s > 0]
    meta = {
        "source": "yfinance (Yahoo Finance)",
        "symbol": symbol,
        "url": f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}",
        "start": str(s.index[0]),
        "end": str(s.index[-1]),
        "rows": int(len(s)),
        "accessedAt": datetime.now(timezone.utc).isoformat(),
        "sha256": sha,
        "rawPath": str(raw_file).replace("\\", "/"),
    }
    log_meta(meta)
    return meta, s


def main() -> None:
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    existing = json.loads(PROC_PATH.read_text(encoding="utf-8")) if PROC_PATH.exists() else {}

    if "vvix" in existing and "vix3m" in existing and existing.get("source", {}).get("vvix", {}).get("end", "") >= "2026-12-01":
        vvix_meta, vvix_vals = existing["source"]["vvix"], existing["vvix"]
        vix3m_meta, vix3m_vals = existing["source"]["vix3m"], existing["vix3m"]
    else:
        vvix_meta, vvix_vals = fetch_cboe(
            "https://cdn.cboe.com/api/global/us_indices/daily_prices/VVIX_History.csv",
            RAW_DIR / f"cboe-vvix-{today}.csv", "DATE,VVIX", 1,
        )
        vix3m_meta, vix3m_vals = fetch_cboe(
            "https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX3M_History.csv",
            RAW_DIR / f"cboe-vix3m-{today}.csv", "DATE,OPEN,HIGH,LOW,CLOSE", 4,
        )

    if "skew" in existing and "igCredit" in existing and existing.get("source", {}).get("skew", {}).get("end", "") >= "2026-12-01":
        skew_meta, skew_vals = existing["source"]["skew"], existing["skew"]
        ig_meta, ig_vals = existing["source"]["igCredit"], existing["igCredit"]
    else:
        skew_meta, skew_s = fetch_yahoo_series("^SKEW", RAW_DIR / f"yahoo-skew-{today}.csv", use_adj=False)
        lqd_meta, lqd_s = fetch_yahoo_series("LQD", RAW_DIR / f"yahoo-lqd-{today}.csv", use_adj=True)
        ief_meta, ief_s = fetch_yahoo_series("IEF", RAW_DIR / f"yahoo-ief-{today}.csv", use_adj=True)

        skew_vals = [{"date": str(d), "value": float(v)} for d, v in skew_s.items()]
        ig_ratio = (lqd_s / ief_s).dropna()
        ig_vals = [{"date": str(d), "value": float(v)} for d, v in ig_ratio.items()]
        ig_meta = {
            "source": "yfinance (Yahoo Finance)",
            "tickers": ["LQD", "IEF"],
            "start": ig_vals[0]["date"],
            "end": ig_vals[-1]["date"],
            "rows": len(ig_vals),
            "accessedAt": datetime.now(timezone.utc).isoformat(),
            "sha256": hashlib.sha256(f"{lqd_meta['sha256']}:{ief_meta['sha256']}".encode()).hexdigest(),
        }

    move_meta, move_s = fetch_yahoo_series("^MOVE", RAW_DIR / f"yahoo-move-{today}.csv", use_adj=False)
    move_vals = [{"date": str(d), "value": float(v)} for d, v in move_s.items()]

    combined_sha = hashlib.sha256(
        f"{vvix_meta['sha256']}:{vix3m_meta['sha256']}:{skew_meta['sha256']}:{ig_meta['sha256']}:{move_meta['sha256']}".encode()
    ).hexdigest()
    payload = {
        "source": {
            "vvix": vvix_meta,
            "vix3m": vix3m_meta,
            "skew": skew_meta,
            "igCredit": ig_meta,
            "move": move_meta,
            "sha256": combined_sha,
        },
        "vvix": vvix_vals,
        "vix3m": vix3m_vals,
        "skew": skew_vals,
        "igCredit": ig_vals,
        "move": move_vals,
    }
    PROC_PATH.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"VVIX:     {len(vvix_vals)} rows ({vvix_vals[0]['date']} .. {vvix_vals[-1]['date']})")
    print(f"VIX3M:    {len(vix3m_vals)} rows ({vix3m_vals[0]['date']} .. {vix3m_vals[-1]['date']})")
    print(f"SKEW:     {len(skew_vals)} rows ({skew_vals[0]['date']} .. {skew_vals[-1]['date']})")
    print(f"LQD/IEF:  {len(ig_vals)} rows ({ig_vals[0]['date']} .. {ig_vals[-1]['date']})")
    print(f"MOVE:     {len(move_vals)} rows ({move_vals[0]['date']} .. {move_vals[-1]['date']})")


if __name__ == "__main__":
    main()
