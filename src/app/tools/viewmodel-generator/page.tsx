import type { Metadata } from 'next';
import Link from 'next/link';
import { proPlayers } from '@/data/pro-players';
import ToolPageShell from '@/components/tools/ToolPageShell';
import ViewmodelGeneratorClient from './ViewmodelGeneratorClient';
import CopyButton from '@/components/ui/CopyButton';
import { buildToolSchemas } from '@/lib/tool-schema';

const description = 'CS2 viewmodel generator with the default viewmodel code answered up front: viewmodel_fov 68 and viewmodel_offset_x/y/z 2.5/0/-1.5 in a copy-ready command line. A viewmodel generator cs2 players paste straight into the console, with pro presets and reset steps — a viewmodel cs2 generator for weapon position that runs in any browser.';

export const metadata: Metadata = {
  title: 'CS2 Viewmodel Generator — Default Viewmodel Code & FOV/X/Y/Z Values',
  description,
  keywords: ['cs2 viewmodel generator', 'viewmodel generator cs2', 'viewmodel cs2 generator', 'viewmodel cs2 maker', 'cs2 viewmodel commands', 'viewmodel fov cs2', 'cs2 weapon position', 'cs2 pro viewmodel settings'],
  alternates: { canonical: '/tools/viewmodel-generator' },
  openGraph: { title: 'CS2 Viewmodel Generator — Copy Ready Commands', description, type: 'website', url: 'https://www.cs2practice.com/tools/viewmodel-generator' },
};

const schemaFaqs = [
  { question: 'What commands change the CS2 viewmodel?', answer: 'The main position controls are viewmodel_fov and viewmodel_offset_x, viewmodel_offset_y, and viewmodel_offset_z. Set viewmodel_presetpos to 0 before custom offsets so a built-in preset does not replace them.' },
  { question: 'Does changing the viewmodel change aim or recoil?', answer: 'No. It changes the local visual position of the hands and weapon. It does not alter bullet spread, recoil mechanics, sensitivity, or what other players see.' },
  { question: 'How do I save a custom viewmodel?', answer: 'Test first and back up your config, then deliberately add chosen commands to your autoexec. The generator does not automatically include host_writeconfig or overwrite a saved file.' },
  { question: 'How do I reset the CS2 viewmodel?', answer: 'Run viewmodel_presetpos 1 to select the first built-in preset. This does not recover previous custom values; save those before experimenting.' },
];
const schemas = buildToolSchemas({ name: 'CS2 Viewmodel Generator', slug: 'viewmodel-generator', description, faqs: schemaFaqs });

const RECOMMENDED_COMMANDS = 'viewmodel_presetpos "0"; viewmodel_fov "68"; viewmodel_offset_x "2.5"; viewmodel_offset_y "0"; viewmodel_offset_z "-1.5"';

