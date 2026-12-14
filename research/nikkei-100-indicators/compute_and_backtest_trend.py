"""Compute all 100 X-KOL Nikkei indicators causally, backtest each against
Trend Analysis (V5-Opt) over its matched valid date range, and export
boolean masks for exact production Cycle Validation (v17) evaluation.
"""
from __future__ import annotations

from datetime import datetime
import json
from pathlib import Path
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from catalog import CATALOG

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
RAW_FACTORS = DATA_DIR / "raw_factors"
OUT_DIR = ROOT / "output"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def load_csv_series(name: str, col: str = "Close") -> pd.Series:
    df = pd.read_csv(RAW_FACTORS / f"{name}.csv", index_col=0)
    df.index = df.index.astype(str)
    s = pd.to_numeric(df[col], errors="coerce").dropna()
    return s[~s.index.duplicated(keep="last")].sort_index()


def align_prior(n225_dates: list[str], series: pd.Series, max_stale_days: int = 10) -> pd.Series:
    """Strictly causal alignment: for each N225 date d, use latest observation with obs_date < d."""
    obs_dates = series.index.to_numpy()
    obs_vals = series.to_numpy(dtype=float)
    obs_ts = pd.to_datetime(obs_dates).asi8 // 86_400_000_000_000
    n225_ts = pd.to_datetime(n225_dates).asi8 // 86_400_000_000_000
    out = np.full(len(n225_dates), np.nan, dtype=float)
    j = -1
    for i, d_str in enumerate(n225_dates):
        while j + 1 < len(obs_dates) and obs_dates[j + 1] < d_str:
            j += 1
        if j >= 0 and (n225_ts[i] - obs_ts[j]) <= max_stale_days:
            out[i] = obs_vals[j]
    return pd.Series(out, index=n225_dates)


def align_exact_or_prior(
    n225_dates: list[str],
    obs_list: list[dict],
    field: str = "value",
    max_stale_days: int = 7,
) -> pd.Series:
    """For JPX-local auxiliary series (breadth, VI, JGB10Y), allow <= d within max_stale_days."""
    if not obs_list:
        return pd.Series(np.nan, index=n225_dates)
    s = pd.Series(
        {r["date"]: float(r[field]) for r in obs_list if r.get(field) is not None}
    ).sort_index()
    obs_dates = s.index.to_numpy()
    obs_vals = s.to_numpy(dtype=float)
    obs_ts = pd.to_datetime(obs_dates).asi8 // 86_400_000_000_000
    n225_ts = pd.to_datetime(n225_dates).asi8 // 86_400_000_000_000
    out = np.full(len(n225_dates), np.nan, dtype=float)
    j = -1
    for i, d_str in enumerate(n225_dates):
        while j + 1 < len(obs_dates) and obs_dates[j + 1] <= d_str:
            j += 1
        if j >= 0 and (n225_ts[i] - obs_ts[j]) <= max_stale_days:
            out[i] = obs_vals[j]
    return pd.Series(out, index=n225_dates)


def align_same_day(n225_dates: list[str], series: pd.Series) -> pd.Series:
    return series.reindex(n225_dates).astype(float)


def calc_rsi(close: pd.Series, period: int = 14) -> pd.Series:
    delta = close.diff()
    up = delta.clip(lower=0.0).ewm(alpha=1.0 / period, adjust=False).mean()
    dn = (-delta.clip(upper=0.0)).ewm(alpha=1.0 / period, adjust=False).mean()
    rs = up / dn.replace(0.0, np.nan)
    return 100.0 - 100.0 / (1.0 + rs)


