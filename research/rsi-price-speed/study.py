"""Causal Nikkei 225 event study of RSI change per unit of price appreciation."""

import argparse
import hashlib
import io
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

import matplotlib
import numpy as np
import pandas as pd

matplotlib.use("Agg")
import matplotlib.pyplot as plt


HERE = Path(__file__).resolve().parent
DEFAULT_HISTORY = HERE.parent / "nikkei-ablation-audit" / "data" / "real_10d_account.json"
OFFICIAL_URL = "https://indexes.nikkei.co.jp/nkave/historical/nikkei_stock_average_daily_en.csv"
HORIZONS = (1, 5, 10, 20)
SPLITS = {
    "development": ("2007-07-20", "2015-12-31"),
    "validation": ("2016-01-01", "2021-12-31"),
    "holdout": ("2022-01-01", "2026-12-02"),
    "full": ("2007-07-20", "2026-12-02"),
}
GROUPS = ("All price rises", "RSI not rising", "Both rise", "Low ratio", "Middle ratio", "High ratio")
CONTROLS = ("price_gain", "rsi_level", "volatility", "trend")


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def atomic_write(path, contents):
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_bytes(contents)
    temporary.replace(path)


def load_prices(history_path, official_path, refresh):
    if refresh or not official_path.exists():
        request = Request(OFFICIAL_URL, headers={"User-Agent": "QuantScope/1.0 research", "Cache-Control": "no-cache"})
        with urlopen(request, timeout=25) as response:
            raw = response.read()
        snapshot = {"url": OFFICIAL_URL, "accessedAt": datetime.now(timezone.utc).isoformat(), "sha256": sha256(raw)}
        atomic_write(official_path, raw)
        atomic_write(official_path.with_suffix(".json"), json.dumps(snapshot, indent=2).encode())
    raw = official_path.read_bytes()
    metadata_path = official_path.with_suffix(".json")
    snapshot = json.loads(metadata_path.read_text()) if metadata_path.exists() else {"url": OFFICIAL_URL}
    assert snapshot.get("sha256", sha256(raw)) == sha256(raw), "Official snapshot checksum changed"
    snapshot["sha256"] = sha256(raw)
    official = pd.read_csv(io.BytesIO(raw), encoding="cp932", usecols=["Date of Data", "Open", "Close"])
    official = official.rename(columns={"Date of Data": "date", "Open": "open", "Close": "close"})
    official = official.loc[official["date"].str.fullmatch(r"\d{4}/\d{2}/\d{2}", na=False)].copy()
    official["date"] = pd.to_datetime(official["date"], format="%Y/%m/%d")
    official = official.set_index("date").sort_index().loc[:SPLITS["full"][1]]
    assert len(official) >= 600 and official.index.is_unique and official.gt(0).all().all()

    history_bytes = history_path.read_bytes()
    history = json.loads(history_bytes)
    rows = history[0]["series"]["bars"] if isinstance(history, list) else history["bars"]
    primary = pd.DataFrame(rows, columns=["time", "open", "close"]).rename(columns={"time": "date"})
    primary["date"] = pd.to_datetime(primary["date"], format="%Y-%m-%d")
    primary = primary.set_index("date").sort_index().loc[:SPLITS["full"][1]]
    assert primary.index.is_unique and primary.gt(0).all().all()
    overlap = primary.index.intersection(official.index)
    discrepancies = primary.loc[overlap].round(2).ne(official.loc[overlap].round(2)).any(axis=1)
    historical = primary.loc[primary.index < official.index[0]]
    prices = pd.concat([historical, official])
    assert prices.index.is_unique and prices.index.is_monotonic_increasing
    snapshot.update({
        "firstDate": str(official.index[0].date()), "lastDate": str(official.index[-1].date()),
        "sessions": len(official), "overlapSessions": len(overlap),
        "differentOpenOrCloseSessions": int(discrepancies.sum()),
    })
    return prices, {"history": {"file": history_path.name, "sha256": sha256(history_bytes),
                               "sessionsUsed": len(historical)}, "official": snapshot}


def wilder_rsi(close, period):
    changes = close.diff().to_numpy()
    gains = np.maximum(changes, 0)
    losses = np.maximum(-changes, 0)
    output = np.full(len(close), np.nan)
    gain = gains[1:period + 1].mean()
    loss = losses[1:period + 1].mean()
    for index in range(period, len(close)):
        if index > period:
            gain = (gain * (period - 1) + gains[index]) / period
            loss = (loss * (period - 1) + losses[index]) / period
        output[index] = 100 if loss == 0 else 100 - 100 / (1 + gain / loss)
    return pd.Series(output, index=close.index)


