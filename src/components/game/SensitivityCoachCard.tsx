'use client';

import type { SensitivityProfile } from '@/types/game';
import type { SensitivityRunComparison, SensitivityTestDirection } from '@/lib/sensitivity-coach';
import { sensitivityBand } from '@/lib/sensitivity-coach';

interface SensitivityCoachCardProps {
  locale: 'en' | 'zh';
  profile: SensitivityProfile;
  weakModeLabel: string;
  accuracy: number;
  comparableRunCount: number;
  comparisons: SensitivityRunComparison[];
  pendingProfile: SensitivityProfile | null;
  onApplyVariant: (direction: SensitivityTestDirection) => void;
  onStartComparison: () => void;
}

export default function SensitivityCoachCard({
  locale,
  profile,
  weakModeLabel,
  accuracy,
  comparableRunCount,
  comparisons,
  pendingProfile,
  onApplyVariant,
  onStartComparison,
}: SensitivityCoachCardProps) {
  const zh = locale === 'zh';
  const band = sensitivityBand(profile.cm360);
  const bandLabel = zh
    ? { fast: '偏快', balanced: '中等', controlled: '偏稳' }[band]
    : { fast: 'fast', balanced: 'balanced', controlled: 'controlled' }[band];
  const settingLabel = profile.game === 'custom'
    ? `${profile.cm360} cm/360`
    : `${profile.sensitivity} @ ${profile.dpi} DPI`;

  return (
    <div className="mt-4 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
            {zh ? '灵敏度分析基线' : 'Sensitivity analysis baseline'}
          </p>
          <p className="mt-1 text-lg font-bold text-white">{settingLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {profile.edpi !== undefined && (
            <span className="rounded bg-gray-950/70 px-2 py-1 text-cyan-100">{profile.edpi} eDPI</span>
          )}
          <span className="rounded bg-gray-950/70 px-2 py-1 text-cyan-100">{profile.cm360} cm/360</span>
          <span className="rounded bg-gray-950/70 px-2 py-1 text-cyan-100">{profile.calibrationMultiplier.toFixed(2)}x</span>
        </div>
      </div>

      <p className="mt-3 text-sm leading-6 text-gray-200">
        {zh
          ? `当前属于${bandLabel}灵敏度。本轮最弱信号是 ${weakModeLabel}，平均准确率 ${accuracy.toFixed(1)}%。这可以建立浏览器训练基线，但单次热身不能证明哪套 CS2 灵敏度最好。`
          : `This is a ${bandLabel} sensitivity. Your weakest signal was ${weakModeLabel} at ${accuracy.toFixed(1)}% average accuracy. That establishes a browser-training baseline, but one warm-up cannot prove your best CS2 sensitivity.`}
      </p>

      <div className="mt-3 rounded-md bg-gray-950/60 p-3 text-xs leading-5 text-gray-300">
        <p className="font-semibold text-white">{zh ? '可信对照协议' : 'Trustworthy comparison protocol'}</p>
        <p className="mt-1">
          {zh
            ? '只改变灵敏度 ±5%，然后重复同一套热身；模式、难度、时长、输入层级和校准保持不变。至少完成两轮可比测试后，再看准确率、速度、失误和稳定性。'
            : 'Change sensitivity by only ±5%, then repeat the same warm-up. Keep mode, difficulty, duration, input tier, and calibration unchanged. Compare accuracy, pace, misses, and stability only after at least two matched tests.'}
        </p>
        <p className="mt-1 text-gray-400">
          {zh ? `当前已有 ${comparableRunCount} 次可用的同配置历史记录。` : `${comparableRunCount} valid same-config historical run(s) are currently available.`}
        </p>
      </div>

      {comparisons.length > 0 && (
        <div className="mt-3 rounded-md border border-green-500/25 bg-green-500/10 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-300">
            {zh ? '与上一套灵敏度的同配置对比' : 'Matched comparison with the previous sensitivity'}
          </p>
          <div className="mt-2 space-y-1 text-sm text-gray-200">
            {comparisons.map((comparison) => (
              <p key={comparison.mode}>
                <strong className="capitalize text-white">{comparison.mode}</strong>: {zh ? '准确率' : 'accuracy'}{' '}
                {comparison.accuracyDelta >= 0 ? '+' : ''}{comparison.accuracyDelta}%
                {comparison.paceDeltaPercent !== undefined
                  ? ` · ${comparison.paceMetric === 'reaction_time' ? (zh ? '反应速度' : 'reaction pace') : (zh ? '点击速度' : 'click pace')} ${comparison.paceDeltaPercent >= 0 ? '+' : ''}${comparison.paceDeltaPercent}%`
                  : ''}
              </p>
            ))}
          </div>
          <p className="mt-2 text-xs leading-5 text-gray-400">
            {zh ? '这是方向性结果，不是最佳灵敏度结论；再完成一组同条件测试后再决定是否保留。' : 'This is directional evidence, not a best-sensitivity verdict. Repeat one more matched test before keeping the change.'}
          </p>
        </div>
      )}

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onApplyVariant('slower')}
          className="rounded-md border border-gray-600 bg-gray-950/60 px-3 py-2 text-sm font-semibold text-white transition-colors hover:border-cyan-400"
        >
          {zh ? '测试慢 5%' : 'Test 5% slower'}
        </button>
        <button
          type="button"
          onClick={() => onApplyVariant('faster')}
          className="rounded-md border border-gray-600 bg-gray-950/60 px-3 py-2 text-sm font-semibold text-white transition-colors hover:border-cyan-400"
        >
          {zh ? '测试快 5%' : 'Test 5% faster'}
        </button>
      </div>

      {pendingProfile && (
        <div className="mt-3 rounded-md border border-cyan-400/30 bg-gray-950/70 p-3">
          <p className="text-sm text-cyan-100">
            {zh ? '下一组已设置为' : 'Next test is set to'}{' '}
            <strong>
              {pendingProfile.game === 'custom'
                ? `${pendingProfile.cm360} cm/360`
                : `${pendingProfile.sensitivity} @ ${pendingProfile.dpi} DPI (${pendingProfile.edpi} eDPI)`}
            </strong>
            {zh ? '。' : '.'}
          </p>
          <button
            type="button"
            onClick={onStartComparison}
            className="mt-3 rounded-md bg-cyan-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-cyan-500"
          >
            {zh ? '用这套设置重跑热身' : 'Repeat warm-up with this setting'}
          </button>
        </div>
      )}
    </div>
  );
}
