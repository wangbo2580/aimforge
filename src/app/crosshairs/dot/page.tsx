import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import ContentTrainingCTA from '@/components/growth/ContentTrainingCTA';
import { crosshairs } from '@/data/crosshairs';
import DotCrosshairList from './DotCrosshairList';

export const metadata: Metadata = {
  title: 'CS2 Dot Crosshair Codes — Current CS Presets & Editor',
  description: 'Original dot presets in the current CS share-code format. Compare color and size, edit a preset, and check visibility in CS2. Legacy CSGO codes explained.',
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
        <h2 className="text-2xl font-bold text-white">Can I copy a CSGO dot code into current CS2?</h2>
        <p>Do not assume compatibility. The current CS container differs from CSGO- codes. The editor identifies the format: legacy V3/V4 pixel settings can be imported with explicit defaults for new fields, while V1 remains a historical inspector because its old units are not equivalent.</p>
        <p>Renaming the prefix does not convert a code. Current encoding is checked against the <a href="https://github.com/akiver/csgo-sharecode" target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">upstream format implementation</a>, reviewed October 9, 2026. A valid code still needs an in-game appearance check.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Alternatives and settings references</h2>
        <p>If the dot is difficult to track, try a short static cross from the <Link href="/crosshairs" className="text-blue-300 underline">full library</Link>. Preserve DPI and sensitivity while comparing shapes.</p>
        <p><Link href="/pro/donk" className="text-blue-300 underline">Donk settings source and reconstruction</Link> is a separate dated reference, not evidence that he uses these dot presets.</p>
      </section>
    </main>
  </div>;
}
