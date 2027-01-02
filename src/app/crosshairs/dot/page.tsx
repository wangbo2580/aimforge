import DotBench from './DotBench';
import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/dot-checks.json';
import LocaleSection from '@/components/LocaleSection';
import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import NativeAdSlot from '@/components/ads/NativeAdSlot';
import ContentTrainingCTA from '@/components/growth/ContentTrainingCTA';
import { crosshairs } from '@/data/crosshairs';
import CopyButton from '@/components/ui/CopyButton';
import { CrosshairCodePreview } from '@/components/ui/CrosshairPreview';
import { crosshairToConVars, DEFAULT_CROSSHAIR } from '@/lib/crosshair-sharecode';
import DotCrosshairList from './DotCrosshairList';

export const metadata: Metadata = {
  title: 'CS2 Dot Crosshair Codes — Copy, Import & Adjust',
  description: 'Preview and copy CS2 dot crosshair codes, import them into your game and compare thin green and thick cyan dots. Includes legacy CS:GO console commands.',
  keywords: ['csgo dot crosshair copy paste', 'cs2 dot crosshair code', 'cs2 dot crosshair', 'csgo dot crosshair code', 'crosshair copy paste', 'dot crosshair code'],
  alternates: { canonical: '/crosshairs/dot' },
};

const dots = crosshairs.filter(c => c.category === 'dot');
const featuredDots = [
  { id: 'green-dot', title: '绿色细点', tip: '占用画面较少，适合先试远距离点射。', color: 1, thickness: 1 },
  { id: 'cyan-dot', title: '青色粗点', tip: '更容易找到屏幕中心，但可能遮住远处的小目标。', color: 4, thickness: 2 },
].flatMap(preset => {
  const sitePreset = dots.find(dot => dot.id === preset.id);
  if (!sitePreset) return [];

  // Match the look in CS:GO without treating its units as current CS2 pixels.
  const commands = crosshairToConVars({
    ...DEFAULT_CROSSHAIR,
    style: 4,
    length: 0,
    centerDotEnabled: true,
    outlineEnabled: false,
    color: preset.color,
    thickness: preset.thickness,
  }).join('; ');

  return [{ ...preset, code: sitePreset.code, commands }];
});

const linkClass = 'text-blue-300 underline';
const headingClass = 'text-2xl font-bold text-white';
const subheadingClass = 'text-lg font-semibold text-white';

