'use client';
import { useState } from 'react';
import { trainingMaps, compatibilityState } from '@/data/map-practice';
import { trackEvent } from '@/lib/analytics';
import MapFeedback from './MapFeedback';
const checks = [
  ['Steam download completed','Steam 下载完成'],
  ['Map launches into a playable session','地图可进入实际可玩场景'],
  ['Weapon and bot controls work','武器与机器人设置可用'],
  ['Reset / restart works twice','复位／重新开始连续两次正常'],
  ['Five minutes without crash or missing geometry','连续五分钟无崩溃或缺失地形'],
] as const;
export default function CompatibilityChecklist({zh,initialItem}:{zh:boolean;initialItem?:string}) {
  const [item,setItem]=useState(trainingMaps.some(m=>m.id===initialItem)?initialItem!:trainingMaps[0].id);
  const [build,setBuild]=useState('');
  const [results,setResults]=useState<string[]>(checks.map(()=> 'unknown'));
  const [copied,setCopied]=useState(false);
  const [copyError,setCopyError]=useState(false);
  const tested=results.every(r=>r==='pass');
  const failed=results.some(r=>r==='fail');
  const state=compatibilityState(results,build);
  function changeItem(value:string){setItem(value);setResults(checks.map(()=> 'unknown'));setCopied(false);setCopyError(false);}
  async function copy(){
    const text=[`CS2 Workshop check — ${new Date().toISOString()}`,`Map: ${trainingMaps.find(m=>m.id===item)!.name}`,`Workshop ID: ${item}`,`Build / OS (user supplied): ${build.trim()||'UNKNOWN'}`,`Status: ${state}`, ...checks.map((c,i)=>`${c[0]}: ${results[i]}`),'Self-reported local checklist; not verified by CS2 Practice. No data submitted.'].join('\n');
    try{await navigator.clipboard.writeText(text);setCopied(true);setCopyError(false);trackEvent('map_checklist_copy',{mode:item,status:state,source_page:'/maps/workshop-troubleshooting'});}catch{setCopied(false);setCopyError(true);}
  }
  return <section className="rounded-2xl border border-blue-500/30 p-5 space-y-5"><h2 className="text-2xl font-bold text-white">{zh?'你的客户端验收清单':'Your client acceptance checklist'}</h2><p>{zh?'由你实际运行后填写，不是网站自动扫描。只保存在本页内存，刷新清空；不会上传地图、账户或自由文本。可以复制记录自行保存。':'Fill this in after actually running the map. This is not an automatic scan. It stays in page memory, clears on refresh and uploads no map, account or free-text details. Copy the record to keep it yourself.'}</p>
    <label className="block space-y-2"><span>{zh?'地图':'Map'}</span><select className="block w-full rounded-lg border border-gray-600 bg-gray-900 p-3 text-white" value={item} onChange={e=>changeItem(e.target.value)}>{trainingMaps.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <label className="block space-y-2"><span>{zh?'CS2 版本／操作系统（不要填个人信息；更改后需重验）':'CS2 build / OS (no personal information; changes reset checks)'}</span><input maxLength={100} className="block w-full rounded-lg border border-gray-600 bg-gray-900 p-3" value={build} onChange={e=>{setBuild(e.target.value);setResults(checks.map(()=> 'unknown'));setCopied(false);}} placeholder={zh?'从游戏版本信息记录；未知就留空':'Record the game build; leave blank if unknown'}/></label>
    <div className="space-y-3">{checks.map((c,i)=><label key={c[0]} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-800 p-3"><span className="max-w-xl">{c[zh?1:0]}</span><select className="rounded-lg border border-gray-600 bg-gray-900 p-3" value={results[i]} onChange={e=>{setResults(old=>old.map((r,j)=>j===i?e.target.value:r));setCopied(false);}}><option value="unknown">{zh?'未测试':'Not tested'}</option><option value="pass">{zh?'通过':'Pass'}</option><option value="fail">{zh?'失败':'Fail'}</option></select></label>)}</div>
    <p role="status" className="text-amber-200">{failed?(zh?'你记录了失败；请保留复现步骤。':'You recorded a failure; preserve the reproduction steps.'):tested&&build.trim()?(zh?'本次自报通过，不代表本站认证或未来版本兼容。':'Self-reported pass for this run, not site certification or future compatibility.'):(zh?'验收未完成：所有步骤与版本信息齐全后才能记录本次自报通过。':'Incomplete: all checks and build details are needed for a self-reported pass.')}</p>
    <button onClick={copy} className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white">{copied?(zh?'已复制':'Copied'):(zh?'复制验收记录':'Copy check record')}</button>{copyError?<p role="alert">{zh?'剪贴板不可用，请手动记录以上结果。':'Clipboard unavailable. Record the results manually.'}</p>:null}
    <MapFeedback key={item} zh={zh} workshopId={item} mapSlug={trainingMaps.find(m=>m.id===item)?.map}/>
  </section>;
}
