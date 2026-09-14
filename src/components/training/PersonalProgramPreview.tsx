'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import type { TrainingResult } from '@/types/game';
import { useGameStore } from '@/store/game-store';
import { useI18n } from '@/lib/i18n';
import { useEntitlements } from '@/lib/entitlements/context';
import { buildProgramPreview } from '@/lib/program-preview';
import { PERSONAL_PROGRAM_OFFER_ENABLED } from '@/lib/program-release';
import UpgradeLink from '@/components/upgrade/UpgradeLink';

export default function PersonalProgramPreview({result}:{result:TrainingResult}) {
  const history=useGameStore(state=>state.trainingHistory);
  const {locale}=useI18n(); const zh=locale==='zh'; const text=(en:string,cn:string)=>zh?cn:en;
  const {isPro,loaded}=useEntitlements();
  const program=useMemo(()=>buildProgramPreview(history,result),[history,result]);
  const ready=program.tasks.length>0;
  const labels={baseline:text('More matching evidence needed','需要更多同条件记录'),'click-control':text('Focus: missed-click control','重点：空枪控制'),'target-window':text('Focus: reaching targets before expiry','重点：减少目标过期'),'tracking-control':text('Focus: sustained target coverage','重点：持续目标覆盖'),consolidate:text('Focus: consolidate controlled execution','重点：巩固受控动作')};
  return <aside className="mb-6 space-y-3 rounded-xl border border-blue-500/35 bg-blue-500/10 p-5">
    <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">{text('Your plan preview · local data only','你的计划预览 · 仅本地数据')}</p>
    <h3 className="text-xl font-bold text-white">{labels[program.signal]}</h3>
    <p className="text-sm text-gray-300">{program.baselineCount} {text('matching runs across','次同条件训练，跨')} {program.baselineDays} {text('UTC dates','个 UTC 日期')}</p>
    {ready ? <>
      <p className="text-sm text-gray-300">{text('Observed baseline accuracy','已测基线准确率')}: {program.evidence!.accuracy.toFixed(1)}%{program.evidence!.missedClickRate!==null?` · ${text('missed clicks','空枪占比')} ${(program.evidence!.missedClickRate*100).toFixed(1)}%`:''}{program.evidence!.expiryRate!==null?` · ${text('expired targets','目标过期占比')} ${(program.evidence!.expiryRate*100).toFixed(1)}%`:''}</p>
      <p className="font-semibold text-white">{program.adjustment?`${program.adjustment.field}: ${program.adjustment.from} → ${program.adjustment.to}`:text('Keep this configuration and consolidate control.','保持当前配置，巩固动作控制。')}</p>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-300"><li>{text('Day 1: original-condition baseline','第 1 天：原条件基线')}</li><li>{text('Days 2–5: targeted practice with a rest day','第 2–5 天：专项练习，含一个休息日')}</li><li>{text('Days 6–7: original-condition retest, then review','第 6–7 天：原条件复测，再决定如何调整')}</li></ol>
      <p className="text-xs text-gray-400">{text('This preview uses the same rules as Pro, but only this device’s current setup. Cloud history can change the selected baseline. Heuristic drill guidance, not a CS2 rank diagnosis or guaranteed improvement. No history is uploaded by viewing this card.','本预览与 Pro 使用同一套规则，但仅分析本设备当前配置；云端历史可能改变基线选择。这是练习规则建议，不是段位诊断或进步保证。查看预览不会上传记录。')}</p>
      {loaded&&isPro?<Link href="/account/program" className="inline-flex rounded-lg bg-blue-600 px-4 py-2 font-bold text-white">{text('Open my saved Pro program','打开我的 Pro 计划')}</Link>:loaded&&PERSONAL_PROGRAM_OFFER_ENABLED?<UpgradeLink href="/upgrade#personal-program" source="personal_program_preview" placement="result_personal_program" trigger="cross_day_history_ready" variant="personal_v1" trackingParams={{training_day_count:program.baselineDays,baseline_count:program.baselineCount,has_cross_day_comparison:true,comparison_mode:program.mode}} className="inline-flex rounded-lg bg-blue-600 px-4 py-2 font-bold text-white">{text('See Pro: saved schedule, guided runs & reassessment','查看 Pro：保存计划、加载训练与复测评估')}</UpgradeLink>:<p className="text-sm text-amber-200">{text('Preview available. Saved personalized programs are awaiting release verification; this preview is not a purchase promise.','预览可用。可保存的个性化服务仍待发布验收，本预览不构成购买承诺。')}</p>}
    </>:<p className="text-sm text-gray-300">{text('Keep training free: collect at least 3 valid runs across 2 dates with the same settings and raw/standard pointer lock. Tracking needs held input for at least 60% of the run. Old or incomplete records do not establish a diagnosis; no upgrade is needed to build this baseline.','继续免费训练：跨 2 个日期积累至少 3 次同配置、raw/普通鼠标锁定的有效记录。Tracking 按住输入需覆盖至少 60% 时长。旧记录或不完整数据不能形成诊断，建立基线无需升级。')}</p>}
  </aside>;
}
