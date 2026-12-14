# Nikkei 225 4-Pillar Study: Derivatives, Credit, Corporate Bonds & US Dollar

- **Evaluation Window**: `2007-07-20 .. 2026-11-17` (5bp fee/slippage, strictly causal `obs_date < nikkei_date`, max 10-day stale gap).
- **V5-Opt Baseline**: `12.56%` CAGR, `-26.18%` MaxDD, `0.480` Calmar.
- **Cycle Validation v17 Baseline**: `sma-cross+v17` `7.97%` CAGR / `-38.79%` MaxDD / `0.205` Calmar; `roc-momentum+v17` `5.37%` CAGR / `-53.70%` MaxDD / `0.100` Calmar.
- **Data Note**: FRED OAS endpoints (`fred.stlouisfed.org`) timed out on this network; all 8 Yahoo Finance series (`^VIX3M`, `^SKEW`, `^VVIX`, `LQD`, `HYG`, `IEF`, `SHY`, `EMB`) plus existing `DX-Y.NYB`, `JPY=X`, `^MOVE`, `VIX`, and `HYG/IEF` completed cleanly.

## Complete 32-Rule Results (Sorted by Joint dCalmar = V5-Opt + Cycle v17)

| # | ID | Group | Stress% | V5 Mode | V5 dCalmar (dCAGR / dDD) | V5 Sub [P1/P2/P3] | Cycle Mode | Cycle dCalmar (T / M) | Cycle Sub [P1/P2/P3] | Joint |
|---:|---|---|---:|---|---|---|---:|---|---|---:|
| 1 | `drv_vvix_no_spike` | 1_Single_Derivatives | 6.29% | block_inc | +0.177 * (+0.94%/+5.62%) | +0.162/+0.131/+0.008 | cap0_exit | +0.012 * (-0.001/+0.026) | +0.016/+0.023/+0.008 | +0.189 |
| 2 | `jnt_dxy_sma50_hyg_lqd` | 4_Joint_Confluence | 22.17% | block_inc | +0.099 (-0.08%/+4.61%) | +0.053/+0.110/-0.164 | cap0_exit | +0.004 (-0.007/+0.014) | -0.033/+0.083/+0.001 | +0.103 |
| 3 | `drv_vvix_calm` | 1_Single_Derivatives | 10.65% | block_inc | +0.073 (-0.82%/+4.95%) | +0.034/-0.027/-0.177 | cap0_exit | +0.026 * (+0.014/+0.037) | +0.013/+0.092/+0.002 | +0.099 |
| 4 | `bond_emb_ief_no_drop` | 2_Single_CorpBond | 7.84% | block_inc | +0.062 (-0.61%/+3.88%) | -0.001/+0.094/-0.322 | cap0_exit | +0.026 (+0.016/+0.036) | +0.035/+0.012/-0.006 | +0.088 |
| 5 | `bond_lqd_ief_no_drop` | 2_Single_CorpBond | 6.73% | block_inc | +0.075 (-0.20%/+3.92%) | -0.075/+0.106/-0.190 | cap0_exit | +0.007 * (+0.015/-0.001) | +0.001/+0.012/+0.013 | +0.082 |
| 6 | `bond_lqd_ief_sma63` | 2_Single_CorpBond | 40.86% | block_inc | +0.076 (-1.83%/+6.89%) | +0.093/+0.115/-0.781 | cap0_exit | -0.008 (-0.040/+0.023) | -0.040/+0.057/+0.627 | +0.068 |
| 7 | `jnt_vote_2of4_stress` | 4_Joint_Confluence | 9.17% | block_inc | +0.041 (-0.44%/+2.92%) | -0.142/+0.123/-0.137 | cap0_exit | +0.027 * (+0.020/+0.033) | +0.037/+0.012/+0.000 | +0.068 |
| 8 | `drv_vix_term_calm` | 1_Single_Derivatives | 11.05% | block_inc | +0.025 (-0.65%/+2.59%) | -0.151/+0.085/-0.119 | cap0_exit | +0.040 * (+0.035/+0.046) | +0.055/+0.039/+0.007 | +0.065 |
| 9 | `bond_hyg_lqd_no_drop` | 2_Single_CorpBond | 8.70% | cap40 | +0.003 (-0.96%/+2.17%) | -0.170/+0.033/-0.077 | entry_gate | +0.018 * (+0.002/+0.033) | +0.022/+0.011/+0.003 | +0.021 |
| 10 | `drv_skew_calm` | 1_Single_Derivatives | 13.02% | block_inc | +0.006 * (+0.17%/+0.00%) | +0.000/+0.016/+0.008 | cap0_exit | +0.009 (+0.000/+0.018) | +0.000/-0.022/+0.342 | +0.015 |
| 11 | `bond_hyg_ief_no_drop` | 2_Single_CorpBond | 10.80% | cap40 | -0.008 (-1.04%/+1.77%) | -0.207/+0.065/-0.086 | cap0_exit | +0.022 (+0.010/+0.033) | +0.030/+0.014/-0.006 | +0.014 |
| 12 | `jnt_yen_and_vix_term` | 4_Joint_Confluence | 1.48% | cap40 | +0.007 (+0.09%/+0.19%) | -0.006/+0.024/+0.000 | cap0_exit | +0.007 * (+0.014/+0.000) | +0.007/+0.000/+0.000 | +0.014 |
| 13 | `jnt_dxy3_and_vix_term` | 4_Joint_Confluence | 2.01% | block_inc | -0.006 (-0.16%/+0.00%) | +0.100/-0.006/+0.000 | cap0_exit | +0.016 * (+0.000/+0.032) | +0.023/+0.005/+0.000 | +0.010 |
| 14 | `jnt_vix_term_and_move` | 4_Joint_Confluence | 3.03% | block_inc | +0.006 (+0.08%/+0.19%) | -0.006/+0.010/+0.028 | cap0_exit | +0.004 * (+0.007/+0.000) | +0.000/+0.006/+0.020 | +0.010 |
| 15 | `usd_dxy_no_spike_3pct` | 3_Single_USDollar | 7.88% | block_inc | +0.000 (-0.09%/+0.19%) | +0.113/+0.034/-0.058 | cap0_exit | +0.008 (-0.017/+0.032) | -0.001/+0.033/+0.038 | +0.008 |
| 16 | `jnt_dual_credit_contagion` | 4_Joint_Confluence | 3.49% | cap40 | +0.007 (-0.23%/+0.89%) | -0.031/+0.044/-0.048 | cap0_exit | +0.001 * (+0.000/+0.002) | +0.000/+0.005/+0.000 | +0.008 |
| 17 | `usd_dxy_no_spike_4pct` | 3_Single_USDollar | 3.75% | block_inc | +0.001 * (-0.05%/+0.19%) | +0.011/+0.023/+0.000 | cap0_exit | +0.005 * (-0.020/+0.030) | +0.007/+0.009/+0.015 | +0.006 |
| 18 | `jnt_dxy3_credit_vix` | 4_Joint_Confluence | 1.69% | block_inc | -0.006 (-0.16%/+0.00%) | +0.100/-0.006/+0.000 | cap0_exit | +0.012 * (+0.000/+0.024) | +0.015/+0.005/+0.000 | +0.006 |
| 19 | `drv_move_no_spike` | 1_Single_Derivatives | 9.61% | cap40 | -0.014 (-0.46%/+0.19%) | -0.063/+0.024/+0.109 | cap0_exit | +0.018 (+0.025/+0.011) | +0.007/-0.002/+0.280 | +0.004 |
| 20 | `drv_vix_term_extreme` | 1_Single_Derivatives | 4.53% | cap40 | -0.007 (-0.26%/+0.19%) | -0.101/+0.036/-0.026 | cap0_exit | +0.008 (+0.015/+0.000) | +0.012/+0.019/-0.004 | +0.001 |
| 21 | `jnt_vix_term_hyg_drop` | 4_Joint_Confluence | 5.67% | cap40 | -0.028 (-0.80%/+0.19%) | -0.192/+0.034/+0.000 | cap0_exit | +0.029 * (+0.017/+0.041) | +0.040/+0.002/+0.000 | +0.001 |
| 22 | `jnt_vote_2of4_with_yen` | 4_Joint_Confluence | 7.30% | block_inc | -0.025 (-0.74%/+0.19%) | -0.138/+0.052/-0.021 | cap0_exit | +0.020 * (+0.007/+0.032) | +0.027/+0.002/+0.000 | -0.005 |
| 23 | `jnt_vix_term_lqd_drop` | 4_Joint_Confluence | 3.83% | block_inc | -0.007 (-0.26%/+0.19%) | -0.046/+0.039/+0.000 | cap0_exit | +0.001 * (+0.001/+0.000) | +0.000/+0.002/+0.000 | -0.006 |
| 24 | `jnt_dxy3_and_hyg_drop` | 4_Joint_Confluence | 2.35% | block_inc | -0.027 (-0.70%/+0.00%) | -0.133/-0.009/-0.021 | cap0_exit | +0.020 * (+0.000/+0.041) | +0.025/+0.005/+0.000 | -0.007 |
| 25 | `jnt_vote_3of4_stress` | 4_Joint_Confluence | 4.51% | cap40 | -0.027 (-0.80%/+0.19%) | -0.138/+0.034/-0.059 | cap0_exit | +0.020 * (+0.001/+0.039) | +0.025/+0.002/+0.000 | -0.007 |
| 26 | `bond_hyg_shy_no_drop` | 2_Single_CorpBond | 9.04% | cap40 | -0.033 (-0.92%/+0.14%) | -0.232/+0.065/-0.054 | entry_gate | +0.022 * (+0.000/+0.045) | +0.026/+0.010/+0.000 | -0.011 |
| 27 | `jnt_dxy3_and_hyg_sma63` | 4_Joint_Confluence | 4.53% | block_inc | -0.013 (-0.34%/+0.00%) | +0.112/-0.006/-0.058 | cap0_exit | -0.003 (-0.029/+0.024) | -0.002/+0.000/+0.000 | -0.016 |
| 28 | `bond_hyg_lqd_sma63` | 2_Single_CorpBond | 41.90% | block_inc | -0.005 (-1.12%/+2.07%) | -0.124/+0.038/-0.197 | cap0_exit | -0.013 (-0.034/+0.007) | -0.031/+0.100/-0.005 | -0.018 |
| 29 | `jnt_yen_and_hyg_drop` | 4_Joint_Confluence | 1.86% | cap40 | -0.022 (-0.07%/-1.11%) | -0.008/+0.011/-0.018 | entry_gate | +0.000 (+0.000/+0.000) | +0.000/+0.000/+0.000 | -0.022 |
| 30 | `usd_usdjpy_no_yen_surge` | 3_Single_USDollar | 3.85% | block_inc | -0.030 (-0.18%/-1.35%) | +0.000/-0.014/-0.105 | entry_gate | -0.002 (+0.000/-0.003) | +0.000/+0.000/-0.116 | -0.032 |
| 31 | `bond_hyg_ief_sma63` | 2_Single_CorpBond | 36.21% | block_inc | -0.054 (-2.66%/+2.96%) | -0.157/+0.034/-0.621 | entry_gate | -0.017 (-0.047/+0.012) | -0.034/+0.029/+0.031 | -0.071 |
| 32 | `usd_dxy_below_sma50` | 3_Single_USDollar | 52.30% | block_inc | -0.094 (-2.72%/+0.66%) | -0.101/+0.029/-0.226 | entry_gate | -0.007 (-0.039/+0.024) | -0.027/+0.006/-0.075 | -0.101 |

`*` indicates all three subperiods (`P1: 2007-2015`, `P2: 2016-2021`, `P3: 2022-2026`) are non-negative (`>= 0`) under the selected mode.

## Key Group Averages

| Group | Count | Avg V5 Best dCalmar | V5 All-Sub NonNeg | Avg Cycle Best dCalmar | Cycle All-Sub NonNeg |
|---|---:|---:|---:|---:|---:|
| 1_Single_Derivatives | 6 | +0.043 | 2/6 | +0.019 | 3/6 |
| 2_Single_CorpBond | 8 | +0.014 | 0/8 | +0.007 | 3/8 |
| 3_Single_USDollar | 4 | -0.031 | 1/4 | +0.001 | 1/4 |
| 4_Joint_Confluence | 14 | -0.000 | 0/14 | +0.011 | 11/14 |
