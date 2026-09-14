'use client';

import { useI18n } from '@/lib/i18n';

export default function PracticeMethod({ mode }: { mode: 'tracking' | 'flicking' }) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const tracking = mode === 'tracking';
  const steps = zh ? [
    '准备：在设置中选择能控制的难度，记录时长、目标大小、灵敏度和输入方式。基线练习期间保持不变。',
    tracking ? '练习：按住鼠标主键并让准星持续跟随目标。先选直线或左右闪避，连续完成两轮；不要只在容易命中时按下鼠标来抬高准确率。' : '练习：先移动到目标、确认落点再点击。连续完成两轮；同时查看命中、空枪和过期目标，不要只看点击准确率。',
    tracking ? '比较：此模式准确率为按住鼠标期间的目标覆盖时间占比，不是 CS2 子弹命中率。相同设置下同时看有效按住时长与覆盖时间。' : '比较：点击准确率不包含未点击便过期的目标。因此更高准确率加更多过期目标，不一定是进步；只比较相同设置的记录。',
    tracking ? '调整：跨日复测后，如想尝试更高难度，只改变移动速度或目标大小中的一项；切换模式会建立新的比较条件。' : '调整：跨日复测后，只改变目标角度、大小或停留时间中的一项。保留原配置，避免把难度变化误认为退步。',
  ] : [
    'Prepare: choose a manageable difficulty in Settings. Keep duration, target size, sensitivity and input mode fixed while building a baseline.',
    tracking ? 'Practice: hold the primary mouse button while following the target. Start with Linear or Strafe and finish two runs. Do not inflate accuracy by holding only when already on target.' : 'Practice: move to the target, confirm your landing, then click. Finish two runs and inspect hits, missed clicks and expired targets together—not click accuracy alone.',
    tracking ? 'Compare: tracking accuracy is on-target time divided by time holding the mouse button, not CS2 bullet accuracy. Compare active time and on-target time under the same settings.' : 'Compare: click accuracy excludes targets that expire without a click. Higher accuracy with more expired targets is not necessarily progress. Compare only matching settings.',
    tracking ? 'Adjust: retest on another day. To explore harder practice, change either movement speed or target size, not both. A different pattern creates different comparison conditions.' : 'Adjust: retest on another day. Change just one of target angle, size or lifetime, keeping your original configuration available. A harder task is not proof that your skill declined.',
  ];
  return <details className="shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-2 text-sm text-gray-300">
    <summary className="cursor-pointer font-medium text-blue-300 focus-visible:outline-2 focus-visible:outline-blue-400">{zh ? '怎么练、怎么看结果？展开练习指引' : 'How to practice and interpret results'}</summary>
    <div className="max-h-64 overflow-y-auto py-3"><ol className="list-decimal space-y-2 pl-5">{steps.map(step => <li key={step}>{step}</li>)}</ol><p className="mt-3 text-amber-200">{zh ? '这是通用练习方案，不是对你弱项的诊断。浏览器不能复现 CS2 后坐力、移动停枪或开镜；成绩不代表段位，灵敏度也不能仅凭一轮结果判断。疲劳时先休息。' : 'This is a general practice protocol, not a diagnosis of your weakness. The browser does not reproduce CS2 recoil, movement stopping or scoped aiming. Scores do not establish rank or ideal sensitivity. Rest when tired.'}</p></div>
  </details>;
}