def features(prices, period, window, floor_scale=1.0):
    close = prices["close"]
    rsi = wilder_rsi(close, period)
    price_gain = (close / close.shift(window) - 1) * 100
    rsi_change = rsi.diff(window)
    typical_price = price_gain.abs().rolling(252, min_periods=252).median().shift(1)
    typical_rsi = rsi_change.abs().rolling(252, min_periods=252).median().shift(1)
    price_floor = 0.5 * math.sqrt(window / 5) * floor_scale
    ratio = rsi_change / price_gain.where(price_gain >= price_floor)
    relative_scale = typical_price / typical_rsi.where(typical_rsi > 0)
    frame = pd.DataFrame({
        "price_gain": price_gain, "rsi_change": rsi_change, "rsi_level": rsi,
        "volatility": close.pct_change().rolling(20).std() * 100,
        "trend": (close / close.rolling(200).mean() - 1) * 100,
        "raw": ratio, "scaled": ratio * relative_scale, "relative_scale": relative_scale,
        "eligible": price_gain >= price_floor, "session": np.arange(len(close)),
    })
    dates = pd.Series(close.index, index=close.index)
    for horizon in HORIZONS:
        frame[f"return_{horizon}"] = (close.shift(-horizon) / prices["open"].shift(-1) - 1) * 100
        frame[f"end_{horizon}"] = dates.shift(-horizon)
    return frame, price_floor


def sample(frame, split, horizon):
    start, end = SPLITS[split]
    return frame.loc[start:end].loc[lambda rows: rows[f"end_{horizon}"] <= pd.Timestamp(end)]


def group_masks(frame, metric, lower, upper):
    eligible = frame["eligible"]
    rising = eligible & frame["rsi_change"].gt(0) & frame[metric].notna()
    return {
        "All price rises": eligible,
        "RSI not rising": eligible & frame["rsi_change"].le(0),
        "Both rise": rising,
        "Low ratio": rising & frame[metric].le(lower),
        "Middle ratio": rising & frame[metric].gt(lower) & frame[metric].lt(upper),
        "High ratio": rising & frame[metric].ge(upper),
    }


def same_direction_masks(frame, direction, floor, dominance):
    price = frame["price_gain"] * direction
    rsi = frame["rsi_change"] * direction
    ratio = rsi / price.where(price >= floor) * frame["relative_scale"]
    same_direction = price.ge(floor) & rsi.gt(0) & ratio.notna()
    price_leads = same_direction & ratio.lt(1 / dominance)
    rsi_leads = same_direction & ratio.gt(dominance)
    return {
        "All aligned": same_direction,
        "Price leads": price_leads,
        "RSI leads": rsi_leads,
        "Similar speeds": same_direction & ~(price_leads | rsi_leads),
    }


def evaluate_leaders(prices):
    group_output, spread_output = [], []
    for period in (7, 10, 14, 21):
        for window in (1, 3, 5, 10):
            frame, floor = features(prices, period, window)
            for direction in (1, -1):
                development = frame.loc[slice(*SPLITS["development"])]
                aligned = same_direction_masks(development, direction, floor, 1)["All aligned"]
                price_cuts = development.loc[aligned, "price_gain"].abs().quantile([0.2, 0.4, 0.6, 0.8])
                for dominance in (1.0, 1.25):
                    identity = dict(period=period, window=window, price_floor=floor, dominance=dominance,
                                    direction="up" if direction == 1 else "down")
                    for split in SPLITS:
                        for horizon in HORIZONS:
                            rows = sample(frame, split, horizon)
                            groups = same_direction_masks(rows, direction, floor, dominance)
                            for group, mask in groups.items():
                                values = rows.loc[mask, f"return_{horizon}"].dropna()
                                continuation = 100 * (values * direction).gt(0).mean()
                                group_output.append({**identity, "split": split, "horizon": horizon, "group": group,
                                                     **group_stats(values), "continuation_pct": continuation})
                            strata = pd.cut(rows["price_gain"].abs(), [-np.inf, *price_cuts, np.inf], labels=False)
                            result = spread_hac(rows, groups["RSI leads"], groups["Price leads"], horizon, True,
                                                ("relative_scale",), strata)
                            spread_output.append({**identity, "split": split, "horizon": horizon, **result})
    return pd.DataFrame(group_output), pd.DataFrame(spread_output)


