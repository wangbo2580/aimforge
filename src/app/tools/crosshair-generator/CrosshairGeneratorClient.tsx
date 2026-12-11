'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CrosshairPreview from '@/components/ui/CrosshairPreview';
import CopyButton from '@/components/ui/CopyButton';
import UpgradeLink from '@/components/upgrade/UpgradeLink';
import { trackEvent } from '@/lib/analytics';
import {
  CS2Crosshair,
  DEFAULT_CROSSHAIR,
  encodeShareCode,
  decodeShareCode,
  crosshairToConVars,
  crosshairColorHex,
} from '@/lib/crosshair-sharecode';
import { crosshairImportEventParams, crosshairImportHint, importCrosshair } from '@/lib/crosshair-import';
import { proPlayers } from '@/data/pro-players';
import ContentTrainingCTA from '@/components/growth/ContentTrainingCTA';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import CurrentCrosshairEditor from '@/components/tools/CurrentCrosshairEditor';

const PRESET_COLORS: { label: string; value: number; hex: string }[] = [
  { label: 'Green', value: 1, hex: '#00FF00' },
  { label: 'Cyan', value: 4, hex: '#00FFFF' },
  { label: 'Yellow', value: 2, hex: '#FFFF00' },
  { label: 'Red', value: 0, hex: '#FF0000' },
  { label: 'Blue', value: 3, hex: '#0000FF' },
];

const STYLE_OPTIONS: { label: string; value: number }[] = [
  { label: 'Classic Static', value: 4 },
  { label: 'Classic Dynamic', value: 3 },
  { label: 'Classic', value: 2 },
  { label: 'Default', value: 0 },
];

// 一键载入的职业哥预设：来自 pro-players 单一数据源，仅保留当前容器（CSGO- 前缀）的码。
const PRO_PRESET_SLUGS = ['donk', 's1mple', 'zywoo', 'niko', 'm0nesy', 'device', 'ropz', 'broky', 'twistzz', 'b1t', 'frozen'];

const proPresets = PRO_PRESET_SLUGS
  .map((slug) => proPlayers.find((p) => p.slug === slug))
  .filter((p): p is NonNullable<typeof p> => Boolean(p?.crosshairCode.startsWith('CSGO-')));

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return { r: 0, g: 255, b: 0 };
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

