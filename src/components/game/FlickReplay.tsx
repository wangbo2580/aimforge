'use client';

import { useEffect, useRef, useState } from 'react';
import { useEntitlements } from '@/lib/entitlements/context';
import { useAuthSession } from '@/components/analytics/AuthSessionTracker';
import { trackEvent } from '@/lib/analytics';
import { readClips, SHELF_LIMIT, type Clip } from '@/lib/game/flick-path';
import FlickRetest from './FlickRetest';

const button='rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white hover:border-cyan-300';
const panel='space-y-3 rounded-xl border border-cyan-800 bg-slate-950 p-3 text-sm text-slate-200';
const changed='local-replay-change';

export function PathPlayer({clip,zh,demo=false}:{clip:Clip;zh:boolean;demo?:boolean}) {
  const {samples,drill}=clip;
  const canvas=useRef<HTMLCanvasElement>(null);
  const [playing,play]=useState(false);
  const [speed,rate]=useState(0.5);
  const [time,seek]=useState(0);
  const end=samples[samples.length-1][0];
  const first=samples.find(p=>p[3])!;
  const t=(en:string,cn:string)=>zh?cn:en;
  useEffect(()=>{
    if(!playing)return;
    let frame=0, last=performance.now();
    const tick=(now:number)=>{
      const delta=Math.max(0,now-last)*speed;
      last=now;
      seek(v=>Math.min(end,v+delta));
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    const stop=()=>play(false);
    window.addEventListener('blur',stop);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('blur',stop);};
  },[playing,end,speed]);
  useEffect(()=>{
    if(playing && time>=end){
      const stop=requestAnimationFrame(()=>play(false));
      return ()=>cancelAnimationFrame(stop);
    }
  },[time,end,playing]);
  useEffect(()=>{
    const c=canvas.current?.getContext('2d');
    if(!c)return;
    const {dx,dy,radius:r}=drill;
    let left=Math.min(dx-r,0),right=Math.max(dx+r,0),low=Math.min(dy-r,0),high=Math.max(dy+r,0);
    for(const [,x,y] of samples){
      left=Math.min(left,x);right=Math.max(right,x);low=Math.min(low,y);high=Math.max(high,y);
    }
    const k=Math.min(660/(right-left),270/(high-low));
    const X=(x:number)=>360+(x-(right+left)/2)*k;
    const Y=(y:number)=>165-(y-(low+high)/2)*k;
    function dot(x:number,y:number,size:number,color:string){
      c!.beginPath();c!.arc(X(x),Y(y),size,0,2*Math.PI);c!.fillStyle=color;c!.fill();
    }
    c.clearRect(0,0,720,330);
    c.lineWidth=2;dot(dx,dy,r*k,'#164e63');c.strokeStyle='#67e8f9';c.stroke();
    c.setLineDash([7,7]);c.beginPath();c.moveTo(X(0),Y(0));c.lineTo(X(dx),Y(dy));
    c.strokeStyle='#64748b';c.stroke();c.setLineDash([]);
    c.lineWidth=4;dot(0,0,7,'#94a3b8');
    let px=0,py=0,pressed=false;
    for(const [ms,x,y,click] of samples){
      if(ms>time)break;
      c.strokeStyle=pressed?'#4ade80':'#c4b5fd';
      c.beginPath();c.moveTo(X(px),Y(py));c.lineTo(X(x),Y(y));c.stroke();
      px=x;py=y;
      if(click){dot(x,y,10,pressed?'#4ade80':'#fbbf24');pressed=true;}
    }
    if(time>=first[0])dot(first[1],first[2],9,'#fbbf24');
    c.beginPath();c.arc(X(px),Y(py),14,0,2*Math.PI);c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
  },[samples,drill,time,first]);
  function jump(v:number){play(false);seek(v);}
  return <div data-clarity-mask="true" className={panel}>
    <div className="flex flex-wrap justify-between gap-2 font-semibold tabular-nums">
      <span>{demo?t('Illustration · simulated path','示例 · 模拟轨迹'):t('Local replay','本机回看')+' #'+clip.number}</span>
      <span>{Math.round(time)} / {Math.round(end)} ms</span>
    </div>
    <canvas ref={canvas} width={720} height={330} className="w-full rounded-lg bg-slate-900" role="img"
      aria-label={t('Aim path and first click relative to target','准星相对目标的路径及首击位置')}/>
    <input className="w-full accent-cyan-300" type="range" min={0} max={end} step="any" value={time}
      aria-label={t('Replay time','回看进度')} onChange={e=>jump(+e.target.value)}/>
    <div className="flex flex-wrap gap-2">
      <button className={button+' border-violet-400'} type="button" onClick={()=>{
        if(!playing){if(time>=end)seek(0);trackEvent(demo?'flick_demo_play':'flick_replay_play');}
        play(!playing);
      }}>{playing?t('Pause','暂停'):t('Play path','播放轨迹')}</button>
      <select className={button} aria-label={t('Playback speed','回看速度')} value={speed}
        onChange={e=>{rate(+e.target.value);if(!demo && +e.target.value<1)trackEvent('flick_replay_slow');}}>
        {[0.25,0.5,1].map(s=><option key={s} value={s}>{s}×</option>)}
      </select>
      <button type="button" className={button} onClick={()=>jump(first[0])}>{t('First press','首击')} · {Math.round(first[0])} ms</button>
      <button type="button" className={button} onClick={()=>jump(end)}>{t('Last sample','末次采样')}</button>
    </div>
    <p><span className="text-violet-300">{t('Approach','接近')}</span> · <span className="text-amber-300">{t('First press','首击')}</span> · <span className="text-green-400">{t('After first press','首击之后')}</span> · {t('White ring = aim','白环为准星')}</p>
    <p>{t('First press from center','首击距中心')} {(Math.hypot(first[1]-drill.dx,first[2]-drill.dy)/drill.radius).toFixed(2)} R · {t('Presses','点击')} {samples.filter(p=>p[3]).length} · {clip.end==='hit'?t('Target hit','最终命中'):clip.end==='expired'?t('Expired','目标超时'):t('Round ended','本轮结束')}</p>
    {!demo && <p className="text-xs text-slate-400">{clip.mode} · {Math.hypot(drill.dx,drill.dy).toFixed(2)}° · R {drill.radius}° · {drill.limit} ms · {drill.factor.toFixed(4)}°/{t('unit','单位')} · {clip.engine} / {clip.scoring} · v{clip.version}</p>}
    {clip.profile && <p className="text-xs text-slate-400">{clip.profile.game} · DPI {clip.profile.dpi} · {t('Sensitivity','灵敏度')} {clip.profile.sensitivity} · {clip.profile.cm360.toFixed(1)} cm/360° · ×{clip.profile.calibrationMultiplier}</p>}
    <p className="text-xs text-slate-400">{t('Sampled aim angles through the last input. Lines connect samples. Browser input can be combined or delayed.','仅回看到最后一次输入，线段连接采样角度。浏览器可能合并或延迟事件。')}</p>
  </div>;
}