def calc_atr(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> pd.Series:
    prev_c = close.shift(1)
    tr = pd.concat([high - low, (high - prev_c).abs(), (low - prev_c).abs()], axis=1).max(axis=1)
    return tr.ewm(alpha=1.0 / period, adjust=False).mean()


def calc_adx_di(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14):
    up_move = high.diff()
    dn_move = -low.diff()
    plus_dm = np.where((up_move > dn_move) & (up_move > 0), up_move, 0.0)
    minus_dm = np.where((dn_move > up_move) & (dn_move > 0), dn_move, 0.0)
    atr_s = calc_atr(high, low, close, period)
    plus_di = 100.0 * pd.Series(plus_dm, index=close.index).ewm(alpha=1.0 / period, adjust=False).mean() / atr_s
    minus_di = 100.0 * pd.Series(minus_dm, index=close.index).ewm(alpha=1.0 / period, adjust=False).mean() / atr_s
    dx = 100.0 * (plus_di - minus_di).abs() / (plus_di + minus_di).replace(0.0, np.nan)
    adx = dx.ewm(alpha=1.0 / period, adjust=False).mean()
    return adx, plus_di, minus_di


def calc_supertrend_bull(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 10, mult: float = 3.0) -> pd.Series:
    atr_s = calc_atr(high, low, close, period)
    hl2 = (high + low) / 2.0
    upper_basic = (hl2 + mult * atr_s).to_numpy()
    lower_basic = (hl2 - mult * atr_s).to_numpy()
    c = close.to_numpy()
    n = len(c)
    upper = np.copy(upper_basic)
    lower = np.copy(lower_basic)
    bull = np.full(n, np.nan)
    dir_bull = True
    for i in range(1, n):
        if np.isnan(upper_basic[i]) or np.isnan(lower_basic[i]):
            continue
        if np.isnan(upper[i - 1]):
            upper[i] = upper_basic[i]
            lower[i] = lower_basic[i]
            dir_bull = True
            bull[i] = 1.0
            continue
        lower[i] = lower_basic[i] if (lower_basic[i] > lower[i - 1] or c[i - 1] < lower[i - 1]) else lower[i - 1]
        upper[i] = upper_basic[i] if (upper_basic[i] < upper[i - 1] or c[i - 1] > upper[i - 1]) else upper[i - 1]
        if dir_bull and c[i] < lower[i]:
            dir_bull = False
        elif not dir_bull and c[i] > upper[i]:
            dir_bull = True
        bull[i] = 1.0 if dir_bull else 0.0
    return pd.Series(bull, index=close.index)


def simulate_v5_opt(
    opens: np.ndarray,
    closes: np.ndarray,
    targets: np.ndarray,
    start_idx: int,
    fee_bp: float = 5.0,
) -> dict:
    """Simulate V5-Opt allocation targets: signal at bar t close executes at bar t+1 open.
    fee_bp is total one-way/round-trip? In CODEX_STATE: 5 bp per traded turnover (0.0005).
    """
    fee_rate = fee_bp / 10_000.0
    n = len(closes)
    if start_idx >= n - 2:
        return {"total_return_pct": 0.0, "cagr_pct": 0.0, "max_dd_pct": 0.0, "calmar": 0.0, "sharpe": 0.0, "trades": 0}

    equity = 1.0
    alloc = 0.0
    trades = 0
    eq_curve = np.ones(n - start_idx, dtype=float)
    peak = 1.0
    max_dd = 0.0

    # At start_idx, enter initial target at start_idx+1 open
    for t in range(start_idx, n - 1):
        desired = float(targets[t]) / 100.0
        # Overnight / open-to-open return on existing alloc from close[t] to open[t+1]
        if t > start_idx:
            gap_ret = opens[t + 1] / closes[t] - 1.0
            equity *= (1.0 + alloc * gap_ret)
        # Rebalance at open[t+1]
        turnover = abs(desired - alloc)
        if turnover > 1e-9:
            equity *= (1.0 - turnover * fee_rate)
            alloc = desired
            trades += 1
        # Intraday return from open[t+1] to close[t+1]
        day_ret = closes[t + 1] / opens[t + 1] - 1.0
        equity *= (1.0 + alloc * day_ret)
        idx = t + 1 - start_idx
        eq_curve[idx] = equity
        if equity > peak:
            peak = equity
        dd = equity / peak - 1.0
        if dd < max_dd:
            max_dd = dd

    years = max((n - 1 - start_idx) / 252.0, 1e-6)
    total_ret = (equity - 1.0) * 100.0
    cagr = (equity ** (1.0 / years) - 1.0) * 100.0
    max_dd_pct = max_dd * 100.0
    calmar = cagr / abs(max_dd_pct) if max_dd_pct < -1e-6 else 0.0
    daily_rets = np.diff(eq_curve) / eq_curve[:-1]
    vol = np.std(daily_rets) * np.sqrt(252.0)
    sharpe = (np.mean(daily_rets) * 252.0) / vol if vol > 1e-9 else 0.0
    return {
        "total_return_pct": round(total_ret, 2),
        "cagr_pct": round(cagr, 2),
        "max_dd_pct": round(max_dd_pct, 2),
        "calmar": round(calmar, 3),
        "sharpe": round(sharpe, 3),
        "trades": trades,
    }


def to_bool_series(cond: pd.Series, valid_mask: pd.Series) -> pd.Series:
    out = pd.Series(np.nan, index=cond.index, dtype=object)
    valid = valid_mask & cond.notna()
    out[valid] = cond[valid].astype(bool)
    return out


def compute_all_100(bars_df: pd.DataFrame, aux: dict) -> dict[str, pd.Series]:
    dates = bars_df.index.tolist()
    o = bars_df["open"]
    h = bars_df["high"]
    l = bars_df["low"]
    c = bars_df["close"]
    v = bars_df["volume"]

    # Load external series
    ext = {name: load_csv_series(name) for name in [
        "usdjpy", "eurjpy", "audjpy", "dxy", "topix_etf", "ewj", "dxj",
        "sox", "ndx", "spx", "kospi", "hsi", "us10y", "us5y", "us3m",
        "copper", "oil", "gold", "move", "tlt",
    ]}

    # Align external series strictly prior-day (< N225 date)
    usdjpy = align_prior(dates, ext["usdjpy"])
    eurjpy = align_prior(dates, ext["eurjpy"])
    audjpy = align_prior(dates, ext["audjpy"])
    dxy = align_prior(dates, ext["dxy"])
    ewj = align_prior(dates, ext["ewj"])
    dxj = align_prior(dates, ext["dxj"])
    sox = align_prior(dates, ext["sox"])
    ndx = align_prior(dates, ext["ndx"])
    spx = align_prior(dates, ext["spx"])
    kospi = align_prior(dates, ext["kospi"])
    hsi = align_prior(dates, ext["hsi"])
    us10y = align_prior(dates, ext["us10y"])
    us5y = align_prior(dates, ext["us5y"])
    us3m = align_prior(dates, ext["us3m"])
    copper = align_prior(dates, ext["copper"])
    oil = align_prior(dates, ext["oil"])
    gold = align_prior(dates, ext["gold"])
    move = align_prior(dates, ext["move"])
    vix = align_prior(dates, pd.Series({r["date"]: float(r["value"]) for r in aux["vix"]}).sort_index())
    credit = align_prior(dates, pd.Series({r["date"]: float(r["value"]) for r in aux["credit"]}).sort_index())

    # JPX same-day / local auxiliary
    topix = align_same_day(dates, ext["topix_etf"]).ffill(limit=3)
    breadth = align_exact_or_prior(dates, aux["breadth"], field="above200", max_stale_days=7)
    vi = align_exact_or_prior(dates, aux["vi"], field="value", max_stale_days=7)
    jgb10y = align_exact_or_prior(dates, aux["rates"], field="yield10", max_stale_days=7)

    m: dict[str, pd.Series] = {}

    # 1. Macro & FX Carry (15)
    m["fx_usdjpy_above_sma20"] = to_bool_series(usdjpy > usdjpy.rolling(20).mean(), usdjpy.rolling(20).mean().notna())
    m["fx_usdjpy_above_sma60"] = to_bool_series(usdjpy > usdjpy.rolling(60).mean(), usdjpy.rolling(60).mean().notna())
    m["fx_usdjpy_above_sma200"] = to_bool_series(usdjpy > usdjpy.rolling(200).mean(), usdjpy.rolling(200).mean().notna())
    m["fx_usdjpy_roc20_pos"] = to_bool_series(usdjpy.pct_change(20) > 0, usdjpy.shift(20).notna())
    m["fx_usdjpy_no_yen_surge"] = to_bool_series(usdjpy.pct_change(5) > -0.025, usdjpy.shift(5).notna())
    fx_vol20 = np.log(usdjpy / usdjpy.shift(1)).rolling(20).std() * np.sqrt(252) * 100.0
    m["fx_usdjpy_vol20_calm"] = to_bool_series(fx_vol20 < 14.0, fx_vol20.notna())
    m["fx_eurjpy_above_sma50"] = to_bool_series(eurjpy > eurjpy.rolling(50).mean(), eurjpy.rolling(50).mean().notna())
    m["fx_audjpy_above_sma50"] = to_bool_series(audjpy > audjpy.rolling(50).mean(), audjpy.rolling(50).mean().notna())
    m["fx_audjpy_roc20_pos"] = to_bool_series(audjpy.pct_change(20) > 0, audjpy.shift(20).notna())
    m["fx_dxy_below_sma50"] = to_bool_series(dxy < dxy.rolling(50).mean(), dxy.rolling(50).mean().notna())
    m["fx_dxy_no_spike"] = to_bool_series(dxy.pct_change(20) < 0.03, dxy.shift(20).notna())
    m["macro_us10y_below_sma60"] = to_bool_series(us10y < us10y.rolling(60).mean(), us10y.rolling(60).mean().notna())
    m["macro_us10y_no_spike"] = to_bool_series((us10y - us10y.shift(20)) < 0.35, us10y.shift(20).notna())
    spread_10_3 = us10y - us3m
    m["macro_us_curve_10y3m_pos"] = to_bool_series(spread_10_3 > 0, spread_10_3.notna())
    spread_10_5 = us10y - us5y
    m["macro_us_curve_steepening"] = to_bool_series(spread_10_5 > spread_10_5.rolling(20).mean(), spread_10_5.rolling(20).mean().notna())

    # 2. Global Tech, SOX & Cross-Market (14)
    m["xasset_sox_above_sma20"] = to_bool_series(sox > sox.rolling(20).mean(), sox.rolling(20).mean().notna())
    m["xasset_sox_above_sma50"] = to_bool_series(sox > sox.rolling(50).mean(), sox.rolling(50).mean().notna())
    m["xasset_sox_above_sma200"] = to_bool_series(sox > sox.rolling(200).mean(), sox.rolling(200).mean().notna())
    m["xasset_sox_roc20_pos"] = to_bool_series(sox.pct_change(20) > 0, sox.shift(20).notna())
    sox_rel = sox / c.shift(1)
    m["xasset_sox_n225_rel_up"] = to_bool_series(sox_rel > sox_rel.rolling(20).mean(), sox_rel.rolling(20).mean().notna())
    m["xasset_ndx_above_sma50"] = to_bool_series(ndx > ndx.rolling(50).mean(), ndx.rolling(50).mean().notna())
    m["xasset_ndx_above_sma200"] = to_bool_series(ndx > ndx.rolling(200).mean(), ndx.rolling(200).mean().notna())
    m["xasset_spx_above_sma50"] = to_bool_series(spx > spx.rolling(50).mean(), spx.rolling(50).mean().notna())
    m["xasset_spx_above_sma200"] = to_bool_series(spx > spx.rolling(200).mean(), spx.rolling(200).mean().notna())
    m["xasset_spx_roc5_pos"] = to_bool_series(spx.pct_change(5) > 0, spx.shift(5).notna())
    m["xasset_kospi_above_sma50"] = to_bool_series(kospi > kospi.rolling(50).mean(), kospi.rolling(50).mean().notna())
    m["xasset_hsi_above_sma50"] = to_bool_series(hsi > hsi.rolling(50).mean(), hsi.rolling(50).mean().notna())
    cg = copper / gold
    m["xasset_copper_gold_up"] = to_bool_series(cg > cg.rolling(50).mean(), cg.rolling(50).mean().notna())
    m["xasset_oil_no_shock"] = to_bool_series(oil.pct_change(20) < 0.15, oil.shift(20).notna())

    # 3. Japan Breadth, NT Ratio & Foreign Flow (12)
    nt = c / topix
    m["jp_nt_ratio_above_sma20"] = to_bool_series(nt > nt.rolling(20).mean(), nt.rolling(20).mean().notna())
    m["jp_nt_ratio_above_sma60"] = to_bool_series(nt > nt.rolling(60).mean(), nt.rolling(60).mean().notna())
    m["jp_nt_ratio_roc20_pos"] = to_bool_series(nt.pct_change(20) > 0, nt.shift(20).notna())
    nt_z = (nt - nt.rolling(60).mean()) / nt.rolling(60).std()
    m["jp_nt_ratio_not_extreme"] = to_bool_series(nt_z < 2.0, nt_z.notna())
    m["jp_topix_above_sma50"] = to_bool_series(topix > topix.rolling(50).mean(), topix.rolling(50).mean().notna())
    m["jp_topix_above_sma200"] = to_bool_series(topix > topix.rolling(200).mean(), topix.rolling(200).mean().notna())
    dxj_ewj = dxj / ewj
    m["jp_dxj_ewj_ratio_up"] = to_bool_series(dxj_ewj > dxj_ewj.rolling(20).mean(), dxj_ewj.rolling(20).mean().notna())
    m["jp_ewj_above_sma50"] = to_bool_series(ewj > ewj.rolling(50).mean(), ewj.rolling(50).mean().notna())
    m["jp_breadth_above_50"] = to_bool_series(breadth > 50.0, breadth.notna())
    m["jp_breadth_not_washed"] = to_bool_series(breadth > 20.0, breadth.notna())
    m["jp_breadth_not_overbought"] = to_bool_series(breadth < 85.0, breadth.notna())
    m["jp_jgb10y_no_spike"] = to_bool_series((jgb10y - jgb10y.shift(20)) < 0.15, jgb10y.shift(20).notna())

    # 4. Volatility, Tail Risk & Credit (13)
    m["vol_vix_below_20"] = to_bool_series(vix < 20.0, vix.notna())
    m["vol_vix_below_25"] = to_bool_series(vix < 25.0, vix.notna())
    vix_sma60 = vix.rolling(60).mean()
    m["vol_vix_spike_cap"] = to_bool_series((vix / vix_sma60) < 1.25, vix_sma60.notna())
    m["vol_vix_falling_5d"] = to_bool_series(vix < vix.shift(5), vix.shift(5).notna())
    m["vol_nikkei_vi_below_24"] = to_bool_series(vi < 24.0, vi.notna())
    vi_vix = vi - vix
    m["vol_vi_vix_spread_calm"] = to_bool_series(vi_vix < 6.0, vi_vix.notna())
    m["vol_move_below_120"] = to_bool_series(move < 120.0, move.notna())
    m["vol_move_no_spike"] = to_bool_series(move.pct_change(20) < 0.25, move.shift(20).notna())
    m["vol_credit_hyg_ief_sma20"] = to_bool_series(credit > credit.rolling(20).mean(), credit.rolling(20).mean().notna())
    m["vol_credit_hyg_ief_sma63"] = to_bool_series(credit > credit.rolling(63).mean(), credit.rolling(63).mean().notna())
    log_r = np.log(c / c.shift(1))
    rv5 = log_r.rolling(5).std() * np.sqrt(252) * 100.0
    rv20 = log_r.rolling(20).std() * np.sqrt(252) * 100.0
    rv60 = log_r.rolling(60).std() * np.sqrt(252) * 100.0
    m["vol_rv20_below_22"] = to_bool_series(rv20 < 22.0, rv20.notna())
    m["vol_rv_ratio_calm"] = to_bool_series((rv5 / rv60) < 1.5, rv60.notna())
    dn_r = log_r.clip(upper=0.0)
    semivol20 = np.sqrt((dn_r ** 2).rolling(20).mean() * 252) * 100.0
    m["vol_downside_semivol_calm"] = to_bool_series(semivol20 < 20.0, semivol20.notna())

    # 5. Trend Structure & MA Systems (14)
    sma20 = c.rolling(20).mean()
    sma25 = c.rolling(25).mean()
    sma50 = c.rolling(50).mean()
    sma75 = c.rolling(75).mean()
    sma100 = c.rolling(100).mean()
    sma200 = c.rolling(200).mean()
    sma300 = c.rolling(300).mean()
    ema12 = c.ewm(span=12, adjust=False).mean()
    ema26 = c.ewm(span=26, adjust=False).mean()
    m["trend_close_above_sma20"] = to_bool_series(c > sma20, sma20.notna())
    m["trend_close_above_sma25"] = to_bool_series(c > sma25, sma25.notna())
    m["trend_close_above_sma50"] = to_bool_series(c > sma50, sma50.notna())
    m["trend_close_above_sma75"] = to_bool_series(c > sma75, sma75.notna())
    m["trend_close_above_sma100"] = to_bool_series(c > sma100, sma100.notna())
    m["trend_close_above_sma200"] = to_bool_series(c > sma200, sma200.notna())
    m["trend_close_above_sma300"] = to_bool_series(c > sma300, sma300.notna())
    m["trend_sma25_above_sma75"] = to_bool_series(sma25 > sma75, sma75.notna())
    m["trend_sma50_above_sma200"] = to_bool_series(sma50 > sma200, sma200.notna())
    m["trend_sma200_slope20_pos"] = to_bool_series(sma200 > sma200.shift(20), sma200.shift(20).notna())
    m["trend_ema12_above_ema26"] = to_bool_series(ema12 > ema26, c.index.to_series().rank() > 26)
    tenkan = (h.rolling(9).max() + l.rolling(9).min()) / 2.0
    kijun = (h.rolling(26).max() + l.rolling(26).min()) / 2.0
    senkou_a = ((tenkan + kijun) / 2.0).shift(26)
    senkou_b = ((h.rolling(52).max() + l.rolling(52).min()) / 2.0).shift(26)
    kumo_top = pd.concat([senkou_a, senkou_b], axis=1).max(axis=1)
    m["trend_ichimoku_above_cloud"] = to_bool_series(c > kumo_top, kumo_top.notna())
    m["trend_ichimoku_tk_cross"] = to_bool_series(tenkan > kijun, kijun.notna())
    st_bull = calc_supertrend_bull(h, l, c, 10, 3.0)
    m["trend_supertrend_bull"] = to_bool_series(st_bull == 1.0, st_bull.notna())

    # 6. Momentum, Oscillators & Mean-Reversion (12)
    rsi14 = calc_rsi(c, 14)
    rsi2 = calc_rsi(c, 2)
    m["mom_rsi14_above_50"] = to_bool_series(rsi14 > 50.0, rsi14.notna())
    m["mom_rsi14_not_overbought"] = to_bool_series(rsi14 < 75.0, rsi14.notna())
    m["mom_rsi14_not_oversold_break"] = to_bool_series(rsi14 > 35.0, rsi14.notna())
    m["mom_rsi2_not_extreme_ob"] = to_bool_series(rsi2 < 90.0, rsi2.notna())
    macd_line = ema12 - ema26
    macd_sig = macd_line.ewm(span=9, adjust=False).mean()
    m["mom_macd_hist_pos"] = to_bool_series((macd_line - macd_sig) > 0, c.index.to_series().rank() > 35)
    m["mom_macd_above_zero"] = to_bool_series(macd_line > 0, c.index.to_series().rank() > 26)
    m["mom_roc63_pos"] = to_bool_series(c.pct_change(63) > 0, c.shift(63).notna())
    m["mom_roc126_pos"] = to_bool_series(c.pct_change(126) > 0, c.shift(126).notna())
    m["mom_roc252_pos"] = to_bool_series(c.pct_change(252) > 0, c.shift(252).notna())
    ll14 = l.rolling(14).min()
    hh14 = h.rolling(14).max()
    fast_k = 100.0 * (c - ll14) / (hh14 - ll14).replace(0.0, np.nan)
    slow_k = fast_k.rolling(3).mean()
    slow_d = slow_k.rolling(3).mean()
    m["mom_stoch_k_above_d"] = to_bool_series(slow_k > slow_d, slow_d.notna())
    tp = (h + l + c) / 3.0
    tp_sma = tp.rolling(20).mean()
    mad = tp.rolling(20).apply(lambda x: np.mean(np.abs(x - np.mean(x))), raw=True)
    cci20 = (tp - tp_sma) / (0.015 * mad.replace(0.0, np.nan))
    m["mom_cci20_above_0"] = to_bool_series(cci20 > 0, cci20.notna())
    will_r = -100.0 * (hh14 - c) / (hh14 - ll14).replace(0.0, np.nan)
    m["mom_williams_r_bull"] = to_bool_series(will_r > -50.0, will_r.notna())

    # 7. Regime Quality, Efficiency, Drawdown & Price Action (12)
    ker20 = (c - c.shift(20)).abs() / c.diff().abs().rolling(20).sum().replace(0.0, np.nan)
    m["reg_ker20_clean"] = to_bool_series(ker20 > 0.30, ker20.notna())
    tr1 = pd.concat([h - l, (h - c.shift(1)).abs(), (l - c.shift(1)).abs()], axis=1).max(axis=1)
    chop14 = 100.0 * np.log10(tr1.rolling(14).sum() / (hh14 - ll14).replace(0.0, np.nan)) / np.log10(14.0)
    m["reg_chop14_trending"] = to_bool_series(chop14 < 50.0, chop14.notna())
    dd63 = 100.0 * (c / c.rolling(63).max() - 1.0)
    ulcer63 = np.sqrt((dd63 ** 2).rolling(63).mean())
    m["reg_ulcer63_calm"] = to_bool_series(ulcer63 < 5.0, ulcer63.notna())
    adx14, pdi14, mdi14 = calc_adx_di(h, l, c, 14)
    m["reg_adx14_trending"] = to_bool_series(adx14 > 20.0, adx14.notna())
    m["reg_di_plus_above_minus"] = to_bool_series(pdi14 > mdi14, pdi14.notna())
    hh252 = h.rolling(252).max()
    m["reg_near_52w_high"] = to_bool_series((c / hh252) >= 0.90, hh252.notna())
    bias25 = 100.0 * (c / sma25 - 1.0)
    m["reg_bias25_not_overheat"] = to_bool_series(bias25 < 6.0, bias25.notna())
    m["reg_bias25_not_crash"] = to_bool_series(bias25 > -6.0, bias25.notna())
    m["reg_bb_pos_above_mid"] = to_bool_series(c > sma20, sma20.notna())
    hh20 = h.rolling(20).max()
    ll20 = l.rolling(20).min()
    m["reg_donchian20_bull"] = to_bool_series(c > 0.5 * (hh20 + ll20), hh20.notna())
    obv = (np.sign(c.diff().fillna(0.0)) * v).cumsum()
    obv_sma20 = obv.rolling(20).mean()
    m["reg_obv_above_sma20"] = to_bool_series(obv > obv_sma20, obv_sma20.notna())
    rmf = tp * v
    pos_mf = rmf.where(tp > tp.shift(1), 0.0).rolling(14).sum()
    neg_mf = rmf.where(tp < tp.shift(1), 0.0).rolling(14).sum().replace(0.0, np.nan)
    mfi14 = 100.0 - 100.0 / (1.0 + pos_mf / neg_mf)
    m["reg_mfi14_above_50"] = to_bool_series(mfi14 > 50.0, mfi14.notna())

    # 8. Japanese Calendar & Nikkei Anomalies (8)
    dt = pd.to_datetime(dates)
    months = pd.Series(dt.month, index=dates)
    days = pd.Series(dt.day, index=dates)
    weekdays = pd.Series(dt.weekday, index=dates)  # Mon=0 .. Fri=4
    m["cal_not_sell_in_may"] = to_bool_series(~months.isin([5, 6, 7, 8, 9]), pd.Series(True, index=dates))
    m["cal_halloween_nov_apr"] = to_bool_series(months.isin([11, 12, 1, 2, 3, 4]), pd.Series(True, index=dates))
    m["cal_turn_of_month"] = to_bool_series((days >= 25) | (days <= 5), pd.Series(True, index=dates))
    # Major SQ: 2nd Friday of Mar/Jun/Sep/Dec (days 8..14, weekday==4 -> SQ week is Mon..Fri of that week)
    is_sq_week = months.isin([3, 6, 9, 12]) & (days >= 4) & (days <= 14) & (
        ((days - weekdays) >= 4) & ((days - weekdays) <= 10)
    )
    m["cal_not_major_sq_week"] = to_bool_series(~is_sq_week, pd.Series(True, index=dates))
    m["cal_not_aug_sep_slump"] = to_bool_series(~months.isin([8, 9]), pd.Series(True, index=dates))
    m["cal_year_end_rally"] = to_bool_series(months.isin([11, 12]), pd.Series(True, index=dates))
    m["cal_not_pre_gw"] = to_bool_series(~((months == 4) & (days >= 20)), pd.Series(True, index=dates))
    m["cal_mon_tue_avoid"] = to_bool_series(weekdays.isin([2, 3, 4]), pd.Series(True, index=dates))

    assert len(m) == 100, f"Expected 100 computed indicators, got {len(m)}"
    return m


def main() -> None:
    raw = json.loads((DATA_DIR / "nikkei_baseline.json").read_text(encoding="utf-8"))
    bars_df = pd.DataFrame(raw["bars"]).set_index("time")
    dates = bars_df.index.tolist()
    v5_df = pd.DataFrame(raw["v5Opt"]).set_index("time")
    v5_targets = v5_df["target"].fillna(0).to_numpy(dtype=float)

    opens = bars_df["open"].to_numpy(dtype=float)
    closes = bars_df["close"].to_numpy(dtype=float)
    v5_start_idx = dates.index("2007-07-20")

    base_v5 = simulate_v5_opt(opens, closes, v5_targets, v5_start_idx, fee_bp=5.0)
    print(f"V5-Opt full baseline (2007-07-20..{dates[-1]}): {base_v5}")

    indicators = compute_all_100(bars_df, raw["auxiliary"])

    # Forward returns for predictive IC / regime spread
    fwd10 = (bars_df["close"].shift(-10) / bars_df["close"] - 1.0) * 100.0
    fwd20 = (bars_df["close"].shift(-20) / bars_df["close"] - 1.0) * 100.0

    trend_results = []
    masks_for_cycle: dict[str, list[bool]] = {}

    for spec in CATALOG:
        s = indicators[spec.id]
        # For Cycle Validation (v17), fill warmup/missing with True (non-blocking)
        masks_for_cycle[spec.id] = [True if pd.isna(x) else bool(x) for x in s.tolist()]

        # Find matched valid start index on or after V5_OPT_START_DATE
        valid_dates = [i for i, x in enumerate(s.tolist()) if i >= v5_start_idx and not pd.isna(x)]
        if len(valid_dates) < 60:
            continue
        m_start = valid_dates[0]
        matched_base = simulate_v5_opt(opens, closes, v5_targets, m_start, fee_bp=5.0)

        # Mode T1: Cap at 40% when indicator is False
        t1_targets = np.copy(v5_targets)
        # Mode T2: Cap at 0% when indicator is False
        t2_targets = np.copy(v5_targets)
        true_count = 0
        eval_count = 0
        for i in range(m_start, len(dates)):
            val = s.iloc[i]
            if pd.isna(val):
                continue
            eval_count += 1
            if bool(val):
                true_count += 1
            else:
                t1_targets[i] = min(t1_targets[i], 40.0)
                t2_targets[i] = 0.0

        m_t1 = simulate_v5_opt(opens, closes, t1_targets, m_start, fee_bp=5.0)
        m_t2 = simulate_v5_opt(opens, closes, t2_targets, m_start, fee_bp=5.0)

        # Regime forward-return spread (20d) over valid indices
        valid_idx = s.notna() & fwd20.notna()
        bull_mask = valid_idx & (s == True)
        bear_mask = valid_idx & (s == False)
        bull_20d = float(fwd20[bull_mask].mean()) if bull_mask.sum() > 10 else 0.0
        bear_20d = float(fwd20[bear_mask].mean()) if bear_mask.sum() > 10 else 0.0
        spread_20d = bull_20d - bear_20d

        trend_results.append({
            "id": spec.id,
            "name": spec.name,
            "category": spec.category,
            "x_provenance": spec.x_provenance,
            "formula": spec.formula,
            "causal_rule": spec.causal_rule,
            "start_date": dates[m_start],
            "eval_bars": eval_count,
            "pass_rate_pct": round(100.0 * true_count / max(eval_count, 1), 1),
            "matched_baseline": matched_base,
            "cap40": m_t1,
            "cap0": m_t2,
            "delta_cap40_calmar": round(m_t1["calmar"] - matched_base["calmar"], 3),
            "delta_cap40_cagr": round(m_t1["cagr_pct"] - matched_base["cagr_pct"], 2),
            "delta_cap40_dd": round(m_t1["max_dd_pct"] - matched_base["max_dd_pct"], 2),
            "delta_cap0_calmar": round(m_t2["calmar"] - matched_base["calmar"], 3),
            "delta_cap0_cagr": round(m_t2["cagr_pct"] - matched_base["cagr_pct"], 2),
            "delta_cap0_dd": round(m_t2["max_dd_pct"] - matched_base["max_dd_pct"], 2),
            "fwd20_bull_pct": round(bull_20d, 3),
            "fwd20_bear_pct": round(bear_20d, 3),
            "fwd20_spread_pct": round(spread_20d, 3),
        })

    (DATA_DIR / "indicator_masks.json").write_text(
        json.dumps({"dates": dates, "masks": masks_for_cycle}), encoding="utf-8"
    )
    (OUT_DIR / "trend_results_100.json").write_text(
        json.dumps({"v5_opt_full_baseline": base_v5, "results": trend_results}, indent=2),
        encoding="utf-8",
    )
    print(f"Evaluated {len(trend_results)} indicators on V5-Opt and exported masks.")


if __name__ == "__main__":
    main()