export default function DotCrosshairsPage() {
  return <div className="min-h-screen flex flex-col max-md:[&>header>div>div>div:first-child]:min-h-[52px] max-md:[&>header_nav>a]:whitespace-nowrap max-md:[&>header_nav]:min-h-[60px]">
    <Header />
    <LocaleSection zh={
    <main lang="zh-CN" className="container mx-auto max-w-3xl space-y-10 px-4 py-12 text-gray-300">
      <nav aria-label="面包屑导航" className="text-sm"><Link className={linkClass} href="/crosshairs">准星库</Link> / 点准星</nav>
      <header>
        <h1 className="text-4xl font-bold text-white">CS2 与 CS:GO 点准星代码：复制即用</h1>
        <p className="mt-4">想直接换成点准星？CS2 用<Link href="#cs2-dot-code" className={linkClass}>分享码</Link>，旧版 CS:GO 用<Link href="#csgo-dot-code" className={linkClass}>控制台命令</Link>。下方是本站原创预设，不是职业选手设置。想改颜色或大小，可以在<Link href="/tools/crosshair-generator" className={linkClass}>准星生成器</Link>里先看效果。</p>
      </header>
      <section aria-labelledby="dot-presets">
        <h2 id="dot-presets" className="mb-4 text-2xl font-bold text-white">点准星预设（{dots.length} 款）</h2>
        <DotCrosshairList items={dots} />
      </section>
      {featuredDots[0] && <DotBench original={featuredDots[0].code} />}

      <section aria-labelledby="what-is-dot" className="space-y-3">
        <h2 id="what-is-dot" className={headingClass}>什么是点准星</h2>
        <p>CS2 纯点准星（<span lang="en">CS2 dot crosshair</span>）只保留屏幕中央的一点，不显示四条准星线。它给习惯步枪单发点射或狙击架点的玩家一个明确的中心参考，也能减少准星线对目标的遮挡。</p>
        <p>代价是快速转身后可能找不到细点，粗点又可能盖住远处的目标；连续扫射时也没有短线可作参照。换准星不会改变后坐力或灵敏度。如果你总在移动中丢失中心，先试小十字，而不是把点一味加粗。</p>
      </section>

      <section aria-labelledby="cs2-dot-code" className="space-y-3">
        <h2 id="cs2-dot-code" className={headingClass}>CS2 点准星代码（复制即用）</h2>
        <p>想找 <span lang="en">CS2 dot crosshair code</span>，可以从下面两款开始。它们采用当前 CS2 的 <code>CS</code> 分享码格式（无连字符），复制后粘贴到游戏设置的导入框，不要粘贴到控制台。</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {featuredDots.map(({ id, title, tip, code }) => (
            <div key={id} className="space-y-3 rounded-xl border border-gray-700 bg-gray-900 p-4">
              <div className="flex items-center gap-3">
                <div aria-hidden="true" className="shrink-0"><CrosshairCodePreview code={code} size={56} /></div>
                <div><h3 className={subheadingClass}>{title}</h3><p className="text-sm">{tip}</p></div>
              </div>
              <code className="block select-all break-all text-sm text-green-400">{code}</code>
              <CopyButton text={code} label={`复制${title}分享码`} trackingEvent="copy_crosshair" trackingParams={{ crosshair_id: id, source_page: 'dot_code_quick_copy' }} />
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-400">网页显示的是放大的静态示意图，实际点大小请以常用游戏分辨率下的效果为准。</p>
      </section>

      <section aria-labelledby="csgo-dot-code" className="space-y-3">
        <h2 id="csgo-dot-code" className={headingClass}>CS:GO 点准星代码（复制即用）</h2>
        <p>如果你搜的是 <span lang="en">csgo dot crosshair copy paste</span>，请复制下面的控制台命令。这两组 <span lang="en">CS:GO dot crosshair code</span> 对应上面的颜色和粗细选择，但旧版数值不等于当前 CS2 的像素值。</p>
        {featuredDots.map(({ id, title, commands }) => (
          <div key={id} className="space-y-3 rounded-xl border border-gray-700 bg-gray-900 p-4">
            <h3 className={subheadingClass}>{title} · CS:GO 控制台</h3>
            <pre className="select-all whitespace-pre-wrap break-all text-sm text-green-400"><code>{commands}</code></pre>
            <CopyButton text={commands} label={`复制${title}命令`} trackingEvent="copy_command" trackingParams={{ command: 'csgo-dot-crosshair', crosshair_id: id, source_page: 'dot_crosshairs' }} />
          </div>
        ))}
        <p><code>cl_crosshairstyle 4</code> 选择经典静态样式，<code>cl_crosshairdot 1</code> 打开中心点，<code>cl_crosshairsize 0</code> 隐藏四条线。命令之间的分号让你可以整段粘贴并一次执行。</p>
      </section>

      <section aria-labelledby="import-steps" className="space-y-3">
        <h2 id="import-steps" className={headingClass}>代码导入游戏的步骤</h2>
        <h3 className={subheadingClass}>CS2：在设置中导入分享码</h3>
        <ol className="list-decimal space-y-2 pl-6">
          <li>打开游戏设置，在「准星／瞄准镜」（<span lang="en">Crosshair/Scopes</span>）里找到「分享或导入」（<span lang="en">Share or Import</span>）。先复制并保存当前准星的分享码，以便恢复。</li>
          <li>从本页复制一条 CS2 分享码，完整粘贴到导入框，再点击「导入」。</li>
          <li>用平时的分辨率进入练习地图，在亮墙和暗处各看一次，确认细点不会消失、粗点不会遮住目标。</li>
        </ol>
        <h3 className={subheadingClass}>CS:GO：在开发者控制台执行命令</h3>
        <ol className="list-decimal space-y-2 pl-6">
          <li>先记录或备份当前设置。在「设置 → 游戏」里启用开发者控制台。</li>
          <li>按控制台绑定键（通常是 Tab 上方的反引号键），复制上方一整组 CS:GO 命令并粘贴到输入行。</li>
          <li>按回车执行。进练习地图确认只剩中心点；若重启后恢复旧样式，检查 <code>autoexec.cfg</code> 等启动配置是否覆盖了准星设置。</li>
        </ol>
        <p>想了解 CS2 的控制台设置，可另看<Link href="/guides/cs2-dot-crosshair-code" className={linkClass}>点准星命令指南</Link>；本页的 CS2 分享码不需要打开控制台。</p>
      </section>

      <section aria-labelledby="compare-shapes" className="space-y-3">
        <h2 id="compare-shapes" className={headingClass}>点、小十字、空白准星怎么选</h2>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <caption className="mb-2 text-left text-gray-400">用相同的分辨率和灵敏度比较三种形状。</caption>
          <thead className="bg-gray-800 text-white"><tr><th scope="col" className="p-3">形状</th><th scope="col" className="p-3">适合</th><th scope="col" className="p-3">取舍</th></tr></thead>
          <tbody className="divide-y divide-gray-800">
            <tr><th scope="row" className="p-3">纯点</th><td className="p-3">想要清楚的中心标记，常用单发点射。</td><td className="p-3">细点易丢，粗点易遮挡远处目标。</td></tr>
            <tr><th scope="row" className="p-3">小十字</th><td className="p-3">转身后常丢失中心，或扫射时想要线条参照。</td><td className="p-3">比纯点占用更多画面；可在<Link href="/crosshairs" className={linkClass}>准星分类库</Link>里找极简类预设。</td></tr>
            <tr><th scope="row" className="p-3">空白（空心）</th><td className="p-3">想露出正中央的目标，又希望保留外侧短线。</td><td className="p-3">这里指关闭中心点的留空准星，不是隐藏准星。间距太大反而难判断中心。</td></tr>
          </tbody>
        </table></div>
        <p>喜欢点的形状但在亮墙前看不清，可以到<Link href="/crosshairs" className={linkClass}>准星库</Link>找描边类的黄点，也可以浏览<Link href="/crosshairs/funny" className={linkClass}>趣味准星分类页</Link>比较其他轮廓。对照职业设置时，<Link href="/pro/donk" className={linkClass}>Donk 的设置记录</Link>是单独的参考，并不代表他使用本页预设。</p>
      </section>

      <section aria-labelledby="build-a-dot" className="space-y-3">
        <h2 id="build-a-dot" className={headingClass}>在生成器里调出自己的点准星</h2>
        <p>打开<Link href="/tools/crosshair-generator" className={linkClass}>准星生成器</Link>，把上面的 CS2 分享码粘贴到当前版编辑器，或在编辑器里选点样式。用常用分辨率对应的参考高度，每次只改一项：</p>
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>粗细：</strong>远处目标被遮住时调细；快速转身后找不到点时再加粗。</li>
          <li><strong>颜色、描边和不透明度：</strong>亮背景上看不到点时，先换一个对比更强的颜色，或加描边，再试不透明度。</li>
          <li><strong>线长和间距：</strong>纯点保持线长为 0；如果想改成小十字，再增加线长并调整间距。</li>
        </ul>
        <p>满意后复制新生成的分享码，按<Link href="#import-steps" className={linkClass}>上面的 CS2 步骤</Link>导入。如果你用的是旧版 CS:GO，并且已有旧版 <code>CSGO-</code> 分享码，可以在<Link href="/tools/crosshair-generator#legacy-inspector" className={linkClass}>旧版检查区</Link>粘贴完整分享码，点 <span lang="en">Load</span>，调整后从 <span lang="en">Console Commands</span> 区复制命令。没有旧分享码也可以直接用<Link href="#csgo-dot-code" className={linkClass}>本页的 CS:GO 控制台命令</Link>；不要把当前 CS2 分享码用于旧版游戏。</p>
        <p>在游戏里可用<Link href="/maps/aim-training" className={linkClass}>创意工坊练习地图</Link>找机器人对照。<Link href="/" className={linkClass}>网页瞄准训练</Link>可以单独练习点击，但不会导入游戏准星。</p>
      </section>

      <ContentTrainingCTA sourcePage="dot_crosshairs" title="检查准星后，单独做一轮热身" description="Gridshot 是网页点击练习，不会导入 CS2 准星，也不能验证它在游戏里的显示效果。" primaryHref="/play/gridshot" primaryLabel="打开 Gridshot 热身" />
      <NativeAdSlot slotId="dot_crosshairs_after_list" />

      <section aria-labelledby="dot-faq" className="space-y-3">
        <h2 id="dot-faq" className={headingClass}>FAQ</h2>
        <h3 className={subheadingClass}>旧的 CSGO- 分享码能直接导入当前 CS2 吗？</h3>
        <p>不能只看前缀，也不要改前缀。编辑器可识别符合范围的旧版 V3/V4 并为新增字段填入默认值；更早的 V1 只在旧版检查区读取，因为它的尺寸单位不同。当前分享码的编解码依据可参考<Link href="https://github.com/akiver/csgo-sharecode" target="_blank" rel="noopener noreferrer" className={linkClass}>上游格式实现</Link>。</p>
        <h3 className={subheadingClass}>分享码和控制台命令，应该复制哪一种？</h3>
        <p>做 <span lang="en">crosshair copy paste</span> 前先看游戏版本：本页的 CS2 分享码粘贴到设置；旧版 CS:GO 则使用以 <code>cl_crosshair</code> 开头的命令。两种输入框不通用。</p>
        <h3 className={subheadingClass}>为什么复制了点准星代码（dot crosshair code）却导入不了？</h3>
        <p>检查有没有漏字符、改了大小写，或带上多余的引号和空格，并确认粘贴到了正确的输入框。如果浏览器拦截了剪贴板，可以直接选中页面上的完整代码手动复制。</p>
        <h3 className={subheadingClass}>为什么游戏里的点和预览不一样大？</h3>
        <p>预览是放大的静态示意图，不是游戏逐像素渲染。用常用的分辨率和宽高比试一次，再微调粗细和颜色。</p>
        <h3 className={subheadingClass}>点准星能在官方匹配里用吗？</h3>
        <p>普通准星是客户端设置，不需要开启作弊选项。导入后可在竞技、优先和死亡竞赛等模式里使用。</p>
      </section>
      <FieldNotes notes={notes} />
    </main>
    }>
    <main lang="en" className="container mx-auto max-w-3xl space-y-10 px-4 py-12 leading-7 text-gray-300">
      <nav aria-label="Breadcrumb" className="text-sm"><Link className={linkClass} href="/crosshairs">Crosshairs</Link> / Dot</nav>
      <header>
        <h1 className="text-4xl font-bold text-white">CS2 Dot Crosshair Codes</h1>
        <p className="mt-4">Pick a dot below and copy its share code. In CS2, open Settings → Game → Crosshair → Share or Import. Copy your current code somewhere safe before importing the new one.</p>
      </header>
      <section aria-labelledby="dot-presets">
        <h2 id="dot-presets" className={headingClass}>Preview and copy a preset</h2>
        <DotCrosshairList items={dots} />
      </section>
      {featuredDots[0] && <DotBench original={featuredDots[0].code} />}
      <section id="cs2-dot-code" className="space-y-4">
        <h2 className={headingClass}>Which dot should I try?</h2>
        <p>Test both against a light wall and a dark doorway at your usual game resolution. Browser previews are enlarged. For more contrast, try an outline in the <Link href="/tools/crosshair-generator" className={linkClass}>crosshair generator</Link>.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {featuredDots.map(({ id, code }) => (
            <div key={id} className="space-y-3 rounded-xl border border-gray-700 bg-gray-900 p-4">
              <CrosshairCodePreview code={code} size={56} />
              <h3 className={subheadingClass}>{id === 'green-dot' ? 'Thin green dot' : 'Thick cyan dot'}</h3>
              <p>{id === 'green-dot' ? 'Try this for small, distant targets. Check that you can find it again after a turn.' : 'Try this if you lose the center when moving. Check whether the dot covers a distant head.'}</p>
              <code className="block select-all break-all text-sm text-green-400">{code}</code>
              <CopyButton text={code} label="Copy CS2 code" trackingEvent="copy_crosshair" trackingParams={{ crosshair_id: id, source_page: 'dot_code_quick_copy' }} />
            </div>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className={headingClass}>Test and restore your crosshair</h2>
        <p>Use a <Link href="/maps/aim-training" className={linkClass}>CS2 workshop aim map</Link> to compare visibility in game. Keep your sensitivity and position fixed. To undo the change, import your saved code in the same menu.</p>
        <p>For a separate browser warm-up, try the <Link href="/" className={linkClass}>free CS2 aim trainer</Link>. It does not import your in-game crosshair.</p>
      </section>
      <NativeAdSlot slotId="dot_crosshairs_after_list" />
      <section id="csgo-dot-code" className="space-y-3">
        <h2 className={headingClass}>Legacy CS:GO dot crosshair commands</h2>
        <p>For legacy CS:GO, paste one command set into the developer console. In CS2 use the share codes above.</p>
        {featuredDots.map(({ id, commands }) => (
          <details key={id} className="rounded-lg border border-gray-700 p-4">
            <summary className="cursor-pointer">{id === 'green-dot' ? 'Green dot' : 'Cyan dot'}</summary>
            <code className="my-3 block select-all break-all text-sm">{commands}</code>
            <CopyButton text={commands} label="Copy commands" />
          </details>
        ))}
      </section>
      <FieldNotes notes={notes} />
    </main>
    </LocaleSection>
  </div>;
}
