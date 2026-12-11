import { Metadata } from 'next';
import Link from 'next/link';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import CrosshairsClient from './CrosshairsClient';
import { crosshairs } from '@/data/crosshairs';

export const metadata: Metadata = {
  title: 'CS2 Crosshair Codes — Current Presets, Editor & Player References',
  description: 'Copy original current-format CS2 crosshairs, edit pixel settings and inspect historical player codes. Check visibility in CS2; browser warmups are separate.',
  keywords: [
    'cs2 crosshair codes',
    'cs2 crosshair code',
    'csgo crosshair codes',
    'crosshair codes copy paste',
    'cs2 crosshair',
    'cs2 funny crosshair codes',
    'cs2 crosshair import',
  ],
  alternates: {
    canonical: '/crosshairs',
  },
  openGraph: {
    title: 'CS2 Crosshair Codes — Current Presets & Historical References',
    description: 'Choose a current site preset or inspect a dated player reference. Edit settings and check the result in CS2.',
    type: 'website',
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.cs2practice.com/' },
    { '@type': 'ListItem', position: 2, name: 'Crosshair Codes', item: 'https://www.cs2practice.com/crosshairs' },
  ],
};

const howToSchema = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to import a CS2 crosshair code',
  description: 'Back up your settings and import a current CS preset. Historical player snapshots require a format check.',
  step: [
    {
      '@type': 'HowToStep',
      position: 1,
      name: 'Copy the code',
      text: 'Choose an original current-format CS preset, back up your existing game code, and copy the preset code. Historical CSGO references need a separate format check.',
    },
    {
      '@type': 'HowToStep',
      position: 2,
      name: 'Open CS2 settings',
      text: 'Launch CS2 and open Settings → Game → Crosshair from the main menu.',
    },
    {
      '@type': 'HowToStep',
      position: 3,
      name: 'Open the import dialog',
      text: 'Click the Share or Import button at the top of the crosshair settings panel.',
    },
    {
      '@type': 'HowToStep',
      position: 4,
      name: 'Paste and import',
      text: 'Paste the complete current CS code and import it if the game accepts the format. Check the result inside CS2 before using it.',
    },
  ],
};

// ItemList of all crosshair codes — helps Google understand this is a structured list page
const itemListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  numberOfItems: crosshairs.length,
  itemListElement: crosshairs.slice(0, 30).map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.player ? `${c.player} crosshair code (${c.team ?? 'CS2'})` : `${c.name} crosshair code`,
    description: c.description ?? `${c.name} crosshair reference; check its format before importing.`,
  })),
};

