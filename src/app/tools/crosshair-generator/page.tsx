import LocaleSection from '@/components/LocaleSection';
import { Metadata } from 'next';
import Link from 'next/link';
import CrosshairGeneratorClient from './CrosshairGeneratorClient';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

export const metadata: Metadata = {
  title: 'CSGO Crosshair Generator - CS2 & CS:GO Crosshair Codes, Pro Presets | CS2 Practice',
  description:
    'Free csgo crosshair generator for CS2 and CS:GO. Build a crosshair on screen, load pro presets in one click, tune thickness, gap, center dot and outline, then copy the code into the game.',
  keywords: [
    'csgo crosshair generator',
    'cs crosshair generator',
    'cs go crosshair generator',
    'crosshair cs go generator',
    'csgo crosshair creator',
    'cs2 crosshair generator',
    'crosshair generator',
    'cs2 crosshair maker',
    'counter-strike 2 crosshair generator',
    'crosshair code generator',
    'cs2 crosshair editor',
    'create cs2 crosshair',
  ],
  alternates: {
    canonical: '/tools/crosshair-generator',
  },
  openGraph: {
    title: 'CSGO Crosshair Generator — CS2 & CS:GO Codes, Pro Presets, Pixel Settings',
    description: 'Free csgo crosshair generator: load pro presets in one click, edit pixel settings and copy the code into CS2 or CS:GO. Historical presets are kept in a separate legacy inspector.',
    type: 'website',
    url: 'https://www.cs2practice.com/tools/crosshair-generator',
  },
};

const webAppSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'CS2 Crosshair Generator',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Web',
  url: 'https://www.cs2practice.com/tools/crosshair-generator',
  description:
    'Free in-browser CS2 current-format crosshair editor with pixel settings and a separate legacy inspector.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is a CS2 crosshair code?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Current CS codes use the September 30 container. CSGO- codes are historical; old V1 settings use different units.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I import a crosshair code in CS2?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Back up your current code. Open Settings → Crosshair/Scopes → Share or Import, paste a current code, then check its appearance at your playing resolution.',
      },
    },
    {
      '@type': 'Question',
      name: 'Are the codes generated here valid?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The current editor exports checksummed CS codes. Legacy V3/V4 pixel settings can migrate when within current bounds; new fields use explicit defaults. Codec round-trip tests do not certify the final in-game appearance. The legacy inspector exports V1 only.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I copy a pro player crosshair?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Verified pro presets load into the preview with one click above the content sections; the legacy inspector retains historical codes separately.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is this a CSGO crosshair creator for both games?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The generator, presets and exports are free and unlimited. Current-format codes target CS2; for CS:GO use the console command output, since legacy codes use different units.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the difference between CSGO and CS2 crosshair codes?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Current CS codes use the newer September 30 container; CSGO- codes are historical V1 with different pixel units. Settings are not converted one-for-one between the two systems.',
      },
    },
  ],
};