def group_stats(values):
    if not len(values):
        return {"n": 0, "mean": np.nan, "median": np.nan, "win_pct": np.nan, "loss_5_pct": np.nan}
    return {
        "n": len(values), "mean": values.mean(), "median": values.median(),
        "win_pct": 100 * values.gt(0).mean(), "loss_5_pct": 100 * values.le(-5).mean(),
    }


def spread_hac(rows, high, low, horizon, adjusted, extra_controls=(), strata=None):
    controls = (*CONTROLS, *extra_controls) if adjusted else ()
    selected = rows.loc[high | low, ["session", f"return_{horizon}", *controls]].dropna()
    if strata is not None:
        categories = strata.loc[selected.index]
        support = pd.crosstab(categories, high.loc[selected.index]).reindex(columns=[False, True], fill_value=0)
        selected = selected.loc[categories.isin(support.index[support.min(axis=1).ge(8)])]
    if len(selected) < 30:
        return dict(n=len(selected), spread=np.nan, low95=np.nan, high95=np.nan, p_value=np.nan)
    high_indicator = high.loc[selected.index].to_numpy(dtype=float)
    if min(high_indicator.sum(), len(high_indicator) - high_indicator.sum()) < 10:
        return dict(n=len(selected), spread=np.nan, low95=np.nan, high95=np.nan, p_value=np.nan)
    columns = [np.ones(len(selected)), high_indicator]
    for field in controls:
        values = selected[field].to_numpy()
        std = values.std()
        if std > 0:
            columns.append((values - values.mean()) / std)
    if strata is not None:
        indicators = pd.get_dummies(strata.loc[selected.index].astype("int"), drop_first=True, dtype=float)
        columns.extend(indicators.to_numpy().T)
    design = np.column_stack(columns)
    outcome = selected[f"return_{horizon}"].to_numpy()
    coefficients = np.linalg.lstsq(design, outcome, rcond=None)[0]
    residual = outcome - design @ coefficients
    inverse = np.linalg.pinv(design.T @ design)
    calendar = selected["session"].to_numpy()
    scores = np.zeros((calendar[-1] - calendar[0] + 1, design.shape[1]))
    scores[calendar - calendar[0]] = residual[:, None] * design
    covariance = scores.T @ scores
    lags = min(len(scores) - 1, max(20, horizon))
    for lag in range(1, lags + 1):
        cross = scores[lag:].T @ scores[:-lag]
        covariance += (1 - lag / (lags + 1)) * (cross + cross.T)
    variance = (inverse @ covariance @ inverse)[1, 1] * len(selected) / (len(selected) - design.shape[1])
    stderr = math.sqrt(max(0, variance))
    spread = coefficients[1]
    return dict(n=len(selected), spread=spread, low95=spread - 1.96 * stderr, high95=spread + 1.96 * stderr,
                p_value=math.erfc(abs(spread / stderr) / math.sqrt(2)) if stderr else np.nan)


def evaluate(prices):
    group_output, spread_output, thresholds, divergence_output, matched_output = [], [], [], [], []
    specifications = [(period, window, 1.0) for period in (7, 14, 21) for window in (1, 3, 5, 10)]
    specifications += [(14, 5, 2.0), (14, 5, 4.0)]
    for period, window, floor_scale in specifications:
        frame, floor = features(prices, period, window, floor_scale)
        development = frame.loc[slice(*SPLITS["development"])]
        for metric in ("raw", "scaled"):
            joint = development["eligible"] & development["rsi_change"].gt(0)
            joint_rises = development.loc[joint, metric].dropna()
            lower, upper = joint_rises.quantile([1 / 3, 2 / 3])
            identity = dict(period=period, window=window, price_floor=floor, metric=metric)
            thresholds.append({**identity, "low": lower, "high": upper})
            for split in SPLITS:
                for horizon in HORIZONS:
                    rows = sample(frame, split, horizon)
                    groups = group_masks(rows, metric, lower, upper)
                    for group in GROUPS:
                        values = rows.loc[groups[group], f"return_{horizon}"].dropna()
                        group_output.append({**identity, "split": split, "horizon": horizon, "group": group,
                                             **group_stats(values)})
                    for adjusted in (False, True):
                        result = spread_hac(rows, groups["High ratio"], groups["Low ratio"], horizon, adjusted)
                        spread_output.append({**identity, "split": split, "horizon": horizon,
                                              "adjusted": adjusted, **result})
                        if (period, window, floor_scale, metric) == (14, 5, 1.0, "raw"):
                            divergence = spread_hac(rows, groups["RSI not rising"], groups["Both rise"], horizon, adjusted)
                            divergence_output.append({"split": split, "horizon": horizon, "adjusted": adjusted,
                                                      **divergence})
                    if (period, window, floor_scale) == (14, 5, 1.0):
                        price_cuts = development.loc[joint, "price_gain"].quantile([0.2, 0.4, 0.6, 0.8])
                        strata = pd.cut(rows["price_gain"], [-np.inf, *price_cuts, np.inf], labels=False)
                        for include_scale in (False, True):
                            result = spread_hac(rows, groups["High ratio"], groups["Low ratio"], horizon, True,
                                                ("relative_scale",) if include_scale else (), strata)
                            matched_output.append({**identity, "split": split, "horizon": horizon,
                                                   "include_scale": include_scale, **result})
    return (pd.DataFrame(group_output), pd.DataFrame(spread_output),
            pd.DataFrame(thresholds), pd.DataFrame(divergence_output), pd.DataFrame(matched_output))


