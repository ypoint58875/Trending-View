"""Cache the official CFTC yen and Japanese MoF inward-flow observations."""

import argparse
import csv
import hashlib
import io
import json
import re
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

DIR = Path(__file__).resolve().parent / "data"
END = "2026-12-02"
CFTC_API = "https://publicreporting.cftc.gov/resource/gpe5-46if.csv"
MOF_URL = "https://www.mof.go.jp/policy/international_policy/reference/itn_transactions_in_securities/week.csv"
CFTC_PARAMETERS = {
    "cftc_contract_market_code": "097741",
    "$select": "report_date_as_yyyy_mm_dd,open_interest_all,lev_money_positions_long,lev_money_positions_short",
    "$order": "report_date_as_yyyy_mm_dd asc",
    "$limit": 5000,
}


def write(path, raw):
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_bytes(raw)
    temporary.replace(path)


def cached_csv(stem, url, refresh, parameters=None):
    raw_path = DIR / "raw" / (stem + ".csv")
    metadata_path = DIR / (stem + "-source.json")
    if refresh or not raw_path.exists() or not metadata_path.exists():
        with urlopen(Request(url, headers={"User-Agent": "QuantScope/1.0 research"}), timeout=25) as reply:
            raw = reply.read(2_000_001)
        if not raw or len(raw) > 2_000_000:
            raise ValueError(f"Invalid {stem} response size")
        metadata = {"source": stem, "url": url, "parameters": parameters or {},
                    "accessedAt": datetime.now(timezone.utc).isoformat(),
                    "sha256": hashlib.sha256(raw).hexdigest()}
        write(raw_path, raw)
        write(metadata_path, json.dumps(metadata, indent=2).encode())
    raw = raw_path.read_bytes()
    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    if hashlib.sha256(raw).hexdigest() != metadata["sha256"]:
        raise ValueError(f"{stem} snapshot checksum mismatch")
    return raw, metadata


def cot_rows(raw):
    entries = []
    for row in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
        day = row["report_date_as_yyyy_mm_dd"][:10]
        oi = int(row["open_interest_all"])
        if day <= END and oi > 0:
            long = int(row["lev_money_positions_long"])
            short = int(row["lev_money_positions_short"])
            entries.append({"date": day, "netPctOfOi": 100 * (long - short) / oi})
    return entries


def japan_rows(raw):
    rows = list(csv.reader(io.StringIO(raw.decode("cp932"))))
    if rows[11][12].strip() != "Equity and investment fund shares" or rows[13][12:15] != ["Acquisition", "Disposition", "Net"]:
        raise ValueError("Unexpected MoF inward equity column layout")
    entries = []
    for row in rows[14:]:
        if len(row) < 15:
            continue
        label = unicodedata.normalize("NFKC", row[0])
        match = re.fullmatch(r"\s*(\d{4})\.(\d{1,2})\.(\d{1,2})\s*~\s*(?:(\d{4})\.)?(\d{1,2})\.(\d{1,2})\s*", label)
        if not match:
            continue
        year, start_month, _, end_year, end_month, end_day = match.groups()
        year = int(end_year) if end_year else int(year) + (int(end_month) < int(start_month))
        end = date(year, int(end_month), int(end_day)).isoformat()
        buy, sell, net = (int(value.strip().replace(",", "").replace("−", "-")) for value in row[12:15])
        if abs(buy - sell - net) > 1 or min(buy, sell) < 0:
            raise ValueError(f"MoF net flow inconsistent on {end}")
        if end <= END:
            entries.append({"date": end, "net": net, "gross": buy + sell})
    return entries


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", action="store_true")
    args = parser.parse_args()
    (DIR / "raw").mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=2) as pool:
        cftc_job = pool.submit(cached_csv, "cftc-yen", CFTC_API + "?" + urlencode(CFTC_PARAMETERS), args.refresh, CFTC_PARAMETERS)
        mof_job = pool.submit(cached_csv, "mof-inward-equity", MOF_URL, args.refresh)
        (cot_raw, cot_source), (mof_raw, mof_source) = cftc_job.result(), mof_job.result()
    cot, flow = cot_rows(cot_raw), japan_rows(mof_raw)
    for rows, source in ((cot, cot_source), (flow, mof_source)):
        days = [row["date"] for row in rows]
        if len(days) < 950 or days != sorted(set(days)):
            raise ValueError(f"Incomplete or unordered weekly observations for {source['source']}")
        source.update(rows=len(rows), firstDate=days[0], lastDate=days[-1])
    payload = {"sources": [cot_source, mof_source], "cftcYen": cot, "mofInwardEquity": flow}
    write(DIR / "flows.json", json.dumps(payload, indent=2).encode())
    print(json.dumps(payload["sources"], indent=2))


if __name__ == "__main__":
    main()
