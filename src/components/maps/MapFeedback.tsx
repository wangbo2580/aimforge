'use client';
import { useId, useState } from 'react';
import { calloutMaps, trainingMaps } from '@/data/map-practice';
import { submitFeedback } from '@/lib/feedback';
import type { MapIssueType } from '@/lib/map-feedback';

export default function MapFeedback({zh,mapSlug,workshopId}:{zh:boolean;mapSlug?:string;workshopId?:string}) {
  const id=useId();
  const map=calloutMaps.find(m=>m.slug===mapSlug);
  const item=trainingMaps.find(m=>m.id===workshopId);
  const [issue,setIssue]=useState<MapIssueType>(workshopId?'launch':'callout_correction');
  const [callout,setCallout]=useState('');
  const [build,setBuild]=useState('');
  const [platform,setPlatform]=useState('unknown');
  const [message,setMessage]=useState('');
  const [consent,setConsent]=useState(false);
  const [email,setEmail]=useState('');
  const [honeypot,setHoneypot]=useState('');
  const [status,setStatus]=useState<'idle'|'sending'|'saved'|'error'>('idle');
  const issues: [MapIssueType,string,string][]=[['callout_correction','Callout / location correction','报点／位置纠错'],['download','Download / missing item','下载／找不到项目'],['launch','Map will not launch','地图无法启动'],['controls','Weapon, bots or reset broken','武器、机器人或复位异常'],['crash','Crash / missing geometry','崩溃／缺失地形'],['works','Worked in my client','我的客户端测试通过'],['idea','Improvement idea','改进建议']];
  async function send(event:React.FormEvent){
    event.preventDefault();if(status==='sending'||!message.trim())return;
    setStatus('sending');
    try{
      const saved=await submitFeedback({category:issue==='works'?'positive':issue==='idea'?'missing_feature':issue==='callout_correction'?'data_issue':'bug',message:message.trim(),email:consent?email.trim():undefined,website:honeypot,context:{source:'map_lab',page:window.location.pathname,timestamp:new Date().toISOString(),viewport:`${innerWidth}x${innerHeight}`,mapSlug,workshopId,calloutId:callout||undefined,mapIssue:issue,gameBuild:build.trim()||undefined,gamePlatform:platform,evidenceStatus:'user_report_unverified',followUpConsent:consent}});
      setStatus(saved?'saved':'error');
      if(saved){setMessage('');setEmail('');setConsent(false);}
    }catch{setStatus('error');}
  }
  return <details className="rounded-xl border border-blue-500/30 bg-blue-950/15 p-4">
    <summary className="cursor-pointer py-1 font-semibold text-blue-300">{zh?'帮我们纠错／报告测试结果':'Report an issue or your test result'}</summary>
    <p className="mt-3 text-sm">{zh?'免费社区测试：游戏内兼容性尚未由本站实测。请报告实际观察，不用登录；是否留下邮箱由你决定。':'Free community testing: we have not playtested current-client compatibility. Share what you actually observed. No sign-in required; leaving an email is optional.'}</p>
    <p className="mt-2 text-sm text-gray-400">{item?.name||map?.name} {workshopId?`· Workshop ${workshopId}`:''}</p>
    {status==='saved'?<p role="status" className="mt-4 rounded-lg bg-green-950 p-3 text-green-200">{zh?'已保存到反馈收件箱。我们会核对；这不等于地图已获兼容认证，也不保证改动一定上线。':'Saved to our feedback inbox for review. This is not compatibility certification or a promise that a change will ship.'}</p>:<form onSubmit={send} className="mt-4 space-y-4">
      <fieldset disabled={status==='sending'} className="space-y-4 disabled:opacity-60">
        <label className="block text-sm">{zh?'反馈类型':'Report type'}<select value={issue} onChange={e=>setIssue(e.target.value as MapIssueType)} className="mt-1 block w-full rounded-lg border border-gray-600 bg-gray-900 p-3">{issues.filter(([value])=>Boolean(workshopId)||['callout_correction','works','idea'].includes(value)).map(([value,en,cn])=><option key={value} value={value}>{zh?cn:en}</option>)}</select></label>
        {map?<label className="block text-sm">{zh?'相关报点（可选）':'Callout (optional)'}<select value={callout} onChange={e=>setCallout(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-600 bg-gray-900 p-3"><option value="">{zh?'整页／不适用':'Whole page / not applicable'}</option>{map.callouts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>:null}
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm">{zh?'CS2 版本（可选）':'CS2 build (optional)'}<input maxLength={100} value={build} onChange={e=>setBuild(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-600 bg-gray-900 p-3"/></label><label className="block text-sm">{zh?'游戏运行平台':'Game platform'}<select value={platform} onChange={e=>setPlatform(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-600 bg-gray-900 p-3"><option value="unknown">{zh?'未知／未运行':'Unknown / not run'}</option><option value="windows">Windows</option><option value="linux">Linux / Steam Deck</option></select></label></div>
        <label className="block text-sm">{zh?'实际发生了什么？':'What actually happened?'}<textarea required minLength={5} maxLength={2500} rows={4} value={message} onChange={e=>setMessage(e.target.value)} placeholder={zh?'预期结果、实际结果、复现步骤；可贴错误原文。请勿填写密码、Steam ID 或个人文件路径。':'Expected vs actual result, steps to reproduce, and exact error if any. Do not include passwords, Steam IDs or personal file paths.'} className="mt-1 block w-full rounded-lg border border-gray-600 bg-gray-900 p-3"/></label>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={consent} onChange={e=>{setConsent(e.target.checked);if(!e.target.checked)setEmail('');}} className="mt-1"/>{zh?'我同意通过邮箱就本条反馈联系我。':'You may email me about this report.'}</label>
        {consent?<label className="block text-sm">{zh?'回复邮箱':'Reply email'}<input type="email" required maxLength={320} value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-600 bg-gray-900 p-3"/></label>:null}
        <div hidden aria-hidden="true"><label htmlFor={`${id}-website`}>Website</label><input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={honeypot} onChange={e=>setHoneypot(e.target.value)}/></div>
        <p className="text-xs text-gray-400">{zh?'提交时会发送你填写的内容、相关地图／报点、页面路径、时间、窗口尺寸和账户套餐（若已登录）。不上传截图或游戏文件；报告不会自动公开。':'Submitting sends your entered details, map/callout, page path, time, viewport and account plan if signed in. No screenshot or game file is uploaded; reports are not automatically public.'}</p>
        <button type="submit" className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white">{status==='sending'?(zh?'保存中…':'Saving…'):(zh?'提交反馈':'Send report')}</button>
      </fieldset>
      {status==='error'?<p role="alert" className="text-amber-200">{zh?'未能保存，请保留内容并稍后重试；短时间提交过多也可能被限流。':'Not saved. Your text is retained; retry later. Frequent submissions may be rate-limited.'}</p>:null}
    </form>}
  </details>;
}
