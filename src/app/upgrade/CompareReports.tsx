'use client';
import {useRef,useState} from 'react';
import {compareReports,readReport} from '@/lib/report-compare';

type Entry={device:string;role:string;data:ReturnType<typeof readReport>;issue:boolean};
const empty=():Entry=>({device:'A',role:'rifle',data:null,issue:false});
export default function CompareReports({zh}:{zh:boolean}){
 const t=(a:string,b:string)=>zh?b:a;
 const [items,set]=useState([empty(),empty()]);
 const ids=useRef([0,0]);
 function update(i:number,value:Partial<Entry>){set(old=>old.map((item,j)=>j===i?{...item,...value}:item))}
 const [a,b]=items;
 const result=a.data&&b.data&&compareReports({...a,...a.data},{...b,...b.data});
 return <section className="mb-8 space-y-4 rounded-lg border border-sky-600 p-4 text-white">
 <h2 className="text-lg font-semibold">{t('Pro · Compare your two diagnostic reports','Pro · 两份诊断报告对照')}</h2>
 <p>{t('Load two exported CSV files locally. Label the device and role you used. Compare the two original-setting rounds in each report. Keep DPI and sensitivity fixed. Change at most one label.','在本机打开两份导出的 CSV，标明对应设备及角色。每份仅选原档两轮。保持 DPI 和灵敏度不变，设备与角色最多改变一项。')}</p>
 <div className="grid gap-4 sm:grid-cols-2">{items.map((item,i)=><fieldset key={i} className="min-w-0 space-y-3">
 <legend>{t('Report','报告')} {i+1}</legend>
 <input type="file" accept=".csv" aria-label={t('Report','报告')+(i+1)} className="w-full file:rounded file:bg-blue-600 file:p-2" onChange={async e=>{
 const f=e.target.files?.[0];if(!f)return;e.target.value='';const n=++ids.current[i];update(i,{data:null,issue:false});
 const data=f.size>32768?null:await f.text().then(readReport).catch(()=>null);
 if(n===ids.current[i])update(i,{data,issue:!data});
 }}/>
 <label>{t('Device','设备')} <select className="bg-slate-800 p-2" value={item.device} onChange={e=>update(i,{device:e.target.value})}><option>A</option><option>B</option></select></label>
 <label> {t('Role','角色')} <select className="bg-slate-800 p-2" value={item.role} onChange={e=>update(i,{role:e.target.value})}><option value="rifle">{t('Rifle','步枪')}</option><option>AWP</option><option value="entry">{t('Entry','突破')}</option><option value="support">{t('Support','辅助')}</option></select></label>
 {item.issue&&<p role="alert">{t('Use a complete exported report without edits.','请使用完整的原始报告。')}</p>}
 {item.data&&<p>{item.data.dpi} DPI × {item.data.original} · {item.data.hits}/{item.data.attempts} · {item.data.accuracy.toFixed(1)}% · {item.data.pace.toFixed(1)}/min</p>}
 </fieldset>)}</div>
 {a.data&&b.data&&<p role="status">{result?t('Second minus first, percentage points and hits per minute','第二份减第一份，准确率百分点和每分钟命中变化')+' '+result.gain.toFixed(1)+' / '+result.pace.toFixed(1)+' · '+(result.mixed?t('Trade-off. Repeat before changing.','存在取舍，先复测。'):t('Check again on fresh targets. Labels alone cannot establish cause.','换新题复核，标签本身不能证明因果。')):t('Match settings and change only one condition.','请匹配设置，一次最多改变一个条件。')}</p>}
 <button className="text-sky-300 underline" onClick={()=>{ids.current=ids.current.map(n=>n+1);set([empty(),empty()])}}>{t('Clear both files','清除两份文件')}</button>
 </section>
}
