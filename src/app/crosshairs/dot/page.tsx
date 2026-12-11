import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import ContentTrainingCTA from '@/components/growth/ContentTrainingCTA';
import { crosshairs } from '@/data/crosshairs';
import DotCrosshairList from './DotCrosshairList';
import CopyButton from '@/components/ui/CopyButton';

export const metadata: Metadata = {
  title: 'CS2 Dot Crosshair Codes — Current CS Presets & Editor',
  description: 'Original dot presets in the current CS share-code format. Compare color and size, edit a preset, and check visibility in CS2. Legacy CSGO codes explained.',
  keywords: ['cs2 dot crosshair codes', 'dot crosshair share code cs2', 'dot crosshair presets cs2', 'cs2 dot crosshair thickness size opacity', 'best dot crosshair cs2'],
  alternates: { canonical: '/crosshairs/dot' },
};
const dots = crosshairs.filter(c => c.category === 'dot');
export default function DotCrosshairsPage() {
  return <div className="min-h-screen flex flex-col">
    <Header />
    <main className="container mx-auto max-w-3xl space-y-10 px-4 py-12 text-gray-300">
      <nav aria-label="Breadcrumb" className="text-sm"><Link className="text-blue-300 underline" href="/crosshairs">Crosshair library</Link> / Dot presets</nav>
      <header>
        <h1 className="text-4xl font-bold text-white">CS2 dot crosshair codes</h1>
        <p className="mt-4">Choose an original site preset below, then adjust it in the editor. These use the current CS container, not the historical CSGO- format. They are not attributed to a professional player. Want the code directly? Read the <Link href="/guides/cs2-dot-crosshair-code" className="text-blue-300 underline">CS2 dot crosshair code guide</Link> for the console commands you can paste.</p>
      </header>
      <section aria-labelledby="dot-presets">
        <h2 id="dot-presets" className="mb-4 text-2xl font-bold text-white">Dot presets ({dots.length})</h2>
        <DotCrosshairList items={dots} />
        <div
          data-shipsite-paywall
          data-shipsite-moment="export"
          data-shipsite-offer="pro-monthly"
          className="mt-6 rounded-xl border border-amber-500/40 bg-gray-800 p-5"
        >
          <h3 className="text-lg font-bold text-white">Export every dot preset at once</h3>
          <p className="mt-2 text-sm">
            Copying a single code above stays free. Pro export hands you the complete
            console config for all {dots.length} dot presets, ready to paste into your
            autoexec, with your own color and thickness applied. Plan prices and what
            Pro includes are rendered from the current plan contract on the pricing page.
          </p>
          <Link
            href="/pricing"
            data-shipsite-cta
            data-shipsite-moment="export"
            data-shipsite-offer="pro-monthly"
            className="mt-3 inline-block rounded-lg bg-amber-500 px-4 py-2 font-medium text-gray-900 hover:bg-amber-400"
          >
            See Pro plans and export pricing →
          </Link>
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Popular dot crosshair codes — copy in one click</h2>
        <p>The most-copied dot presets from the list above, each with its current-format share code ready for a one-click copy. Paste it into CS2 Settings → Game → Crosshair → Share or Import, or open the full preset list to compare every dot first.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {dots.slice(0, 4).map((c) => (
            <div key={c.id} className="rounded-xl border border-gray-700 bg-gray-900 p-4">
              <p className="text-sm font-semibold text-white">{c.name}</p>
              <p className="mt-1 break-all font-mono text-xs text-green-400">{c.code}</p>
              <div className="mt-3">
                <CopyButton
                  text={c.code}
                  label="Copy code"
                  trackingEvent="copy_crosshair"
                  trackingParams={{ crosshair_id: c.id, source_page: 'dot_code_quick_copy' }}
                />
              </div>
            </div>
          ))}
        </div>
        <p>These are share codes for the settings screen. If you want the console-command route instead — cl_crosshairdot 1 and friends pasted straight into the developer console — the <Link href="/guides/cs2-dot-crosshair-code" className="text-blue-300 underline">CS2 dot crosshair code guide</Link> keeps that copy-paste block, and this page keeps the presets, so the two never repeat each other&rsquo;s steps.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Dot thickness, length, opacity, and style compared</h2>
        <p>A dot crosshair is mostly a thickness value; the other three parameters decide whether it survives motion, bright walls, and long range. Change one variable at a time:</p>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <caption className="mb-2 text-left text-gray-400">The four parameters behind every dot share code, and what each value looks like in game.</caption>
          <thead><tr><th scope="col" className="p-3">Parameter</th><th scope="col" className="p-3">Low end</th><th scope="col" className="p-3">High end</th><th scope="col" className="p-3">Effect on a dot</th></tr></thead>
          <tbody>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairthickness</code></td><td className="p-3">0.5–1 pinpoint</td><td className="p-3">2–3 blocky</td><td className="p-3">The dot&rsquo;s diameter — the &ldquo;size&rdquo; most players actually mean</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairsize</code></td><td className="p-3">0 (pure dot)</td><td className="p-3">1–2 (dot + short cross)</td><td className="p-3">Line length; 0 hides the four lines, anything above turns a dot into a hybrid</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairalpha</code></td><td className="p-3">150–200 translucent</td><td className="p-3">255 fully opaque</td><td className="p-3">Opacity; translucent dots blend into bright walls, opaque dots cover more of a distant head</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairstyle</code></td><td className="p-3">4 static</td><td className="p-3">5 dynamic</td><td className="p-3">Style; a dot should stay static so it never expands while you move</td></tr>
          </tbody>
        </table></div>
        <p>Every preset on this page encodes these four values inside its share code. Decode any code in the generator to read the exact numbers, or adjust thickness and opacity there and export a fresh code that re-imports cleanly.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Dot crosshair code (CS2 share code)</h2>
        <p>Every preset above is a current-format CS share code: it starts with <code className="text-green-400">CSGO-</code>, carries its own checksum, and imports through CS2 Settings → Game → Crosshair → Share or Import. These are original site presets written in the live container, not an old code with the prefix renamed.</p>
        <p>A share code is the only format the settings screen accepts. The generator can also read a code you already have and show its decoded color, style, and dot settings before you commit to it.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">CS:GO syntax: legacy console commands, side by side</h2>
        <p>If you built dots in CS:GO, you built them from console commands. The old cl_crosshair cvars still map cleanly to the fields a share code encodes:</p>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <caption className="mb-2 text-left text-gray-400">A pure green dot in CS:GO command form, and what each line controls.</caption>
          <thead><tr><th scope="col" className="p-3">CS:GO command</th><th scope="col" className="p-3">What it does for a dot</th></tr></thead>
          <tbody>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairstyle 4</code></td><td className="p-3">Classic static — a dot needs a static style so it never expands</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairdot 1</code></td><td className="p-3">Turns the center dot on</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairsize 0</code></td><td className="p-3">Hides the four lines, leaving the dot alone</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairthickness 2</code></td><td className="p-3">Sets the dot diameter; 1–2 is the usual pure-dot range</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshairgap -2</code></td><td className="p-3">Irrelevant at size 0, but part of a full config</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshaircolor 1</code></td><td className="p-3">Preset green: 0 red, 1 green, 2 yellow, 3 blue, 4 cyan, 5 custom RGB via cl_crosshaircolor_r/g/b</td></tr>
            <tr><td className="p-3"><code className="text-green-400">cl_crosshair_drawoutline 0</code></td><td className="p-3">A pure dot has no outline; set 1 with cl_crosshair_outlinethickness for contrast</td></tr>
          </tbody>
        </table></div>
        <p>Pasting those lines into the console reproduces the same look in CS2, but the console path does not travel: share the code instead, because renaming a prefix or retyping commands on another machine converts nothing between formats.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Dot + outline variants and color parameters</h2>
        <p>A pure dot is not the only option. The outline category of the library keeps a yellow dot with a one-pixel black outline: in command form that is <code className="text-green-400">cl_crosshair_drawoutline 1</code> plus <code className="text-green-400">cl_crosshair_outlinethickness 1</code>, and it stays visible on both bright and dark angles.</p>
        <p>Color works the same as the CS:GO presets: 0–4 selects red, green, yellow, blue, cyan, and 5 switches to custom RGB through cl_crosshaircolor_r, _g and _b. Red and cyan are the common dot choices because green disappears on sandy maps and bright walls. The share code stores the exact RGB either way, so a code copied from a preset keeps its color exactly.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Paste steps and common failure reasons</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Copy a preset code above, or open it in the generator and copy your adjusted version.</li>
          <li>In CS2, open Settings → Game → Crosshair → Share or Import and paste the code.</li>
          <li>Alternatively enable the developer console and paste the equivalent commands, then check the result in a private map at your usual resolution.</li>
        </ol>
        <p>Common failures, in the order they usually happen: the code loses one of its five dash groups in transit, so the import field rejects the length; a character is edited or mistyped and the checksum fails; the code is a genuinely legacy V1 code, which the editor keeps as a historical inspector because its old units are not equivalent; or the browser blocked clipboard access, in which case select the code text and copy it by hand.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Who a dot crosshair suits (pros and cons)</h2>
        <p>A dot suits players who aim by a precise center reference: one-tap rifles, AWP angles where the target peeks a fixed line, and small resolutions where a full crosshair covers too much of the head.</p>
        <p>The trade-offs are real. A dot gives no line reference for spray control, is easy to lose during fast movement, and covers a distant head completely when it lands on one. If your misses are tracking or spray errors rather than center placement, a short static cross from the full library diagnoses better. Neither shape changes how consistently you click — that is the practice part.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Tune the preset into your own in the generator</h2>
        <p>Pick the dot above that is closest to what you want, open it in the generator, and change one parameter at a time: thickness for dot size, color for visibility, gap only if you add lines back. The generator writes a fresh current-format share code each time, so what you copy always re-imports cleanly.</p>
        <Link href="/tools/crosshair-generator" className="inline-block text-blue-300 underline">Open the generator with a dot preset →</Link>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Choose a dot for your screen</h2>
        <p>A small dot leaves more of the target visible but may be harder to locate during motion. A larger dot is easier to find and can cover a distant head. Neither option guarantees better aim.</p>
        <p>A dot changes what you can see, not how consistently you click. Practice that click in the <Link href="/" className="text-blue-300 underline">free CS2 aim trainer</Link>, and check the same dot against bots on a <Link href="/maps/aim-training" className="text-blue-300 underline">workshop aim map</Link>. The browser drill does not import this crosshair.</p>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <caption className="mb-2 text-left text-gray-400">Change one variable at a time; compare in CS2 at your usual resolution.</caption>
          <thead><tr><th scope="col" className="p-3">Problem</th><th scope="col" className="p-3">Try</th><th scope="col" className="p-3">Check</th></tr></thead>
          <tbody>
            <tr><td className="p-3">Dot disappears on bright walls</td><td className="p-3">Contrast color or outline</td><td className="p-3">Bright and dark angles on your main map</td></tr>
            <tr><td className="p-3">Dot covers distant targets</td><td className="p-3">Smaller thickness</td><td className="p-3">Visibility while moving, not just a screenshot</td></tr>
            <tr><td className="p-3">Cannot find the center after a flick</td><td className="p-3">A larger dot or short cross</td><td className="p-3">Repeated turns with sensitivity unchanged</td></tr>
          </tbody>
        </table></div>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Build and import a dot</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Save your existing in-game share code so you can restore it.</li>
          <li>Open a preset in our editor. Choose Dot, set color and thickness, and match the reference height to your intended setup.</li>
          <li>Copy the current CS code and use CS2 Settings → Game → Crosshair → Share or Import.</li>
          <li>Check a private map at your usual resolution. Browser previews are enlarged static schematics, not game rendering.</li>
        </ol>
        <Link href="/tools/crosshair-generator" className="inline-block text-blue-300 underline">Open the current-format editor →</Link>
      </section>
      <ContentTrainingCTA sourcePage="dot_crosshairs" title="Warm up separately after checking the dot" description="Gridshot is a browser click exercise. It does not import this CS2 crosshair or validate its in-game appearance." primaryHref="/play/gridshot" primaryLabel="Open separate Gridshot warmup" />
      <AdsterraAdSlot slotId="dot_crosshairs_after_list" />
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">FAQ: CS2 dot crosshair codes</h2>
        <h3 className="text-xl font-semibold text-white">Can I copy a CSGO dot code into current CS2?</h3>
        <p>Do not assume compatibility. The current CS container differs from CSGO- codes. The editor identifies the format: legacy V3/V4 pixel settings can be imported with explicit defaults for new fields, while V1 remains a historical inspector because its old units are not equivalent.</p>
        <p>Renaming the prefix does not convert a code. Current encoding is checked against the <a href="https://github.com/akiver/csgo-sharecode" target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">upstream format implementation</a>, reviewed October 9, 2026. A valid code still needs an in-game appearance check.</p>
        <h3 className="mt-6 text-xl font-semibold text-white">Do dot crosshair codes work in matchmaking?</h3>
        <p>Crosshair settings are client-side, so a dot imported from a share code works in Premier, Competitive, Casual and Deathmatch — no cheat flags involved, unlike practice commands such as sv_cheats.</p>
        <h3 className="mt-6 text-xl font-semibold text-white">Share code or console commands — which should I use?</h3>
        <p>Use the share code from this page to import a finished dot in one step. Use the console block in the <Link href="/guides/cs2-dot-crosshair-code" className="text-blue-300 underline">dot crosshair code guide</Link> when you want to paste or tweak each parameter line by line. Both routes end at the same in-game settings.</p>
        <h3 className="mt-6 text-xl font-semibold text-white">Why does my dot look different from the preview?</h3>
        <p>Browser previews are enlarged static schematics at a reference height, not game rendering. Import the code and check it on a private map at your usual resolution before judging size or visibility.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Alternatives and settings references</h2>
        <p>If the dot is difficult to track, try a short static cross from the <Link href="/crosshairs" className="text-blue-300 underline">full library</Link>. Preserve DPI and sensitivity while comparing shapes.</p>
        <p><Link href="/pro/donk" className="text-blue-300 underline">Donk settings source and reconstruction</Link> is a separate dated reference, not evidence that he uses these dot presets.</p>
      </section>
    </main>
  </div>;
}
