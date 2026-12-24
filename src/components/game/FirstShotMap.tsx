'use client';

import { useEffect, useRef, useState } from 'react';
import { ReplayPanel } from './FlickReplay';
import FlickRetest from './FlickRetest';
import { fromMiss } from '@/lib/game/flick-retest';
import type { AimEvidence } from '@/lib/game/aim-evidence';
import { type FirstShot, MIN_FIRST_SHOTS, MICRO_LIMIT } from '@/lib/game/first-shot';

function arrow(x: number, y: number) {
  if (!x && !y) return '•';
  return ['→','↗','↑','↖','←','↙','↓','↘'][(Math.round(Math.atan2(y, x) * 4 / Math.PI) + 8) % 8];
}

// Target-centred angular view. Keep individual coordinates out of the DOM.
function Plot({ shots, focus, label }: { shots: FirstShot[]; focus: FirstShot; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const r = 176 / Math.max(2, focus.error / focus.radius);
    ctx.save();
    ctx.clearRect(0, 0, 400, 400);
    ctx.translate(200, 200);
    const circle = (x: number, y: number, size: number, color: string) => {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    };
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-195, 0); ctx.lineTo(195, 0);
    ctx.moveTo(0, -195); ctx.lineTo(0, 195);
    ctx.stroke();
    circle(0, 0, r, '#164e63');
    ctx.strokeStyle = '#67e8f9';
    ctx.stroke();
    for (const s of shots) {
      const scale = r / s.radius;
      if (s.error * scale <= 182) circle(s.x * scale, -s.y * scale, 5, '#cbd5e180');
    }
    ctx.save();
    ctx.rotate(-Math.atan2(focus.dy, focus.dx));
    ctx.beginPath();
    ctx.moveTo(-184, 0); ctx.lineTo(0, 0);
    ctx.moveTo(-24, -12); ctx.lineTo(0, 0); ctx.lineTo(-24, 12);
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    const x = focus.x * r / focus.radius;
    const y = -focus.y * r / focus.radius;
    circle(x, y, 12, '#020617');
    circle(x, y, 9, focus.kind === 'hit' ? '#4ade80' : '#fbbf24');
    ctx.restore();
  }, [shots, focus]);
  return <canvas ref={ref} width={400} height={400} aria-label={label} role="img"
    className="mx-auto w-full max-w-56 rounded-xl bg-slate-950"/>;
}

type Props = {
  profile?:import('@/types/game').SensitivityProfile;
  mode?:string;
  engine?:string;
  scoring?:string;
  clearPaths?:()=>void;
  shots: FirstShot[];
  evidence?: AimEvidence;
  expired: number;
  limit: number;
  factor: number;
  zh: boolean;
  onRepeat: () => void;
};

