'use client';
import { aimEvidenceCue, readAimEvidence } from '@/lib/game/aim-evidence';
import { useI18n } from '@/lib/i18n';
export default function AimEvidenceCard({values}:{values:unknown[]}) {
  const {locale}=useI18n();const zh=locale==='zh';const cue=aimEvidenceCue(values);
  const measured=values.map(readAimEvidence).filter(v=>v!==null);
  if(!measured.length)return null;
  const pathCount=measured.reduce((n,v)=>n+v.pathSamples,0);
  const efficiency=pathCount?measured.reduce((n,v)=>n+v.efficiencySum,0)/pathCount:null;
  const advice={mixed:zh?'失误方向分散。先放慢节奏，固定设置复测，暂时不要调灵敏度。':'Misses vary in direction. Slow down, keep your settings and try again before changing sensitivity.',insufficient:zh?'样本不足 20 个目标，先保持设置再测。':'Fewer than 20 targets: keep settings and collect another run.',over:zh?'首次点击经常越过目标。练习先减速停稳再点击；不要立即更改灵敏度。':'First clicks often land beyond the target. Decelerate before clicking; do not immediately change sensitivity.',under:zh?'首次点击经常未到目标。练习完成移动后再点击，不要靠连续补枪追分。':'First clicks often stop short. Finish the movement before clicking rather than chasing score with repeated shots.',lateral:zh?'首次点击侧向偏离较多。沿起点到目标的直线移动，放慢节奏练落点。':'Sideways misses are frequent. Trace the start-to-target line and slow the pace to practice landing.',controlled:zh?'未出现占比达 30% 的偏离类型，保持同条件继续复测。':'No error category reaches the 30% coaching threshold. Keep conditions fixed and retest.'};
  return <section className="rounded-xl border border-blue-500/30 bg-gray-900 p-5 space-y-2"><h3 className="font-bold text-white">{zh?'首次点击与路径证据':'First-click and path evidence'}</h3><p>{cue.samples} {zh?'个目标':'targets'} · {zh?'越过':'beyond'} {cue.over} · {zh?'未到':'short'} {cue.under} · {zh?'侧偏':'sideways'} {cue.lateral}</p>{efficiency!==null&&<p>{zh?'平均路径直达率':'Mean path directness'}: {(efficiency*100).toFixed(1)}%</p>}<p>{advice[cue.kind]}</p><p className="text-xs text-gray-400">{zh?'仅 Flicking，按每个目标的首次点击测量；按偏离方向归类。路径直达率是起点至点击的直线距离/实际路径，不代表点击准确。20 个样本和 30% 是产品规则，不是段位或实战标准。本摘要不含本机回看轨迹。':'Flicking only; one first click per target, classified by direction. Directness is start-to-click distance / traveled path, not hit accuracy. The 20-target and 30% cutoffs are product rules, not rank or match benchmarks. Local replay paths are excluded from this summary.'}</p></section>;
}
