'use client';

import NativeAdSlot from '@/components/ads/NativeAdSlot';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { useI18n, useTranslation } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { useEntitlements } from '@/lib/entitlements/context';
import UpgradeLink from '@/components/upgrade/UpgradeLink';
import AiCoachDisclosure from '@/components/billing/AiCoachDisclosure';
import { useGameStore } from '@/store/game-store';
import HomeAimTrainingAnswers from '@/components/home/HomeAimTrainingAnswers';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';

export default function HomeClient() {
  const { t } = useTranslation();
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const { isPro } = useEntitlements();
  const trainingHistory = useGameStore((state) => state.trainingHistory);
  const hasResult = trainingHistory.length > 0;

  const trainingModes = [
    {
      id: 'gridshot',
      nameKey: 'mode_gridshot' as const,
      descKey: 'mode_gridshot_desc' as const,
      color: 'from-red-500 to-orange-500',
      icon: '🎯',
    },
    {
      id: 'tracking',
      nameKey: 'mode_tracking' as const,
      descKey: 'mode_tracking_desc' as const,
      color: 'from-blue-500 to-cyan-500',
      icon: '👁️',
    },
    {
      id: 'flicking',
      nameKey: 'mode_flicking' as const,
      descKey: 'mode_flicking_desc' as const,
      color: 'from-purple-500 to-pink-500',
      icon: '⚡',
    },
  ];

  const features = [
    { titleKey: 'feature_free' as const, descKey: 'feature_free_desc' as const, icon: '💰' },
    { titleKey: 'feature_sensitivity' as const, descKey: 'feature_sensitivity_desc' as const, icon: '🎮' },
    { titleKey: 'feature_no_download' as const, descKey: 'feature_no_download_desc' as const, icon: '🌐' },
    { titleKey: 'feature_local' as const, descKey: 'feature_local_desc' as const, icon: '💾' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-4 pt-6 pb-8 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-20">
          <div className="container mx-auto text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-blue-300">CS2 Practice</p>
            <h1 className="text-4xl font-black mb-6 sm:text-5xl md:text-6xl">
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                {t('home_title')}
              </span>
            </h1>
            <p className="text-base sm:text-xl text-gray-400 mb-5 sm:mb-8 max-w-2xl mx-auto">
              {t('home_subtitle')}
            </p>
            <p className="mb-6 text-sm text-gray-500">
              {zh
                ? '先开始训练；cs2 aim training 的直接答案、10 分钟练习顺序与实测示例在工具下方。'
                : 'Start training first; the direct cs2 aim training answers, a 10-minute routine and a measured example are right below the tool.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/play/quick-warmup"
                onClick={() =>
                  trackEvent('warmup_cta_click', {
                    source: 'homepage_primary',
                    routine_id: 'cs2-90-second-quick-warmup',
                  })
                }
                className="inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-center text-lg font-semibold transition-colors hover:bg-blue-500 sm:w-auto sm:px-8"
              >
                {t('home_primary_cta')}
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </Link>
              <Link
                href="/play/warmup"
                onClick={() =>
                  trackEvent('warmup_cta_click', {
                    source: 'homepage_secondary',
                    routine_id: 'cs2-5-minute-warmup',
                  })
                }
                className="inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-xl border border-gray-700 px-5 py-4 text-center text-lg font-semibold transition-colors hover:border-blue-500 hover:bg-gray-900 sm:w-auto sm:px-8"
              >
                {t('home_secondary_cta')}
              </Link>
            </div>
            <Link
              href="/play"
              onClick={() => trackEvent('training_hub_click', { source: 'homepage_drill_link' })}
              className="mt-5 inline-flex text-sm font-semibold text-blue-300 transition-colors hover:text-blue-200 hover:underline"
            >
              {t('home_drills_cta')}
            </Link>
            <NativeAdSlot slotId="home_after_drills" />
            <div className="mt-4 flex flex-wrap justify-center gap-5 text-sm font-semibold text-sky-300">
              <Link href="/play/aim-assessment">{zh?'六项瞄准检测':'Check six aim skills'}</Link>
              <Link href="/tools/sensitivity-finder">{zh?'免费对照两档灵敏度':'Compare two sensitivities'}</Link>
            </div>
            <p className="mx-auto mt-4 max-w-xl text-sm text-gray-500">
              {zh ? (
                <>
                  想在创意工坊地图里打机器人，而不是用浏览器练习？查看{' '}
                  <Link href="/maps/aim-training" className="text-blue-300 hover:underline">
                    CS2 workshop aim maps
                  </Link>
                  。
                </>
              ) : (
                <>
                  Want in-game bot maps instead of this browser trainer? See the{' '}
                  <Link href="/maps/aim-training" className="text-blue-300 hover:underline">
                    CS2 workshop aim maps
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
        </section>

        {/* Direct answers below the trainer (strat-2026-12-19-1ce8063b).
            Rendered after the hero so the trainer start links stay above the fold. */}
        <section className="px-4 pt-4 pb-16">
          <div className="container mx-auto max-w-3xl text-gray-300">
            <HomeAimTrainingAnswers />
          </div>
        </section>

        {/* Training Modes */}
        <section className="py-16 px-4 bg-gray-900/50">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">{t('home_training_modes')}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {trainingModes.map((mode) => (
                <Link
                  key={mode.id}
                  href={`/play/${mode.id}`}
                  className="group bg-gray-800 rounded-2xl p-6 hover:bg-gray-700 transition-all hover:scale-[1.02] hover:shadow-xl"
                >
                  <div
                    className={`w-16 h-16 rounded-xl bg-gradient-to-br ${mode.color} flex items-center justify-center text-3xl mb-4`}
                  >
                    {mode.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">
                    {t(mode.nameKey)}
                  </h3>
                  <p className="text-gray-400">{t(mode.descKey)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Resources */}
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">{t('resources_title')}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Link
                href="/pro"
                onClick={() => trackEvent('homepage_resource_click', { destination: '/pro' })}
                className="group bg-gray-800 rounded-xl p-6 hover:bg-gray-700 transition-colors"
              >
                <div className="text-3xl mb-3">⭐</div>
                <h3 className="font-bold mb-1 group-hover:text-blue-400">{t('resources_pro')}</h3>
                <p className="text-sm text-gray-400">{t('resources_pro_desc')}</p>
              </Link>
              <Link
                href="/crosshairs"
                onClick={() => trackEvent('homepage_resource_click', { destination: '/crosshairs' })}
                className="group bg-gray-800 rounded-xl p-6 hover:bg-gray-700 transition-colors"
              >
                <div className="text-3xl mb-3">🎯</div>
                <h3 className="font-bold mb-1 group-hover:text-blue-400">{t('resources_crosshair')}</h3>
                <p className="text-sm text-gray-400">{t('resources_crosshair_desc')}</p>
              </Link>
              <Link
                href="/tools/sensitivity-converter"
                onClick={() => trackEvent('homepage_resource_click', { destination: '/tools/sensitivity-converter' })}
                className="group bg-gray-800 rounded-xl p-6 hover:bg-gray-700 transition-colors"
              >
                <div className="text-3xl mb-3">🔄</div>
                <h3 className="font-bold mb-1 group-hover:text-blue-400">{t('resources_sens')}</h3>
                <p className="text-sm text-gray-400">{t('resources_sens_desc')}</p>
              </Link>
              <Link
                href="/guides"
                onClick={() => trackEvent('homepage_resource_click', { destination: '/guides' })}
                className="group bg-gray-800 rounded-xl p-6 hover:bg-gray-700 transition-colors"
              >
                <div className="text-3xl mb-3">📚</div>
                <h3 className="font-bold mb-1 group-hover:text-blue-400">{t('resources_guides')}</h3>
                <p className="text-sm text-gray-400">{t('resources_guides_desc')}</p>
              </Link>
              <Link href="/tools/aim-trainer-cs2" className="text-blue-400 hover:underline">
                aim trainer
              </Link>
            </div>

            <div className="mt-8 rounded-2xl border border-green-500/30 bg-green-500/10 p-6">
              <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-300">
                    Popular setup path
                  </p>
                  <h3 className="mt-2 text-2xl font-black text-white">
                    Copy a CS2 pro crosshair, then warm up with the same setup
                  </h3>
                  <p className="mt-2 text-sm text-gray-300">
                    Browse pro and dot crosshair codes, including the{' '}
                    <Link href="/guides/cs2-dot-crosshair-code" className="text-blue-300 hover:underline">cs2 dot crosshair code</Link>, edit the share code if needed, then test
                    precision, tracking, and flicking before queueing.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                  <Link
                    href="/crosshairs"
                    onClick={() =>
                      trackEvent('homepage_crosshair_path_click', {
                        destination: '/crosshairs',
                      })
                    }
                    className="rounded-lg bg-green-600 px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-green-500"
                  >
                    Browse crosshair codes
                  </Link>
                  <Link
                    href="/crosshairs/pro"
                    onClick={() =>
                      trackEvent('homepage_crosshair_path_click', {
                        destination: '/crosshairs/pro',
                      })
                    }
                    className="rounded-lg bg-gray-900 px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-gray-700"
                  >
                    Pro crosshairs
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 px-4 bg-gray-900/50">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">{t('home_why_choose')}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature) => (
                <div key={feature.titleKey} className="bg-gray-800/50 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-lg font-semibold mb-2">{t(feature.titleKey)}</h3>
                  <p className="text-sm text-gray-400">{t(feature.descKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-blue-500/15 bg-blue-500/5 px-4 py-14">
          <div className="container mx-auto max-w-5xl">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">AI Coach Pro</p>
                <h2 className="mt-3 text-3xl font-black text-white">{zh ? '从一次训练，变成持续进步' : 'Turn isolated runs into measurable progress'}</h2>
                <p className="mt-3 text-gray-300">{zh ? '训练与本地记录默认留在浏览器。只有你主动保存基线时，免费账号才在云端保留每种模式至多 3 次；Pro 保留你启用的完整历史，并提供持续追问、长期趋势和每周计划。' : 'Training and local records stay in your browser by default. Only when you actively save a baseline does a free account keep up to three runs per mode in the cloud; Pro keeps the complete history you enable for ongoing coaching, trends, and weekly plans.'}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-700 bg-gray-900 p-5"><p className="font-bold text-white">{zh ? '免费训练闭环' : 'Free training loop'}</p><p className="mt-2 text-sm text-gray-400">{zh ? '训练 → AI 总结 → 免费追问一次' : 'Train → AI summary → one free follow-up'}</p></div>
                <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 p-5"><p className="font-bold text-blue-100">Pro</p><p className="mt-2 text-sm text-blue-100/80">{zh ? '完整跨设备历史 → 持续追问 → 长期趋势 → 每周计划' : 'Complete cross-device history → ongoing coaching → long-term trends → weekly plan'}</p></div>
                <UpgradeLink href={isPro ? '/account/report' : '/upgrade'} source="homepage_pro_section" className="sm:col-span-2 rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white hover:bg-blue-500">{isPro ? (zh ? '查看我的每周报告' : 'View my weekly report') : (zh ? '查看 Pro 如何帮助你进步' : 'See how Pro helps you improve')}</UpgradeLink>
                {!isPro && (
                  <p className="sm:col-span-2 text-center text-sm text-gray-400">
                    {CHECKOUT_DISABLED
                      ? `${t('checkout_integration_in_progress')} — ${t('checkout_paused_detail')}`
                      : (zh
                        ? '$4.99/月或 $39.99/年 · Creem 安全结账 · 可随时在账号页取消'
                        : '$4.99/month or $39.99/year · Secure checkout by Creem · Cancel anytime from Account')}
                  </p>
                )}
                <AiCoachDisclosure zh={zh} className="sm:col-span-2 text-sm leading-6 text-gray-400" />
              </div>
            </div>
          </div>
        </section>

        {/* 出结果后的付费提示（转化路径：落地 → 用工具 → 出结果 → 付费）：
            仅当本浏览器已有训练结果且未订阅时展示；价格一律由升级页按站内计划契约渲染，此处不写死。 */}
        {hasResult && !isPro && (
          <section
            data-shipsite-paywall
            data-shipsite-moment="result"
            data-shipsite-offer="pro-monthly"
            className="border-y border-yellow-500/20 bg-yellow-500/5 px-4 py-12"
          >
            <div className="container mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-300">After your result</p>
              <h2 className="mt-3 text-3xl font-black text-white">
                {zh ? '成绩已经出来了 — 下一步是让它持续进步' : 'You have your result — the next step is making it stick'}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-gray-300">
                {zh ? '全部靶场和 AI 总结免费。Pro 可用跨两天的同条件训练记录生成七日计划，跟练后再按原条件复测。' : 'Every drill and your AI summary are free. With Pro, use comparable runs from two days to build a seven-day practice plan, follow guided sessions and retest under the same conditions.'}
              </p>
              <UpgradeLink
                href="/upgrade"
                source="homepage_after_result"
                className="mt-5 inline-flex rounded-lg bg-yellow-500 px-6 py-3 text-center font-bold text-gray-950 transition-colors hover:bg-yellow-400"
              >
                {zh ? '查看 Pro 计划与价格' : 'See Pro plans and pricing'}
              </UpgradeLink>
              {CHECKOUT_DISABLED && (<p className="mt-3 text-sm text-gray-400">{t('checkout_integration_in_progress')} — {t('checkout_paused_detail')}</p>)}
            </div>
          </section>
        )}

        {/* SEO content */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-3xl text-gray-300 space-y-10">
            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                An aim trainer for CS2 that opens and plays instantly (no download)
              </h2>
              <p>
                Most results for &ldquo;aim trainer cs2&rdquo; start with an installer or a
                Steam Workshop map. This one is a browser{' '}
                <Link href="/tools/aim-trainer-cs2" className="text-blue-400 hover:underline">aim trainer</Link>:
                open the page, pick a drill, and the first targets are on screen in a couple of seconds. No
                download, no account required to practice, and nothing to uninstall when
                you are done.
              </p>
              <p className="mt-3">
                Because it runs on the same machine you queue from, your mouse, DPI, and
                CS2 sensitivity carry straight over &mdash; set them once and every drill
                uses your real turn radius. It is built for short sessions right before
                you play, not for hour-long grinding.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                What each of the three ranges trains: clicking, tracking, flicking
              </h2>
              <p>Three drills, each isolating one mechanical skill:</p>
              <ul className="list-disc list-inside space-y-2 mt-3">
                <li>
                  <Link href="/play/gridshot" className="text-blue-400 hover:underline font-semibold">
                    Gridshot (clicking)
                  </Link>{' '}
                  &ndash; stationary targets, one click each. Trains first-bullet accuracy
                  and click speed, which is what decides peek duels.
                </li>
                <li>
                  <Link href="/play/tracking" className="text-blue-400 hover:underline font-semibold">
                    Tracking
                  </Link>{' '}
                  &ndash; hold your crosshair on moving targets. Trains the spray-control
                  skill that keeps recoil on the head instead of everywhere else.
                </li>
                <li>
                  <Link href="/play/flicking" className="text-blue-400 hover:underline font-semibold">
                    Flicking
                  </Link>{' '}
                  &ndash; snap to targets that appear off-angle. Trains AWP timing and the
                  one-tap flick you keep undershooting.
                </li>
              </ul>
              <p className="mt-3">
                Not sure which one is your weak spot? The 90-second check below runs all
                three and tells you.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                Use your own CS2 sensitivity: how the cm/360 calibration works
              </h2>
              <p>
                A web aim trainer is only useful if it turns like your game. cm/360 is the
                standard way to compare sensitivity: how many centimeters of mouse pad it
                takes you to turn a full 360 degrees. It is the same physical number
                whether a game calls its sensitivity 1.2 or 2.5, and it depends on your DPI
                too &mdash; which is why a sens value alone means little.
              </p>
              <p className="mt-3">
                Open the{' '}
                <Link href="/settings" className="text-blue-400 hover:underline">
                  calibration helper
                </Link>
                , enter your CS2 sensitivity and mouse DPI, and the trainer converts
                browser mouse movement to the same cm/360. Flick distances and
                micro-corrections then match what your hand already knows, so warm-up reps
                transfer to the game instead of teaching a different feel. Coming from
                another game? The{' '}
                <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                  sensitivity converter
                </Link>{' '}
                gives you the matching CS2 value first.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                The 90-second warm-up routine and how the weakness diagnosis works
              </h2>
              <p>
                The{' '}
                <Link href="/play/quick-warmup" className="text-blue-400 hover:underline font-semibold">
                  90-second quick warm-up
                </Link>{' '}
                runs all three ranges back to back: a short clicking set, a tracking set,
                and a flick set. When it ends, the result screen grades accuracy, speed,
                and target control separately, names your weakest signal in plain words,
                and suggests exactly one next action &mdash; usually repeating the same
                setup once before you change anything.
              </p>
              <p className="mt-3">
                That single weakest signal is the point. One thing you can act on
                (&ldquo;your time on target while tracking was low&rdquo;) beats a wall of
                stats, and it tells you which of the three drills to open before you
                queue.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                How long to practice, and how (a warm-up, not a ranked replacement)
              </h2>
              <p>
                Five to ten minutes is enough. Rotate all three drills for roughly a
                minute each until your flicks land where you expect them, then stop
                &mdash; going long trains fatigue, not aim, and tired reps past the
                30-minute mark mostly make your next session worse. Use it as a warm-up
                before ranked, not instead of ranked: the browser trainer rebuilds raw
                mechanics fast, but timing, positioning, and utility only come from real
                matches. If your scores start dropping mid-session, that is your cue to
                queue or take a break.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Frequently asked questions</h2>
              <div className="space-y-4">
                <div>
                  <p className="font-semibold text-white">Is this CS2 aim trainer free?</p>
                  <p className="mt-1">
                    Yes. Every drill, the 90-second check, and the 5-minute warm-up are
                    free and need no account. The optional Pro plan only adds saved
                    cross-device history, ongoing AI coaching, and a weekly report.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">Do I need CS2 installed to use it?</p>
                  <p className="mt-1">
                    No. The trainer runs entirely in your browser. Installing CS2 only
                    matters if you want to take your warmed-up aim into an actual match
                    afterwards.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">Will the aim feel the same as in CS2?</p>
                  <p className="mt-1">
                    Close, not identical. After you enter your CS2 sensitivity and DPI, the
                    trainer matches your cm/360 so turn distances agree. Browser input goes
                    through an extra calibration layer, and the result screen shows your
                    input mode and calibration multiplier so you know how much to trust a
                    run.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">Can I use a trackpad or play on mobile?</p>
                  <p className="mt-1">
                    A mouse on a desktop browser is strongly recommended &mdash; that is
                    what the drills are tuned for. Trackpad and touch work, but the feel is
                    far from CS2, so scores are not comparable.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">How is this different from Aim Lab or KovaaK&apos;s?</p>
                  <p className="mt-1">
                    Desktop trainers are built for deep scenario libraries and long
                    sessions. This one is a fast check: open it, run 90 seconds, see your
                    weakest signal, queue. Many players use both.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                Why aim training works (when it does)
              </h2>
              <p>
                Aiming in CS2 is a stack of small skills: see the target, snap to it, click.
                Sounds simple, but in a real match you&apos;re also worrying about position,
                economy, what your team&apos;s doing, whether the angle is even safe. The
                mechanical part gets buried under everything else, and you can&apos;t separate
                it out to fix it.
              </p>
              <p className="mt-3">
                That&apos;s what a trainer does. It strips out the position, the strategy, the
                team chat, leaves just the click. Hand learns the click, then you put the click
                back into a real game and the rest is easier.
              </p>
              <p className="mt-3">
                It mostly helps when you&apos;re below MG / Gold Nova, where mechanical errors
                decide most rounds. Above Eagle, your aim is probably fine and your problem is
                somewhere else (positioning, utility, comms). 10-15 minutes a day is the sweet
                spot for most people. More than that and you&apos;re either a pro or wasting
                your time.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Which mode does what</h2>
              <p>Three modes here, each fixes a different problem:</p>
              <ul className="list-disc list-inside space-y-2 mt-3">
                <li>
                  <Link href="/play/gridshot" className="text-blue-400 hover:underline font-semibold">
                    Gridshot
                  </Link>{' '}
                  &ndash; clicking on stationary heads. Fix this if you keep losing first-bullet
                  duels on peeks.
                </li>
                <li>
                  <Link href="/play/tracking" className="text-blue-400 hover:underline font-semibold">
                    Tracking
                  </Link>{' '}
                  &ndash; keeping aim on moving targets. Fix this if your sprays go everywhere
                  except the head.
                </li>
                <li>
                  <Link href="/play/flicking" className="text-blue-400 hover:underline font-semibold">
                    Flicking
                  </Link>{' '}
                  &ndash; snapping to off-angle targets. Fix this if you keep undershooting
                  flicks or your AWP timing is off.
                </li>
              </ul>
              <p className="mt-3">
                Most people benefit from all three rotated for a minute each before queueing.
                Long sessions don&apos;t help. Past 30 minutes you&apos;re training fatigue
                habits, not aim.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Why this exists</h2>
              <p>
                CS2 Practice is a browser aim trainer for a short aim practice session before you
                queue. Desktop trainers are built for deep scenario libraries and longer sessions.
                This one checks your current mechanics without an install or a required account.
                In-game bot routines are separate: use the{' '}
                <Link href="/maps/aim-training" className="text-blue-400 hover:underline">
                  CS2 workshop aim maps
                </Link>
                , or build utility reps with{' '}
                <Link href="/guides/grenade-practice-cs2" className="text-blue-400 hover:underline">cs2 grenade practice</Link>.
                <span className="block mt-3">If you feel stuck, start with{' '}
                <Link href="/guides/why-not-ranking-up-cs2" className="text-blue-400 hover:underline">why not ranking up in cs2</Link> for a broader checklist.</span>
              </p>
              <p className="mt-3">
                Start with the 90-second check, set your sensitivity, and review the weakest signal.
                Continue into the 5-minute warm-up only when you need more reps. Training and local
                records stay in your browser by default. If you actively choose to save a baseline,
                a free account stores up to three runs per mode; Pro stores the complete history you enable.
                The trainer works best with a mouse and desktop browser; mobile access is available,
                but it is not intended to feel identical to desktop mouse input.
                If you want to copy a pro&apos;s exact setup, the{' '}
                <Link href="/pro" className="text-blue-400 hover:underline">
                  pro database
                </Link>{' '}
                has 30+ players with full configs and one-click apply, including{' '}
                <Link href="/pro/brollan" className="text-blue-400 hover:underline">brollan settings</Link>.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Crosshair and settings matter too</h2>
              <p>
                Aim is half the picture &mdash; the other half is what you&apos;re looking through.
                Plenty of players gain accuracy just by switching to a{' '}
                <Link href="/crosshairs/dot" className="text-blue-400 hover:underline">
                  cs2 dot crosshair code
                </Link>{' '}
                (grab the{' '}
                <Link href="/crosshairs" className="text-blue-400 hover:underline">
                  copy-paste crosshair codes
                </Link>
                ), or by copying a pro&apos;s exact config. donk runs a dot &mdash; his full{' '}
                <Link href="/pro/donk" className="text-blue-400 hover:underline">
                  settings and crosshair
                </Link>{' '}
                are a common starting point, and the{' '}
                <Link href="/pro" className="text-blue-400 hover:underline">
                  pro settings database
                </Link>{' '}
                has 30+ players with one-click apply.
              </p>
            </div>
          </div>
        </section>

        {/* cs2 aim training landing section (growth strat-2026-12-11-1ce8063b).
            Conversion path: land → use the drills → get a result. The paid step
            appears only where the free tier stops, and pricing is rendered by the
            upgrade page from the site plan contract — never hardcoded here. */}
        <section className="py-16 px-4 border-t border-gray-800">
          <div className="container mx-auto max-w-3xl text-gray-300 space-y-10">
            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                cs2 aim training you can start directly in your browser
              </h2>
              <p>
                The fastest version of cs2 aim training is the one with zero setup. Open the{' '}
                <Link href="/play" className="text-blue-400 hover:underline font-semibold">
                  browser aim trainer
                </Link>
                , pick a drill, and targets are on screen in seconds — no installer, no Steam
                Workshop download, no account needed to practice. Enter your CS2 sensitivity and
                DPI once and every drill runs at your real cm/360, so the reps you do here transfer
                straight into the game.
              </p>
              <p className="mt-3">
                Short on time? The{' '}
                <Link href="/play/quick-warmup" className="text-blue-400 hover:underline font-semibold">
                  90-second quick check
                </Link>{' '}
                runs all three drills and names your weakest signal, and the{' '}
                <Link href="/play/warmup" className="text-blue-400 hover:underline font-semibold">
                  5-minute warm-up
                </Link>{' '}
                is the full routine before you queue.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                Flicking, tracking, clicking: what each drill trains and which one to pick
              </h2>
              <p>
                cs2 aim training works because each drill isolates one mechanical skill. Pick the
                one that matches the fights you keep losing:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-3">
                <li>
                  <Link href="/play/gridshot" className="text-blue-400 hover:underline font-semibold">
                    Clicking (Gridshot)
                  </Link>{' '}
                  &ndash; stationary targets, one clean click each. Pick this if you keep losing
                  first-bullet duels on peeks.
                </li>
                <li>
                  <Link href="/play/tracking" className="text-blue-400 hover:underline font-semibold">
                    Tracking
                  </Link>{' '}
                  &ndash; hold your crosshair on moving targets. Pick this if your sprays drift off
                  the head in the middle of a fight.
                </li>
                <li>
                  <Link href="/play/flicking" className="text-blue-400 hover:underline font-semibold">
                    Flicking
                  </Link>{' '}
                  &ndash; snap to targets that spawn off-angle. Pick this if your flicks
                  undershoot or your AWP timing feels late.
                </li>
              </ul>
              <p className="mt-3">
                Don&apos;t know your weak spot yet? Run the 90-second check once &mdash; it grades
                accuracy, speed, and target control and tells you which drill to open next.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                Browser cs2 aim training vs. downloaded practice software
              </h2>
              <p>
                Downloaded trainers (Aim Lab, KovaaK&apos;s) are built for deep scenario libraries
                and hour-long sessions. That is a real strength &mdash; if you are running a
                multi-week deliberate-practice block, they are the better tool. Browser cs2 aim
                training wins on the other 90% of days: nothing to install or update, it opens in
                seconds before ranked, and it runs on the same machine, mouse, and sensitivity you
                queue with, so the warm-up feel matches the game exactly.
              </p>
              <p className="mt-3">
                The practical split: use the browser trainer for the daily 5-10 minute warm-up and
                the weakness check; keep a downloaded trainer only if you later need long scenario
                work. Many players use both and never overlap them.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                How to schedule a 10-minute cs2 aim training warm-up each day
              </h2>
              <p>Ten minutes is the sweet spot: enough to be sharp, short enough to stay daily. A schedule that works:</p>
              <ul className="list-disc list-inside space-y-2 mt-3">
                <li>Minutes 0-2 &mdash; Gridshot at a comfortable pace, prioritizing first-bullet accuracy.</li>
                <li>Minutes 2-4 &mdash; Tracking on the strafe pattern, smooth arm movement, relaxed grip.</li>
                <li>Minutes 4-6 &mdash; Flicking, sharp snaps, accuracy over speed.</li>
                <li>Minutes 6-8 &mdash; Run the 90-second check and read the weakest signal.</li>
                <li>Minutes 8-10 &mdash; One more set of only your weakest drill, then queue.</li>
              </ul>
              <p className="mt-3">
                Stop when scores drop &mdash; tired reps train fatigue, not aim. Every drill, the
                check, and the routine are free and save locally in your browser. Where the free
                tier stops is history and follow-up: cross-device history, ongoing AI coaching, and
                the weekly weak-point report are part of Pro, with current plan pricing shown on the
                upgrade page.
              </p>
              <UpgradeLink
                href="/upgrade"
                source="homepage_aim_training_seo"
                className="mt-4 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-blue-500"
              >
                See Pro plans and pricing
              </UpgradeLink>
              {CHECKOUT_DISABLED && (<p className="mt-3 text-sm text-gray-400">
                {t('checkout_integration_in_progress')} — {t('checkout_paused_detail')}
              </p>)}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">cs2 aim training FAQ</h2>
              <div className="space-y-4">
                <div>
                  <p className="font-semibold text-white">How long should a cs2 aim training session be?</p>
                  <p className="mt-1">
                    5-10 minutes before ranked is enough for most players; 15 minutes is the
                    ceiling before fatigue starts training the wrong thing. Daily short sessions
                    beat long weekend marathons.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">Does browser aim training actually improve CS2 aim?</p>
                  <p className="mt-1">
                    It improves the mechanical layer &mdash; clicking, tracking, and flick timing
                    &mdash; when it runs at your real cm/360. It does not teach positioning,
                    utility, or game sense, so treat it as a warm-up and weak-signal finder, not a
                    ranked replacement.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">Should I train at a different sensitivity?</p>
                  <p className="mt-1">
                    No. Train at the sensitivity you queue with so the muscle memory carries over.
                    If you are coming from another game first, the{' '}
                    <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                      sensitivity converter
                    </Link>{' '}
                    gives you the matching CS2 value.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">How fast will I see results?</p>
                  <p className="mt-1">
                    The warm-up effect is immediate &mdash; your first rounds stop being cold.
                    Measurable accuracy improvement from deliberate daily practice usually shows
                    within 2-4 weeks. For the full method, read the{' '}
                    <Link href="/guides/cs2-aim-training" className="text-blue-400 hover:underline">
                      cs2 aim trainer
                    </Link> guide.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