export default function FirstShotMap({shots, zh, expired, evidence, onRepeat, limit, factor,profile,mode,engine,scoring,clearPaths}: Props) {
  const [selected, select] = useState(() => Math.max(0, shots.findIndex(s => s.kind !== 'hit')));
  const t = (en: string, cn: string) => zh ? cn : en;
  const names = {
    hit: t('Hit','命中'), edge: t('Edge miss','边缘失误'), mixed: t('Mixed miss','混合偏差'),
    lateral: t('Sideways','侧偏'), under: t('Short','不到位'), over: t('Beyond','越过'),
  };
  const summary = (group: FirstShot[]) => {
    if (!group.length) return '—';
    const hits = group.filter(s => s.kind === 'hit').length;
    return hits + '/' + group.length + ' · ' + Math.round(100 * hits / group.length) + '%';
  };
  const shot = shots[selected];
  const enough = shots.length >= MIN_FIRST_SHOTS && shot;
  const retry = enough && fromMiss(shot, limit, factor);
  const details = shot && [names[shot.kind], arrow(shot.x, shot.y), (shot.error / shot.radius).toFixed(2) + ' R'].join(' ');
  return <section data-clarity-mask="true" className="mb-6 space-y-3 rounded-xl border border-violet-400/40 bg-slate-900 p-4 text-left text-sm text-slate-200">
    <h3 className="text-lg font-bold text-white">{t('First-shot map','首击偏差图')}</h3>
    {!enough ? <>
      <p>{t('Repeat with the same settings. The map needs 20 first shots in one round.',
        '请保持设置补测，单轮至少需要 20 次有效首击。')} ({shots.length}/20)</p>
      <button type="button" onClick={onRepeat} className="rounded-lg bg-violet-600 px-4 py-2 text-white">{t('Repeat drill','重新补测')}</button>
    </> : <>
      <p>{t('First hits','首击命中')} {summary(shots)} · {t('Expired targets','超时目标')} {expired}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <p>{t('Micro','微调')} ≤{MICRO_LIMIT}° · {summary(shots.filter(s => s.distance <= MICRO_LIMIT))}</p>
        <p>{t('Longer','远甩')} &gt;{MICRO_LIMIT}° · {summary(shots.filter(s => s.distance > MICRO_LIMIT))}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(names) as FirstShot['kind'][]).map(kind =>
          <span key={kind} className="rounded bg-slate-800 px-2 py-1 text-xs">
            {names[kind]} · {shots.filter(s => s.kind === kind).length}
          </span>)}
      </div>
      <div className="grid items-center gap-4 sm:grid-cols-2">
        <Plot shots={shots} focus={shot} label={details}/>
        <div aria-live="polite" className="space-y-2 tabular-nums">
          <p className="text-xl font-bold text-white">#{shot.number} · {details}</p>
          <p>{t('Target','目标')} {arrow(shot.dx, shot.dy)} {shot.distance.toFixed(2)}° · R = {shot.radius.toFixed(2)}°</p>
          <p>{t('From centre','距靶心')} {shot.error.toFixed(2)}°</p>
          <p>{t('First press','首击时刻')} +{Math.round(shot.latency)} ms</p>
          <p>{t('Round clock','本轮时刻')} {(shot.pressedMs / 1000).toFixed(2)} s</p>
          <select className="w-full rounded-lg border border-slate-600 bg-gray-950 p-2" value={selected}
            aria-label={t('Inspect target','选择目标')} onChange={e => select(Number(e.target.value))}>
            {shots.map((s,i) => <option key={s.number} value={i}>#{s.number} · {names[s.kind]} · {Math.round(s.latency)} ms</option>)}
          </select>
        </div>
      </div>
      <p>{t('Purple arrow shows the intended flick. The bright dot is your first press. Faint dots show other shots in view. The scale fits the selected shot.',
        '紫箭头表示目标方向，亮点是首击，灰点是视野内其他首击。比例随所选落点调整。')}</p>
      {shots.some(s=>s.path) && <div className="space-y-2">
        {shot.path && mode && engine && scoring ? <ReplayPanel key={shot.number} zh={zh} clip={{
          version:1,number:shot.number,profile,mode,engine,scoring,savedAt:0,...shot.path,
          drill:{version:1,dx:shot.dx,dy:shot.dy,radius:shot.radius,limit,factor}
        }}/> : <p>{t('No complete path for this target.','本目标无完整轨迹。')}</p>}
        <button type="button" className="rounded border border-slate-600 px-3 py-2" onClick={clearPaths}>{t('Clear all round paths','清空本轮全部轨迹')}</button>
      </div>}
      {retry ? <FlickRetest key={shot.number} number={shot.number} item={retry} zh={zh}/> :
        <p>{shots.some(s=>s.kind !== 'hit') ? t('Select a missed target above to practice it.','在上方选择一次打偏的目标即可复练。') : t('No missed first shots in this sample.','本样本没有首击失误。')}</p>}
      {!!evidence?.pathSamples && <p>{t('Mean path directness','平均路径直达率')} {(100 * evidence.efficiencySum / evidence.pathSamples).toFixed(1)}%</p>}
      <details className="text-xs leading-5 text-slate-300">
        <summary className="cursor-pointer">{t('How to read this round','本轮统计口径')}</summary>
        {t('R is the target radius. Edge misses land up to 10% outside the circle. For other misses, a smaller error component at least half the larger one counts as mixed. Time starts at first draw. A target can expire after a miss. These browser measurements cannot identify a hardware or sensitivity problem.',
        'R 为靶半径。圈外 10% 半径以内算边缘失误。其余失误中，沿目标方向与侧向分量的较小值达到较大值的一半算混合。首击用时从首次绘制算起，打偏后仍可能超时。浏览器测量无法断定设备或灵敏度问题。')}
      </details>
    </>}
    <p className="text-xs text-slate-400">{t('Unsaved paths disappear on exit or restart. Enable replay before starting each round.','未收藏的轨迹在退出或再练时清除。每轮开始前可选择开启回看。')}</p>
  </section>;
}
