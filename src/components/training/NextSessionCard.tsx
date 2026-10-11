'use client';

import { useEffect, useMemo, useRef, type MouseEvent } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import { baselineModeLabel, type BaselineRun } from '@/lib/baseline';
import { useI18n } from '@/lib/i18n';
import { useGameStore } from '@/store/game-store';
import { buildResumeSetup } from '@/lib/resume-training';
import { interpretProgress } from '@/lib/progress-interpretation';
import {
  findPreviousDayComparableRun,
  summarizeTrainingDays,
} from '@/lib/training-days';

interface NextSessionCardProps {
  runs: BaselineRun[];
  source: string;
  onResume?: () => void;
  resumeMode?: BaselineRun['trainingType'];
}

export default function NextSessionCard({ runs, source, onResume, resumeMode }: NextSessionCardProps) {
  const { locale } = useI18n();
  const localRuns = useGameStore(state => state.trainingHistory);
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const summary = useMemo(() => summarizeTrainingDays(runs), [runs]);
  const comparison = useMemo(() => findPreviousDayComparableRun(runs), [runs]);
  const latest = useMemo(
    () => [...runs].sort((a, b) => b.timestamp - a.timestamp)[0] ?? null,
    [runs],
  );
  const validRunCount = runs.filter(run => run.runValidity === 'valid').length;
  const trackedView = useRef<string | null>(null);

  const state = summary.dayCount >= 2
    ? comparison
      ? 'cross_day_comparison'
      : 'return_without_comparable_mode'
    : 'first_day_saved';
  const viewKey = `${source}:${summary.latestDayKey}:${state}`;

  useEffect(() => {
    if (!latest || summary.dayCount < 1 || trackedView.current === viewKey) return;
    trackedView.current = viewKey;
    trackEvent('next_session_prompt_view', {
      source,
      prompt_state: state,
      training_day_number: summary.dayCount,
      mode: latest.trainingType,
    });
  }, [latest, source, state, summary.dayCount, viewKey]);

  if (!latest || summary.dayCount < 1) return null;

  const modeLabel = baselineModeLabel(latest.trainingType, locale);
  // Cloud summary rows may omit the immutable sensitivity snapshot. Never invent it.
  const fullRun = localRuns.find(run => run.timestamp === latest.timestamp && run.trainingType === latest.trainingType) ?? latest;
  const resumeSetup = buildResumeSetup(fullRun);
  const nextHref = `/play/${latest.trainingType}`;
  const scoreDelta = comparison ? comparison.latest.score - comparison.previous.score : null;
  const accuracyDelta = comparison
    ? comparison.latest.accuracy - comparison.previous.accuracy
    : null;
  const isFirstDay = summary.dayCount === 1;
  const latestIsValid = latest.runValidity === 'valid';

  const trackClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (resumeSetup) {
      const store = useGameStore.getState();
      store.updateSettings({ sensitivity: resumeSetup.sensitivity });
      store.updateTrainingConfig(resumeSetup.config);
    }
    trackEvent('next_session_cta_click', {
      source,
      prompt_state: state,
      training_day_number: summary.dayCount,
      mode: latest.trainingType,
      destination: nextHref,
      setup_restored: Boolean(resumeSetup),
      measurement_version: 'activation_v1',
    });
    if (resumeSetup && onResume && resumeMode === latest.trainingType && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      onResume();
    }
  };

  return (
    <aside className="rounded-xl border border-amber-400/35 bg-amber-400/10 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
            {isFirstDay
              ? text('Your next-session target', '你的下次训练目标')
              : text(`${summary.dayCount} training days`, `已完成 ${summary.dayCount} 个训练日`)}
          </p>
          <h3 className="mt-2 text-lg font-black text-white">
            {isFirstDay
              ? text(
                  'Day 1 is saved. Return on another day for your first real comparison.',
                  '第 1 天已保存。换一天回来，解锁第一次真实对比。',
                )
              : comparison
              ? text(
                  'Your first cross-day comparison is now active.',
                  '你的跨日训练对比已经生效。',
                )
              : text(
                  'You returned. Repeat the same drill to complete the comparison.',
                  '你已经回来了。再完成一次同类训练，即可补全对比。',
                )}
          </h3>

          {!latestIsValid ? (
            <p className="mt-2 text-sm leading-6 text-amber-100" role="status">
              {text(
                'Your latest run was recorded but is not valid for progress comparison. Repeat this drill with matching settings and input; no improvement claim is made from this run.',
                '最近一次训练已有记录，但不符合进步对比条件。请保持设置和输入方式一致后重练；本站不会据此宣称已有进步。',
              )}
            </p>
          ) : isFirstDay ? (
            <p className="mt-2 text-sm leading-6 text-gray-300">
              {text(
                `Your recorded ${modeLabel} run: ${latest.score} points, ${latest.accuracy.toFixed(1)}% accuracy. Repeat under matching conditions and check accuracy alongside pace; this is a starting point, not a target you must beat.`,
                `已记录的 ${modeLabel}：${latest.score} 分，准确率 ${latest.accuracy.toFixed(1)}%。请在同条件下复练，同时查看准确率与节奏；这是起点，不是必须超过的目标。`,
              )}
            </p>
          ) : comparison && scoreDelta !== null && accuracyDelta !== null ? (
            <div className="mt-3 grid max-w-md grid-cols-2 gap-3">
              <div className="rounded-lg bg-gray-950/50 p-3">
                <div className="text-xs text-gray-400">{text('Score change', '跨日得分变化')}</div>
                <div className={`mt-1 text-xl font-black ${scoreDelta >= 0 ? 'text-green-300' : 'text-amber-200'}`}>
                  {scoreDelta >= 0 ? '+' : ''}{scoreDelta}
                </div>
              </div>
              <div className="rounded-lg bg-gray-950/50 p-3">
                <div className="text-xs text-gray-400">{text('Accuracy change', '跨日准确率变化')}</div>
                <div className={`mt-1 text-xl font-black ${accuracyDelta >= 0 ? 'text-green-300' : 'text-amber-200'}`}>
                  {accuracyDelta >= 0 ? '+' : ''}{accuracyDelta.toFixed(1)} {text('pp', '个百分点')}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm leading-6 text-gray-300">
              {text(
                `Your latest run was ${modeLabel}. Use the same duration, difficulty, sensitivity and input mode for a comparable result.`,
                `你最近练的是 ${modeLabel}。需保持相同时长、难度、灵敏度和输入模式，成绩才可直接对比。`,
              )}
            </p>
          )}
        </div>

        <Link
          href={nextHref}
          onClick={trackClick}
          className="shrink-0 rounded-lg bg-amber-300 px-4 py-3 text-center text-sm font-black text-gray-950 transition-colors hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
        >
          {resumeSetup ? text(`Repeat ${latest.duration}s · ${modeLabel}`, `同条件复练 ${latest.duration} 秒 · ${modeLabel}`) : text(`Open ${modeLabel} & check settings`, `打开 ${modeLabel} 并检查设置`)}
        </Link>
      </div>
      <p className="mt-3 text-xs leading-5 text-gray-400">
        {text(`${validRunCount} valid runs among ${runs.length} saved records. Training-day counts include recorded activity, not proof of comparable improvement.`, `${runs.length} 条已保存记录中，${validRunCount} 条标记为有效。训练日统计表示记录过活动，不代表已经取得可比进步。`)}
        {comparison ? text(` Compared: ${new Date(comparison.previous.timestamp).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US')} → ${new Date(comparison.latest.timestamp).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US')}, ${baselineModeLabel(comparison.latest.trainingType, locale)}, ${comparison.latest.duration}s.`, ` 对比：${new Date(comparison.previous.timestamp).toLocaleDateString('zh-CN')} → ${new Date(comparison.latest.timestamp).toLocaleDateString('zh-CN')}，${baselineModeLabel(comparison.latest.trainingType, locale)}，${comparison.latest.duration} 秒。`) : null}
      </p>
      {comparison && scoreDelta !== null && accuracyDelta !== null ? <p className="mt-3 text-sm leading-6 text-gray-300">{interpretProgress(scoreDelta, accuracyDelta, locale === 'zh')}</p> : null}
      <p className="mt-3 text-xs leading-5 text-gray-400">
        {resumeSetup ? text(`Duration, drill settings and sensitivity will be restored. Use ${resumeSetup.expectedInput} input again; a different input mode starts a separate comparison. `, `将恢复时长、训练设置和灵敏度。请继续使用 ${resumeSetup.expectedInput} 输入；输入方式不同会单独比较。`) : text('This record has no restorable setup. Check duration, difficulty and sensitivity manually before comparing. ', '这条记录没有可恢复的完整设置。比较前请手动核对时长、难度和灵敏度。')}
        {text(
          'A training day is counted only when you train on a different local calendar day—not when you repeat several runs today.',
          '只有在不同的本地自然日训练才会增加训练日；同一天连续练多次不会被误算成回访。',
        )}
      </p>
    </aside>
  );
}
