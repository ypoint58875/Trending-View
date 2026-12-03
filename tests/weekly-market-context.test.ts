import assert from "node:assert/strict";
import test from "node:test";
import { buildWeeklyMarketContext, buildRawWeeklyContext, smoothWeeklyContext } from "../lib/analysis/weekly-market-context";
import { buildTrendPanel, buildTrendPanelQuantiles, buildTrendPanels, alignPriorTrendSeries, dailyTrendCandles, OTHER_TREND_TABS, VISIBLE_TREND_TABS } from "../lib/analysis/trend-panels";
import { buildContextCurves, buildRawContextCurves } from "../lib/analysis/market-context";
import { isWorkspaceSeriesFresh, preferWorkspaceSeries, WORKSPACE_DEFAULT_INSTRUMENT } from "../lib/market/workspace-series";
import type { MarketBar, MarketSeries } from "../lib/market/types";

function bars(count=400):MarketBar[]{return Array.from({length:count},(_,i)=>{const timestamp=Date.UTC(2020,0,6+i+Math.floor(i/5)*2),close=20000+10*i+150*Math.sin(i/8);return {time:new Date(timestamp).toISOString().slice(0,10),timestamp,open:close-1,high:close+10,low:close-10,close,volume:100,amount:0,amplitude:0,change:0,changePercent:0,turnoverRate:0};});}
test("weekly periods use prior completed weeks and today's close, with daily smoothing",()=>{
 const input=bars(),raw=buildRawWeeklyContext(input);
 for(const index of [205,206,239,399])for(const [slot,p]of [4,12,40].entries()){
  const current=Math.floor(index/5),previousCloses=Array.from({length:current},(_,i)=>input[i*5+4].close);
  const mean=(previousCloses.slice(-(p-1)).reduce((a,b)=>a+b,0)+input[index].close)/p;
  const previous=previousCloses.slice(-p).reduce((a,b)=>a+b,0)/p;
  assert.equal(raw.means[index][slot],mean);assert.equal(raw.bias[slot][index],100*(input[index].close/mean-1));assert.equal(raw.slope[slot][index],mean-previous);
 }
 assert.deepEqual(smoothWeeklyContext([null,1,2,3,4]),[null,null,null,2,3]);
 assert.deepEqual(buildWeeklyMarketContext(input).curves.bias,raw.bias.map(smoothWeeklyContext));
});
test("holiday weeks and incomplete leading week do not invent a weekly close",()=>{
 const input=bars().slice(1).filter((_,i)=>i!==13&&i!==14),raw=buildRawWeeklyContext(input);
 assert.equal(raw.means[0][0],null);
 const prefix=buildRawWeeklyContext(input.slice(0,220));assert.deepEqual(prefix.means,raw.means.slice(0,220));
 assert.throws(()=>buildRawWeeklyContext([{...input[0],time:"2020-01-11"}]),/weekday/);
});
test("prefix restart and future perturbation preserve every existing weekly signal",()=>{
 const input=bars(600),full=buildWeeklyMarketContext(input);
 for(const cut of [202,219,333,599]){
  const prefix=buildWeeklyMarketContext(JSON.parse(JSON.stringify(input.slice(0,cut))));
  assert.deepEqual(prefix.observations,full.observations.slice(0,cut));assert.deepEqual(prefix.curves.bias,full.curves.bias.map(c=>c.slice(0,cut)));
 }
 const changed=input.map((b,i)=>i<300?b:{...b,close:b.close*2});assert.deepEqual(buildWeeklyMarketContext(changed).observations.slice(0,300),full.observations.slice(0,300));
});
test("auxiliary joins exclude same date, expire, and retain signed yields",()=>{
 const rows=[{date:"2020-01-06",value:-.1},{date:"2020-01-07",value:0}];
 assert.deepEqual(alignPriorTrendSeries(["2020-01-06","2020-01-07","2020-01-08","2020-01-16"],rows),[null,-.1,0,null]);
 assert.throws(()=>alignPriorTrendSeries(["2020-01-08"],[rows[1],rows[0]]),/Invalid/);
});
test("auxiliary panels remain aligned and keep missing observations blank",()=>{
 const input=bars(),result=buildTrendPanels(input);
 assert.equal(OTHER_TREND_TABS.length,11);
 for(const lines of Object.values(result.panels))for(const line of lines)assert.equal(line.values.length,input.length);
 assert.ok(result.panels.breadth.every(line=>line.values.every(v=>v===null)));
 assert.equal(result.panels.roc[0].values[30],100*(input[30].close-input[20].close)/input[20].close);
 const { bias, slope } = buildContextCurves(input);
 const keys = ["bias20", "bias60", "bias200", "slope20", "slope60", "slope200"] as const;
 assert.deepEqual(keys.map(key => result.panels[key][0].values), [...bias, ...slope]);
 const raw = buildRawContextCurves(input);
 assert.deepEqual(keys.map(key => result.panels[key][0].rawValues), [...raw.bias, ...raw.slope]);
});
test("the trend price chart uses one unaggregated candle per observed session",()=>{
 const input=bars(12),candles=dailyTrendCandles(input);
 assert.equal(candles.length, input.length);
 for (const [i, bar] of input.entries()) {
   assert.deepEqual(candles[i], [bar.open, bar.close, bar.low, bar.high]);
 }
 assert.deepEqual(dailyTrendCandles(input.slice(0,8)),candles.slice(0,8));
});
test("shared feed refuses shortened or older snapshots and bounds memory",()=>{
 const current:MarketSeries={instrument:WORKSPACE_DEFAULT_INSTRUMENT,interval:"1d",priceAdjustment:"raw",previousClose:1,bars:bars(),source:"yahoo",latestBarStatus:"complete",fetchedAt:"2026-11-10T08:00:00Z"};
 assert.equal(preferWorkspaceSeries(current,{...current,bars:current.bars.slice(0,300)}),current);
 assert.equal(preferWorkspaceSeries(current,{...current,fetchedAt:"2026-11-09T08:00:00Z"}),current);
 assert.throws(()=>preferWorkspaceSeries(current,{...current,bars:bars(10001)}),/Invalid/);
 const input=bars(10000),before=process.memoryUsage().heapUsed,result=buildWeeklyMarketContext(input);assert.equal(result.observations.length,10000);assert.ok(process.memoryUsage().heapUsed-before<128*1024**2);
 assert.throws(()=>buildWeeklyMarketContext(bars(10001)),/limit/);
});

