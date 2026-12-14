"""Read-only inspection of portable_cycle_state in local D1 SQLite to export
the real saved multi-strategy validated cycle account for exact ablation research.
"""
from __future__ import annotations

import json
from pathlib import Path
import sqlite3

DB_PATH = Path(".wrangler/state/v3/d1/miniflare-D1DatabaseObject/faaf2b0445ab934c3aac48ddf0cdfade8f9bac050be98993748742cdd2cb05fb.sqlite")
OUT_PATH = Path("research/nikkei-ablation-audit/data/real_validated_cycle.json")
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)

con = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
cur = con.cursor()
tables = [r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
print("Tables:", tables)
if "portable_cycle_state" in tables:
    cols = [r[1] for r in cur.execute("PRAGMA table_info(portable_cycle_state)").fetchall()]
    print("portable_cycle_state columns:", cols)
    rows = cur.execute("SELECT * FROM portable_cycle_state").fetchall()
    print(f"Rows: {len(rows)}")
    exported = []
    for row in rows:
        rec = dict(zip(cols, row))
        payload_col = "payload" if "payload" in rec else ("value" if "value" in rec else None)
        if payload_col and isinstance(rec[payload_col], str):
            data = json.loads(rec[payload_col])
            key = rec.get("key") or rec.get("id")
            if isinstance(data, dict):
                rep = data.get("report") or {}
                print(
                    f"  key={key} | window={data.get('screeningWindow')} | "
                    f"bars={len((data.get('series') or {}).get('bars') or [])} | "
                    f"snapshots={len(data.get('snapshots') or [])} | "
                    f"start={data.get('startTime')} | "
                    f"eval={rep.get('evaluationStartTime')}..{rep.get('evaluationEndTime')} | "
                    f"updateRet={rep.get('updateReturn')} | "
                    f"model={(data.get('settings') or {}).get('positionOverlay', {}).get('model')}"
                )
            elif isinstance(data, list):
                print(f"  key={key} | list len={len(data)}")
            exported.append({"key": key, "data": data})
    OUT_PATH.write_text(json.dumps(exported), encoding="utf-8")
con.close()
