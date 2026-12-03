import { adx, atr, rsi, roc, macd, type NumericSeries } from "./indicators";
import { buildRawContextCurves, smoothContext, buildContextQuantiles, CONTEXT_PERIODS, CONTEXT_QUANTILES } from "./market-context";
import { DAILY_HISTORY_LIMIT } from "@/lib/market/history";
import type { MarketBar } from "@/lib/market/types";

export const OTHER_TREND_TABS = ["strength", "atr", "breadth", "vi", "vix", "spread", "rate", "rateChange", "roc", "macd", "dmi"] as const;
const BIAS_TREND_TABS = CONTEXT_PERIODS.map(period => `bias${period}` as const);
const SLOPE_TREND_TABS = CONTEXT_PERIODS.map(period => `slope${period}` as const);
export const VISIBLE_TREND_TABS = ["v5", ...BIAS_TREND_TABS, ...SLOPE_TREND_TABS, "atr", "breadth", "vix", "spread"] as const;
export type TrendTab = typeof VISIBLE_TREND_TABS[number] | typeof OTHER_TREND_TABS[number];
export interface TrendPanelLine { key: string; values: NumericSeries; rawValues?: NumericSeries }
export interface TrendPanelQuantileLine { key: string; percentile: number; extreme: boolean; values: NumericSeries }
interface Observation { date: string; value: number }
export interface TrendAuxiliary {
  metadata: { model: string; identity: string; candidateHash: string; ratesHash: string };
  breadth: Array<{ date: string; above50: number | null; above200: number | null; above200YoY: number | null; coverage50: number; coverage200: number }>;
  vi: Observation[]; vix: Observation[]; credit: Observation[];
  vvix?: Observation[]; vix3m?: Observation[]; skew?: Observation[]; igCredit?: Observation[]; move?: Observation[];
  rates: Array<{date: string; yield2: number; yield10: number}>;
}
/** No same-source-day use, bounded age, no forward draw through stale inputs. */
export function alignPriorTrendSeries(dates: readonly string[], input: readonly Observation[]): NumericSeries {
  if(dates.length>DAILY_HISTORY_LIMIT||input.length>DAILY_HISTORY_LIMIT)throw new Error("Trend auxiliary history exceeds limit");
  for(let i=0;i<input.length;i++)if(!Number.isFinite(input[i].value)||!/^\d{4}-\d{2}-\d{2}$/.test(input[i].date)||i&&input[i].date<=input[i-1].date)throw new Error("Invalid auxiliary observations");
  let cursor=-1;
  return dates.map((date,i)=>{
    if(i&&date<=dates[i-1])throw new Error("Unordered trend dates");
    while(cursor+1<input.length&&input[cursor+1].date<date)cursor++;
    return cursor<0||Date.parse(date)-Date.parse(input[cursor].date)>7*86400000?null:input[cursor].value;
  });
}
export function buildTrendPanel(
  bars: readonly MarketBar[],
  tab: Exclude<TrendTab, "v5">,
  auxiliary: TrendAuxiliary | null = null,
): TrendPanelLine[] {
  const biasIndex = BIAS_TREND_TABS.indexOf(tab as (typeof BIAS_TREND_TABS)[number]);
  if (biasIndex >= 0) {
    const { bias } = buildRawContextCurves(bars);
    return [{ key: tab, values: smoothContext(bias[biasIndex]), rawValues: bias[biasIndex] }];
  }
  const slopeIndex = SLOPE_TREND_TABS.indexOf(tab as (typeof SLOPE_TREND_TABS)[number]);
  if (slopeIndex >= 0) {
    const { slope } = buildRawContextCurves(bars);
    return [{ key: tab, values: smoothContext(slope[slopeIndex]), rawValues: slope[slopeIndex] }];
  }
  if (tab === "strength") {
    const close = bars.map(b => b.close);
    const strength = adx([...bars], 14);
    const efficiency = close.map((v, i) => {
      if (i < 20) return null;
      let path = 0;
      for (let j = i - 19; j <= i; j++) path += Math.abs(close[j] - close[j - 1]);
      return path ? 100 * Math.abs(v - close[i - 20]) / path : 0;
    });
    return [{ key: "adx", values: strength.adx }, { key: "rsi", values: rsi(close, 14) }, { key: "efficiency", values: efficiency }];
  }
  if (tab === "atr") {
    const volatility = atr([...bars], 14);
    return [{ key: "atr", values: volatility.map((v, i) => v === null ? null : 100 * v / bars[i].close) }];
  }
  if (tab === "roc") {
    return [{ key: "roc", values: roc(bars.map(b => b.close), 10) }];
  }
  if (tab === "macd") {
    // The standalone reference uses EMA difference minus signal (without 2x).
    return [{ key: "macd", values: macd(bars.map(b => b.close), 12, 26, 9).histogram.map(v => v === null ? null : v / 2) }];
  }
  if (tab === "dmi") {
    const strength = adx([...bars], 14);
    return [{ key: "dmi", values: strength.plusDi.map((v, i) => v === null || strength.minusDi[i] === null ? null : v - strength.minusDi[i]!) }];
  }
  const dates = bars.map(b => b.time);
  const empty = () => bars.map(() => null);
  const prior = (values: Observation[]) => alignPriorTrendSeries(dates, values);
  if (tab === "breadth") {
    const breadth = new Map(auxiliary?.breadth.map(row => [row.date, row]));
    return ["above50", "above200", "above200YoY"].map(key => ({
      key,
      values: dates.map(date => {
        const row = breadth.get(date);
        return !row || row.coverage200 < .9 || row.coverage50 < .9 ? null : row[key as "above50"] ?? null;
      }),
    }));
  }
  if (tab === "vi") return [{ key: "vi", values: auxiliary ? prior(auxiliary.vi) : empty() }];
  if (tab === "vix") return [{ key: "vix", values: auxiliary ? prior(auxiliary.vix) : empty() }];
  if (tab === "spread") {
    return [{ key: "spread", values: auxiliary ? prior(auxiliary.rates.map(r => ({ date: r.date, value: r.yield10 - r.yield2 }))) : empty() }];
  }
  if (tab === "rate") {
    return [{ key: "rate", values: auxiliary ? prior(auxiliary.rates.map(r => ({ date: r.date, value: r.yield10 }))) : empty() }];
  }
  return ["rise20", "curve20"].map(key => ({
    key,
    values: auxiliary ? prior(auxiliary.rates.flatMap((r, i) => i < 20 ? [] : [{
      date: r.date,
      value: 100 * (key === "rise20" ? r.yield10 - auxiliary.rates[i - 20].yield10 : (r.yield10 - r.yield2) - (auxiliary.rates[i - 20].yield10 - auxiliary.rates[i - 20].yield2)),
    }])) : empty(),
  }));
}

