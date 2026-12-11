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
          { id: 'ready-to-use', title: 'Open-and-use generator with a live preview', body: <><p>The generator is usable the moment the page loads: it starts from the default CS2 viewmodel (<code>viewmodel_fov 68</code>, offsets 2.5 / 0 / -1.5), the command line is already generated, and the recommended copy-ready block sits directly above the controls. Nothing to download, no sign-in, and no build step — every control runs in this browser tab.</p><p>The 2D preview updates as you move a slider, so you can see the direction a change takes before you touch the game. It is a directional illustration only: the real check is pasting the commands into CS2 and looking at a rifle, pistol and grenade on a practice map.</p></> },
          { id: 'parameter-effects', title: 'What you see for each parameter change (FOV / offsets / separation from the crosshair)', body: <><p><strong>FOV (54–68):</strong> a higher <code>viewmodel_fov</code> pushes the weapon further away and shows more of it; a lower value pulls it closer and larger. If the gun feels too dominant, raise the FOV first.</p><p><strong>X offset:</strong> negative moves the model toward the left edge, positive toward the right. Most players keep it near the default 2.5 so the weapon does not cover the left side of the screen.</p><p><strong>Y offset:</strong> negative brings the weapon closer to the camera (it appears bigger and can block more of the view); positive pushes it deeper into the scene.</p><p><strong>Z offset:</strong> moves the model up or down. Lower values drop the weapon out of the way of head-height angles.</p><p><strong>Separation from the crosshair:</strong> the crosshair is drawn by a separate command family (<code>cl_crosshair*</code>) at screen center. Viewmodel commands cannot move the crosshair, and crosshair commands cannot move the weapon — the two stay independent no matter what you set here.</p></> },
          { id: 'pro-starting-point', title: 'One-click pro viewmodel starting points', body: <><p>Instead of guessing four numbers, click a player button under “Pro database presets”: one click loads that player&apos;s FOV and X/Y/Z offsets into the controls, the command line and the preview at once. Treat it as a starting point, then nudge a single slider until the position suits your resolution and grip.</p><p>These presets are a dated snapshot from this site&apos;s player profiles, so a value may be out of date. Open the linked profile for the full settings context and the review date before committing a setup to your config.</p></> },
          { id: 'autoexec-steps', title: 'Copy the config into your autoexec: step by step', body: <ol className="list-decimal space-y-2 pl-5"><li>Copy the generated command line with the Copy button in the generator.</li><li>Paste it into the CS2 console (~) first and press Enter. Console values are temporary — they reset on restart, which is exactly what you want while testing.</li><li>Once you are happy with the look, open your CS2 cfg folder and find or create <code>autoexec.cfg</code> (typically under <code>game/csgo/cfg</code>, or your per-account <code>userdata</code> folder if you use one).</li><li>Paste the command line into autoexec.cfg on its own line and save the file. Keep a backup of the file before editing it.</li><li>Make sure the autoexec actually runs: type <code>exec autoexec</code> in the console once and keep whatever launch option or exec habit you already use. Do not rely on the generator writing <code>host_writeconfig</code> — it deliberately does not, so it never overwrites a saved file behind your back.</li><li>Restart CS2, then type <code>viewmodel_fov</code> in the console to confirm the saved value came back.</li></ol> },
          { id: 'viewmodel-crosshair-sens', title: 'How the viewmodel relates to your crosshair and sensitivity', body: <><p>Mechanically, there is no link. The viewmodel is a local, cosmetic render of your own hands and weapon: it does not change spread, recoil, movement speed, or what other players see. Your aim numbers live elsewhere — sensitivity and DPI set how far a mouse movement turns, and the crosshair is only a reference dot at screen center.</p><p>That is why each setting has its own tool: keep the position you settled on here, then lock in DPI × sensitivity with the <Link href="/tools/edpi-calculator" className="text-blue-400 hover:underline">eDPI calculator</Link> and rebuild the reference dot with the <Link href="/tools/crosshair-generator" className="text-blue-400 hover:underline">crosshair generator</Link>. Change one of the three at a time; changing all at once makes it impossible to tell which change you actually liked.</p></> },
          { id: 'viewmodel-faq', title: 'Frequently asked questions', body: <><p><strong>Do viewmodel changes persist after restarting CS2?</strong> Only if the commands are in a config file that loads, such as your autoexec. Console entries reset on restart.</p><p><strong>Why did my custom offsets snap back?</strong> Something selected a built-in preset afterwards. The generator writes <code>viewmodel_presetpos 0</code> before the offsets for this reason; run the line again and check for other configs that set a preset.</p><p><strong>Does a bigger viewmodel FOV improve aim?</strong> No. It changes how much of the weapon you see, not hit registration or spread. Pick a comfortable value and stop changing it.</p><p><strong>Are viewmodel commands allowed in official and competitive play?</strong> Yes — <code>viewmodel_fov</code> and the offsets are standard, supported client settings, not cheats.</p><p><strong>Can I share my setup with a friend?</strong> Yes: the generated command line is the whole setup. They paste it into their console or autoexec the same way.</p></> },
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
