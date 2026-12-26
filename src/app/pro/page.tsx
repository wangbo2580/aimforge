import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import ProPlayersContent from '@/components/pages/ProPlayersContent';
import { proPlayers, featuredPlayers } from '@/data/pro-players';

export const metadata: Metadata = {
  title: 'CS2 Pro Settings 2026: Sensitivity, DPI & Dated Gear Snapshots',
  description:
    'Compare dated CS2 player settings snapshots for s1mple, donk, ZywOo, NiKo, m0NESY and others. Check sensitivity, DPI, eDPI, cm/360, gear sources and crosshair format before use.',
  keywords: [
    'cs2 pro settings',
    'pro settings cs2',
    'pro players settings',
    'cs2 pro player settings',
    'cs2 pro players settings',
    'pro player sensitivity',
    'cs2 pro sensitivity',
    'cs2 pros peripherals',
    's1mple settings',
    'zywoo settings',
    'donk settings',
    'm0nesy settings',
    'cs2 crosshair codes',
  ],
  alternates: { canonical: '/pro' },
  openGraph: {
    title: 'CS2 Pro Settings 2026 — Sensitivity, DPI & Dated Snapshots',
    description: 'Compare player settings snapshots with source dates and crosshair compatibility notes. Browser drills do not test an imported CS2 setup.',
    type: 'website',
  },
};

const itemListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: proPlayers.slice(0, 10).map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    url: `https://www.cs2practice.com/pro/${p.slug}`,
    name: `${p.name} CS2 settings`,
  })),
};