export default function CrosshairGeneratorClient() {
  const [c, setC] = useState<CS2Crosshair>({ ...DEFAULT_CROSSHAIR });
  const [importValue, setImportValue] = useState('');
  const [importError, setImportError] = useState('');
  const legacyRef = useRef<HTMLDetailsElement>(null);

  // 支持 ?code=CSGO-... 预加载（如从选手页"Edit this crosshair"跳转）
  const reportLegacyImport = (raw: string, track: boolean) => {
    const result = importCrosshair(raw, 'generator');
    const params = { source: 'generator' as const, ...crosshairImportEventParams(result) };
    if (result.ok && result.entry === 'generator') {
      setC(result.crosshair);
      setImportError('');
      if (track) trackEvent('crosshair_import', params);
      return;
    }
    // A ?code= link is also read by the current editor. Don't count that as a failed paste.
    if (!track) return;
    setImportError(result.ok ? 'Could not read this legacy code.' : result.message);
    trackEvent('crosshair_import_failed', params);
  };

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    if (!code) return;
    // 一次性从 URL 初始化（window 仅客户端可用，故放 effect 而非 lazy init）
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reportLegacyImport(code, false);
  }, []);

  const shareCode = useMemo(() => {
    try {
      return encodeShareCode(c);
    } catch {
      return '';
    }
  }, [c]);

  const conVars = useMemo(() => crosshairToConVars(c).join('\n'), [c]);
  const currentHex = crosshairColorHex(c);

  const set = (patch: Partial<CS2Crosshair>) => setC((prev) => ({ ...prev, ...patch }));

  const handleImport = () => reportLegacyImport(importValue, true);

  const loadPreset = (slug: string, code: string) => {
    try {
      const decoded = decodeShareCode(code);
      const { valid: _valid, ...rest } = decoded;
      void _valid;
      setC(rest);
      trackEvent('crosshair_preset', { player: slug });
      if (legacyRef.current && !legacyRef.current.open) {
        legacyRef.current.open = true;
      }
      legacyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Hero */}
          <div className="mb-8">
            <nav className="mb-4 text-sm">
              <Link href="/crosshairs" className="text-gray-400 hover:text-white">Crosshairs</Link>
              <span className="text-gray-600 mx-2">/</span>
              <span className="text-white">Generator</span>
            </nav>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">CS2 Crosshair Generator</h1>
            <p className="text-gray-400 max-w-2xl">
              Free browser csgo crosshair generator for CS2 and CS:GO: build your crosshair on screen, load a pro
              preset in one click, tune thickness, gap, center dot and outline, then copy the code straight into the
              game. Whether you searched for a CS crosshair generator, a CS GO crosshair generator or a CSGO
              crosshair creator, this tool exports codes the current game accepts.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/crosshairs"
                onClick={() =>
                  trackEvent('crosshair_related_click', {
                    source: 'generator_hero',
                    destination: '/crosshairs',
                  })
                }
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-500"
              >
                Browse all crosshair codes
              </Link>
              <Link
                href="/crosshairs/pro"
                onClick={() =>
                  trackEvent('crosshair_related_click', {
                    source: 'generator_hero',
                    destination: '/crosshairs/pro',
                  })
                }
                className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-gray-700"
              >
                Pro crosshair codes
              </Link>
              <Link
                href="/crosshairs/dot"
                onClick={() =>
                  trackEvent('crosshair_related_click', {
                    source: 'generator_hero',
                    destination: '/crosshairs/dot',
                  })
                }
                className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-gray-700"
              >
                Dot crosshair codes
              </Link>
            </div>
          </div>

          {/* 生成器置顶：首屏可玩 */}
          <CurrentCrosshairEditor />

          {/* 职业哥准星预设一键载入 */}
          <section className="bg-gray-800 rounded-xl p-5 mt-8 mb-8" aria-labelledby="pro-presets-heading">
            <h2 id="pro-presets-heading" className="text-lg font-bold text-white mb-2">Pro crosshair presets — one-click load</h2>
            <p className="text-sm text-gray-400 mb-4">
              Click a pro to load their verified code straight into the preview below — no manual copy-paste. The
              legacy inspector opens automatically so you can see the loaded crosshair and keep editing. Presets come
              from our pro player database, including current-format reconstructions where noted.
            </p>
            <div className="flex flex-wrap gap-2">
              {proPresets.map((p) => (
                <button
                  key={p.slug}
                  onClick={() => loadPreset(p.slug, p.crosshairCode)}
                  className="px-3 py-1.5 bg-gray-700 hover:bg-blue-600 rounded-lg text-sm transition-colors text-white"
                >
                  {p.name} <span className="text-gray-400">· {p.team}</span>
                </button>
              ))}
              <button
                onClick={() => setC({ ...DEFAULT_CROSSHAIR })}
                className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors text-white"
              >
                Reset to default
              </button>
            </div>
          </section>

          <details id="legacy-inspector" ref={legacyRef} className="mb-8">
          <summary className="mb-4 cursor-pointer text-lg font-semibold text-gray-300">Legacy V1 inspector and historical pro presets</summary>
          <p className="mb-4 text-sm text-amber-200">Historical units and preview only. This section exports historical V1, not a current CS code. Do not copy legacy pixel values one-for-one into the new system.</p>
          <div className="grid lg:grid-cols-[280px_1fr] gap-6 mb-10">
            {/* Preview + output */}
            <div className="space-y-4">
              <div className="bg-gray-800 rounded-xl p-5 flex flex-col items-center">
                <CrosshairPreview crosshair={c} size={220} />
                <p className="text-xs text-gray-500 mt-3">Approximate preview</p>
              </div>

              <div className="bg-gray-800 rounded-xl p-5">
                <h2 className="text-sm font-bold text-blue-400 uppercase tracking-wide mb-2">Share Code</h2>
                <div className="bg-gray-900 rounded-lg p-3 flex items-center justify-between gap-2">
                  <code className="text-green-400 text-xs break-all">{shareCode}</code>
                  <CopyButton text={shareCode} trackingEvent="copy_crosshair" trackingParams={{ source: 'generator' }} />
                </div>
                <p className="text-gray-500 text-xs mt-2">CS2 → Settings → Crosshair → Share or Import → paste.</p>
              </div>

              <div className="bg-gray-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm font-bold text-blue-400 uppercase tracking-wide">Console Commands</h2>
                  <CopyButton text={conVars} trackingEvent="copy_config" trackingParams={{ source: 'generator' }} />
                </div>
                <pre className="text-green-400 text-[11px] whitespace-pre-wrap break-all font-mono leading-relaxed">{conVars}</pre>
              </div>
            </div>

            {/* Controls */}
            <div className="space-y-6">
              {/* Color */}
              <div className="bg-gray-800 rounded-xl p-5">
                <h2 className="text-sm font-bold text-white mb-3">Color</h2>
                <div className="flex flex-wrap items-center gap-2">
                  {PRESET_COLORS.map((pc) => (
                    <button
                      key={pc.value}
                      onClick={() => set({ color: pc.value })}
                      className={`w-9 h-9 rounded-lg border-2 transition-transform hover:scale-105 ${
                        c.color === pc.value ? 'border-white' : 'border-transparent'
                      }`}
                      style={{ background: pc.hex }}
                      title={pc.label}
                      aria-label={pc.label}
                    />
                  ))}
                  <label className="flex items-center gap-2 ml-2 text-sm text-gray-300">
                    Custom
                    <input
                      type="color"
                      value={currentHex}
                      onChange={(e) => {
                        const { r, g, b } = hexToRgb(e.target.value);
                        set({ color: 5, red: r, green: g, blue: b });
                      }}
                      className="w-9 h-9 rounded cursor-pointer bg-transparent"
                    />
                  </label>
                </div>
              </div>

              {/* Sliders */}
              <div className="bg-gray-800 rounded-xl p-5 space-y-5">
                <h2 className="text-sm font-bold text-white">Shape</h2>
                <SliderRow label="Length" value={c.length} min={0} max={10} step={0.1} onChange={(v) => set({ length: v })} />
                <SliderRow label="Thickness" value={c.thickness} min={0} max={6} step={0.1} onChange={(v) => set({ thickness: v })} />
                <SliderRow label="Gap" value={c.gap} min={-5} max={5} step={0.5} onChange={(v) => set({ gap: v })} />
                <div className="flex items-center gap-3">
                  <Toggle label="Outline" checked={c.outlineEnabled} onChange={(v) => set({ outlineEnabled: v })} />
                  {c.outlineEnabled && (
                    <div className="flex-1">
                      <SliderRow label="Outline thickness" value={c.outline} min={0} max={3} step={0.1} onChange={(v) => set({ outline: v })} />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Toggle label="Use alpha" checked={c.alphaEnabled} onChange={(v) => set({ alphaEnabled: v })} />
                  {c.alphaEnabled && (
                    <div className="flex-1">
                      <SliderRow label="Alpha" value={c.alpha} min={0} max={255} step={1} onChange={(v) => set({ alpha: v })} />
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-4">
                  <Toggle label="Center dot" checked={c.centerDotEnabled} onChange={(v) => set({ centerDotEnabled: v })} />
                  <Toggle label="T-style" checked={c.tStyleEnabled} onChange={(v) => set({ tStyleEnabled: v })} />
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Style</label>
                  <select
                    value={c.style}
                    onChange={(e) => set({ style: Number(e.target.value) })}
                    className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                  >
                    {STYLE_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Import */}
              <div className="bg-gray-800 rounded-xl p-5">
                <h2 className="text-sm font-bold text-white mb-3">Import a Code</h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={importValue}
                    onChange={(e) => setImportValue(e.target.value)}
                    placeholder="CSGO-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx"
                    className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white font-mono"
                  />
                  <button onClick={handleImport} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors">
                    Load
                  </button>
                </div>
                <p className="mt-2 text-xs text-gray-400">{crosshairImportHint('generator')}</p>
                {importError && <p role="status" className="text-red-400 text-xs mt-2">{importError}</p>}
              </div>
            </div>
          </div>

          </details>
          <AdsterraAdSlot slotId="crosshair_generator_after_tool" />

          {/* SEO content */}
          <div className="prose-invert max-w-3xl space-y-8 text-gray-300">
            <section>
              <h2 className="text-xl font-bold text-white mb-3">Crosshair settings explained: thickness, gap, center dot and outline</h2>
              <p className="text-gray-300 mb-3">
                Every slider in this csgo crosshair generator maps to a real console variable, so what you preview is
                what you paste. Here is what each parameter does and how pros tend to set it.
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-300">
                <li>
                  <strong className="text-white">Thickness (cl_crosshairthickness)</strong> — the width of each line in
                  pixels. 1 stays crisp at any resolution; 2–3 reads better on stretched 4:3; above 3 the lines can
                  start covering a head at long range.
                </li>
                <li>
                  <strong className="text-white">Gap (cl_crosshairgap)</strong> — the distance between the center and
                  each line. Negative values pull the lines inward over the center point; the common pro range is
                  about −2 to −3. The gap also interacts with{' '}
                  <code className="text-green-400 text-xs">cl_crosshairgap_useweaponvalue</code>, which widens it per
                  weapon.
                </li>
                <li>
                  <strong className="text-white">Center dot (cl_crosshairdot)</strong> — adds a dot at the exact
                  center. Pair a dot with a wider gap for a dot-first aiming reference, or set length to 0 for a pure
                  dot crosshair with no lines at all.
                </li>
                <li>
                  <strong className="text-white">Outline (cl_crosshair_drawoutline + cl_crosshair_outlinethickness)</strong>{' '}
                  — draws a dark border around the lines and dot so the crosshair stays visible on bright surfaces
                  like the Dust2 skybox. Keep the outline thin (around 1) so it does not fatten the whole shape.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3">How to copy your crosshair into CS2 and CS:GO</h2>
              <h3 className="font-semibold text-white mt-4 mb-2">Into CS2 (share code)</h3>
              <ol className="list-decimal list-inside space-y-1 text-gray-300">
                <li>Copy the share code from the output panel above after editing.</li>
                <li>In CS2, open Settings → Crosshair/Scopes → Share or Import.</li>
                <li>Paste the code and confirm, then check the result at your actual playing resolution before you queue.</li>
              </ol>
              <h3 className="font-semibold text-white mt-4 mb-2">Into CS:GO (console commands)</h3>
              <ol className="list-decimal list-inside space-y-1 text-gray-300">
                <li>Copy the console commands block from the output panel instead of the share code.</li>
                <li>Open the developer console in CS:GO and paste the lines, or save them to your autoexec.cfg.</li>
                <li>
                  CS:GO reads the legacy CSGO- container, while codes exported by the current editor use the newer
                  container — so for the old game, always prefer the console output of this crosshair CS GO generator
                  workflow.
                </li>
              </ol>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3">CSGO vs CS2 crosshair code differences</h2>
              <p className="text-gray-300 mb-3">
                The two games store crosshair settings in different containers with different units. This table sums
                up what changes when you move a crosshair between them.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-gray-700 rounded-lg">
                  <thead>
                    <tr className="bg-gray-800 text-left text-gray-200">
                      <th className="px-3 py-2">Topic</th>
                      <th className="px-3 py-2">CS:GO (legacy)</th>
                      <th className="px-3 py-2">CS2 (current)</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    <tr className="border-t border-gray-700">
                      <td className="px-3 py-2">Share code container</td>
                      <td className="px-3 py-2">Legacy CSGO- codes (V1)</td>
                      <td className="px-3 py-2">Current CS container (the September 30 format)</td>
                    </tr>
                    <tr className="border-t border-gray-700">
                      <td className="px-3 py-2">Units</td>
                      <td className="px-3 py-2">Old pixel units that differ from the new system</td>
                      <td className="px-3 py-2">Current-format fields with explicit defaults</td>
                    </tr>
                    <tr className="border-t border-gray-700">
                      <td className="px-3 py-2">Import path</td>
                      <td className="px-3 py-2">Console variables or the legacy settings flow</td>
                      <td className="px-3 py-2">Settings → Crosshair/Scopes → Share or Import</td>
                    </tr>
                    <tr className="border-t border-gray-700">
                      <td className="px-3 py-2">Dot &amp; outline</td>
                      <td className="px-3 py-2">Same cvar names, legacy bounds</td>
                      <td className="px-3 py-2">Same cvar names, current bounds</td>
                    </tr>
                    <tr className="border-t border-gray-700">
                      <td className="px-3 py-2">Migration</td>
                      <td className="px-3 py-2">Not automatic — the legacy inspector exports V1 only</td>
                      <td className="px-3 py-2">Legacy V3/V4 pixel settings migrate when within current bounds</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-gray-400 text-sm">
                Do not copy legacy pixel values one-for-one into the new system. Import a current CS code in CS2, or
                run the console command output in CS:GO, and verify the look in game either way.
              </p>
            </section>

            {/* 付费点：免费层停住处（生成与导出之后） */}
            <section className="rounded-xl border border-blue-500/30 bg-gray-900 p-5 not-prose">
              <h2 className="text-xl font-bold text-white mb-2">Where the free tier stops</h2>
              <p className="text-sm text-gray-300 mb-2">
                Everything above is free and unlimited: the generator, pro preset loading, parameter editing, share
                code and console export. That is where the free tier stops. A Pro plan adds saved training history,
                weekly progress reports built from your own runs, and unlimited AI coach follow-ups — it does not
                gate any crosshair feature on this page.
              </p>
              <p className="text-sm text-gray-400 mb-4">
                Plan pricing is kept current on the upgrade page, so this page never shows a stale number.
              </p>
              <UpgradeLink
                href="/upgrade"
                source="crosshair_generator"
                placement="after_export"
                trigger="pro_value"
                className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              >
                See Pro plans &amp; current pricing
              </UpgradeLink>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3">Frequently asked questions</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-white">What is a CS2 crosshair code?</h3>
                  <p className="text-sm text-gray-400">Current CS codes use the September 30 container. CSGO- codes are historical; old V1 settings use different units.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-white">How do I import a crosshair code in CS2?</h3>
                  <p className="text-sm text-gray-400">Back up your current code. Open Settings → Crosshair/Scopes → Share or Import, paste a current code, then check its appearance at your playing resolution.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-white">Are the codes generated here valid?</h3>
                  <p className="text-sm text-gray-400">The current editor exports checksummed CS codes. Legacy V3/V4 pixel settings can migrate when within current bounds; new fields use explicit defaults. Codec round-trip tests do not certify the final in-game appearance. The legacy inspector exports V1 only.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-white">Can I copy a pro player&apos;s crosshair?</h3>
                  <p className="text-sm text-gray-400">Yes — click a pro preset above the content sections and their verified code loads into the preview in one click. Historical pro presets are retained separately in the legacy inspector. Browse the <Link href="/crosshairs" className="text-blue-400 hover:underline">crosshair collection</Link> for more style ideas.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-white">Is this a CSGO crosshair creator for both games?</h3>
                  <p className="text-sm text-gray-400">The editor, presets and exports all stay free. Current-format codes target CS2; for CS:GO use the console command output, because legacy codes use different units and are not converted automatically.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-white">I searched for a crosshair CS GO generator — is this the same thing?</h3>
                  <p className="text-sm text-gray-400">Yes. This tool covers the same workflow the old CS GO crosshair generator tools offered, updated for the current code format, with one-click pro presets and a live preview at your settings.</p>
                </div>
              </div>
            </section>
          </div>

          <p className="container mx-auto max-w-3xl px-4 py-6 text-gray-300">
            Want the code straight away? Read the{' '}
            <Link href="/guides/cs2-dot-crosshair-code" className="text-blue-400 hover:underline">
              CS2 dot crosshair code guide
            </Link>{' '}
            for a copy-paste dot crosshair via console commands.
          </p>

          <ContentTrainingCTA
            sourcePage="crosshair_generator"
            title="Next: establish a clicking baseline"
            description="After checking your crosshair in CS2, try a short browser drill. This does not import the CS2 crosshair or reproduce in-game visuals. Keep sensitivity and difficulty fixed for a useful repeat comparison."
            primaryHref="/play/gridshot"
            primaryLabel="Start a Gridshot baseline"
          />
        </div>
      </main>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label className="text-sm text-gray-400">{label}</label>
        <span className="text-sm text-white font-medium tabular-nums">{Number(value.toFixed(2))}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-blue-500"
      />
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-blue-500 w-4 h-4" />
      {label}
    </label>
  );
}
