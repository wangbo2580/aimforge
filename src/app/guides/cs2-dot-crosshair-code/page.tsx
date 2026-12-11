import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

export const metadata: Metadata = {
  title: 'CS2 Dot Crosshair Code: Copy-Paste Console Commands (2026)',
  description:
    'The cs2 dot crosshair code you can paste straight into the console: cl_crosshairdot 1 with static style 4 settings, what each parameter does, and how to enable the developer console to apply it in CS2.',
  keywords: [
    'cs2 dot crosshair code',
    'dot crosshair code cs2',
    'dot cs',
    'cs2 dot crosshair commands',
    'cl_crosshairdot cs2',
    'cs2 console crosshair code',
  ],
  alternates: { canonical: '/guides/cs2-dot-crosshair-code' },
  openGraph: {
    title: 'CS2 Dot Crosshair Code: Copy-Paste Console Commands',
    description:
      'A ready-to-paste dot crosshair for CS2 console, every parameter explained, and the exact steps to enable the developer console and apply the code.',
    url: 'https://www.cs2practice.com/guides/cs2-dot-crosshair-code',
    type: 'article',
  },
};

const DOT_CROSSHAIR_CODE = `cl_crosshairstyle 4
cl_crosshairdot 1
cl_crosshairsize 0
cl_crosshairthickness 1
cl_crosshairgap -3
cl_crosshaircolor 1
cl_crosshair_drawoutline 1
cl_crosshair_outlinethickness 1`;

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is the dot crosshair code for CS2?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A dot crosshair in CS2 needs cl_crosshairstyle 4 (static), cl_crosshairdot 1 to enable the center dot, and cl_crosshairsize 0 to hide the four lines. Thickness controls the dot size, color and the outline settings control visibility. Paste the block into the developer console to apply it.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I paste a crosshair code into CS2?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Enable the developer console in Settings → Game → Enable Developer Console → Yes, open the console with the backquote key, paste the dot crosshair commands, and press Enter. Changes apply instantly and are saved to your config.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does the dot crosshair code work in official matchmaking?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Unlike practice commands such as sv_cheats, crosshair convars are client-side settings, so a dot crosshair applied via console works in Premier, Competitive, Casual and Deathmatch.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I make the dot bigger or a different color?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'cl_crosshairthickness sets the dot size (try 1 to 2). cl_crosshaircolor picks a preset color (1 green, 2 yellow, 3 blue, 4 cyan) or set it to 5 and use cl_crosshaircolor_r, _g and _b for custom RGB.',
      },
    },
  ],
};

export default function DotCrosshairCodeGuidePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Header />
      <main className="flex-1 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <nav className="mb-6 text-sm">
            <Link href="/guides" className="text-gray-400 hover:text-white">
              Guides
            </Link>
            <span className="text-gray-600 mx-2">/</span>
            <span className="text-white">CS2 dot crosshair code</span>
          </nav>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            CS2 Dot Crosshair Code: Copy-Paste Console Commands
          </h1>

          {/* Direct answer + copyable code — first screen */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-2">
            <p className="text-gray-200 leading-relaxed">
              <strong className="text-white">Short answer:</strong> paste this block into the CS2
              console and you have a static dot crosshair — no share code needed. Copy it below,
              then read the two-minute section on enabling the developer console if the{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">`</code> key does
              nothing yet.
            </p>
          </div>
          <CommandCodeBlock
            code={DOT_CROSSHAIR_CODE}
            label="Dot crosshair code — paste into the CS2 console"
            commandSlug="cs2-dot-crosshair-code"
          />
          <p className="text-gray-300 mb-8">
            These are client-side crosshair settings, so the code works everywhere — Premier,
            Competitive, Casual and Deathmatch included. Prefer picking a ready-made preset instead?
            Browse the <Link href="/crosshairs/dot" className="text-blue-400 hover:underline">CS2 dot crosshair codes</Link>{' '}
            library, or build your own in the{' '}
            <Link href="/tools/crosshair-generator" className="text-blue-400 hover:underline">CS2 crosshair generator</Link>.
          </p>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">What each parameter does</h2>
            <p className="text-gray-300 mb-4">
              Every line in the block above changes one part of the dot. Tune one variable at a
              time and re-check in game:
            </p>
            <ul className="list-disc pl-6 space-y-3 text-gray-300">
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshairstyle 4</code>{' '}
                — static style. The dot never moves or expands when you shoot or run, which is what
                99% of competitive players use.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshairdot 1</code>{' '}
                — turns the center dot on. Set it to 0 and the dot disappears.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshairsize 0</code>{' '}
                — line length zero, so only the dot remains. Raise this value if you ever want a
                dot-plus-cross hybrid.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshairthickness</code>{' '}
                — the dot&rsquo;s size. 1 is a pinpoint dot; 1.5–2 is easier to see but covers more
                of a distant head.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshairgap -3</code>{' '}
                — irrelevant while size is 0, but it matters the moment you add lines back.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshaircolor 1</code>{' '}
                — green, the most visible preset on most maps. Use 2 yellow, 3 blue or 4 cyan, or
                5 with <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshaircolor_r/_g/_b</code>{' '}
                for custom RGB.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshair_drawoutline 1</code>{' '}
                — black outline around the dot so it stays visible on bright walls and sand. Keep{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshair_outlinethickness 1</code>.
              </li>
            </ul>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              How to paste the code: enable the developer console first
            </h2>
            <ol className="list-decimal pl-6 space-y-3 text-gray-300">
              <li>
                In CS2, open <strong className="text-white">Settings → Game</strong> and set{' '}
                <strong className="text-white">Enable Developer Console</strong> to{' '}
                <strong className="text-white">Yes</strong>. This is off by default.
              </li>
              <li>
                Press the backquote key{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">`</code> (above
                Tab on most keyboards) to open the console.
              </li>
              <li>
                Copy the dot crosshair code block at the top of this page, paste it into the
                console input, and press Enter. Each line applies instantly.
              </li>
              <li>
                Check the dot on a bright and a dark surface. If it vanishes on one, flip the
                outline on or switch color, then paste the block again.
              </li>
              <li>
                The settings persist in your config automatically, so you only paste once. To go
                back to your old crosshair, restore the settings you changed or re-import your own
                share code.
              </li>
            </ol>
            <p className="text-gray-300 mt-4">
              The console does much more than crosshairs — the{' '}
              <Link href="/commands" className="text-blue-400 hover:underline">
                CS2 console commands hub
              </Link>{' '}
              covers practice setups like jumpthrow and noclip binds.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              Console commands vs. share codes for a dot crosshair
            </h2>
            <p className="text-gray-300 mb-4">
              CS2 also supports share codes (<code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">CSGO-XXXXX-…</code>)
              imported via Settings → Crosshair → Share or Import. Both routes end at the same
              settings; the console block above is simply the copy-paste answer when you just want
              a dot right now. If you want to compare dot sizes and colors side by side before
              committing, the preset list in the{' '}
              <Link href="/crosshairs/dot" className="text-blue-400 hover:underline">dot crosshair collection</Link>{' '}
              renders each option, and the{' '}
              <Link href="/tools/crosshair-generator" className="text-blue-400 hover:underline">crosshair generator</Link>{' '}
              lets you tweak thickness and color live and export a valid code.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">FAQ</h2>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              What is the dot crosshair code for CS2?
            </h3>
            <p className="text-gray-300 mb-4">
              The block at the top of this page: static style 4,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshairdot 1</code>,
              size 0 to hide the lines, thickness 1 for a pinpoint dot, green with a black outline.
            </p>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              How do I paste a crosshair code into CS2?
            </h3>
            <p className="text-gray-300 mb-4">
              Enable the developer console (Settings → Game), open it with the backquote key, paste
              the block, press Enter. The change is instant and saved to your config.
            </p>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              Does the dot crosshair code work in official matchmaking?
            </h3>
            <p className="text-gray-300 mb-4">
              Yes. Crosshair convars are client-side settings, unlike cheat-flagged practice
              commands, so the dot works in every Valve playlist.
            </p>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              Can I make the dot bigger or a different color?
            </h3>
            <p className="text-gray-300 mb-4">
              Raise <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshairthickness</code>{' '}
              for a bigger dot and change{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">cl_crosshaircolor</code>{' '}
              for a different preset color, or 5 plus the RGB convars for custom colors.
            </p>
          </section>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-300">
              Next steps: compare ready-made presets in the{' '}
              <Link href="/crosshairs/dot" className="text-blue-400 hover:underline">
                CS2 dot crosshair library
              </Link>
              , fine-tune size and color in the{' '}
              <Link href="/tools/crosshair-generator" className="text-blue-400 hover:underline">
                crosshair generator
              </Link>
              , and lock the crosshair in with the{' '}
              <Link href="/guides/cs2-crosshair-guide" className="text-blue-400 hover:underline">
                CS2 crosshair guide
              </Link>{' '}
              so you stop tweaking after a bad game.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
