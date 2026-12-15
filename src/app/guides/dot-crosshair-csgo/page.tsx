import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

const title = 'Dot Crosshair in CS:GO: Copy-Paste Console Commands';
const description =
  'Make a dot crosshair in legacy CS:GO with copy-paste console commands. Learn how to enable the developer console and migrate your old crosshair to CS2.';
const canonical = '/guides/dot-crosshair-csgo';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: 'article' },
};

const DOT_CROSSHAIR_COMMANDS = [
  'cl_crosshairstyle 4',
  'cl_crosshairdot 1',
  'cl_crosshairsize 0',
  'cl_crosshairthickness 1',
  'cl_crosshairgap -3',
  'cl_crosshaircolor 1',
  'cl_crosshairusealpha 1',
  'cl_crosshairalpha 255',
  'cl_crosshair_drawoutline 1',
  'cl_crosshair_outlinethickness 1',
].join('; ');

const linkClass = 'text-blue-400 hover:underline';
const codeClass = 'rounded bg-gray-800 px-1 text-green-400';

export default function CsgoDotCrosshairGuidePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 px-4 py-12">
        <div className="mx-auto max-w-3xl text-gray-300">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm">
            <Link href="/guides" className="text-gray-400 hover:text-white">
              Guides
            </Link>
            <span aria-hidden="true" className="mx-2 text-gray-600">/</span>
            <span aria-current="page" className="text-white">CS:GO dot crosshair</span>
          </nav>

          <h1 className="mb-4 text-3xl font-bold text-white md:text-4xl">{title}</h1>
          <p className="rounded-xl border border-gray-800 bg-gray-900 p-5 leading-relaxed text-gray-200">
            To make a dot crosshair in legacy CS:GO, set{' '}
            <code className={codeClass}>cl_crosshairstyle 4</code> for a static crosshair,{' '}
            <code className={codeClass}>cl_crosshairdot 1</code> to show the center dot, and{' '}
            <code className={codeClass}>cl_crosshairsize 0</code> to hide the four lines.
            Paste the full block into the CS:GO console for a small green dot with a black outline.
          </p>
          <CommandCodeBlock
            code={DOT_CROSSHAIR_COMMANDS}
            label="Paste into the legacy CS:GO developer console"
            commandSlug="dot-crosshair-csgo"
          />
          <p className="mb-8">
            The semicolons let you paste the block and run it all at once. If the console is off,{' '}
            <a href="#enable-console" className={linkClass}>enable it first</a>.
          </p>

          <section id="enable-console" className="mb-10">
            <h2 className="mb-3 text-2xl font-bold text-white">How to enable the CS:GO developer console</h2>
            <ol className="list-decimal space-y-3 pl-6">
              <li>
                In legacy CS:GO, open <strong className="text-white">Settings → Game</strong> and set{' '}
                <strong className="text-white">Enable Developer Console (~)</strong> to{' '}
                <strong className="text-white">Yes</strong>.
              </li>
              <li>
                Press the backquote key (<kbd className={codeClass}>`</kbd>, usually above Tab).
                If it does not open, look for <strong className="text-white">Toggle Console</strong>{' '}
                in the keyboard settings and assign a key.
              </li>
              <li>
                Save your current crosshair settings if you want to restore them later.
                Then paste the block into the console input and press <kbd>Enter</kbd>.
              </li>
              <li>
                Check the dot in a practice map at your usual resolution. If the old crosshair
                returns after restarting, check whether <code>autoexec.cfg</code> or another startup
                config is overriding the settings.
              </li>
            </ol>
          </section>

          <section className="mb-10 space-y-3">
            <h2 className="text-2xl font-bold text-white">Adjust the dot in legacy CS:GO</h2>
            <p>
              Try raising <code className={codeClass}>cl_crosshairthickness</code> from 1 to 2 if the
              dot is hard to see. Set <code className={codeClass}>cl_crosshaircolor 2</code> for yellow
              instead of green. Leave line length at 0 for a dot only: the gap setting matters only
              if you bring the lines back. For other colors and sizes to compare, see the{' '}
              <Link href="/crosshairs/dot" className={linkClass}>dot crosshair preset library</Link>.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">How to move a legacy CS:GO dot crosshair to CS2</h2>
            <p>
              Console commands set individual options and go in the developer console. A share
              code is a single string that stores a preset. In CS2, paste a current share code into{' '}
              <strong className="text-white">Settings → Crosshair/Scopes → Share or Import</strong>,
              not into the console. Current-format codes start with <code>CS</code> and have no hyphens;
              changing the prefix of an old <code>CSGO-</code> code does not convert it.
            </p>
            <ol className="list-decimal space-y-3 pl-6">
              <li>
                <strong className="text-white">If you have an old config:</strong> Keep the static
                style and center dot, but use the current CS2 settings for size. Legacy commands
                such as <code>cl_crosshairsize</code> and <code>cl_crosshairthickness</code> use
                different names and units from current CS2 settings such as{' '}
                <code>cl_crosshair_length</code> and <code>cl_crosshair_thickness</code>. Use the{' '}
                <Link href="/guides/cs2-dot-crosshair-code" className={linkClass}>CS2 dot crosshair console guide</Link>{' '}
                for the CS2 setup rather than copying the entire legacy block.
              </li>
              <li>
                <strong className="text-white">If you have an old share code:</strong> Try it in the{' '}
                <Link href="/tools/crosshair-generator" className={linkClass}>crosshair generator</Link>.
                The current editor can migrate supported V3/V4 codes when their values fit the current
                limits. For an original V1 code, use the{' '}
                <Link href="/tools/crosshair-generator#legacy-inspector" className={linkClass}>legacy inspector</Link>{' '}
                as a visual reference, then rebuild the dot in the current editor. The inspector does
                not export current CS2 codes.
              </li>
              <li>
                Back up your current CS2 crosshair before changing it. If you used the editor,
                export a fresh CS2 share code and import it in-game. Check the dot at your usual
                resolution and adjust the thickness by eye rather than reusing the old value.
              </li>
            </ol>
          </section>
        </div>
      </main>
    </div>
  );
}
