'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { TrainingResult } from '@/types/game';
import { firstSessionGuidance } from '@/lib/first-session-guidance';
import { buildResumeSetup } from '@/lib/resume-training';
import { useGameStore } from '@/store/game-store';
import { useI18n } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

export default function FirstSessionAction({ result, baselineCount, baselineDays, onRepeat }: {
  result: TrainingResult; baselineCount: number; baselineDays: number; onRepeat?: () => void;
}) {
  const { locale } = useI18n();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const cue = firstSessionGuidance(result);
  const setup = buildResumeSetup(result);
  const tracked = useRef<number | null>(null);
  useEffect(() => {
    if (tracked.current === result.timestamp) return;
    tracked.current = result.timestamp;
    trackEvent('baseline_next_step_view', { mode: result.trainingType, focus: cue.focus, baseline_count: baselineCount, baseline_days: baselineDays, measurement_version: 'activation_v1' });
  }, [result.timestamp, result.trainingType, cue.focus, baselineCount, baselineDays]);
  const instruction = {
    'input-check': text('Use a desktop mouse with stable mouse capture. Recheck this setup before drawing conclusions.', '先使用桌面鼠标和稳定的鼠标锁定，再用当前设置重试；暂不推断弱点。'),
    'tracking-control': text('Hold the mouse button and follow the target continuously. Keep the same speed; compare on-target coverage, not your best few seconds.', '按住鼠标并持续跟随目标，保持速度不变；比较整轮覆盖，而不是最好几秒。'),
    'target-window': text('Move to the next target as soon as it appears, then confirm your aim before clicking. Try to reduce expirations without adding missed clicks.', '目标出现后及时移向目标，确认落点再点击；尝试减少目标过期，同时避免增加空枪。'),
    'click-control': text('Land on the target before clicking. Prioritize fewer missed clicks at the same settings; do not change sensitivity based on this run.', '先让准星落在目标上再点击。保持设置不变，优先减少空枪；不要凭这一轮修改灵敏度。'),
    'repeat-control': text('Repeat at the same settings and keep accuracy steady. Another run tests repeatability; it does not prove long-term improvement.', '保持设置和准确率再练一轮，检验能否重复做到；这不代表长期进步。'),
  }[cue.focus];
  const metric = cue.focus === 'target-window' ? text('Expired-target share', '目标过期占比')
    : cue.focus === 'click-control' ? text('Missed-click share', '空枪占点击比例') : text('Run accuracy', '本轮准确率');
  const repeat = () => {
    if (!setup) return;
    const store = useGameStore.getState();
    store.updateSettings({ sensitivity: setup.sensitivity });
    store.updateTrainingConfig(setup.config);
    trackEvent('baseline_next_step_click', { mode: result.trainingType, focus: cue.focus, baseline_count: baselineCount, expected_input: setup.expectedInput, measurement_version: 'activation_v1' });
    onRepeat?.();
  };
  return <div className="space-y-3">
    <h4 className="font-semibold text-white">{text('One useful action now — no upgrade needed', '现在就能做的一步，无需升级')}</h4>
    {cue.observed !== null && <p className="text-sm text-blue-200">{metric}: {cue.observed.toFixed(1)}%</p>}
    <p className="text-sm leading-6 text-gray-200">{instruction}</p>
    <p className="text-xs leading-5 text-gray-400">{text('This is a cue from this run, not a persistent weakness or a CS2 rank diagnosis. Keep duration, difficulty, sensitivity and input mode unchanged to compare results.', '这是本轮练习提示，不是长期弱点或 CS2 段位诊断。比较时保持时长、难度、灵敏度和输入方式不变。')}</p>
    {setup && (onRepeat
      ? <button type="button" onClick={repeat} className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500">{text(`Load same setup & repeat ${result.duration}s`, `恢复同设置，再练 ${result.duration} 秒`)}</button>
      : <Link href={`/play/${result.trainingType}`} onClick={repeat} className="inline-flex rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500">{text('Load same setup & open drill', '恢复同设置，打开训练')}</Link>)}
    <p className="text-sm text-gray-300">{baselineCount < 2
      ? text('Next milestone: one more matching run today. Then return on another UTC date for a real cross-day baseline.', '下一目标：今天再完成一轮同条件训练，之后在另一个 UTC 日期回来，建立真实跨日基线。')
      : baselineDays < 2
      ? text('Enough repetitions for today’s starting point. Return on another UTC date and repeat this setup; more runs today cannot establish cross-day progress.', '今天已有重复训练作为起点。请在另一个 UTC 日期回来重复本配置；今天刷更多次也不能形成跨日进步证据。')
      : text('Complete another matching run to finish the baseline. The saved program needs at least 3 valid runs across 2 UTC dates.', '再完成同条件训练补齐基线。可保存计划需要跨 2 个 UTC 日期至少 3 次有效记录。')}</p>
  </div>;
}
