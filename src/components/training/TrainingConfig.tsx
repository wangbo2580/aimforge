'use client';

import { useGameStore } from '@/store/game-store';
import { DifficultyLevel, Speed, TargetSize, TrackingPattern, TrainingConfig as TrainingConfigType, TrainingType } from '@/types/game';
import { DIFFICULTY_LABELS, getDifficultyPreset, GUIDED_DIFFICULTIES, resolveTrainingConfigForMode } from '@/lib/training-difficulty';
import { useI18n } from '@/lib/i18n';

interface TrainingConfigProps {
  trainingType: TrainingType;
}

export default function TrainingConfig({ trainingType }: TrainingConfigProps) {
  const trainingConfig = useGameStore((state) => state.trainingConfig);
  const updateTrainingConfig = useGameStore((state) => state.updateTrainingConfig);
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const text = (en: string, chinese: string) => zh ? chinese : en;
  const selectedLevel: DifficultyLevel = trainingConfig.difficultyLevel ?? 'standard';
  const effectiveConfig = resolveTrainingConfigForMode(trainingConfig, trainingType);
  const customize = (config: Partial<TrainingConfigType>) => updateTrainingConfig({ ...effectiveConfig, ...config, difficultyLevel: 'custom' });
  const targetLifetimeOptions = trainingType === 'gridshot' ? [1100, 1800, 3000, 4000] : [900, 1400, 2000, 2600];

  return (
    <div className="rounded-xl bg-gray-800 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">{text('Difficulty', '训练难度')}</h3>
        <p className="mt-1 text-xs leading-5 text-gray-400">
          {text('Start with a preset. Challenge is intentionally unforgiving for players who want a real test.', '先选择预设难度。挑战档专门为追求极限和刺激感的玩家设计。')}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {GUIDED_DIFFICULTIES.map((level) => {
          const label = DIFFICULTY_LABELS[level];
          const active = selectedLevel === level;
          const challenge = level === 'challenge';
          return (
            <button
              key={level}
              type="button"
              aria-pressed={active}
              onClick={() => updateTrainingConfig({ ...getDifficultyPreset(trainingType, level), duration: effectiveConfig.duration })}
              className={`rounded-lg border px-3 py-3 text-left transition-colors ${
                active
                  ? challenge ? 'border-red-400 bg-red-500/20 text-white' : 'border-blue-400 bg-blue-500/20 text-white'
                  : challenge ? 'border-red-500/30 bg-red-500/5 text-red-100 hover:bg-red-500/15' : 'border-gray-700 bg-gray-900/60 text-gray-200 hover:border-gray-500'
              }`}
            >
              <span className="block text-sm font-bold">{zh ? label.zh : label.en}</span>
              <span className="mt-1 block text-[11px] leading-4 text-gray-400">{zh ? label.detailZh : label.detailEn}</span>
            </button>
          );
        })}
      </div>

      {selectedLevel === 'challenge' && (
        <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs leading-5 text-red-100">
          {trainingType === 'tracking'
            ? text('Micro target · extreme speed · random movement. Built to break comfortable tracking habits.', '微型目标 · 极速 · 随机移动。专门打破舒适区。')
            : trainingType === 'gridshot'
            ? text('Seven micro targets with a 1.1 second window. Accuracy under pressure matters more than spam clicking.', '7 个微型目标，只有 1.1 秒窗口。高压下仍要保持准确。')
            : text('Micro targets at extreme angles with a 0.9 second window.', '微型目标、极限角度、0.9 秒命中窗口。')}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-gray-700 pt-4">
        <span className="text-sm text-gray-400">{text('Training duration', '训练时长')}</span>
        <span className="text-sm font-medium text-white">{effectiveConfig.duration}s</span>
      </div>
      <div className="mt-2 flex gap-2">
        {[15, 30, 60, 90, 120].map((duration) => (
          <button key={duration} type="button" aria-pressed={effectiveConfig.duration === duration} onClick={() => updateTrainingConfig({ duration })} className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${effectiveConfig.duration === duration ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
            {duration}s
          </button>
        ))}
      </div>

      <details key={`${trainingType}-${selectedLevel}`} className="mt-4" open={selectedLevel === 'custom' ? true : undefined}>
        <summary className="cursor-pointer text-sm font-semibold text-gray-300 hover:text-white">
          {text('Fine-tune custom settings', '微调自定义设置')}
          {selectedLevel === 'custom' && <span className="ml-2 rounded bg-purple-500/15 px-2 py-0.5 text-[10px] uppercase text-purple-200">Custom</span>}
        </summary>

        <div className="mt-4 space-y-4 border-t border-gray-700 pt-4">
          <div>
            <label className="mb-2 block text-sm text-gray-400">{text('Target size', '目标大小')}</label>
            <div className="grid grid-cols-4 gap-2">
              {(['large', 'medium', 'small', 'micro'] as TargetSize[]).map((size) => (
                <button key={size} type="button" aria-pressed={effectiveConfig.targetSize === size} onClick={() => customize({ targetSize: size })} className={`rounded-lg py-2 text-xs font-medium ${effectiveConfig.targetSize === size ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                  {size === 'large' ? text('Large', '大') : size === 'medium' ? text('Medium', '中') : size === 'small' ? text('Small', '小') : text('Micro', '微型')}
                </button>
              ))}
            </div>
          </div>

          {trainingType === 'gridshot' && (
            <div>
              <label className="mb-2 block text-sm text-gray-400">{text('Targets at once', '同时目标数')}</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 3, 5, 7].map((count) => <button key={count} type="button" aria-pressed={effectiveConfig.targetCount === count} onClick={() => customize({ targetCount: count })} className={`rounded-lg py-2 text-xs font-medium ${effectiveConfig.targetCount === count ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{count}</button>)}
              </div>
            </div>
          )}

          {trainingType === 'tracking' && (
            <>
              <div>
                <label className="mb-2 block text-sm text-gray-400">{text('Movement pattern', '移动模式')}</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['linear', 'strafe', 'curve', 'random'] as TrackingPattern[]).map((pattern) => <button key={pattern} type="button" aria-pressed={effectiveConfig.movePattern === pattern} onClick={() => customize({ movePattern: pattern })} className={`rounded-lg py-2 text-xs font-medium ${effectiveConfig.movePattern === pattern ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{pattern === 'linear' ? text('Linear', '直线') : pattern === 'strafe' ? text('Strafe', '左右闪避') : pattern === 'curve' ? text('Curve', '曲线') : text('Random', '随机')}</button>)}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm text-gray-400">{text('Movement speed', '移动速度')}</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['slow', 'medium', 'fast', 'extreme'] as Speed[]).map((speed) => <button key={speed} type="button" aria-pressed={effectiveConfig.speed === speed} onClick={() => customize({ speed })} className={`rounded-lg py-2 text-xs font-medium ${effectiveConfig.speed === speed ? 'bg-blue-600 text-white' : speed === 'extreme' ? 'bg-red-500/10 text-red-200 hover:bg-red-500/20' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{speed === 'slow' ? text('Slow', '慢') : speed === 'medium' ? text('Medium', '中') : speed === 'fast' ? text('Fast', '快') : text('Extreme', '极速')}</button>)}
                </div>
              </div>
            </>
          )}

          {trainingType === 'flicking' && (
            <div>
              <label className="mb-2 block text-sm text-gray-400">{text('Target angle', '目标角度')}</label>
              <div className="grid grid-cols-4 gap-2">
                {(['close', 'medium', 'far', 'extreme'] as const).map((distance) => <button key={distance} type="button" aria-pressed={effectiveConfig.targetDistance === distance} onClick={() => customize({ targetDistance: distance })} className={`rounded-lg py-2 text-xs font-medium ${effectiveConfig.targetDistance === distance ? 'bg-blue-600 text-white' : distance === 'extreme' ? 'bg-red-500/10 text-red-200 hover:bg-red-500/20' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{distance === 'close' ? text('Close', '近') : distance === 'medium' ? text('Medium', '中') : distance === 'far' ? text('Far', '远') : text('Extreme', '极限')}</button>)}
              </div>
            </div>
          )}

          {trainingType !== 'tracking' && (
            <div>
              <label className="mb-2 block text-sm text-gray-400">{text('Target window', '目标停留时间')}</label>
              <div className="grid grid-cols-4 gap-2">
                {targetLifetimeOptions.map((lifetime) => <button key={lifetime} type="button" aria-pressed={(effectiveConfig.targetLifetimeMs ?? (trainingType === 'gridshot' ? 3000 : 2000)) === lifetime} onClick={() => customize({ targetLifetimeMs: lifetime })} className={`rounded-lg py-2 text-xs font-medium ${(effectiveConfig.targetLifetimeMs ?? (trainingType === 'gridshot' ? 3000 : 2000)) === lifetime ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{(lifetime / 1000).toFixed(1)}s</button>)}
              </div>
            </div>
          )}
        </div>
      </details>
    </div>
  );
}
