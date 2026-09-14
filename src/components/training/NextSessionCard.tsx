'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import { baselineModeLabel, type BaselineRun } from '@/lib/baseline';
import { useI18n } from '@/lib/i18n';
import {
  findPreviousDayComparableRun,
  summarizeTrainingDays,
} from '@/lib/training-days';

interface NextSessionCardProps {
  runs: BaselineRun[];
  source: string;
}

export default function NextSessionCard({ runs, source }: NextSessionCardProps) {
  const { locale } = useI18n();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const summary = useMemo(() => summarizeTrainingDays(runs), [runs]);
  const comparison = useMemo(() => findPreviousDayComparableRun(runs), [runs]);
  const latest = useMemo(
    () => [...runs].sort((a, b) => b.timestamp - a.timestamp)[0] ?? null,
    [runs],
  );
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
  const nextHref = `/play/${latest.trainingType}`;
  const scoreDelta = comparison ? comparison.latest.score - comparison.previous.score : null;
  const accuracyDelta = comparison
    ? comparison.latest.accuracy - comparison.previous.accuracy
    : null;
  const isFirstDay = summary.dayCount === 1;

  const trackClick = () => {
    trackEvent('next_session_cta_click', {
      source,
      prompt_state: state,
      training_day_number: summary.dayCount,
      mode: latest.trainingType,
      destination: nextHref,
    });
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

          {isFirstDay ? (
            <p className="mt-2 text-sm leading-6 text-gray-300">
              {text(
                `Next time, repeat ${modeLabel}. Try to match or beat ${latest.score} points while keeping accuracy at ${Math.floor(latest.accuracy)}% or higher.`,
                `下次继续练 ${modeLabel}：目标是达到或超过 ${latest.score} 分，同时把准确率保持在 ${Math.floor(latest.accuracy)}% 以上。`,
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
          {isFirstDay
            ? text(`Repeat ${modeLabel} next session`, `下次继续 ${modeLabel}`)
            : text(`Build the next ${modeLabel} comparison`, `继续积累 ${modeLabel} 对比`)}
        </Link>
      </div>
      <p className="mt-3 text-xs leading-5 text-gray-400">
        {text(
          'A training day is counted only when you train on a different local calendar day—not when you repeat several runs today.',
          '只有在不同的本地自然日训练才会增加训练日；同一天连续练多次不会被误算成回访。',
        )}
      </p>
    </aside>
  );
}
