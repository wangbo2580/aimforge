'use client';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { validSettings } from '@/lib/aim-check';

export default function DonkDesk({edpi}:{edpi:number}) {
  const zh=useI18n().locale==='zh';
  const t=(en:string,cn:string)=>zh?cn:en;
  const [dpi,setDpi]=useState('1600');
  const [sens,setSens]=useState('0.5');
  const [space,setSpace]=useState('20');
  const match=edpi/Number(dpi);
  const half=180*2.54/(edpi*0.022);
  const turn=Number(space)*edpi*0.022/2.54;
  const delta=(match/Number(sens)-1)*100;
  const valid=validSettings(+dpi,+sens)&&validSettings(+dpi,match)&&+space>0&&+space<=200;
  const input="mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 p-3";
  return <section id="donk-desk" className="mx-auto mb-8 max-w-4xl space-y-4 rounded-xl border border-sky-800 bg-slate-900 p-5 text-slate-100">
    <h2 className="text-xl font-bold">{t('Can you turn 180° at donk’s sensitivity?','用 donk 灵敏度，能一把转身吗？')}</h2>
    <p>{t('Measure usable mouse travel from your resting position to the nearer edge. This example assumes unscoped CS2 with yaw 0.022.','从鼠标静止位置量到较近一侧的可用移动距离。默认示例按 CS2 腰射和水平系数 0.022 计算。')}</p>
    <div className="grid gap-4 sm:grid-cols-3">
      <label>{t('Your DPI','你的 DPI')}<input type="number" className={input} min="100" max="32000" value={dpi} onChange={e=>setDpi(e.target.value)}/></label>
      <label>{t('Current sensitivity','当前灵敏度')}<input type="number" className={input} step="any" min="0.05" max="20" value={sens} onChange={e=>setSens(e.target.value)}/></label>
      <label>{t('Travel in cm','可用距离（厘米）')}<input type="number" className={input} step="any" max="200" value={space} onChange={e=>setSpace(e.target.value)}/></label>
    </div>
    <output className="block rounded-lg bg-sky-950 p-4 font-mono text-sky-100" aria-live="polite">
      {valid ? <>
        <strong>{t('Match','同速档')} {Number(match.toFixed(6))} · {delta>0?'+':''}{delta.toFixed(1)}% {t('turn speed','转速')}</strong><br/>
        {t('Theoretical sweep','理论转角')} {turn.toFixed(1)}° · 180° ≈ {half.toFixed(2)} cm<br/>
        {+space>=half?t('Travel left','剩余行程'):t('Extra travel needed','还差行程')} {Math.abs(+space-half).toFixed(2)} cm
      </>:t('Use integer DPI 100–32000, both sensitivities 0.05–20 and travel above 0 up to 200 cm.','请输入整数 DPI 100–32000，两档灵敏度均在 0.05–20 内，行程大于零且不超过 200 厘米。')}
    </output>
    <p className="text-sm text-slate-300">{t('Mouse values checked on 2 Jan 2027 against the 31 Dec listing. The older equipment snapshot and reconstructed crosshair remain separately dated.','2027 年 1 月 2 日依据 12 月 31 日的资料复核鼠标参数。装备和复原准星仍按各自的旧快照理解。')} <a href="https://prosettings.net/players/donk/" className="underline">ProSettings · donk</a></p>
  </section>;
}
