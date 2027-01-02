'use client';
import { useState } from 'react';
import { readCurrentCrosshair, writeCurrentCrosshair } from '@/lib/current-crosshair';
import CurrentCrosshairPreview from '@/components/ui/CurrentCrosshairPreview';
import CopyButton from '@/components/ui/CopyButton';
import { useI18n } from '@/lib/i18n';

function luminance(rgb: number[]) {
  const [r,g,b] = rgb.map(c => c/255 <= 0.04045 ? c/3294.6 : ((c/255+0.055)/1.055)**2.4);
  return r*0.2126 + g*0.7152 + b*0.0722;
}

export default function DotBench({ original }: { original: string }) {
  const zh = useI18n().locale === 'zh';
  const t = (en:string,cn:string) => zh ? cn : en;
  const [wall,setWall] = useState('#d6c4a0');
  const [ink,setInk] = useState('#00ffff');
  const [size,setSize] = useState(1);
  const [edge,setEdge] = useState(false);
  const a = readCurrentCrosshair(original);
  const [red,green,blue] = [1,3,5].map(i=>parseInt(ink.slice(i,i+2),16));
  const b = {...a,red,green,blue,thickness:size,outlineMode:edge?1 as const:0 as const};
  const mat = luminance([1,3,5].map(i=>parseInt(wall.slice(i,i+2),16)));
  function contrast(fill:number) {
    return ((Math.max(fill,mat)+0.05)/(Math.min(fill,mat)+0.05)).toFixed(2);
  }
  return <section id="dot-bench" className="mx-auto my-8 max-w-3xl space-y-5 rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-100">
    <h2 className="text-2xl font-bold">{t('Compare a dot on your own background','用你选的背景对照两个点')}</h2>
    <p>{t('Keep A fixed. Change one control on B. The ratios compare solid fill to background only. Size and outline change the drawing, not that number. Check the result in CS2.','固定 A，每次只动 B 的一项。比值仅比较纯色填充与背景，粗细和描边改变图形，不改变该读数。最后请进游戏确认。')}</p>
    <div className="flex flex-wrap items-center gap-4">
      <label>{t('Background','背景')} <input type="color" value={wall} onChange={e=>setWall(e.target.value)} /></label>
      <label>{t('B fill','B 点颜色')} <input type="color" value={ink} onChange={e=>setInk(e.target.value)} /></label>
      <label>{t('B thickness','B 粗细')} <select className="rounded bg-slate-800 p-2" value={size} onChange={e=>setSize(Number(e.target.value))}>{[1,2,3].map(n=><option key={n}>{n}</option>)}</select></label>
      <label><input type="checkbox" checked={edge} onChange={e=>setEdge(e.target.checked)} /> {t('Black outline on B','B 黑色描边')}</label>
    </div>
    <div className="grid grid-cols-2 gap-3 text-center" aria-live="polite">
      {[a,b].map((c,i)=><div key={i} className="min-w-0">
        <div className="flex justify-center rounded-lg" style={{background:wall}}><CurrentCrosshairPreview crosshair={c} background={wall} size={112}/></div>
        <p className="mt-2 font-mono">{i?'B':'A'} · {contrast(luminance([c.red,c.green,c.blue]))}:1</p>
      </div>)}
    </div>
    <code className="block select-all break-all text-sm text-emerald-300">{writeCurrentCrosshair(b)}</code>
    <div className="flex flex-wrap items-center gap-5">
      <CopyButton key={writeCurrentCrosshair(b)} text={writeCurrentCrosshair(b)} label={t('Copy B code','复制 B 分享码')}/>
      <button type="button" className="underline" onClick={()=>{setWall('#d6c4a0');setInk('#00ffff');setSize(1);setEdge(false)}}>{t('Reset comparison','重置对照')}</button>
    </div>
  </section>;
}