def chart(spreads, destination):
    figure, axes = plt.subplots(1, 2, figsize=(11.3, 4.1), sharey=True, layout="constrained")
    colors = {"development": "#687383", "validation": "#087e83", "holdout": "#b4522c"}
    for axis, metric in zip(axes, ("raw", "scaled")):
        main = spreads.query("period == 14 and window == 5 and price_floor == 0.5 and adjusted and metric == @metric")
        for offset, (split, color) in enumerate(colors.items()):
            points = main.loc[main["split"].eq(split)]
            spread = points["spread"].to_numpy()
            positions = np.arange(len(HORIZONS)) + (offset - 1) * 0.19
            axis.errorbar(positions, spread, yerr=[spread - points["low95"], points["high95"] - spread],
                          fmt="o", capsize=3, color=color, label=split.capitalize())
        axis.axhline(0, color="#475569", linewidth=0.8)
        axis.set_xticks(np.arange(len(HORIZONS)), HORIZONS)
        axis.set_xlabel("Forward trading sessions")
        axis.set_title("RSI points per 1% price gain" if metric == "raw" else "Relative to each series' typical move")
        axis.grid(alpha=0.2, axis="y")
        axis.spines[["top", "right"]].set_visible(False)
    axes[0].set_ylabel("High minus low ratio, adjusted (pp)")
    axes[1].legend(loc="best", frameon=False)
    figure.suptitle("Nikkei 225 | RSI(14), 5-session speed | 95% HAC intervals", fontweight="bold")
    temporary = destination.with_suffix(".tmp.png")
    figure.savefig(temporary, dpi=165)
    plt.close(figure)
    temporary.replace(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--history", type=Path, default=DEFAULT_HISTORY)
    parser.add_argument("--refresh-official", action="store_true")
    args = parser.parse_args()
    raw_dir = HERE / "data"
    output = HERE / "output"
    raw_dir.mkdir(exist_ok=True)
    output.mkdir(exist_ok=True)
    prices, sources = load_prices(args.history, raw_dir / "official-nikkei-daily.csv", args.refresh_official)
    counts, spreads, thresholds, divergence, matched = evaluate(prices)
    leaders, leader_spreads = evaluate_leaders(prices)
    for name, frame in (("forward-returns", counts), ("high-low-spreads", spreads), ("thresholds", thresholds),
                        ("rsi-not-rising-spreads", divergence), ("price-matched-spreads", matched),
                        ("same-direction-leaders", leaders), ("same-direction-spreads", leader_spreads)):
        atomic_write(output / f"{name}.csv", frame.to_csv(index=False, float_format="%.8f").encode())
    manifest = {"sources": sources, "splits": SPLITS, "horizons": HORIZONS, "priceSessions": len(prices),
                "entry": "next_open", "exit": "horizon_close", "costsIncluded": False,
                "controls": CONTROLS, "hacTradingSessionLags": 20,
                "sameDirectionDominance": [1, 1.25],
                "sameDirectionSpread": "RSI leads minus price leads, matched on absolute price move"}
    atomic_write(output / "manifest.json", json.dumps(manifest, indent=2).encode())
    chart(spreads, output / "speed-ratio-spreads.png")
    main_results = counts.query("period == 14 and window == 5 and price_floor == 0.5 and metric == 'raw'")
    print(main_results.loc[main_results["split"].isin(["full", "holdout"])].to_string(index=False))


if __name__ == "__main__":
    main()
