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
  keywords: ['cs2 viewmodel generator', 'viewmodel generator cs2', 'viewmodel cs2 generator', 'viewmodel cs2 maker', 'cs2 viewmodel commands', 'viewmodel fov cs2', 'cs2 weapon position', 'cs2 pro viewmodel settings', 'crashz viewmodel generator', 'viewmodel map cs2', 'reset viewmodel cs2 command'],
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
          {
            id: 'viewmodel-commands-list',
            title: 'All CS2 viewmodel commands (with default values)',
            body: <>
              <p>These are the console commands that control the CS2 viewmodel: the default value first, then what each one changes. The same four values are what this viewmodel generator exports as one copy-ready line.</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm tabular-nums">
                  <caption className="sr-only">CS2 viewmodel commands and their default values</caption>
                  <thead className="border-b border-gray-700 text-white">
                    <tr>
                      <th scope="col" className="px-3 py-2">Command</th>
                      <th scope="col" className="px-3 py-2">Default</th>
                      <th scope="col" className="px-3 py-2">Range</th>
                      <th scope="col" className="px-3 py-2">What it changes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    <tr><th scope="row" className="px-3 py-2 font-medium text-white"><code>viewmodel_fov</code></th><td className="px-3 py-2">68</td><td className="px-3 py-2">54–68</td><td className="px-3 py-2">How far the weapon and hands sit from the camera.</td></tr>
                    <tr><th scope="row" className="px-3 py-2 font-medium text-white"><code>viewmodel_offset_x</code></th><td className="px-3 py-2">2.5</td><td className="px-3 py-2">-2.5 to 2.5</td><td className="px-3 py-2">Left/right position of the model.</td></tr>
                    <tr><th scope="row" className="px-3 py-2 font-medium text-white"><code>viewmodel_offset_y</code></th><td className="px-3 py-2">0</td><td className="px-3 py-2">-2 to 2</td><td className="px-3 py-2">Depth: closer to or further from the camera.</td></tr>
                    <tr><th scope="row" className="px-3 py-2 font-medium text-white"><code>viewmodel_offset_z</code></th><td className="px-3 py-2">-1.5</td><td className="px-3 py-2">-2 to 2</td><td className="px-3 py-2">Vertical position of the model.</td></tr>
                    <tr><th scope="row" className="px-3 py-2 font-medium text-white"><code>viewmodel_presetpos</code></th><td className="px-3 py-2">1</td><td className="px-3 py-2">1–10, 0</td><td className="px-3 py-2">Selects a built-in preset; 0 switches to your custom offsets.</td></tr>
                  </tbody>
                </table>
              </div>
              <p>Before setting custom offsets, run <code>viewmodel_presetpos 0</code> so a built-in preset cannot overwrite them later. Every command above is a supported client setting allowed in official and competitive play. The <Link href="#tool" className="text-blue-400 underline">viewmodel generator above</Link> turns all of them into a single line of cs2 viewmodel commands you can paste at once.</p>
            </>,
          },
          {
            id: 'reset-viewmodel-defaults',
            title: 'Reset viewmodel CS2 command: copy the default line',
            body: <>
              <p>To reset your viewmodel to the CS2 defaults, copy this line and paste it into the developer console (~):</p>
              <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
                <div className="flex items-start justify-between gap-3">
                  <code className="flex-1 break-words font-mono text-xs leading-6 text-green-400">{RECOMMENDED_COMMANDS}</code>
                  <CopyButton text={RECOMMENDED_COMMANDS} label="Copy default viewmodel commands" trackingEvent="copy_command" trackingParams={{ tool_slug: 'viewmodel-generator', source: 'reset_defaults_block' }} />
                </div>
              </div>
              <p>This is the reset viewmodel cs2 command line for the factory values: <code>viewmodel_fov 68</code>, <code>viewmodel_offset_x 2.5</code>, <code>viewmodel_offset_y 0</code>, <code>viewmodel_offset_z -1.5</code>, with <code>viewmodel_presetpos 0</code> in front so the values load cleanly as custom offsets. Console entries reset on restart, so paste the line into your autoexec if you want the defaults to survive a relaunch. It restores the shipped defaults — not your previous custom setup — so keep a copy of your old line before you overwrite anything.</p>
            </>,
          },
          {
            id: 'crashz-viewmodel-map-difference',
            title: 'This generator vs. crashz\' viewmodel generator map',
            body: <>
              <p>Both routes end at the same four console values, but the workflow differs:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li><strong>This page (browser):</strong> the <Link href="#tool" className="text-blue-400 underline">viewmodel generator</Link> adjusts FOV and the X/Y/Z offsets with sliders in your browser, loads a pro preset from this site&apos;s dated player database as a starting point, and copies one command line that you paste into the CS2 console yourself.</li>
                <li><strong>crashz&apos; viewmodel generator (workshop map):</strong> you load a workshop map inside CS2 and change the values through in-game panels; the map applies the commands for you and can save a config from inside the game.</li>
              </ul>
              <p>Use the crashz viewmodel generator map if you prefer adjusting directly in-game with true rendering, lighting and animation. Use this page to compare several pro presets quickly, keep an A/B snapshot of two setups in one tab, and copy the exact cs2 viewmodel commands into your own autoexec — the generator deliberately never writes or overwrites a config file behind your back.</p>
            </>,
          },
          {
            id: 'viewmodel-map-verify',
            title: 'Viewmodel map cs2: how to check your viewmodel on a practice map',
            body: <ol className="list-decimal space-y-2 pl-5">
              <li>Copy the command line from the <Link href="#tool" className="text-blue-400 underline">generator above</Link> and paste it into the CS2 console (~). Console values apply immediately.</li>
              <li>From the main menu, open Play → Workshop and select or download a viewmodel or practice map — crashz&apos; viewmodel generator is a common choice, but any aim map with open sightlines works for judging the viewmodel.</li>
              <li>You can also load a workshop map from the console with <code>map workshop/&lt;publishedfileid&gt;/&lt;map_name&gt;</code>; the workshop page of each map shows the exact path to paste. For a plain offline check, <code>map de_mirage</code> with bots also works.</li>
              <li>Stand at a fixed spot at your usual resolution, then cycle through a rifle, pistol, knife and grenade. Check what each weapon covers while idle and during reloads, and whether head-height angles stay visible.</li>
              <li>If something important gets obscured, change one slider in the <Link href="#tool" className="text-blue-400 underline">generator</Link>, copy again, and retest. The on-page 2D preview only shows the direction of a change — the map check inside CS2 is the real verdict.</li>
            </ol>,
          },
          {
            id: 'autoexec-conflict-troubleshooting',
            title: 'Saving to autoexec and finding what overwrites your viewmodel',
            body: <>
              <p>Console commands last until CS2 restarts. To keep a setup, back up your config first, paste the copied line into <code>autoexec.cfg</code> (typically under <code>game/csgo/cfg</code>, or your per-account <code>userdata</code> folder) on its own line, and run <code>exec autoexec</code> in the console once to confirm the file actually loads.</p>
              <p>If the values revert or differ after a restart, find the competing source instead of deleting configs:</p>
              <ol className="list-decimal space-y-2 pl-5">
                <li>In the console, type a single command such as <code>viewmodel_fov</code> and compare the printed value with what you saved.</li>
                <li>Run <code>exec autoexec</code> manually and check the value again. If it changes here, an older offset line or a <code>viewmodel_presetpos</code> command inside autoexec.cfg is overriding yours — clean up that file first.</li>
                <li>If the value is only wrong after a full restart, another config that runs later is the culprit: a cfg written by <code>host_writeconfig</code>, a launch-option config, or a config saved by a workshop viewmodel map. Update or remove the stale lines there.</li>
                <li>Change one file at a time and retest. After using any workshop map that saved a config, re-copy your line — the map may have written its own viewmodel values in the meantime.</li>
              </ol>
            </>,
          },
          {
            id: 'viewmodel-map-faq',
            title: 'FAQ: viewmodel maps, crashz and default values',
            body: <>
              <p><strong>Is crashz&apos; viewmodel generator better than this website?</strong> Neither sets more than the other — both produce the same console values. The workshop map adjusts in-game with true rendering; this viewmodel generator is faster for comparing pro presets and copying a line into your own autoexec.</p>
              <p><strong>Do I need a viewmodel map in CS2 to change the viewmodel?</strong> No. The cs2 viewmodel commands work anywhere, including the main menu console and any offline map. A viewmodel map is just a comfortable place to judge the result.</p>
              <p><strong>What is the default viewmodel in CS2?</strong> <code>viewmodel_fov 68</code> with offsets X 2.5, Y 0, Z -1.5. The reset line in the section above restores exactly these values.</p>
              <p><strong>Does the reset command delete my custom setup?</strong> The in-game reset selects a built-in preset; it does not remember your previous custom values. Save your command line before experimenting.</p>
              <p><strong>Where do the cs2 viewmodel commands go?</strong> Paste them into the developer console (~) for a temporary test, or into <code>autoexec.cfg</code> to keep them across restarts.</p>
            </>,
          },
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
          {
            id: 'when-to-adjust-viewmodel',
            title: '什么时候该改视角、为什么',
            body: <>
              <p>如果枪模在换弹时反复挡住你要看的位置，或换了屏幕比例后觉得武器太靠近画面中央，就值得试着调一下。如果现有摆位不遮挡视线，也没有必要为了照搬职业设置而改。这里的 FOV 指枪模视野，不是地图画面的视野，也不会改变弹道。</p>
              <p>无论你是搜 <span lang="en">viewmodel generator cs2</span> 还是 <span lang="en">viewmodel cs2 generator</span> 找到这里，都可以<Link href="/tools/viewmodel-generator#tool" className="text-blue-400 underline">跳转到上方的 viewmodel 生成器</Link>：实时调节 FOV、X、Y、Z，套用职业选手预设，再点 <span lang="en">Copy</span> 一键复制控制台命令。建议先保存当前数值，每次只改一项，方便在游戏里对照。</p>
            </>,
          },
          {
            id: 'pro-viewmodel-comparison',
            title: '职业选手视角预设对比表（s1mple / donk / m0NESY）',
            body: <>
              <p>横向比较 FOV 与三个偏移量，再挑一组 viewmodel 预设作为起点。表格读取本站选手资料中的设置快照，不代表选手当前仍在使用；破折号表示站内没有可展示的数值。</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm tabular-nums">
                  <caption className="sr-only">s1mple、donk 与 m0NESY 的 FOV 和 X、Y、Z 偏移</caption>
                  <thead className="border-b border-gray-700 text-white">
                    <tr>
                      <th scope="col" className="px-3 py-2">选手</th>
                      <th scope="col" className="px-3 py-2">FOV</th>
                      <th scope="col" className="px-3 py-2">X</th>
                      <th scope="col" className="px-3 py-2">Y</th>
                      <th scope="col" className="px-3 py-2">Z</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {['s1mple', 'donk', 'm0NESY'].map((name) => {
                      const key = name.toLowerCase();
                      const viewmodel = proPlayers.find((player) => player.name.toLowerCase() === key || player.slug.toLowerCase() === key)?.viewmodel;
                      return (
                        <tr key={name}>
                          <th scope="row" className="px-3 py-2 font-medium text-white">{name}</th>
                          <td className="px-3 py-2">{viewmodel?.fov ?? '—'}</td>
                          <td className="px-3 py-2">{viewmodel?.offsetX ?? '—'}</td>
                          <td className="px-3 py-2">{viewmodel?.offsetY ?? '—'}</td>
                          <td className="px-3 py-2">{viewmodel?.offsetZ ?? '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p>如果生成器的职业预设列表里有对应选手，点击名字就能载入整组数值；如果没有按钮但表里有数值，可以手动调节四个滑块。</p>
            </>,
          },
          {
            id: 'viewmodel-aspect-ratio',
            title: '4:3 与 16:9 分辨率下的视角差异',
            body: <>
              <p>同一组命令不会因为切换比例而改变数值，但屏幕上的遮挡感可能不同。16:9 通常比 4:3 显示更多左右场景；如果把 4:3 拉伸铺满宽屏，画面和枪模看起来会更宽，而保留黑边的 4:3 不会产生这种横向拉伸。提高枪模 FOV 也不能补回比例切换后少见到的场景。</p>
              <p>在同一张练习地图、同一站位，用同一把武器和同一组数值分别截图。若切到 4:3 后只觉得枪模太高，先小幅降低 Z，不必把四项一起重调。站内预览只能示意变化方向，不能模拟游戏内的拉伸或黑边。</p>
            </>,
          },
          {
            id: 'viewmodel-troubleshooting-order',
            title: '改完看不到预期效果的排查顺序',
            body: <ol className="list-decimal space-y-2 pl-5">
              <li>先确认命令已执行：在 CS2 开发者控制台粘贴完整命令并回车，再单独输入 <code>viewmodel_fov</code> 或你改过的偏移命令，对照当前值。</li>
              <li>如果数值不符，确认命令先设 <code>viewmodel_presetpos 0</code>，再设 FOV 和偏移；之后不要再选游戏内置预设，以免覆盖自定义值。</li>
              <li>如果数值正确但看起来不同，用同一把武器、同一分辨率在练习地图站定，只改一个滑块再对照。浏览器里的 <span lang="en">CS2 viewmodel maker</span> 只提供二维示意，实际外观以游戏为准。</li>
              <li>如果当场生效、重启后才变回去，再排查启动时加载的配置；先确定哪份文件写了这些命令，不要先删配置。</li>
            </ol>,
          },
          {
            id: 'viewmodel-aim-setup',
            title: '视角和准星、灵敏度怎么配合',
            body: <>
              <p>枪模负责手和武器的摆位，准星提供画面中心的瞄准参考，灵敏度决定鼠标移动对应的转向幅度。枪模改低以后即使画面显得更清爽，也不需要为此补偿灵敏度。</p>
              <p>比较枪模时先保留原来的准星、DPI 和游戏内灵敏度。摆位确定后，如果准星在亮暗背景间难以辨认，再到<Link href="/tools/crosshair-generator" className="text-blue-400 underline">准星生成器</Link>单独试颜色或描边。只有当相同的鼠标移动带来的转向本身太快或太慢时，才单独测试灵敏度。</p>
            </>,
          },
          {
            id: 'viewmodel-reset-autoexec-faq',
            title: '常见问题：重置与 autoexec 冲突',
            body: <>
              <p><strong>网页重置和游戏内重置一样吗？</strong> 不一样。网页的 <span lang="en">Reset custom</span> 只把生成器控件恢复到起始值，不会直接改动游戏。在游戏控制台执行 <code>viewmodel_presetpos 1</code> 则会选中第一个内置预设，而不是找回之前的自定义值。要找回原设置，请重新执行事先备份的命令。</p>
              <p><strong>为什么手动改好了，启动后又变回去？</strong> 先备份 <code>autoexec.cfg</code>，在游戏里手动执行 <code>exec autoexec</code>，再查询刚改过的值。如果这一步就把数值改回去了，检查该文件及它调用的配置里是否还留着旧偏移或内置预设命令；如果只在重启后变回去，再查启动时是否还有别的配置随后执行。保留一组你打算长期使用的命令，重启后复查。</p>
            </>,
          },
          {
            id: 'cs2-left-hand',
            title: 'Left hand in CS2: cl_prefer_lefthanded 1/0',
            body: <p>In the CS2 developer console, enter <code>cl_prefer_lefthanded 1</code> to make left-handed your preferred viewmodel, or <code>cl_prefer_lefthanded 0</code> to prefer right-handed. Hand preference is separate from FOV and offsets. The generator does not include this command in its output, so enter it separately in CS2.</p>,
          },
          {
            id: 'left-hand-offsets',
            title: 'Flip offsets for a comfortable left-hand viewmodel',
            body: <>
              <p>Switch hands in CS2 before changing any offsets. Keep your original values for the first comparison: switching hands already mirrors the model. If you want to try the opposite horizontal offset, flip only X (for example, compare <code>2.5</code> with <code>-2.5</code>) and see which position leaves more of the screen clear. Keep Y (depth) and Z (height) unchanged at first; switching sides does not call for reversing either one.</p>
              <p>In the <Link href="#tool" className="text-blue-400 underline">CS2 viewmodel generator</Link>, click a player under “Pro database presets” to load a starting point, then drag the FOV and X/Y/Z sliders to see the illustrative 2D preview update in real time. The preview does not switch hands. Click <strong>Copy</strong> to copy the generated viewmodel commands in one click, then paste them into CS2 to see the left-handed result.</p>
            </>,
          },
          {
            id: 'left-hand-viewmodel-limits',
            title: 'The limits: max FOV and offsets, and when pushing them costs visibility',
            body: <>
              <p>CS2 viewmodel FOV ranges from <strong>54 to 68</strong>. X ranges from <strong>-2.5 to 2.5</strong>, and Y and Z each range from <strong>-2 to 2</strong>. These limits affect the weapon and hands, not how much of the map the camera shows.</p>
              <p>Maxing out the sliders does not guarantee a clearer view. A higher FOV can make the weapon look smaller while showing more of its length. Moving it closer to the camera with Y or raising it with Z can put more of the model over a spot you need to see, especially during reloads. If that happens, back off one slider at a time and compare again.</p>
            </>,
          },
          {
            id: 'verify-left-hand-viewmodel',
            title: 'Verify a left-hand viewmodel on a practice map, then save',
            body: <ol className="list-decimal space-y-2 pl-5">
              <li>Keep a copy of your original settings. On a <Link href="/maps/aim-training" className="text-blue-400 underline">practice map</Link>, run <code>cl_prefer_lefthanded 1</code> and paste the copied viewmodel commands into the console.</li>
              <li>Compare from the same spot at your usual resolution. Check what a rifle and pistol cover while idle and reloading, then equip a grenade. If something important gets obscured, change one slider, copy again, and retest.</li>
              <li>Once satisfied, back up <code>autoexec.cfg</code> and save the final command line there, with <code>cl_prefer_lefthanded 1</code> on a separate line. Run <code>exec autoexec</code> to check the file, then restart CS2 and confirm that both the preferred hand and the viewmodel values are still correct.</li>
            </ol>,
          },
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