test("trend panel quantiles emit causal P5/P10/P90/P95 for single-line indicators and keep expired auxiliary blank",()=>{
 const input=bars(500),dates=input.map(b=>b.time);
 const vix=dates.slice(0,480).map((date,i)=>({date,value:15+(i%15)}));
 const {panels}=buildTrendPanels(input,{metadata:{model:"trend-auxiliary-snapshot-v1",identity:"t",candidateHash:"c",ratesHash:"r"},breadth:[],vi:[],vix,credit:[],rates:[]});
 for(const tab of ["bias20","bias60","bias200","atr","vix"] as const){
  const q=buildTrendPanelQuantiles(dates,tab,panels[tab]);
  assert.deepEqual(q.map(item=>item.percentile),[5,10,90,95]);
  assert.equal(q[0].values.length,input.length);
  if(tab==="vix"){
   assert.ok(q[0].values[479]!==null);
   assert.equal(q[0].values[499],null);
  } else {
   assert.ok(q[0].values[499]!==null && q[0].values[499]!<=q[3].values[499]!);
  }
 }
 assert.deepEqual(buildTrendPanelQuantiles(dates,"v5",[{key:"effective",values:input.map(()=>100)}]),[]);
 assert.deepEqual(buildTrendPanelQuantiles(dates,"breadth",panels.breadth),[]);
 assert.deepEqual(buildTrendPanelQuantiles(dates,"macd",panels.macd),[]);
});

test("workspace series freshness avoids redundant fetches after sync and triggers refresh when stale",()=>{
 const seriesBars=bars(10).map((b,i)=>({...b,time:`2026-11-${String(10+i).padStart(2,"0")}`}));
 const make=(lastTime:string,fetchedAt:string,latestBarStatus:"complete"|"in-progress"="complete"):MarketSeries=>({
  instrument:WORKSPACE_DEFAULT_INSTRUMENT,interval:"1d",priceAdjustment:"raw",previousClose:1,
  bars:[{...seriesBars[0],time:"2000-01-04"},...seriesBars.slice(1,9),{...seriesBars[9],time:lastTime}],source:"yahoo",latestBarStatus,fetchedAt,
 });
 // During JPX open (10:30 JST = 01:30 UTC): fetched 2 min ago is fresh, 10 min ago is stale
 const duringOpen=new Date("2026-11-19T01:30:00Z");
 assert.equal(isWorkspaceSeriesFresh(make("2026-11-19","2026-11-19T01:28:00Z","in-progress"),duringOpen),true);
 assert.equal(isWorkspaceSeriesFresh(make("2026-11-19","2026-11-19T01:20:00Z","in-progress"),duringOpen),false);
 // After JPX close & grace (18:00 JST = 09:00 UTC): completed today bar is fresh, yesterday bar is stale
 const afterClose=new Date("2026-11-19T09:00:00Z");
 const truncated=make("2026-11-19","2026-11-19T08:59:00Z");
 truncated.bars=truncated.bars.slice(1);
 assert.equal(isWorkspaceSeriesFresh(truncated,afterClose),false);
 assert.equal(isWorkspaceSeriesFresh(make("2026-11-19","2026-11-19T07:00:00Z","complete"),afterClose),true);
 assert.equal(isWorkspaceSeriesFresh(make("2026-11-18","2026-11-18T07:00:00Z","complete"),afterClose),false);
});

test("buildTrendPanel matches buildTrendPanels for every non-v5 trend tab",()=>{
 const input=bars(260),dates=input.map(b=>b.time);
 const auxiliary={
  metadata:{model:"trend-auxiliary-snapshot-v1",identity:"t",candidateHash:"c",ratesHash:"r"},
  breadth:dates.map((date,i)=>({date,above50:40+(i%30),above200:50+(i%25),above200YoY:(i%10)-5,coverage50:0.95,coverage200:0.95})),
  vi:dates.map((date,i)=>({date,value:18+(i%8)})),
  vix:dates.map((date,i)=>({date,value:16+(i%12)})),
  credit:dates.map((date,i)=>({date,value:0.85+0.001*(i%10)})),
  rates:dates.map((date,i)=>({date,yield2:0.4+0.01*(i%5),yield10:1.1+0.015*(i%7)})),
 };
 const {panels}=buildTrendPanels(input,auxiliary);
 const tabs=[...VISIBLE_TREND_TABS.filter((tab):tab is Exclude<typeof tab,"v5">=>tab!=="v5"),...OTHER_TREND_TABS];
 for(const tab of new Set(tabs)){
  assert.deepEqual(buildTrendPanel(input,tab,auxiliary),panels[tab],`mismatch for tab ${tab}`);
 }
});
