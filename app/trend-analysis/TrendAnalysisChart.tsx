"use client";
import { useMemo } from "react";
import type { EChartsOption, SeriesOption } from "echarts";
import { EChart } from "../components/EChart";
import { buildTrendPanelQuantiles, buildTrendPanels, dailyTrendCandles, type TrendPanelLine, type TrendTab, type TrendAuxiliary } from "@/lib/analysis/trend-panels";
import type { MarketSeries } from "@/lib/market/types";
import { zhCN } from "../i18n/zh-CN";
import { buildContextBandSeries } from "@/lib/analysis/context-chart";
import { useNikkeiCloseTargetChart } from "../components/WorkspaceMarketProvider";

const palette=["#45d5b3","#8daeff","#c69de8","#ecbb70","#ee8999","#a9cc80"];
export function TrendAnalysisChart({series,auxiliary,tab,candles,window,windowVersion}:{series:MarketSeries;auxiliary:TrendAuxiliary|null;tab:TrendTab;candles:boolean;window:number;windowVersion:number}) {
  const L=zhCN.trendAnalysis;
  const { panels }=useMemo(()=>buildTrendPanels(series.bars,auxiliary),[series.bars,auxiliary]);
  const { observations, areas }=useNikkeiCloseTargetChart(series.bars, series.bars);
  const dates=useMemo(()=>series.bars.map(b=>b.time),[series.bars]);
  const candleData=useMemo(()=>dailyTrendCandles(series.bars),[series.bars]);
  const closeData=useMemo(()=>series.bars.map(b=>b.close),[series.bars]);
  const rows=useMemo<TrendPanelLine[]>(()=>tab === "v5" ? [
    { key: "target", values: observations.map(row => row.target) },
  ] : panels[tab],[tab,observations,panels]);
  const quantiles=useMemo(()=>buildTrendPanelQuantiles(dates,tab,rows),[dates,tab,rows]);
  const option=useMemo<EChartsOption>(()=>{
    const {bars}=series;
    const label=(key:string)=>key==="target"?L.targetLine:key in L.tabs?L.tabs[key as TrendTab]:L.labels[key as keyof typeof L.labels];
    const lineName = (row: TrendPanelLine) => row.rawValues ? L.smoothedLine(label(row.key)) : label(row.key);
    const rawName = (row: TrendPanelLine) => L.rawLine(label(row.key));
    const primaryName=rows.length===1?lineName(rows[0]!) :"";
    const quantileSeries:SeriesOption[]=quantiles.map((q)=>{
      const color=q.extreme?"#e78383":"#bfa26a";
      return {
        id:"trend-panel-"+q.key,
        name:`${primaryName} P${q.percentile}`,
        type:"line",
        xAxisIndex:1,
        yAxisIndex:1,
        data:q.values,
        showSymbol:false,
        connectNulls:false,
        lineStyle:{color,width:1,type:q.extreme?"dashed":"dotted"},
        itemStyle:{color},
      };
    });
    const price:SeriesOption=candles?{id:"trend-price",name:L.candles,type:"candlestick",data:candleData,itemStyle:{color:"#42cfaa",color0:"#ef7e8e",borderColor:"#42cfaa",borderColor0:"#ef7e8e"}}:{id:"trend-price",name:L.close,type:"line",data:closeData,showSymbol:false,lineStyle:{color:"#ecbb70",width:1.2}};
    const chartSeries:SeriesOption[]=[price,
      ...rows.flatMap((row): SeriesOption[] => row.rawValues ? [{
        id: "trend-panel-raw-" + row.key, name: rawName(row), type: "line",
        xAxisIndex: 1, yAxisIndex: 1, data: row.rawValues, showSymbol: false,
        connectNulls: false, lineStyle: { color: "#718b81", width: 1 },
        itemStyle: { color: "#718b81" }, z: 1,
      }] : []),
      ...rows.map((row,j):SeriesOption=>({id:"trend-panel-"+row.key,name:lineName(row),type:tab==="macd"?"bar":"line",
        ...(tab==="v5"?{step:"end" as const}:{}),xAxisIndex:1,yAxisIndex:1,data:row.values,showSymbol:false,
        connectNulls:false,lineStyle:{color:palette[j],width:1.8},itemStyle:{color:palette[j]},z:2})),
      ...quantileSeries,
      ...buildContextBandSeries(areas)];
    return {animation:false,backgroundColor:"transparent",textStyle:{color:"#94aaa1"},
      grid:[{left:56,right:72,top:40,height:365},{left:56,right:72,top:485,height:180}],
      legend:[{top:2,type:"scroll",data:[candles?L.candles:L.close],textStyle:{color:"#9eb5aa"}},{top:445,type:"scroll",data:[...rows.flatMap(row=>row.rawValues?[lineName(row),rawName(row)]:[lineName(row)]),...quantiles.map(q=>`${primaryName} P${q.percentile}`)],textStyle:{color:"#9eb5aa"}}],
      axisPointer:{link:[{xAxisIndex:"all"}]},
      tooltip:{trigger:"axis",confine:true,backgroundColor:"#14221c",borderColor:"#345145",textStyle:{color:"#dce8e1"},valueFormatter:(value)=>typeof value==="number"?value.toFixed(3):String(value??"—")},
      xAxis:[0,1].map(gridIndex=>({gridIndex,offset:gridIndex===1?62:0,type:"category",data:dates,boundaryGap:true,axisLabel:{color:"#8da69a",hideOverlap:true},axisLine:{lineStyle:{color:"#31483c"}}})),
      yAxis:[{gridIndex:0,type:"value",scale:true,position:"right",axisLabel:{color:"#8da69a",formatter:(v:number)=>Math.round(v).toLocaleString("en-US")},splitLine:{lineStyle:{color:"#23392e"}}},
        {gridIndex:1,type:"value",scale:tab!=="v5",min:tab==="v5"?0:undefined,max:tab==="v5"?100:undefined,
          axisLabel:{color:"#8da69a",formatter:(v:number)=>tab==="v5"?v+"%":Number(v.toFixed(2)).toString()},
          splitLine:{lineStyle:{color:"#23392e"}}}],
      dataZoom:[{id:"trend-inside",type:"inside",xAxisIndex:[0,1],startValue:Math.max(0,bars.length-window),endValue:bars.length-1,filterMode:"filter",minValueSpan:5},{id:"trend-slider",type:"slider",xAxisIndex:[0,1],startValue:Math.max(0,bars.length-window),endValue:bars.length-1,height:24,bottom:12,filterMode:"filter"}],series:chartSeries};
  },[series,dates,candleData,closeData,rows,quantiles,areas,tab,candles,window,L]);
  return <EChart option={option} height={810} ariaLabel={L.title+" · "+L.tabs[tab]} preserveDataZoom dataZoomResetKey={series.instrument.code+":"+windowVersion} />;
}