export function buildTrendPanels(bars: readonly MarketBar[], auxiliary: TrendAuxiliary | null = null) {
  const close=bars.map(b=>b.close),volatility=atr([...bars],14),strength=adx([...bars],14);
  const panels={} as Record<Exclude<TrendTab,"v5">,TrendPanelLine[]>;
  const { bias, slope } = buildRawContextCurves(bars);
  BIAS_TREND_TABS.forEach((key, index) => {
    panels[key] = [{ key, values: smoothContext(bias[index]), rawValues: bias[index] }];
  });
  SLOPE_TREND_TABS.forEach((key, index) => {
    panels[key] = [{ key, values: smoothContext(slope[index]), rawValues: slope[index] }];
  });
  const efficiency=close.map((v,i)=>{if(i<20)return null;let path=0;for(let j=i-19;j<=i;j++)path+=Math.abs(close[j]-close[j-1]);return path?100*Math.abs(v-close[i-20])/path:0;});
  panels.strength=[{key:"adx",values:strength.adx},{key:"rsi",values:rsi(close,14)},{key:"efficiency",values:efficiency}];
  panels.atr=[{key:"atr",values:volatility.map((v,i)=>v===null?null:100*v/close[i])}];
  panels.roc=[{key:"roc",values:roc(close,10)}];
  // The standalone reference uses EMA difference minus signal (without2x).
  panels.macd=[{key:"macd",values:macd(close,12,26,9).histogram.map(v=>v===null?null:v/2)}];
  panels.dmi=[{key:"dmi",values:strength.plusDi.map((v,i)=>v===null||strength.minusDi[i]===null?null:v-strength.minusDi[i]!)}];
  const dates=bars.map(b=>b.time),empty=()=>bars.map(()=>null),prior=(values:Observation[])=>alignPriorTrendSeries(dates,values);
  const breadth=new Map(auxiliary?.breadth.map(row=>[row.date,row]));
  panels.breadth=["above50","above200","above200YoY"].map(key=>({key,values:dates.map(date=>{const row=breadth.get(date);return !row||row.coverage200<.9||row.coverage50<.9?null:row[key as "above50"]??null;})}));
  panels.vi=[{key:"vi",values:auxiliary?prior(auxiliary.vi):empty()}];panels.vix=[{key:"vix",values:auxiliary?prior(auxiliary.vix):empty()}];
  panels.spread=[{key:"spread",values:auxiliary?prior(auxiliary.rates.map(r=>({date:r.date,value:r.yield10-r.yield2}))):empty()}];
  panels.rate=[{key:"rate",values:auxiliary?prior(auxiliary.rates.map(r=>({date:r.date,value:r.yield10}))):empty()}];
  panels.rateChange=["rise20","curve20"].map(key=>({key,values:auxiliary?prior(auxiliary.rates.flatMap((r,i)=>i<20?[]:[{date:r.date,value:100*(key==="rise20"?r.yield10-auxiliary.rates[i-20].yield10:(r.yield10-r.yield2)-(auxiliary.rates[i-20].yield10-auxiliary.rates[i-20].yield2))}])):empty()}));
  return {panels};
}

/** Rolling three-year P5/P10/P90/P95 bands for single-line continuous trend panels. */
export function buildTrendPanelQuantiles(
  dates: readonly string[],
  tab: TrendTab,
  rows: readonly TrendPanelLine[],
): TrendPanelQuantileLine[] {
  if (tab === "v5" || tab === "macd" || rows.length !== 1 || dates.length > DAILY_HISTORY_LIMIT) return [];
  const source = rows[0]!;
  if (source.values.length !== dates.length) return [];
  const quantiles = buildContextQuantiles(dates, source.values);
  const masked = quantiles.map((series) =>
    series.map((value, index) => (source.values[index] === null ? null : value)),
  );
  if (!masked.some((series) => series.some((value) => value !== null))) return [];
  return masked.map((values, slot) => {
    const percentile = Math.round(CONTEXT_QUANTILES[slot] * 100);
    return {
      key: `${source.key}-p${percentile}`,
      percentile,
      extreme: slot === 0 || slot === 3,
      values,
    };
  });
}

/** ECharts OHLC tuples aligned to every daily session on the shared time axis. */
export function dailyTrendCandles(bars: readonly MarketBar[]): [number, number, number, number][] {
  return bars.map(({ open, close, low, high }) => [open, close, low, high]);
}