export default function CrosshairGeneratorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <CrosshairGeneratorClient />
      <article lang="en" aria-label="CS:GO console crosshair commands" className="container mx-auto max-w-3xl space-y-8 px-4 pb-12 leading-7 text-gray-300">
        <section>
          <h2 className="mb-3 text-xl font-bold text-white">Example crosshair values and the commands they produce</h2>
          <p className="mb-3">
            Start from the csgo crosshair generator above, then compare your result with this common starting point:
            a small classic static green crosshair with a tight gap and no center dot. The same settings written as
            CS:GO console variables look like this:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-800 text-white">
                <tr>
                  <th scope="col" className="px-3 py-2">Panel setting</th>
                  <th scope="col" className="px-3 py-2">Example value</th>
                  <th scope="col" className="px-3 py-2">Console command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                <tr><th scope="row" className="px-3 py-2 font-medium">Style</th><td className="px-3 py-2">Classic static</td><td className="px-3 py-2"><code>cl_crosshairstyle 4</code></td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">Length</th><td className="px-3 py-2">2</td><td className="px-3 py-2"><code>cl_crosshairsize 2</code></td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">Thickness</th><td className="px-3 py-2">1</td><td className="px-3 py-2"><code>cl_crosshairthickness 1</code></td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">Gap</th><td className="px-3 py-2">-2</td><td className="px-3 py-2"><code>cl_crosshairgap -2</code></td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">Center dot</th><td className="px-3 py-2">Off</td><td className="px-3 py-2"><code>cl_crosshairdot 0</code></td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">Outline</th><td className="px-3 py-2">On, thickness 1</td><td className="px-3 py-2"><code>cl_crosshair_drawoutline 1</code> + <code>cl_crosshair_outlinethickness 1</code></td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">Color</th><td className="px-3 py-2">Green</td><td className="px-3 py-2"><code>cl_crosshaircolor 1</code></td></tr>
              </tbody>
            </table>
          </div>
          <CommandCodeBlock
            code={'cl_crosshairstyle 4\ncl_crosshairsize 2\ncl_crosshairthickness 1\ncl_crosshairgap -2\ncl_crosshairdot 0\ncl_crosshair_drawoutline 1\ncl_crosshair_outlinethickness 1\ncl_crosshaircolor 1'}
            label="Example CS:GO crosshair console commands"
            commandSlug="crosshair_generator_example"
          />
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">Copy the panel values into CS:GO console commands</h2>
          <p className="mb-3">
            Each control in this crosshair csgo generator maps to one console variable, so you can transcribe the
            panel by hand. Read the values from the editor, then write one line per setting in the pattern below.
            Replace the numbers with your own values, copy the block, open the CS:GO developer console with{' '}
            <code>~</code>, paste it in, and press Enter:
          </p>
          <CommandCodeBlock
            code={'cl_crosshairstyle <0-4>\ncl_crosshairsize <length>\ncl_crosshairthickness <thickness>\ncl_crosshairgap <gap>\ncl_crosshairdot <0 or 1>\ncl_crosshair_drawoutline <0 or 1>\ncl_crosshair_outlinethickness <0-3>\ncl_crosshaircolor <0-5>'}
            label="CS:GO crosshair command template"
            commandSlug="crosshair_generator_template"
          />
          <p>
            Angle brackets are placeholders: delete them and type the number from the panel. For a custom color,
            use <code>cl_crosshaircolor 5</code> and add <code>cl_crosshaircolor_r</code>, <code>cl_crosshaircolor_g</code>
            and <code>cl_crosshaircolor_b</code> with the RGB values from the color picker.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">Common CS:GO crosshair commands reference</h2>
          <p className="mb-3">
            Use this table as a quick lookup while tuning in the csgo crosshair creator above.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-800 text-white">
                <tr>
                  <th scope="col" className="px-3 py-2">Command</th>
                  <th scope="col" className="px-3 py-2">What it does</th>
                  <th scope="col" className="px-3 py-2">Typical range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                <tr><td className="px-3 py-2"><code>cl_crosshairstyle</code></td><td className="px-3 py-2">Crosshair style; <code>4</code> is classic static</td><td className="px-3 py-2">0–4</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshairsize</code></td><td className="px-3 py-2">Line length; <code>0</code> makes a dot-only crosshair</td><td className="px-3 py-2">0–10</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshairthickness</code></td><td className="px-3 py-2">Line width</td><td className="px-3 py-2">0–6</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshairgap</code></td><td className="px-3 py-2">Gap between lines and center; negative pulls inward</td><td className="px-3 py-2">-5–5</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshairdot</code></td><td className="px-3 py-2">Center dot on or off</td><td className="px-3 py-2">0 or 1</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshair_drawoutline</code></td><td className="px-3 py-2">Dark outline around lines</td><td className="px-3 py-2">0 or 1</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshair_outlinethickness</code></td><td className="px-3 py-2">Outline width</td><td className="px-3 py-2">0–3</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshaircolor</code></td><td className="px-3 py-2">Preset color; <code>5</code> enables custom RGB</td><td className="px-3 py-2">0–5</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshair_t</code></td><td className="px-3 py-2">T-style crosshair without the top line</td><td className="px-3 py-2">0 or 1</td></tr>
                <tr><td className="px-3 py-2"><code>cl_crosshairgap_useweaponvalue</code></td><td className="px-3 py-2">Let each weapon widen the gap</td><td className="px-3 py-2">0 or 1</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">CS:GO and CS2 codes are not interchangeable</h2>
          <p>
            A csgo crosshair share code uses the historical V1 container and old pixel units; a current CS2 code
            uses the September 30 container with different fields. Pasting one into the other game either fails or
            produces a different shape, and this page does not convert the numbers one-for-one. If you play both
            games, the safe path is console commands for the shared settings: verify them separately in each game at
            your playing resolution. Share codes only go into CS2 via Settings → Crosshair/Scopes → Share or Import,
            never into the console.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">After tuning: test the crosshair in a practice map</h2>
          <p>
            The preview here is approximate. Apply the commands, load a practice map at your usual resolution and
            aspect ratio, and check the crosshair against both bright and dark backgrounds. Tap a few single shots
            at long range first: if the lines cover the target, shorten the length before touching the gap. Then
            strafe and spray to confirm a static crosshair stays still, or a dynamic one expands the way you expect.
            Change one setting at a time, re-copy the updated command block, and check again in game.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">FAQ: CS:GO crosshair commands</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-white">Why did my pasted commands do nothing?</h3>
              <p className="text-sm text-gray-400">The developer console must be enabled first: open Settings → Game → Enable Developer Console. Then paste the lines one block at a time with the <code>cl_crosshair</code> prefix intact, without quotes or a CSGO- share code mixed in.</p>
            </div>
            <div>
              <h3 className="font-semibold text-white">Do these commands work as a CS2 crosshair generator output?</h3>
              <p className="text-sm text-gray-400">Partly. Shared cvars like <code>cl_crosshairstyle</code> and <code>cl_crosshairdot</code> are recognized in both games, but some names and units changed in CS2. For a full CS2 setup, use the current editor&rsquo;s share code instead of pasting the legacy command block.</p>
            </div>
            <div>
              <h3 className="font-semibold text-white">My crosshair resets after restarting — why?</h3>
              <p className="text-sm text-gray-400">Console changes do not persist. Put the final lines into your <code>autoexec.cfg</code> so they load at startup, and make sure no other startup config overrides them.</p>
            </div>
          </div>
        </section>
      </article>
      <p className="container mx-auto max-w-3xl px-4 py-6 text-gray-300">
        Want the code straight away? Read the{' '}
        <Link href="/guides/cs2-dot-crosshair-code" className="text-blue-400 hover:underline">
          CS2 dot crosshair code guide
        </Link>{' '}
        for a copy-paste dot crosshair via console commands.
      </p>
      <LocaleSection zh={
      <article lang="zh-CN" aria-label="CS:GO 准星迁移指南" className="container mx-auto max-w-3xl space-y-8 px-4 pb-12 leading-7 text-gray-300">
        <section>
          <h2 className="mb-3 text-xl font-bold text-white">老 CS:GO 准星代码现在还能用吗</h2>
          <p>
            可以尝试恢复旧准星的样式，但旧的 csgo crosshair code 不一定能直接导入 CS2。能被旧版检查器读取的 V1 分享码可以在网页上预览和调整；检查器导出的仍是 V1，不是当前 CS2 分享码。如果你的目标是在 CS2 还原外观，把旧预览当作参照，在页面上方的当前版编辑器中重建，再导出新的分享码。不要照搬旧版像素数值。
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">把旧 CS:GO 准星代码粘贴进来的步骤</h2>
          <p className="mb-3">
            如果你是搜 crosshair csgo generator 找到这里的，可以直接跳到{' '}
            <a href="#legacy-inspector" className="text-blue-400 hover:underline">站内准星生成器的旧版检查区</a>。
          </p>
          <ol className="list-decimal space-y-2 pl-6">
            <li>先备份游戏里正在用的准星，再展开 <span lang="en">Legacy V1 inspector and historical pro presets</span>。</li>
            <li>在 <span lang="en">Import a Code</span> 中粘贴完整的旧分享码，保留 <code>CSGO-</code> 前缀和连字符，再点 <span lang="en">Load</span>。</li>
            <li>在预览里调整线长、粗细、间距、中心点或描边。要在 CS:GO 使用，复制 <span lang="en">Console Commands</span> 区里的命令，粘贴到游戏的开发者控制台；不要把分享码粘贴到控制台里。</li>
          </ol>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">CS:GO 经典准星参数对照</h2>
          <p className="mb-3">
            把这个 csgo crosshair creator 当作调参起点：先用静态十字，关掉中心点，再一次只调一项，方便看出差别。
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-800 text-white">
                <tr>
                  <th scope="col" className="px-3 py-2">参数</th>
                  <th scope="col" className="px-3 py-2">控制台变量</th>
                  <th scope="col" className="px-3 py-2">怎么调</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                <tr><th scope="row" className="px-3 py-2 font-medium">样式</th><td className="px-3 py-2"><code>cl_crosshairstyle</code></td><td className="px-3 py-2">用 <code>4</code> 选经典静态。</td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">线长和粗细</th><td className="px-3 py-2"><code>cl_crosshairsize</code> / <code>cl_crosshairthickness</code></td><td className="px-3 py-2">先用短细线；远处看不清时再加长或加粗。</td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">间距</th><td className="px-3 py-2"><code>cl_crosshairgap</code></td><td className="px-3 py-2">调小让四条线更靠近中心。</td></tr>
                <tr><th scope="row" className="px-3 py-2 font-medium">中心点和描边</th><td className="px-3 py-2"><code>cl_crosshairdot</code> / <code>cl_crosshair_drawoutline</code></td><td className="px-3 py-2">中心点先设 <code>0</code>；亮背景上看不清时，再试着开启描边。</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">CS:GO 时代职业选手经典准星</h2>
          <p>
            想找 s1mple、NiKo 或 device 在 CS:GO 时期的准星，可以先用上方的职业选手预设比较线长、间距和中心点。点击可用的选手按钮会打开旧版检查区并加载预览。选手会换设置，部分预设也可能是重建版；想还原某场比赛里的准星，先核对代码的来源和日期，不要把同名预设当成当年的原版。
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">生成后去练习地图里验证</h2>
          <p>
            网页预览只适合比较样式。把命令应用到目标游戏后，用平时的分辨率和宽高比进入练习地图，在亮墙和暗处各试一次。先远距离点射几发，看中心是否清楚，再移动或连射，确认准星是否按预期保持静止或张开。如果远处目标被线条挡住，先缩短线长，再考虑减细，别同时改间距。
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">常见问题：代码不生效怎么办</h2>
          <p>
            从旧的 cs go crosshair generator 复制来的内容不生效，先分清分享码和控制台命令：旧分享码先到检查器里点 <span lang="en">Load</span>；当前 CS2 分享码用游戏里的 <span lang="en">Share or Import</span>；以 <code>cl_crosshair</code> 开头的命令才粘贴到开发者控制台。如果检查器读不出来，先检查代码有没有被截断、是否带了引号或多余空格，再确认格式是否受支持。如果命令当场生效、重启后却恢复旧样式，再检查 <code>autoexec.cfg</code> 或其他启动时载入的配置是否覆盖了它。
          </p>
        </section>
      </article>
      }>
      <article lang="en" aria-label="CS:GO to CS2 crosshair guide" className="container mx-auto max-w-3xl space-y-8 px-4 pb-12 leading-7 text-gray-300">
        <section>
          <h2 className="mb-3 text-xl font-bold text-white">Do CS:GO crosshair codes work in CS2?</h2>
          <p>
            Some can be migrated, but not every old share code can be pasted straight into CS2. This tool can migrate supported legacy V3/V4 codes in the current editor when their values fit the current limits. Original V1 codes belong in the legacy inspector, which previews them but does not turn them into current CS2 share codes. For settings both games still recognize, use console commands rather than a share code.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">Generate a crosshair for CS:GO: the commands that carried over</h2>
          <p className="mb-3">
            Open the <a href="#legacy-inspector" className="text-blue-400 hover:underline">legacy inspector</a> and adjust length, thickness, gap, dot, or outline to see the preview update in real time. The tool generates a <strong>Console Commands</strong> block as you edit. Copy that block into the CS:GO developer console. To use the same commands in either game, copy just the shared lines, such as <code>cl_crosshairstyle 4</code> (classic static), <code>cl_crosshairdot 1</code> (center dot), or <code>cl_crosshair_drawoutline 1</code> (outline on), into the CS:GO or CS2 developer console.
          </p>
          <p>
            For a full CS2 setup, use the current editor&rsquo;s output instead of pasting the entire legacy command block. Share codes go in <strong>Share or Import</strong> in the game settings, not in the console.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">Import an old CS:GO code into CS2, step by step</h2>
          <ol className="list-decimal space-y-2 pl-6">
            <li>Back up your current CS2 share code so you can restore it later.</li>
            <li>Paste the complete old code into the current editor. If it loads, fine-tune the result in the live preview and copy a fresh CS2 share code.</li>
            <li>If the editor identifies the code as original V1, expand the legacy inspector, paste it into <strong>Import a Code</strong>, and click <strong>Load</strong>. Use that preview as a visual reference to rebuild the crosshair in the current editor. Adjust the shape there rather than copying the old numbers, then copy the new share code.</li>
            <li>In CS2, open Settings → Crosshair/Scopes → Share or Import, paste the new code, and confirm.</li>
          </ol>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">What changed between CS:GO and CS2 crosshairs</h2>
          <p>
            Current CS2 share codes use a newer format, and some console variables changed names and units. CS:GO used <code>cl_crosshairsize</code>, <code>cl_crosshairthickness</code>, and <code>cl_crosshairgap</code>; the current CS2 editor uses <code>cl_crosshair_length</code>, <code>cl_crosshair_thickness</code>, and <code>cl_crosshair_gap</code>. The same number may not produce the same shape. CS2 also has settings such as separate outline color and opacity that an original V1 code does not store.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-white">Check the crosshair on a practice map</h2>
          <p>
            Open a practice map in the game you exported to, using your usual resolution and aspect ratio. Compare the crosshair against bright walls and dark corners, then move and fire to see whether it stays still or expands as expected. If the center gets lost at a distance, adjust one setting at a time in the live preview, copy the updated output, and check it again in game.
          </p>
        </section>
      </article>
      </LocaleSection>
    </>
  );
}
