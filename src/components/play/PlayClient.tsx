'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import Header from '@/components/layout/Header';
import NextSessionCard from '@/components/training/NextSessionCard';
import { trackEvent } from '@/lib/analytics';
import { forwardSiteKeyEvent } from '@/lib/site-events';
import { getDailyChallenge, readWarmupProgress, WarmupProgress } from '@/lib/training-routines';
import { summarizeTrainingDays } from '@/lib/training-days';
import { useI18n, useTranslation } from '@/lib/i18n';
import { useEntitlements } from '@/lib/entitlements/context';
import { useGameStore } from '@/store/game-store';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import UpgradeLink from '@/components/upgrade/UpgradeLink';
import CheckoutPausedLabel from '@/components/billing/CheckoutPausedLabel';

export default function PlayClient() {
  const { t } = useTranslation();
  const { locale } = useI18n();
  const { isPro } = useEntitlements();
  const trainingHistory = useGameStore((state) => state.trainingHistory);
  const trainingDays = useMemo(
    () => summarizeTrainingDays(trainingHistory),
    [trainingHistory],
  );
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const [warmupProgress, setWarmupProgress] = useState<WarmupProgress>({
    completions: 0,
    streak: 0,
    lastCompletedDate: null,
  });
  const dailyChallenge = getDailyChallenge();
  const isFirstWarmup = warmupProgress.completions === 0;
  const primaryWarmupHref = isFirstWarmup ? '/play/quick-warmup' : '/play/warmup';
  const primaryRoutineId = isFirstWarmup
    ? 'cs2-90-second-quick-warmup'
    : 'cs2-5-minute-warmup';

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setWarmupProgress(readWarmupProgress());
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  const trainingModes = [
    {
      id: 'gridshot',
      nameKey: 'mode_gridshot' as const,
      descKey: 'mode_gridshot_desc' as const,
      color: 'from-red-500 to-orange-500',
      icon: 'G',
      statsKeys: ['result_avg_reaction', 'result_accuracy', 'result_score'] as const,
    },
    {
      id: 'tracking',
      nameKey: 'mode_tracking' as const,
      descKey: 'mode_tracking_desc' as const,
      color: 'from-blue-500 to-cyan-500',
      icon: 'T',
      statsKeys: ['result_accuracy', 'game_time', 'result_score'] as const,
    },
    {
      id: 'flicking',
      nameKey: 'mode_flicking' as const,
      descKey: 'mode_flicking_desc' as const,
      color: 'from-purple-500 to-pink-500',
      icon: 'F',
      statsKeys: ['result_avg_reaction', 'result_accuracy', 'result_score'] as const,
    },
  ];

  const tips = [
    'Use the 5-minute warm-up before ranked instead of grinding one drill for too long.',
    'If raw input is unavailable, treat results as browser practice rather than a CS2 benchmark.',
    'Repeat the weakest drill once if the warm-up diagnosis calls it out.',
    'Keep the same sensitivity for several days before judging whether it fits.',
  ];

  const proRoutines = [
    {
      href: '/play/routines/rifle-entry',
      title: 'Rifle entry routine',
      description: 'First-bullet timing, strafe correction, and second-target reset.',
      tag: 'Rifler',
    },
    {
      href: '/play/routines/awp-flick',
      title: 'AWP flick routine',
      description: 'Long angle flicks, click discipline, and close reaction snaps.',
      tag: 'AWPer',
    },
    {
      href: '/play/routines/spray-transfer',
      title: 'Spray transfer routine',
      description: 'Tracking control, target switching, and unstable correction.',
      tag: 'Control',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto">
          <section className="mx-auto mb-10 max-w-5xl">
            {trainingDays.dayCount > 0 && (
              <div className="mb-6">
                <NextSessionCard runs={trainingHistory} source="play_hub_training_history" />
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <Link
                href={primaryWarmupHref}
                onClick={() => {
                  trackEvent('warmup_cta_click', {
                    source: 'play_hub_primary',
                    routine_id: primaryRoutineId,
                    first_warmup: isFirstWarmup,
                    streak: warmupProgress.streak,
                    completions: warmupProgress.completions,
                  });
                  forwardSiteKeyEvent('use', {
                    surface: 'play_hub',
                    action: 'start_warmup',
                    routine_id: primaryRoutineId,
                  });
                }}
                className="group rounded-lg border border-blue-500/30 bg-blue-500/10 p-6 transition-colors hover:border-blue-400 hover:bg-blue-500/15"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
                  {isFirstWarmup ? text('Best first run', '首次训练推荐') : text('Recommended today', '今日推荐')}
                </p>
                <h1 className="mt-2 text-4xl font-black text-white">
                  {isFirstWarmup ? text('90-second CS2 warm-up', '90 秒 CS2 热身') : text('5-minute CS2 warm-up', '5 分钟 CS2 热身')}
                </h1>
                <p className="mt-3 max-w-2xl text-gray-300">
                  {isFirstWarmup
                    ? text('Three 30-second checks. No account or setup wall—finish with an AI weak-point diagnosis.', '三项各 30 秒，无需账号和复杂设置，完成后获得 AI 弱项诊断。')
                    : text('Gridshot, Tracking, and Flicking in one guided flow. Finish with a diagnosis, input confidence, and your local streak.', '在一个流程中完成 Gridshot、Tracking 和 Flicking，结束后查看诊断、输入可信度和连续训练记录。')}
                </p>
                <div className="mt-5 flex flex-wrap gap-3 text-sm">
                  <span className="rounded bg-gray-950/70 px-3 py-1 text-gray-200">
                    {isFirstWarmup ? '30s Gridshot' : '2m Gridshot'}
                  </span>
                  <span className="rounded bg-gray-950/70 px-3 py-1 text-gray-200">
                    {isFirstWarmup ? '30s Tracking' : '2m Tracking'}
                  </span>
                  <span className="rounded bg-gray-950/70 px-3 py-1 text-gray-200">
                    {isFirstWarmup ? '30s Flicking' : '1m Flicking'}
                  </span>
                </div>
                <div className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors group-hover:bg-blue-500">
                  {isFirstWarmup ? text('Start the 90-second check', '开始 90 秒检测') : text('Start today’s warm-up', '开始今日热身')}
                  <span aria-hidden>→</span>
                </div>
              </Link>

              <div className="rounded-lg bg-gray-800 p-6">
                <p className="text-sm font-semibold text-white">{text('Your warm-up habit', '你的热身习惯')}</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-gray-900 p-4">
                    <div className="text-xs text-gray-400">{text('Streak', '连续天数')}</div>
                    <div className="mt-2 text-3xl font-bold text-white">{warmupProgress.streak}</div>
                  </div>
                  <div className="rounded-lg bg-gray-900 p-4">
                    <div className="text-xs text-gray-400">{text('Completed', '完成次数')}</div>
                    <div className="mt-2 text-3xl font-bold text-white">
                      {warmupProgress.completions}
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-400">
                  No account needed. This is stored locally in the browser and is meant to test
                  whether users return for a repeatable warm-up.
                </p>
                <div className="mt-5 rounded-lg border border-green-500/30 bg-green-500/10 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-300">
                    Daily challenge
                  </p>
                  <h2 className="mt-1 text-sm font-bold text-white">{dailyChallenge.title}</h2>
                  <p className="mt-1 text-xs text-gray-400">{dailyChallenge.target}</p>
                </div>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Link
                href={isFirstWarmup ? '/play/warmup' : '/play/quick-warmup'}
                onClick={() => {
                  trackEvent('warmup_cta_click', {
                    source: 'play_hub_alternative',
                    routine_id: isFirstWarmup
                      ? 'cs2-5-minute-warmup'
                      : 'cs2-90-second-quick-warmup',
                  });
                  forwardSiteKeyEvent('use', {
                    surface: 'play_hub',
                    action: 'start_warmup',
                    routine_id: isFirstWarmup
                      ? 'cs2-5-minute-warmup'
                      : 'cs2-90-second-quick-warmup',
                  });
                }}
                className="rounded-lg border border-gray-700 bg-gray-800 px-5 py-4 text-sm font-semibold text-white transition-colors hover:border-blue-500 hover:bg-gray-700"
              >
                {isFirstWarmup ? text('Prefer the full 5-minute routine?', '想做完整的 5 分钟热身？') : text('Need a 90-second quick check?', '只需要 90 秒快速检测？')}
              </Link>
              <Link
                href="/stats"
                className="rounded-lg border border-gray-700 bg-gray-800 px-5 py-4 text-sm font-semibold text-white transition-colors hover:border-blue-500 hover:bg-gray-700"
              >
                View progress & diagnosis
              </Link>
            </div>

            {(isPro || trainingDays.dayCount >= 2) && (
              <div className="mt-4 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-yellow-300">
                      {text('AI Coach Pro', 'AI Coach Pro')}
                    </p>
                    <h2 className="mt-2 text-2xl font-black text-white">
                      {isPro
                        ? text('Your full training history is ready', '你的完整训练历史已准备好')
                        : text(
                            `Turn ${trainingDays.dayCount} training days into a focused plan`,
                            `把 ${trainingDays.dayCount} 个训练日转化为聚焦计划`,
                          )}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm text-gray-300">
                      {text(
                        'Keep the complete cross-device history behind your results, then use it for long-term trends, weak-point analysis, weekly reports, and a personal 7-day routine.',
                        '保留成绩背后的完整跨设备历史，再用于长期趋势、弱项分析、每周报告和个性化 7 天计划。',
                      )}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <UpgradeLink
                      href={isPro ? '/account/report' : '/upgrade'}
                      source="play_hub"
                      placement="play_hub_cross_day_pro_card"
                      trigger="cross_day_history_ready"
                      variant="history_plan_preview"
                      trackingParams={{
                        streak: warmupProgress.streak,
                        completions: warmupProgress.completions,
                        training_day_count: trainingDays.dayCount,
                        days_since_first_training: trainingDays.daysSinceFirst,
                      }}
                      onClick={() =>
                        trackEvent('pro_beta_details_click', {
                          source: 'play_hub',
                          streak: warmupProgress.streak,
                          completions: warmupProgress.completions,
                          training_day_count: trainingDays.dayCount,
                          days_since_first_training: trainingDays.daysSinceFirst,
                        })
                      }
                      className="rounded-lg bg-yellow-500 px-5 py-3 text-center text-sm font-black text-gray-950 transition-colors hover:bg-yellow-400"
                    >
                      {isPro ? text('View weekly report', '查看每周报告') : <CheckoutPausedLabel />}
                    </UpgradeLink>
                    <Link
                      href={primaryWarmupHref}
                      onClick={() =>
                        trackEvent('warmup_cta_click', {
                          source: 'play_hub_pro_beta_card',
                          routine_id: primaryRoutineId,
                          first_warmup: isFirstWarmup,
                        })
                      }
                      className="rounded-lg bg-gray-900 px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-gray-700"
                    >
                      Run warm-up first
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </section>

          <h2 className="text-2xl font-bold text-center mb-3">{t('play_title')}</h2>
          <p className="text-gray-400 text-center mb-8 max-w-xl mx-auto">
            {t('play_subtitle')}
          </p>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {trainingModes.map((mode) => (
              <Link
                key={mode.id}
                href={`/play/${mode.id}`}
                onClick={() => {
                  trackEvent('mode_select', {
                    mode: mode.id,
                    source: 'play_hub',
                  });
                  forwardSiteKeyEvent('use', {
                    surface: 'play_hub',
                    action: 'select_mode',
                    mode: mode.id,
                  });
                }}
                className="group overflow-hidden rounded-lg bg-gray-800 transition-all hover:ring-2 hover:ring-blue-500"
              >
                <div
                  className={`h-24 bg-gradient-to-br ${mode.color} flex items-center justify-center`}
                >
                  <span className="text-4xl font-black text-white">{mode.icon}</span>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-bold mb-2 transition-colors group-hover:text-blue-400">
                    {t(mode.nameKey)}
                  </h3>
                  <p className="text-gray-400 text-sm mb-4">{t(mode.descKey)}</p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {mode.statsKeys.map((statKey) => (
                      <span
                        key={statKey}
                        className="rounded bg-gray-700 px-2 py-1 text-xs text-gray-300"
                      >
                        {t(statKey)}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-blue-400 font-medium group-hover:underline">
                      {t('play_start')}
                    </span>
                    <span className="text-blue-400 transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <AdsterraAdSlot slotId="play_after_training_modes" />

          <section className="mt-14 max-w-5xl mx-auto">
            <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
                  Pro-style routines
                </p>
                <h2 className="mt-1 text-2xl font-bold text-white">{text('Train for a role, not just a score', '按位置训练，不只是追求分数')}</h2>
              </div>
              <Link href="/play/adaptive-aim-training" className="font-semibold text-blue-300 underline underline-offset-4">
                {text('Find your weaker drill · Adaptive aim training →','找出薄弱动作 · 自适应瞄准训练 →')}
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {proRoutines.map((routine) => (
                <Link
                  key={routine.href}
                  href={routine.href}
                  onClick={() =>
                    trackEvent('pro_routine_click', {
                      source: 'play_hub',
                      routine: routine.href,
                    })
                  }
                  className="rounded-lg border border-gray-700 bg-gray-800 p-5 transition-colors hover:border-blue-500 hover:bg-gray-700"
                >
                  <span className="rounded bg-gray-950/70 px-2 py-1 text-xs font-semibold text-blue-200">
                    {routine.tag}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-white">{routine.title}</h3>
                  <p className="mt-2 text-sm text-gray-400">{routine.description}</p>
                  <div className="mt-4 text-sm font-semibold text-blue-300">{text('Start routine', '开始训练流程')}</div>
                </Link>
              ))}
            </div>
          </section>

          <div className="mt-14 max-w-3xl mx-auto">
            <h3 className="text-xl font-semibold text-center mb-5">{t('play_tips')}</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {tips.map((tip) => (
                <div key={tip} className="rounded-lg bg-gray-800/50 p-4 text-sm text-gray-300">
                  {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
