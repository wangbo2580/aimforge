'use client';

import UpgradeLink from '@/components/upgrade/UpgradeLink';
import { useI18n } from '@/lib/i18n';

interface BaselineProPreviewProps {
  source: string;
  placement: string;
  baselineCount: number;
  trainingCount?: number;
}

export default function BaselineProPreview({
  source,
  placement,
  baselineCount,
  trainingCount,
}: BaselineProPreviewProps) {
  const { locale } = useI18n();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;

  if (baselineCount < 1) return null;

  const trackingParams = {
    baseline_count: baselineCount,
    ...(typeof trainingCount === 'number' ? { training_count: trainingCount } : {}),
  };

  return (
    <aside className="rounded-xl border border-blue-500/35 bg-blue-500/10 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
        {text('Your next layer', '下一步训练价值')}
      </p>
      <h3 className="mt-2 text-lg font-black text-white">
        {text('Turn a saved baseline into a longer-term training plan', '把已保存的基线变成长期训练计划')}
      </h3>
      <p className="mt-2 text-sm leading-6 text-gray-300">
        {baselineCount === 1
          ? text(
              'Complete the same drill once more to form your first comparison. Pro can then use your growing history for full cross-device analysis—without inventing insights before the data exists.',
              '再完成一次同类训练即可形成第一次对比。随着真实记录增加，Pro 才会基于完整跨设备历史进行分析，不会在数据不足时虚构结论。'
            )
          : text(
              'Your baseline is active. Pro keeps the complete cross-device history needed to follow long-term changes and build more focused next steps.',
              '你的基线已经生效。Pro 会保留完整跨设备历史，用于追踪长期变化并制定更聚焦的下一步。'
            )}
      </p>
      <ul className="mt-3 grid gap-2 text-sm text-gray-300 sm:grid-cols-2">
        <li>• {text('Complete cross-device history', '完整跨设备历史')}</li>
        <li>• {text('Long-term trends', '长期趋势')}</li>
        <li>• {text('Weak-point analysis', '弱项分析')}</li>
        <li>• {text('Personalised 7-day routine', '个性化 7 天训练计划')}</li>
      </ul>
      <UpgradeLink
        href="/upgrade"
        source={source}
        placement={placement}
        trigger="baseline_persisted"
        variant="full_analysis_routine"
        trackingParams={trackingParams}
        className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
      >
        {text('Unlock full analysis & routine', '解锁完整分析和个性化计划')}
      </UpgradeLink>
    </aside>
  );
}