export default function ProPlayersPage() {
  const featured = proPlayers.filter(p => featuredPlayers.includes(p.slug));
  const others = proPlayers.filter(p => !featuredPlayers.includes(p.slug));

  return (
    <div className="min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <Header />
      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto mb-5 flex flex-wrap gap-4 text-blue-300 underline"><Link href="/tools/pro-settings-compare">Compare at my DPI</Link><Link href="/tools/cm360">Measure cm/360</Link></div>
        <ProPlayersContent featured={featured} others={others} />

        {/* SEO Article — server-rendered for crawlers */}
        <article className="container mx-auto max-w-3xl mt-20 pt-12 border-t border-gray-800 text-gray-300 space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-3">How to actually use a pro&apos;s sensitivity</h2>
            <p>
              The single number that matters most on these pages isn&apos;t the raw sensitivity, it&apos;s{' '}
              <strong className="text-white">cm/360°</strong> — how many centimeters of mouse movement
              it takes to do one full in-game turn. A pro&apos;s in-game sensitivity is meaningless
              without their DPI, because the engine multiplies them. cm/360° normalizes both into a
              single number you can compare across players, mice, and games.
            </p>
            <p className="mt-3">
              For example, the dated donk snapshot lists 800 DPI × 1.25 sensitivity = 1,000 eDPI,
              about 41.56 cm/360° with default CS2 yaw. That is a configuration reference, not a
              recommendation for a role or proof that copying it will improve your aim. Check each
              player page&apos;s date and source before treating its values as current.
            </p>
            <p className="mt-3">
              If you&apos;re coming from Valorant, Apex, Fortnite or another game, plug the
              sensitivity into the{' '}
              <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                sensitivity converter
              </Link>{' '}
              to match cm/360°. The number is what transfers — the in-game slider value is not. A
              Valorant 0.4 at 800 DPI is not the same as a CS2 0.4 at 800 DPI.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">What the eDPI column means</h2>
            <p>
              eDPI = effective DPI = in-game sensitivity × mouse DPI. It&apos;s a quick way to
              compare sensitivity setups across players without doing the cm/360° math yourself.
              Lower eDPI means the player turns slower, which usually means a slower, more deliberate
              aim style. Higher eDPI means a faster, more reactive style.
            </p>
            <p className="mt-3">
              The table above lets you compare this site&apos;s dated player snapshots. It is not a
              representative survey of all active professionals, and eDPI alone says nothing about
              why a player selected a setup or whether that setup will suit your mouse and desk.
            </p>
            <p className="mt-3">
              For benchmarking your own sensitivity, run a session of{' '}
              <Link href="/play/tracking" className="text-blue-400 hover:underline">
                tracking
              </Link>{' '}
              and{' '}
              <Link href="/play/flicking" className="text-blue-400 hover:underline">
                flicking
              </Link>{' '}
              at your current eDPI, then try ±10% and ±20%. If your scores rise on the lower setting,
              your existing sensitivity is too fast. If they rise on the higher, too slow. Stop
              adjusting once two consecutive sessions don&apos;t improve. Those drills live in the{' '}
              <Link href="/" className="text-blue-400 hover:underline">
                CS2 aim trainer
              </Link>
              . They are separate from in-game bot work on{' '}
              <Link href="/maps/aim-training" className="text-blue-400 hover:underline">
                workshop aim maps
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Why each pro&apos;s page has a 4-section breakdown</h2>
            <p>
              The clickable detail page for every player splits the analysis into four sections:
              playstyle context, settings, limitations and background. Use these explanations as
              hypotheses to check, not privileged knowledge of why a player chose each number.
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li>
                <strong className="text-white">Playstyle</strong> — AWPer, lurker, entry, support.
                The same sensitivity can be used for different roles; the role does not prescribe a range.
              </li>
              <li>
                <strong className="text-white">Settings context</strong> — what the recorded DPI,
                sensitivity and equipment mean. We cannot infer private reasons for the choice.
              </li>
              <li>
                <strong className="text-white">Limitations</strong> — copying a value is a starting
                point for your own test, not evidence that it transfers to your play.
              </li>
              <li>
                <strong className="text-white">Freshness</strong> — snapshots age as settings,
                equipment and game formats change; check the date and any linked source.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Crosshair codes — check the format first</h2>
            <p>
              Most player codes in this archive use an older CSGO- container. These are historical
              references, not a promise that the current game will import them. A current-format
              reconstruction is marked separately with its source and date. Back up your own code,
              check the format notice, and verify any imported result inside CS2.
            </p>
            <p className="mt-3">
              If you want to browse crosshairs without committing to a single player&apos;s full
              kit, the{' '}
              <Link href="/crosshairs" className="text-blue-400 hover:underline">
                crosshairs gallery
              </Link>{' '}
              shows the visual preview of each one side by side. Useful when you&apos;re testing
              what shape and color works at your monitor brightness.
            </p>
            <p className="mt-3">
              For one worked example of a single rifler&apos;s full setup — sensitivity,
              crosshair, viewmodel and gear with the source date — see the{' '}
              <Link href="/pro/brollan" className="text-blue-400 hover:underline">
                brollan cs2 settings
              </Link>{' '}
              breakdown.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Mouse, mousepad, monitor — what changes vs what doesn&apos;t</h2>
            <p>
              The peripherals list is a dated reference, not a buying recommendation. It does not
              tell us why a particular player chose a device or quantify the effect on results.
            </p>
            <p className="mt-3">
              If comparing setups, record your own DPI, in-game sensitivity, resolution and mousepad
              so that a later result has context. Do not buy equipment solely because it appears
              next to a player&apos;s name in an older snapshot.
            </p>
            <p className="mt-3">
              For the in-game side that you actually have control over without buying anything, the{' '}
              <Link href="/commands/fps-max-bind" className="text-blue-400 hover:underline">
                fps_max setup
              </Link>{' '}
              and the rest of the matchmaking-legal binds in the{' '}
              <Link href="/commands" className="text-blue-400 hover:underline">
                commands hub
              </Link>{' '}
              are separate configuration tasks you can evaluate without buying hardware.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">How current are these settings</h2>
            <p>
              This collection contains dated snapshots, many last recorded in June 2026, plus a
              newer sourced donk update. An update date records when this site last reviewed a
              snapshot; it is not proof of a player&apos;s live tournament configuration. Where a
              page lacks a direct settings source, treat it as unverified until checked.
            </p>
            <p className="mt-3">
              The September 2026 crosshair updates changed share-code formats and pixel settings;
              they do not let us infer that every player&apos;s sensitivity changed. Compare a
              player&apos;s latest independently sourced values with the snapshot here before copying.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