export default function CrosshairsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <CrosshairsClient />
      <div className="container mx-auto px-4 py-6"><Link href="/crosshairs/funny" className="block rounded-xl border border-purple-500/40 p-5 font-semibold text-purple-300">Original funny crosshair experiments / 原创趣味准星 →</Link></div>
      <AdsterraAdSlot slotId="crosshairs_after_directory" />

      {/* SEO Article — server-rendered for crawlers */}
      <article className="container mx-auto max-w-3xl px-4 py-16 border-t border-gray-800 text-gray-300 space-y-8">
        <section>
          <h2 className="text-2xl font-bold text-white mb-3">How crosshair share codes work in CS2</h2>
          <p>Current CS codes serialize pixel dimensions, color, outline and other supported settings. Historical CSGO- codes use older containers. Our editor identifies the format and exports current CS codes; legacy V1 stays in a separate inspector because its units differ.</p>
          <p className="mt-3">The library distinguishes original site presets from dated player snapshots. Decoding a snapshot does not prove that the player still uses it. Save your own settings before testing and compare in CS2 at the same resolution.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-3">Import without losing your own setup</h2>
          <ol className="list-decimal pl-6 space-y-3 mt-3">
            <li>Export your current code from the game and keep a backup.</li>
            <li>Choose a current site preset or inspect the format of an old snapshot in the editor.</li>
            <li>Use CS2 Settings → Game → Crosshair → Share or Import. Paste the complete current CS code.</li>
            <li>Check bright and dark backgrounds, movement and reference height. Our schematic is enlarged and cannot reproduce dynamic game behavior.</li>
          </ol>
          <p className="mt-4">A greyed-out import button can indicate a truncated or unsupported code. Do not rename the prefix or reset unrelated settings to force an import.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-3">What makes a crosshair work for you</h2>
          <p>
            Choose a preset you can actually see at your resolution, then check it on both bright
            and dark parts of a map. A small shape can obscure less of a target but may be harder
            to find quickly; color, outline and gap are visibility choices, not a universal ranking.
          </p>
          <p className="mt-3">
            The collection gives you several distinct starting points:
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-3">
            <li>
              <strong className="text-white">Dot</strong> — a compact center reference; inspect
              whether it covers distant targets at your actual display scale. For a pure dot you
              can paste straight into the console, see the{' '}
              <Link href="/guides/cs2-dot-crosshair-code" className="text-blue-400 hover:underline">
                CS2 dot crosshair code guide
              </Link>
              .
            </li>
            <li>
              <strong className="text-white">Cross with a gap</strong> — leaves the center open;
              adjust size and gap together so it remains legible.
            </li>
            <li>
              <strong className="text-white">Outline and color variants</strong> — compare
              contrast across map surfaces rather than assuming one color always wins.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-3">Copying a pro crosshair vs building your own</h2>
          <p>
            A player page is a dated reference, not a verified current setup or a shortcut to
            better aim. Check the source date and code format first. If a historical code is not
            accepted by CS2, do not rename its prefix or assume its old units convert exactly.
          </p>
          <p className="mt-3">
            For a current code, use the{' '}
            <Link href="/tools/crosshair-generator" className="text-blue-400 hover:underline">crosshair editor</Link>{' '}
            to change one property at a time, then export and inspect the result in game. Keep your
            previous code so a comparison is reversible.
          </p>
          <p className="mt-3">
            Player sensitivity and gear references are separate from the crosshair decision. Browse
            them with their limitations on the{' '}
            <Link href="/pro" className="text-blue-400 hover:underline">
              pro settings page
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-3">Compare one change without confusing the result</h2>
          <p>
            Record the old and new code, game resolution and the situation where visibility felt
            better or worse. Crosshair appearance is best checked inside CS2; our browser drills
            do not load your game settings and cannot prove a crosshair improved match play.
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-3">
            <li>
              <strong className="text-white">Sensitivity is separate.</strong> If you also change
              sensitivity, you will not know which change affected your experience. Use the{' '}
              <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                sensitivity converter
              </Link>
              {' '}only when you actually need to compare cm/360°.
            </li>
            <li>
              <strong className="text-white">Browser drills are a separate practice task.</strong>{' '}
              You can run{' '}
              <Link href="/play/gridshot" className="text-blue-400 hover:underline">
                gridshot
              </Link>
              ,{' '}
              <Link href="/play/tracking" className="text-blue-400 hover:underline">
                tracking
              </Link>
              , and{' '}
              <Link href="/play/flicking" className="text-blue-400 hover:underline">
                flicking
              </Link>{' '}
              with comparable input conditions; their scores do not test the imported CS2 crosshair.
            </li>
            <li>
              <strong className="text-white">Other configuration lives elsewhere.</strong> For
              binds and viewmodel commands, use the{' '}
              <Link href="/commands" className="text-blue-400 hover:underline">
                commands hub
              </Link>
              {' '}without treating those changes as a crosshair test.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-3">Crosshair settings the share code does and doesn&apos;t cover</h2>
          <p>
            A current crosshair share code carries supported crosshair properties, including its
            style. It does not encode unrelated game configuration such as:
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-3">
            <li>
              Your viewmodel — gun position on screen, FOV, the &ldquo;left hand&rdquo; toggle.
              These live in{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">viewmodel_*</code>{' '}
              console commands and need a separate setup.
            </li>
            <li>
              The HUD color and HUD scale — those are in the Game settings menu, separate from the
              crosshair.
            </li>
          </ul>
          <p className="mt-3">If the imported result differs from the browser preview, compare the
            game&apos;s crosshair settings one by one. The preview is schematic, not a game renderer.</p>
        </section>
      </article>
    </>
  );
}
