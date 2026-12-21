'use client';

import UpgradeLink from '@/components/upgrade/UpgradeLink';
import { baselineModeLabel, type BaselineRun } from '@/lib/baseline';
import { useI18n } from '@/lib/i18n';
import { findPreviousDayComparableRun, summarizeTrainingDays } from '@/lib/training-days';
import { interpretProgress } from '@/lib/progress-interpretation';
import { PERSONAL_PROGRAM_OFFER_ENABLED } from '@/lib/program-release';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';

interface BaselineProPreviewProps {
  source: string;
  placement: string;
  baselineCount: number;
  trainingCount?: number;
  runs: BaselineRun[];
}

export default function BaselineProPreview({
  source,
  placement,
  baselineCount,
  trainingCount,
  runs,
}: BaselineProPreviewProps) {
  const { locale } = useI18n();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const trainingDays = summarizeTrainingDays(runs);
  const comparison = findPreviousDayComparableRun(runs);

  if (baselineCount < 1 || trainingDays.dayCount < 2 || !comparison) return null;

  const scoreDelta = comparison ? comparison.latest.score - comparison.previous.score : null;
  const accuracyDelta = comparison
    ? comparison.latest.accuracy - comparison.previous.accuracy
    : null;
  const modeLabel = comparison
    ? baselineModeLabel(comparison.latest.trainingType, locale)
    : null;

  const trackingParams = {
    baseline_count: baselineCount,
    training_day_count: trainingDays.dayCount,
    days_since_first_training: trainingDays.daysSinceFirst,
    has_cross_day_comparison: comparison !== null,
    ...(comparison ? { comparison_mode: comparison.latest.trainingType } : {}),
    ...(typeof trainingCount === 'number' ? { training_count: trainingCount } : {}),
  };

  return (
    <aside className="rounded-xl border border-blue-500/35 bg-blue-500/10 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
        {text(
          `${trainingDays.dayCount} training days recorded`,
          `已记录 ${trainingDays.dayCount} 个训练日`,
        )}
      </p>
      <h3 className="mt-2 text-lg font-black text-white">
        {comparison
          ? text(
              `Your ${modeLabel} changed across training days`,
              `你的 ${modeLabel} 已形成跨训练日变化`,
            )
          : text(
              'Build matching records before choosing a plan',
              '先积累同条件记录，再选择训练计划',
            )}
      </h3>
      {comparison && scoreDelta !== null && accuracyDelta !== null ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-gray-950/45 p-3">
            <p className="text-xs text-gray-400">{text('Score change', '得分变化')}</p>
            <p className={`mt-1 text-xl font-black ${scoreDelta >= 0 ? 'text-green-300' : 'text-yellow-300'}`}>
              {scoreDelta >= 0 ? '+' : ''}{scoreDelta}
            </p>
          </div>
          <div className="rounded-lg bg-gray-950/45 p-3">
            <p className="text-xs text-gray-400">{text('Accuracy change', '准确率变化')}</p>
            <p className={`mt-1 text-xl font-black ${accuracyDelta >= 0 ? 'text-green-300' : 'text-yellow-300'}`}>
              {accuracyDelta >= 0 ? '+' : ''}{accuracyDelta.toFixed(1)} pp
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-sm leading-6 text-gray-300">
          {text(
            'You returned on another day. Keep the same settings and input mode; legacy or incomplete records may require a fresh baseline.',
            '你已跨日返回。继续保持配置与输入方式一致；旧记录或不完整记录可能需要重新建立基线。',
          )}
        </p>
      )}
      {comparison && scoreDelta !== null && accuracyDelta !== null ? <p className="mt-3 text-sm leading-6 text-gray-300">{interpretProgress(scoreDelta, accuracyDelta, locale === 'zh')}</p> : null}
      <p className="mt-3 text-sm leading-6 text-gray-300">
        {PERSONAL_PROGRAM_OFFER_ENABLED ? text(
          CHECKOUT_DISABLED
            ? 'This comparison remains free. Pro would add a saved practice schedule, guided sessions and an original-condition retest. Paid checkout is temporarily unavailable while payment integration is in progress. A subscription does not guarantee better CS2 results.'
            : 'This comparison remains free. Pro adds a saved practice schedule, guided sessions and an original-condition retest. Review the service and its evidence requirements before paying; a subscription does not guarantee better CS2 results.',
          CHECKOUT_DISABLED
            ? '这份对比继续免费。Pro 会增加可保存的训练安排、引导训练和原条件复测。支付接入进行中，付费结账暂时不可用。订阅不保证 CS2 成绩提升。'
            : '这份对比继续免费。Pro 增加可保存的训练安排、引导训练和原条件复测。付费前先查看实际服务及证据要求；订阅不保证 CS2 成绩提升。',
        ) : text('This comparison remains free. Pro adds cloud history and weekly reports. Saved personalized programs are not included until release verification is complete.', '这份对比继续免费。Pro 增加云端历史和周报；个性化保存计划完成发布验收前不属于购买承诺。')}
      </p>
      <ul className="mt-3 grid gap-2 text-sm text-gray-300 sm:grid-cols-2">
        <li>• {text('Complete cross-device history', '完整跨设备历史')}</li>
        <li>• {text('Long-term trends', '长期趋势')}</li>
        <li>• {text('Evidence-limited practice focus', '有证据边界的练习重点')}</li>
        <li>• {PERSONAL_PROGRAM_OFFER_ENABLED ? text('Saved schedule and retest', '保存训练安排与复测') : text('Weekly report', '每周报告')}</li>
      </ul>
      <UpgradeLink
        href="/upgrade#personal-program"
        source={source}
        placement={placement}
        trigger="cross_day_history_ready"
        variant="history_result_preview"
        trackingParams={trackingParams}
        className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
      >
        {PERSONAL_PROGRAM_OFFER_ENABLED ? text('See the saved-plan service', '查看可保存的计划服务') : text('See current Pro benefits', '查看现有 Pro 权益')}
      </UpgradeLink>
    </aside>
  );
}
