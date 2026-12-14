# Nikkei 225 100-Indicator X-KOL Provenance & Backtest Report

- **V5-Opt Full Baseline (2007-07-20 .. 2026-11-17, 5bp)**: `818.18%` total, `12.56%` CAGR, `-26.18%` MaxDD, `0.48` Calmar, `0.834` Sharpe.
- **Cycle Validation v17 Baselines (2007-07-20 .. 2026-11-17, 5bp close-proxy)**: `sma-cross+v17`: `7.97%` CAGR, `-38.79%` MaxDD, `0.205` Calmar; `roc-momentum+v17`: `5.37%` CAGR, `-53.7%` MaxDD, `0.1` Calmar.

## Category Summary

| Category | Count | Avg 20d Fwd Spread (%) | Avg V5-Opt dCalmar | V5-Opt Positive | Avg Cycle v17 dCalmar | Cycle v17 Positive |
|---|---:|---:|---:|---:|---:|---:|
| 1_Macro_FX_Carry | 15 | -0.014 | -0.096 | 0/15 | +0.011 | 9/15 |
| 2_Global_Tech_CrossAsset | 14 | +0.392 | -0.080 | 2/14 | -0.005 | 3/14 |
| 3_Japan_Breadth_NT_Flow | 12 | -0.184 | -0.087 | 0/12 | +0.008 | 8/12 |
| 4_Volatility_Credit | 13 | -0.378 | -0.199 | 1/13 | -0.044 | 4/13 |
| 5_Trend_MA_Systems | 14 | +0.024 | -0.124 | 0/14 | +0.000 | 7/14 |
| 6_Momentum_Oscillators | 12 | -0.122 | -0.107 | 0/12 | -0.006 | 1/12 |
| 7_Regime_PriceAction | 12 | -0.111 | -0.108 | 1/12 | +0.000 | 4/12 |
| 8_Calendar_Anomalies | 8 | +0.347 | -0.073 | 0/8 | -0.001 | 6/8 |

## Complete 100-Indicator Table (Sorted by Joint dCalmar)