export default function ViewmodelGeneratorPage() {
  const presets = proPlayers
    .filter((player) => player.viewmodel)
    .slice(0, 10)
    .map((player) => ({ slug: player.slug, name: player.name, ...player.viewmodel!, lastUpdated: player.lastUpdated }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.webApplication) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.faqPage) }} />
      <ToolPageShell
        slug="viewmodel-generator"
        eyebrow="CS2 command generator"
        title="CS2 Viewmodel Generator"
        description="Answer first: the default CS2 viewmodel is viewmodel_fov 68 with offset X 2.5, Y 0, Z -1.5 — copy the recommended command block below, paste it into the console, then fine-tune. This viewmodel generator cs2 players search for is a viewmodel cs2 generator that also compares pro presets from the CS2 Practice database."
        tool={
          <>
            <section aria-labelledby="recommended-viewmodel-title" className="mb-6 rounded-2xl border border-blue-500/30 bg-gray-900/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="recommended-viewmodel-title" className="text-lg font-bold text-white">Recommended CS2 viewmodel values (copy-ready)</h2>
                <CopyButton text={RECOMMENDED_COMMANDS} label="Copy recommended commands" trackingEvent="copy_command" trackingParams={{ tool_slug: 'viewmodel-generator', source: 'recommended_block' }} />
              </div>
              <p className="mt-3 text-sm leading-6 text-gray-300">
                This CS2 viewmodel generator starts from a widely used baseline: <code className="text-green-400">viewmodel_fov 68</code>, <code className="text-green-400">viewmodel_offset_x 2.5</code>, <code className="text-green-400">viewmodel_offset_y 0</code>, <code className="text-green-400">viewmodel_offset_z -1.5</code>. Copy the line below, paste it into the CS2 console, then fine-tune with the controls underneath.
              </p>
              <code className="mt-3 block break-words rounded-lg bg-gray-950 p-3 font-mono text-xs leading-6 text-green-400">{RECOMMENDED_COMMANDS}</code>
            </section>
            <ViewmodelGeneratorClient presets={presets} />
          </>
        }
        accuracyNote={<>The generated console values are the real output. The on-page weapon graphic is only a directional 2D illustration—it cannot reproduce the exact in-game model, animation, aspect ratio, skin or map lighting. Verify the final look inside CS2.</>}
        sections={[
          { id:'reset-checklist',title:'Viewmodel reset or autoexec override: identify which one happened',body:<><p>First write down your current values or keep your own cfg backup. The built-in reset chooses a preset; it is not a recovery of your previous custom setup. Apply the reset command in the generator, then test a rifle, pistol and grenade inside CS2.</p><p>If your viewmodel changes back after a restart, inspect the cfg files and launch configuration you intentionally use for another viewmodel command. Change one source at a time. Do not delete your entire config folder to solve a cosmetic setting.</p><p>If a file does not load at all, use the <Link className="text-blue-400 underline" href="/commands/config-troubleshooter">minimal cfg loading test</Link> before debugging offsets. A successfully copied command only proves it reached your clipboard, not that CS2 accepted it.</p></> },
          { id: 'commands', title: 'What each viewmodel command changes', body: <><p><code>viewmodel_fov</code> changes how much of the weapon and hands are visible. The X offset moves the model left or right, Y changes apparent depth, and Z moves it vertically. These controls are cosmetic and local to your own view.</p><p>The viewmodel CS2 generator above sets <code>viewmodel_presetpos 0</code> before the offsets. Without custom mode, selecting or loading a built-in preset can overwrite the individual values.</p><p>Whether you search for a “viewmodel generator cs2”, a “viewmodel cs2 generator” or a “viewmodel cs2 maker”, they all change the same four console values shown in the recommended block. Pair the position with your sensitivity from the <Link href="/tools/edpi-calculator" className="text-blue-400 hover:underline">eDPI calculator</Link>, compare the on-screen look with the <Link href="/tools/crosshair-generator" className="text-blue-400 hover:underline">crosshair generator</Link>, and keep the setup stable while you test it with the drills on the <Link href="/" className="text-blue-400 hover:underline">CS2 Practice home page</Link>.</p></> },
          { id: 'visibility', title: 'Visibility, comfort and false performance claims', body: <><p>A less obstructive weapon position can make parts of the screen easier to see, but there is no universal competitive value. A setting can look clean in a screenshot and still feel distracting during movement, reloads or weapon switching.</p><p>Viewmodel settings do not change hit registration, recoil, spread, sensitivity or server-side mechanics. Treat them like crosshair settings: make a deliberate choice, then stop changing it long enough to evaluate.</p></> },
          { id: 'workflow', title: 'How to apply and verify the command', body: <ol className="list-decimal space-y-2 pl-5"><li>Enable the developer console in CS2 Settings → Game.</li><li>Press ~, paste the generated command line, and press Enter.</li><li>Switch between a rifle, pistol, knife and grenade on a practice map.</li><li>If the position blocks information or feels distracting, adjust one axis at a time.</li><li>Use the reset command shown under the generator if you want the built-in preset back.</li></ol> },
          { id: 'data', title: 'How the pro presets are sourced', body: <p>The buttons reuse the viewmodel fields already shown on CS2 Practice <Link href="/pro" className="text-blue-400 hover:underline">player profiles</Link>. They are a convenience snapshot, not a promise that a professional still uses the same value today. Open the profile for the full settings context and review date.</p> },
        ]}
        faqs={schemaFaqs.map((faq) => ({ question: faq.question, answer: faq.answer }))}
        relatedTools={[
          { href: '/tools/crosshair-generator', title: 'Crosshair Generator', description: 'Build and preview the other major on-screen CS2 setting.', accent: 'green' },
          { href: '/tools/edpi-calculator', title: 'CS2 eDPI Calculator', description: 'Lock in DPI × sensitivity before judging a viewmodel change.', accent: 'blue' },
          { href: '/', title: 'CS2 Practice Home', description: 'Warm-up routines, practice maps, crosshairs and pro settings in one hub.', accent: 'purple' },
          { href: '/commands', title: 'CS2 Commands', description: 'Find binds, practice commands and configuration guides.', accent: 'amber' },
          { href: '/pro', title: 'Pro Settings', description: 'Compare viewmodel, sensitivity, crosshair and gear profiles.', accent: 'green' },
        ]}
        cta={{ title: 'Verify in CS2, then warm up separately', description: 'Apply and check your viewmodel inside CS2. Our browser drills do not render or test your in-game viewmodel; they offer a separate clicking warm-up.', primaryHref: '/play/gridshot', primaryLabel: 'Open clicking warm-up', secondaryHref: '/crosshairs', secondaryLabel: 'Compare crosshairs' }}
      />
    </>
  );
}
