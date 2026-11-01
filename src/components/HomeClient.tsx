'use client';

import Link from 'next/link';
import Header from '@/components/layout/Header';
import { useI18n, useTranslation } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { useEntitlements } from '@/lib/entitlements/context';
import UpgradeLink from '@/components/upgrade/UpgradeLink';

export default function HomeClient() {
  const { t } = useTranslation();
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const { isPro } = useEntitlements();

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
        <section className="py-20 px-4">
          <div className="container mx-auto text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-blue-300">CS2 Practice</p>
            <h1 className="text-4xl font-black mb-6 sm:text-5xl md:text-6xl">
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                {t('home_title')}
              </span>
            </h1>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              {t('home_subtitle')}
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
                    Browse pro and dot crosshair codes, edit the share code if needed, then test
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
                <p className="mt-3 text-gray-300">{zh ? '训练与本地记录默认留在浏览器。只有你主动保存基线时，免费账号才在云端保留最近 3 次；Pro 保留你启用的完整历史，并提供持续追问、长期趋势和每周计划。' : 'Training and local records stay in your browser by default. Only when you actively save a baseline does a free account keep the latest 3 runs in the cloud; Pro keeps the complete history you enable for ongoing coaching, trends, and weekly plans.'}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-700 bg-gray-900 p-5"><p className="font-bold text-white">{zh ? '免费训练闭环' : 'Free training loop'}</p><p className="mt-2 text-sm text-gray-400">{zh ? '训练 → AI 总结 → 免费追问一次' : 'Train → AI summary → one free follow-up'}</p></div>
                <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 p-5"><p className="font-bold text-blue-100">Pro</p><p className="mt-2 text-sm text-blue-100/80">{zh ? '完整跨设备历史 → 持续追问 → 长期趋势 → 每周计划' : 'Complete cross-device history → ongoing coaching → long-term trends → weekly plan'}</p></div>
                <UpgradeLink href={isPro ? '/account/report' : '/upgrade'} source="homepage_pro_section" className="sm:col-span-2 rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white hover:bg-blue-500">{isPro ? (zh ? '查看我的每周报告' : 'View my weekly report') : (zh ? '查看 Pro 如何帮助你进步' : 'See how Pro helps you improve')}</UpgradeLink>
              </div>
            </div>
          </div>
        </section>

        {/* SEO content */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-3xl text-gray-300 space-y-10">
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
                .
              </p>
              <p className="mt-3">
                Start with the 90-second check, set your sensitivity, and review the weakest signal.
                Continue into the 5-minute warm-up only when you need more reps. Training and local
                records stay in your browser by default. If you actively choose to save a baseline,
                a free account stores the latest three runs; Pro stores the complete history you enable.
                The trainer works best with a mouse and desktop browser; mobile access is available,
                but it is not intended to feel identical to desktop mouse input.
                If you want to copy a pro&apos;s exact setup, the{' '}
                <Link href="/pro" className="text-blue-400 hover:underline">
                  pro database
                </Link>{' '}
                has 30+ players with full configs and one-click apply.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Crosshair and settings matter too</h2>
              <p>
                Aim is half the picture &mdash; the other half is what you&apos;re looking through.
                Plenty of players gain accuracy just by switching to a{' '}
                <Link href="/crosshairs/dot" className="text-blue-400 hover:underline">
                  dot crosshair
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
      </main>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-800">
        <div className="container mx-auto text-center text-gray-500 text-sm">
          <p>CS2 Practice - Free FPS Aim Trainer</p>
          <p className="mt-2">{t('footer_tagline')}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-3">
            <Link href="/about" className="hover:text-gray-300 transition-colors">
              {t('footer_about')}
            </Link>
            <Link href="/contact" className="hover:text-gray-300 transition-colors">
              {t('footer_contact')}
            </Link>
            <Link href="/terms" className="hover:text-gray-300 transition-colors">
              {t('footer_terms')}
            </Link>
            <Link href="/privacy" className="hover:text-gray-300 transition-colors">
              {t('footer_privacy')}
            </Link>
            <Link href="/refund" className="hover:text-gray-300 transition-colors">
              Refunds
            </Link>
            <Link href="/cookies" className="hover:text-gray-300 transition-colors">
              Cookies
            </Link>
          </div>
          <p className="mx-auto mt-4 max-w-3xl text-xs leading-5 text-gray-600">
            Counter-Strike, CS2, Steam, and other product names and logos are trademarks or
            registered trademarks of their respective owners. Their use does not imply affiliation
            or endorsement. CS2 Practice is not affiliated with Valve Corporation.
          </p>
        </div>
      </footer>
    </div>
  );
}