| # | ID | Category | X Provenance | Start | Pass% | 20d Spread% | V5 Best | V5 dCalmar | Cycle Trend dCalmar | Cycle Mom dCalmar | Joint Score |
|---:|---|---|---|---|---:|---:|---|---:|---:|---:|---:|
| 1 | `xasset_copper_gold_up` | 2_Global_Tech_CrossAsset | X Dr. Copper global industrial growth macro KOLs | 2007-07-20 | 47.9 | +0.54 | cap40 | +0.018 | +0.022 | +0.031 | +0.045 |
| 2 | `vol_vix_spike_cap` | 4_Volatility_Credit | X vol-spike / correlation-breakdown alerts | 2007-07-20 | 88.5 | -0.36 | cap40 | +0.036 | +0.000 | +0.000 | +0.036 |
| 3 | `jp_ewj_above_sma50` | 3_Japan_Breadth_NT_Flow | X USD-based foreign investor Japan equity trend | 2007-07-20 | 56.9 | +0.19 | cap40 | -0.008 | -0.002 | +0.062 | +0.022 |
| 4 | `jp_jgb10y_no_spike` | 3_Japan_Breadth_NT_Flow | X BOJ YCC/rate-hike shock charts (2021-2026 auxiliary) | 2021-02-02 | 85.9 | -2.35 | cap40 | -0.104 | +0.213 | +0.033 | +0.019 |
| 5 | `reg_bias25_not_overheat` | 7_Regime_PriceAction | X Japanese 25-day deviation rate (#25日乖離率) | 2007-07-20 | 95.1 | -0.18 | cap40 | +0.005 | -0.003 | +0.000 | +0.004 |
| 6 | `cal_halloween_nov_apr` | 8_Calendar_Anomalies | X global & Japan seasonal equity charts | 2007-07-20 | 48.6 | +0.63 | cap40 | +0.000 | +0.002 | +0.002 | +0.002 |
| 7 | `jp_breadth_not_washed` | 3_Japan_Breadth_NT_Flow | X market-breadth breakdown vs capitulation charts | 2022-10-27 | 99.7 | +1.77 | cap40 | +0.000 | +0.000 | +0.000 | +0.000 |
| 8 | `xasset_kospi_above_sma50` | 2_Global_Tech_CrossAsset | X Asian export/tech peer comparison charts | 2007-07-20 | 57.0 | +0.49 | cap40 | +0.018 | -0.034 | -0.006 | -0.002 |
| 9 | `cal_not_aug_sep_slump` | 8_Calendar_Anomalies | X Japanese summer-doldrums anomaly (#夏枯れ相場) | 2007-07-20 | 82.7 | +0.69 | cap40 | -0.008 | +0.012 | -0.010 | -0.007 |
| 10 | `mom_rsi14_not_overbought` | 6_Momentum_Oscillators | X overbought exhaustion filter | 2007-07-20 | 96.8 | -0.40 | cap40 | -0.008 | +0.000 | +0.000 | -0.008 |
| 11 | `vol_move_no_spike` | 4_Volatility_Credit | X Treasury liquidity stress alerts | 2007-07-20 | 90.4 | -0.20 | cap40 | -0.014 | +0.008 | +0.003 | -0.009 |
| 12 | `macro_us10y_below_sma60` | 1_Macro_FX_Carry | X rates/equity valuation KOLs (#US10Y) | 2007-07-20 | 50.3 | -0.13 | cap40 | -0.063 | +0.015 | +0.090 | -0.010 |
| 13 | `mom_rsi14_not_oversold_break` | 6_Momentum_Oscillators | X downtrend momentum breakdown filter | 2007-07-20 | 93.1 | -0.71 | cap40 | -0.011 | +0.000 | +0.000 | -0.011 |
| 14 | `fx_audjpy_above_sma50` | 1_Macro_FX_Carry | X global risk-on carry proxy (#AUDJPY) | 2007-07-20 | 55.9 | +0.52 | cap40 | -0.039 | -0.001 | +0.051 | -0.014 |
| 15 | `jp_nt_ratio_not_extreme` | 3_Japan_Breadth_NT_Flow | X NT-ratio mean-reversion overheat alerts | 2009-04-01 | 92.0 | +1.06 | cap40 | -0.047 | +0.000 | +0.062 | -0.016 |
| 16 | `reg_adx14_trending` | 7_Regime_PriceAction | X Wilder ADX trend-strength charts | 2007-07-20 | 55.8 | +0.53 | cap0 | -0.025 | -0.022 | +0.041 | -0.016 |
| 17 | `cal_not_pre_gw` | 8_Calendar_Anomalies | X Japanese Golden Week position-squaring anomaly | 2007-07-20 | 97.2 | +0.03 | cap40 | -0.019 | +0.000 | +0.004 | -0.017 |
| 18 | `vol_rv_ratio_calm` | 4_Volatility_Credit | X short-vs-long vol regime ratio | 2007-07-20 | 90.9 | -0.15 | cap40 | -0.020 | +0.000 | +0.000 | -0.020 |
| 19 | `macro_us10y_no_spike` | 1_Macro_FX_Carry | X bond-shock / equity de-rating alerts | 2007-07-20 | 92.1 | +0.39 | cap40 | -0.042 | +0.007 | +0.022 | -0.028 |
| 20 | `reg_bias25_not_crash` | 7_Regime_PriceAction | X Japanese 25-day crash threshold | 2007-07-20 | 95.2 | -1.74 | cap40 | -0.029 | +0.000 | +0.000 | -0.029 |
| 21 | `fx_dxy_no_spike` | 1_Macro_FX_Carry | X dollar-wrecking-ball stress charts | 2007-07-20 | 92.1 | +0.09 | cap40 | -0.031 | -0.033 | +0.030 | -0.033 |
| 22 | `cal_not_major_sq_week` | 8_Calendar_Anomalies | X Nikkei options/futures SQ volatility alerts (#SQ週) | 2007-07-20 | 91.8 | -0.20 | cap40 | -0.039 | +0.008 | -0.007 | -0.038 |
| 23 | `jp_dxj_ewj_ratio_up` | 3_Japan_Breadth_NT_Flow | X US-listed Japan ETF foreign-flow charts (DXJ vs EWJ) | 2007-07-20 | 53.4 | +0.09 | cap40 | -0.064 | +0.030 | +0.018 | -0.040 |
| 24 | `jp_topix_above_sma200` | 3_Japan_Breadth_NT_Flow | X broad Japan secular trend filter | 2009-10-28 | 61.0 | -0.55 | cap40 | -0.027 | -0.089 | +0.061 | -0.041 |
| 25 | `macro_us_curve_10y3m_pos` | 1_Macro_FX_Carry | X recession/yield-curve chartists | 2007-07-20 | 87.2 | -0.39 | cap40 | -0.043 | +0.001 | -0.007 | -0.046 |
| 26 | `fx_usdjpy_no_yen_surge` | 1_Macro_FX_Carry | X carry-trade unwind alerts (Aug-2024 style yen spike) | 2007-07-20 | 96.1 | -0.80 | cap40 | -0.046 | +0.000 | -0.003 | -0.048 |
| 27 | `xasset_sox_roc20_pos` | 2_Global_Tech_CrossAsset | X US-to-Japan overnight tech lead-lag charts | 2007-07-20 | 61.1 | +0.02 | cap40 | -0.068 | +0.005 | +0.032 | -0.049 |
| 28 | `xasset_sox_above_sma50` | 2_Global_Tech_CrossAsset | X AI/semicap cycle trackers (TEL/Advantest/Lasertec) | 2007-07-20 | 63.3 | +0.38 | cap40 | -0.043 | -0.015 | +0.003 | -0.049 |
| 29 | `xasset_ndx_above_sma50` | 2_Global_Tech_CrossAsset | X US-Japan growth equity correlation charts | 2007-07-20 | 69.5 | -0.05 | cap40 | -0.041 | -0.032 | +0.015 | -0.050 |
| 30 | `reg_di_plus_above_minus` | 7_Regime_PriceAction | X directional movement DMI charts | 2007-07-20 | 51.6 | +0.04 | cap40 | -0.061 | -0.026 | +0.040 | -0.054 |
| 31 | `xasset_oil_no_shock` | 2_Global_Tech_CrossAsset | X Japan energy-import cost shock charts | 2007-07-20 | 92.8 | -0.94 | cap40 | -0.054 | -0.002 | -0.001 | -0.055 |
| 32 | `cal_not_sell_in_may` | 8_Calendar_Anomalies | X Japanese seasonal anomaly charts (#セルインメイ) | 2007-07-20 | 57.6 | +0.86 | cap40 | -0.042 | -0.024 | -0.003 | -0.055 |
| 33 | `vol_downside_semivol_calm` | 4_Volatility_Credit | X Sortino / downside-risk quant accounts | 2007-07-20 | 82.7 | -0.48 | cap40 | -0.050 | -0.023 | +0.011 | -0.056 |
| 34 | `trend_close_above_sma75` | 5_Trend_MA_Systems | X Japanese 75-day MA standard (#75日線) | 2007-07-20 | 59.4 | -0.10 | cap40 | -0.063 | -0.028 | +0.039 | -0.057 |
| 35 | `vol_move_below_120` | 4_Volatility_Credit | X bond-market volatility macro KOLs (#MOVE) | 2007-07-20 | 85.7 | +0.27 | cap40 | -0.063 | -0.031 | +0.034 | -0.061 |
| 36 | `vol_vix_below_25` | 4_Volatility_Credit | X elevated-fear threshold | 2007-07-20 | 81.7 | -1.09 | cap40 | -0.092 | +0.000 | +0.054 | -0.065 |
| 37 | `fx_audjpy_roc20_pos` | 1_Macro_FX_Carry | X commodity-FX carry momentum KOLs | 2007-07-20 | 54.4 | +0.23 | cap40 | -0.089 | -0.005 | +0.050 | -0.066 |
| 38 | `jp_topix_above_sma50` | 3_Japan_Breadth_NT_Flow | X broad Japanese market confirmation charts | 2009-03-17 | 60.9 | -1.00 | cap40 | -0.082 | +0.014 | +0.017 | -0.066 |
| 39 | `trend_ichimoku_tk_cross` | 5_Trend_MA_Systems | X Japanese Ichimoku conversion/base cross | 2007-07-20 | 57.8 | -0.39 | cap40 | -0.096 | +0.003 | +0.052 | -0.069 |
| 40 | `jp_nt_ratio_roc20_pos` | 3_Japan_Breadth_NT_Flow | X Nikkei-over-TOPIX momentum rotation | 2009-02-03 | 53.7 | -0.77 | cap40 | -0.148 | +0.045 | +0.107 | -0.072 |
| 41 | `mom_rsi2_not_extreme_ob` | 6_Momentum_Oscillators | X short-term mean-reversion KOLs | 2007-07-20 | 83.5 | +0.50 | cap40 | -0.066 | -0.004 | -0.011 | -0.073 |
| 42 | `reg_ulcer63_calm` | 7_Regime_PriceAction | GOLD Research Desk promoted drawdown-stress filter | 2007-07-20 | 46.3 | +0.53 | cap40 | -0.092 | -0.010 | +0.046 | -0.074 |
| 43 | `mom_stoch_k_above_d` | 6_Momentum_Oscillators | X swing oscillator charts | 2007-07-20 | 50.1 | -0.28 | cap40 | -0.090 | +0.025 | +0.005 | -0.075 |
| 44 | `xasset_spx_above_sma50` | 2_Global_Tech_CrossAsset | X global equity beta / Wall Street lead charts | 2007-07-20 | 68.3 | +0.01 | cap40 | -0.069 | -0.036 | +0.023 | -0.075 |
| 45 | `jp_breadth_not_overbought` | 3_Japan_Breadth_NT_Flow | X breadth overheat / distribution warning | 2022-10-27 | 86.3 | +2.27 | cap40 | -0.008 | -0.015 | -0.119 | -0.075 |
| 46 | `fx_usdjpy_above_sma60` | 1_Macro_FX_Carry | X Japan export-earnings trend charts | 2007-07-20 | 53.0 | +0.21 | cap40 | -0.082 | -0.020 | +0.032 | -0.076 |
| 47 | `xasset_sox_n225_rel_up` | 2_Global_Tech_CrossAsset | X cross-market tech leadership ratio charts | 2007-07-20 | 55.1 | +0.67 | cap40 | -0.061 | -0.011 | -0.022 | -0.077 |
| 48 | `trend_close_above_sma200` | 5_Trend_MA_Systems | X universal bull/bear regime line (#200日線) | 2007-07-20 | 61.6 | +0.28 | cap40 | -0.085 | -0.054 | +0.057 | -0.083 |
| 49 | `fx_usdjpy_vol20_calm` | 1_Macro_FX_Carry | X FX volatility & BOJ intervention watchers | 2007-07-20 | 85.8 | -0.26 | cap40 | -0.100 | -0.005 | +0.034 | -0.085 |
| 50 | `trend_sma50_above_sma200` | 5_Trend_MA_Systems | X institutional Golden Cross / Death Cross | 2007-07-20 | 60.9 | +0.50 | cap40 | -0.093 | -0.034 | +0.048 | -0.086 |
| 51 | `trend_close_above_sma50` | 5_Trend_MA_Systems | X institutional medium-term trend line | 2007-07-20 | 58.5 | -0.11 | cap40 | -0.096 | -0.028 | +0.035 | -0.092 |
| 52 | `jp_nt_ratio_above_sma20` | 3_Japan_Breadth_NT_Flow | X Japanese equity KOLs (#NT倍率, nikkei225jp) | 2009-02-02 | 52.3 | -0.83 | cap40 | -0.135 | +0.077 | +0.009 | -0.092 |
| 53 | `mom_macd_hist_pos` | 6_Momentum_Oscillators | X MACD impulse screenshots | 2007-07-20 | 51.1 | -0.34 | cap40 | -0.091 | +0.000 | -0.010 | -0.096 |
| 54 | `trend_sma200_slope20_pos` | 5_Trend_MA_Systems | X secular trend slope filter | 2007-07-20 | 63.1 | +0.72 | cap40 | -0.091 | -0.058 | +0.042 | -0.099 |
| 55 | `vol_credit_hyg_ief_sma63` | 4_Volatility_Credit | X intermediate credit cycle (V5-Opt credit proxy) | 2007-07-20 | 63.8 | +0.08 | cap40 | -0.084 | -0.047 | +0.012 | -0.101 |
| 56 | `trend_close_above_sma300` | 5_Trend_MA_Systems | GOLD Research Desk macro regime boundary | 2007-07-20 | 64.0 | +0.30 | cap40 | -0.098 | -0.054 | +0.040 | -0.105 |
| 57 | `xasset_ndx_above_sma200` | 2_Global_Tech_CrossAsset | X global tech regime filter | 2007-07-20 | 80.3 | +1.14 | cap40 | -0.099 | -0.039 | +0.017 | -0.110 |
| 58 | `vol_vix_below_20` | 4_Volatility_Credit | X global risk-regime / VIX calm charts | 2007-07-20 | 63.7 | -0.15 | cap40 | -0.101 | -0.061 | +0.041 | -0.111 |
| 59 | `xasset_hsi_above_sma50` | 2_Global_Tech_CrossAsset | X Asia-Pacific risk appetite / China spillover | 2007-07-20 | 52.2 | +0.51 | cap40 | -0.085 | -0.048 | -0.006 | -0.112 |
| 60 | `reg_ker20_clean` | 7_Regime_PriceAction | GOLD Research Desk promoted regime filter | 2007-07-20 | 29.7 | +0.66 | cap40 | -0.117 | -0.027 | +0.033 | -0.114 |
| 61 | `trend_ema12_above_ema26` | 5_Trend_MA_Systems | X fast trend-following crossover | 2007-07-20 | 59.3 | -0.14 | cap40 | -0.102 | -0.040 | +0.015 | -0.114 |
| 62 | `mom_macd_above_zero` | 6_Momentum_Oscillators | X MACD zero-line trend regime | 2007-07-20 | 59.3 | -0.14 | cap40 | -0.102 | -0.040 | +0.015 | -0.114 |
| 63 | `fx_usdjpy_roc20_pos` | 1_Macro_FX_Carry | X FX momentum traders (#USDJPY #日経平均) | 2007-07-20 | 52.9 | +0.13 | cap40 | -0.140 | -0.001 | +0.051 | -0.115 |
| 64 | `reg_mfi14_above_50` | 7_Regime_PriceAction | X Money Flow Index volume-weighted RSI | 2007-07-20 | 58.9 | +0.04 | cap40 | -0.111 | -0.013 | +0.005 | -0.115 |
| 65 | `vol_vix_falling_5d` | 4_Volatility_Credit | X post-panic vol crush recovery charts | 2007-07-20 | 53.5 | -0.06 | cap40 | -0.123 | -0.003 | +0.018 | -0.115 |
| 66 | `trend_ichimoku_above_cloud` | 5_Trend_MA_Systems | X Japanese Ichimoku Kinko Hyo (#一目均衡表 雲) | 2007-07-20 | 55.5 | -0.07 | cap40 | -0.106 | -0.041 | +0.016 | -0.118 |
| 67 | `mom_roc126_pos` | 6_Momentum_Oscillators | GOLD Research Desk 6M momentum vote | 2007-07-20 | 59.1 | +0.39 | cap40 | -0.091 | -0.073 | +0.013 | -0.121 |
| 68 | `fx_dxy_below_sma50` | 1_Macro_FX_Carry | X global liquidity & dollar cycle accounts | 2007-07-20 | 47.7 | +0.11 | cap40 | -0.116 | -0.039 | +0.024 | -0.123 |
| 69 | `xasset_spx_above_sma200` | 2_Global_Tech_CrossAsset | X global bull/bear market regime | 2007-07-20 | 76.8 | +1.14 | cap40 | -0.122 | -0.047 | +0.042 | -0.125 |
| 70 | `reg_chop14_trending` | 7_Regime_PriceAction | GOLD Research Desk / TradingView Choppiness Index | 2007-07-20 | 69.1 | -0.06 | cap40 | -0.120 | -0.025 | +0.014 | -0.125 |
| 71 | `xasset_sox_above_sma200` | 2_Global_Tech_CrossAsset | X secular semiconductor bull/bear charts | 2007-07-20 | 72.1 | +1.66 | cap40 | -0.106 | -0.048 | +0.009 | -0.125 |
| 72 | `mom_roc63_pos` | 6_Momentum_Oscillators | GOLD Research Desk 3M momentum vote | 2007-07-20 | 57.7 | +0.12 | cap40 | -0.121 | -0.038 | +0.022 | -0.129 |
| 73 | `mom_roc252_pos` | 6_Momentum_Oscillators | X time-series momentum (Moskowitz 12M) | 2007-07-20 | 63.1 | +0.45 | cap40 | -0.122 | -0.060 | +0.041 | -0.132 |
| 74 | `fx_eurjpy_above_sma50` | 1_Macro_FX_Carry | X cross-yen risk-appetite charts | 2007-07-20 | 54.0 | +0.21 | cap40 | -0.166 | +0.006 | +0.054 | -0.136 |
| 75 | `cal_year_end_rally` | 8_Calendar_Anomalies | X Japanese year-end rally (#掉尾の一振) | 2007-07-20 | 16.5 | +0.73 | cap40 | -0.145 | -0.033 | +0.049 | -0.137 |
| 76 | `macro_us_curve_steepening` | 1_Macro_FX_Carry | X macro reflation / steepener charts | 2007-07-20 | 50.6 | +0.15 | cap40 | -0.120 | -0.018 | -0.018 | -0.138 |
| 77 | `reg_near_52w_high` | 7_Regime_PriceAction | GOLD Research Desk / O'Neil 52W-high breakout | 2007-07-20 | 56.8 | -0.35 | cap40 | -0.140 | -0.053 | +0.037 | -0.148 |
| 78 | `trend_sma25_above_sma75` | 5_Trend_MA_Systems | X Japanese equity classic Golden/Dead Cross | 2007-07-20 | 59.2 | +0.33 | cap40 | -0.142 | -0.034 | +0.021 | -0.148 |
| 79 | `trend_close_above_sma100` | 5_Trend_MA_Systems | X intermediate trend filter | 2007-07-20 | 60.3 | +0.09 | cap40 | -0.149 | -0.034 | +0.022 | -0.155 |
| 80 | `cal_turn_of_month` | 8_Calendar_Anomalies | X Japanese NISA/tsumitate monthly inflow anomaly | 2007-07-20 | 37.3 | +0.04 | cap40 | -0.175 | -0.002 | +0.033 | -0.159 |
| 81 | `vol_credit_hyg_ief_sma20` | 4_Volatility_Credit | X credit-spread risk-on/off charts (HYG/IEF) | 2007-07-20 | 59.1 | +0.14 | cap40 | -0.164 | -0.015 | +0.015 | -0.164 |
| 82 | `fx_usdjpy_above_sma200` | 1_Macro_FX_Carry | X macro regime charts (Yen structural trend) | 2007-07-20 | 53.5 | -0.43 | cap40 | -0.159 | -0.015 | +0.001 | -0.166 |
| 83 | `xasset_sox_above_sma20` | 2_Global_Tech_CrossAsset | X semiconductor/N225 KOLs (#SOX #半導体) | 2007-07-20 | 59.7 | +0.10 | cap40 | -0.163 | -0.002 | -0.009 | -0.168 |
| 84 | `trend_supertrend_bull` | 5_Trend_MA_Systems | X TradingView Pine SuperTrend screenshots | 2007-07-20 | 54.3 | -0.39 | cap40 | -0.173 | -0.023 | +0.027 | -0.171 |
| 85 | `mom_williams_r_bull` | 6_Momentum_Oscillators | X upper-half range momentum filter | 2007-07-20 | 60.0 | -0.33 | cap40 | -0.163 | -0.029 | +0.004 | -0.176 |
| 86 | `fx_usdjpy_above_sma20` | 1_Macro_FX_Carry | X Japan macro/FX KOLs (MacroMicro USD/JPY vs N225 overlay) | 2007-07-20 | 52.8 | -0.24 | cap40 | -0.197 | +0.011 | +0.027 | -0.178 |
| 87 | `cal_mon_tue_avoid` | 8_Calendar_Anomalies | X day-of-week Nikkei anomaly charts | 2007-07-20 | 61.3 | +0.01 | cap40 | -0.158 | -0.031 | -0.015 | -0.181 |
| 88 | `vol_rv20_below_22` | 4_Volatility_Credit | X realized-volatility targeting KOLs | 2007-07-20 | 65.2 | -0.55 | cap40 | -0.168 | -0.053 | +0.019 | -0.185 |
| 89 | `reg_obv_above_sma20` | 7_Regime_PriceAction | X volume-accumulation KOL charts | 2007-07-20 | 57.7 | -0.09 | cap40 | -0.179 | -0.038 | +0.026 | -0.185 |
| 90 | `trend_close_above_sma25` | 5_Trend_MA_Systems | X Japanese 25-day MA standard (#25日線) | 2007-07-20 | 58.1 | -0.34 | cap40 | -0.213 | +0.008 | +0.018 | -0.200 |
| 91 | `mom_cci20_above_0` | 6_Momentum_Oscillators | X Commodity Channel Index trend filter | 2007-07-20 | 57.6 | -0.38 | cap40 | -0.200 | -0.029 | +0.021 | -0.204 |
| 92 | `reg_donchian20_bull` | 7_Regime_PriceAction | X Turtle/Donchian channel breakout charts | 2007-07-20 | 60.5 | -0.37 | cap40 | -0.203 | -0.029 | +0.015 | -0.210 |
| 93 | `mom_rsi14_above_50` | 6_Momentum_Oscillators | X bullish momentum regime (RSI > 50) | 2007-07-20 | 58.6 | -0.33 | cap40 | -0.216 | -0.027 | +0.023 | -0.218 |
| 94 | `trend_close_above_sma20` | 5_Trend_MA_Systems | X short-term swing trend line | 2007-07-20 | 57.6 | -0.33 | cap40 | -0.223 | -0.029 | +0.021 | -0.227 |
| 95 | `reg_bb_pos_above_mid` | 7_Regime_PriceAction | X Bollinger Band upper-half walk (#ボリンジャーバンド) | 2007-07-20 | 57.6 | -0.33 | cap40 | -0.223 | -0.029 | +0.021 | -0.227 |
| 96 | `xasset_spx_roc5_pos` | 2_Global_Tech_CrossAsset | X short-term US lead-lag momentum | 2007-07-20 | 59.1 | -0.16 | cap40 | -0.238 | +0.001 | +0.012 | -0.232 |
| 97 | `jp_nt_ratio_above_sma60` | 3_Japan_Breadth_NT_Flow | X large-cap vs broad-market rotation charts | 2009-04-01 | 52.7 | -1.47 | cap40 | -0.245 | +0.005 | -0.003 | -0.244 |
| 98 | `jp_breadth_above_50` | 3_Japan_Breadth_NT_Flow | X Japanese breadth charts (2022-2026 local auxiliary) | 2022-10-27 | 84.3 | -0.60 | cap40 | -0.177 | -0.012 | -0.324 | -0.345 |
| 99 | `vol_nikkei_vi_below_24` | 4_Volatility_Credit | X Japanese options fear index (#日経VI, 2023-2026) | 2023-01-04 | 54.7 | -1.32 | cap40 | -0.709 | -0.118 | -0.629 | -1.083 |
| 100 | `vol_vi_vix_spread_calm` | 4_Volatility_Credit | X Japan-idiosyncratic vol premium charts | 2023-01-04 | 47.1 | -1.03 | cap40 | -1.030 | +0.203 | -0.575 | -1.216 |
