'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CrosshairPreview from '@/components/ui/CrosshairPreview';
import CopyButton from '@/components/ui/CopyButton';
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
import { proPlayers, featuredPlayers } from '@/data/pro-players';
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

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return { r: 0, g: 255, b: 0 };
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

const presetPlayers = featuredPlayers
  .map((slug) => proPlayers.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p?.crosshairCode.startsWith('CSGO-')));

export default function CrosshairGeneratorClient() {
  const [c, setC] = useState<CS2Crosshair>({ ...DEFAULT_CROSSHAIR });
  const [importValue, setImportValue] = useState('');
  const [importError, setImportError] = useState('');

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
              Edit current CS pixel settings, import CS codes or legacy V3/V4, and export the September 30 format.
              Historical pro presets remain available in the separate legacy inspector.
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

          <CurrentCrosshairEditor />
          <details id="legacy-inspector" className="mb-8">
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
              {/* Pro presets */}
              <div className="bg-gray-800 rounded-xl p-5">
                <h2 className="text-sm font-bold text-white mb-3">Load a Pro Crosshair</h2>
                <div className="flex flex-wrap gap-2">
                  {presetPlayers.map((p) => (
                    <button
                      key={p.slug}
                      onClick={() => loadPreset(p.slug, p.crosshairCode)}
                      className="px-3 py-1.5 bg-gray-700 hover:bg-blue-600 rounded-lg text-sm transition-colors"
                    >
                      {p.name}
                    </button>
                  ))}
                  <button
                    onClick={() => setC({ ...DEFAULT_CROSSHAIR })}
                    className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>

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
              <h2 className="text-xl font-bold text-white mb-3">How to use the crosshair generator</h2>
              <ol className="list-decimal list-inside space-y-1 text-gray-300">
                <li>Import a current CS code or supported legacy V3/V4, then edit pixel settings above.</li>
                <li>Keep a backup of your existing in-game code, then copy the current CS export.</li>
                <li>In CS2, open Settings → Crosshair/Scopes → Share or Import. Check the result at your playing resolution.</li>
              </ol>
              <p className="mt-3 text-gray-400 text-sm">
                Use the current editor&apos;s console output for current parameters. The legacy inspector retains historical commands for reference, not a guaranteed migration.
              </p>
              <p className="mt-3 text-gray-400 text-sm">
                A crosshair is only half of consistent aim — <Link href="/guides/cs2practice" className="text-blue-400 hover:underline">see how to practice with cs2practice</Link> for a free 5-minute browser warm-up to run before every queue.
              </p>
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
                  <p className="text-sm text-gray-400">Historical pro presets are retained in the legacy inspector, not automatically converted. Import a current CS code, or inspect a historical code separately. Browse the <Link href="/crosshairs" className="text-blue-400 hover:underline">crosshair collection</Link> for style ideas.</p>
                </div>
              </div>
            </section>
          </div>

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