export function ReplayPanel({clip,zh}:{clip?:Clip;zh:boolean}){
  const {isPro,signedIn,loaded}=useEntitlements();
  const {user}=useAuthSession();
  const storage=loaded && signedIn && user?'flick-paths:v1:'+user.id:'';
  return <Shelf key={storage+isPro} storage={storage} pro={!!isPro} clip={clip} zh={zh}/>;
}

function Shelf({storage,pro,clip,zh}:{storage:string;pro:boolean;clip?:Clip;zh:boolean}){
  const t=(en:string,cn:string)=>zh?cn:en;
  const [saved,list]=useState<Clip[]>([]);
  const [id,select]=useState<number>();
  const [error,fail]=useState(false);
  const [message,notify]=useState('');
  const [confirm,ask]=useState(false);
  useEffect(()=>{
    if(!storage || clip)return;
    const load=()=>{
      try{list(readClips(localStorage.getItem(storage)));fail(false);}
      catch{fail(true);list([]);}
    };
    load();
    window.addEventListener(changed,load);
    window.addEventListener('storage',load);
    return ()=>{window.removeEventListener(changed,load);window.removeEventListener('storage',load);};
  },[storage,clip]);
  function handleWrite(action:'remove'|'clear'|'save',key?:number,stamp?:number){
    if(!storage)return;
    try{
      if(action==='clear')localStorage.removeItem(storage);
      else{
        const rows=readClips(localStorage.getItem(storage));
        if(action==='save'){
          if(!pro||!clip||!stamp)return;
          if(rows.length>=SHELF_LIMIT){notify(t('Eight paths saved. Remove one before saving another.','已满 8 条，请先删除一条。'));return;}
          rows.unshift({...clip,savedAt:stamp});
        }
        const next=rows.filter(c=>c.savedAt!==key);
        if(next.length){
          const data=JSON.stringify(next);
          readClips(data);
          localStorage.setItem(storage,data);
        }else localStorage.removeItem(storage);
      }
      fail(false);ask(false);
      window.dispatchEvent(new Event(changed));
      if(action==='save'){
        notify(t('Saved in this browser. Open First Shot Accuracy to review or delete.','已保存在本浏览器，可到首击命中测试页查看或删除。'));
        trackEvent('flick_replay_saved');
      }
    }catch{fail(true);}
  }
  if(!clip && (!storage || (!saved.length && !error)))return null;
  const current=saved.find(c=>c.savedAt===id);
  return <div className={panel} data-clarity-mask="true">
    {clip?<><PathPlayer clip={clip} zh={zh}/>
      {pro && storage?<><p>{t('Save only this target’s path, clicks, DPI, sensitivity and drill settings for this account in this browser until deleted. Anyone with access to browser storage could read them.','仅将此靶轨迹、点击、DPI、灵敏度与练习参数保存在本浏览器当前账号下，直到删除。可访问本机存储的人可能读取。')}</p>
        <button className={button} type="button" onClick={()=>handleWrite('save',undefined,Date.now())}>{t('Save this path locally · Pro','保存本条轨迹到本机 · Pro')}</button>
      </>:<p>{t('Replay and retry free here. Pro can keep up to eight selected paths on this device.','本轮回看、复练免费。Pro 可在本机保存最多 8 条自选轨迹。')}</p>}
    </>:<>
      <h3 className="font-bold">{t('My local replays','我的本机回看')} · {saved.length}/8</h3>
      {saved.map(c=><div className="flex flex-wrap items-center gap-2" key={c.savedAt}>
        <span>#{c.number} · {new Date(c.savedAt).toLocaleString(zh?'zh-CN':'en-US')}</span>
        {pro && <button type="button" className={button} onClick={()=>select(c.savedAt)}>{t('Review','回看')}</button>}
        <button type="button" className={button} onClick={()=>handleWrite('remove',c.savedAt)}>{t('Delete path','删除轨迹')}</button>
      </div>)}
      {confirm?<><button type="button" className={button} onClick={()=>handleWrite('clear')}>{t('Confirm deletion','确认清空')}</button>
        <button type="button" className={button} onClick={()=>ask(false)}>{t('Cancel','取消')}</button></>:
        <button type="button" className={button} onClick={()=>ask(true)}>{t('Clear saved paths','清空已保存轨迹')}</button>}
      {current && pro && <div key={current.savedAt} className="space-y-3">
        <PathPlayer clip={current} zh={zh}/>
        <FlickRetest item={current.drill} number={current.number} zh={zh} replay/>
      </div>}
    </>}
    {error?<p role="alert">{t('Storage unavailable, full or unreadable. No change saved. You can still train and replay this round.','存储不可用、已满或损坏。未写入更改，仍可训练和回看本轮。')}</p>:message && <p role="status">{message}</p>}
  </div>;
}
