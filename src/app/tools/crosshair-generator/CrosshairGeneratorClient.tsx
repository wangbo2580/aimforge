'use client';

import { useState, useMemo, useEffect, useEffectEvent, useRef } from 'react';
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
  crosshairToConVars,
  crosshairColorHex,
} from '@/lib/crosshair-sharecode';
import { crosshairImportEventParams, crosshairImportHint, importCrosshair } from '@/lib/crosshair-import';
import { proPlayers } from '@/data/pro-players';
import ContentTrainingCTA from '@/components/growth/ContentTrainingCTA';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import { useI18n } from '@/lib/i18n';
import CurrentCrosshairEditor, { type CurrentEditor } from '@/components/tools/CurrentCrosshairEditor';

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

// Check the decoded format. The prefix alone cannot identify the editor.
const PRO_PRESET_SLUGS = ['donk', 's1mple', 'zywoo', 'niko', 'm0nesy', 'device', 'ropz', 'broky', 'twistzz', 'b1t', 'frozen'];

const proPresets = PRO_PRESET_SLUGS
  .map((slug) => proPlayers.find((p) => p.slug === slug))
  .filter((p): p is NonNullable<typeof p> => Boolean(p && (importCrosshair(p.crosshairCode, 'current_editor').ok || importCrosshair(p.crosshairCode, 'generator').ok)));

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return { r: 0, g: 255, b: 0 };
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

export default function CrosshairGeneratorClient({ children }: { children: React.ReactNode }) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const currentRef = useRef<CurrentEditor>(null);
  const [canMove, setCanMove] = useState(false);
  const [c, setC] = useState<CS2Crosshair>({ ...DEFAULT_CROSSHAIR });
  const [importValue, setImportValue] = useState('');
  const [importError, setImportError] = useState('');
  const legacyRef = useRef<HTMLDetailsElement>(null);

  // The two formats have independent preview state.
  const reportLegacyImport = (raw: string, track: boolean) => {
    const result = importCrosshair(raw, 'generator');
    setCanMove(false);
    const params = { source: 'generator' as const, ...crosshairImportEventParams(result) };
    if (result.ok && result.entry === 'generator') {
      setC(result.crosshair);
      setImportValue(raw);
      setImportError('');
      if (legacyRef.current) legacyRef.current.open = true;
      if (track) legacyRef.current?.querySelector('summary')?.focus();
      if (track) trackEvent('crosshair_import', params);
      return;
    }
    // A ?code= link is also read by the current editor. Don't count that as a failed paste.
    if (!track) return;
    if (!result.ok && result.reason === 'version_unsupported' && importCrosshair(raw, 'current_editor').ok) {
      setCanMove(true);
      setImportError(zh ? '可转入当前编辑器。转入会替换上方预览。' : 'Compatible with the current editor. Loading replaces the current preview.');
    } else setImportError(result.ok ? 'Could not read this legacy code.' : result.message);
    trackEvent('crosshair_import_failed', params);
  };

  // Changing display language must not reapply a deep link over later edits.
  const loadLink = useEffectEvent((raw: string) => reportLegacyImport(raw, false));
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    if (!code) return;
    const frame = requestAnimationFrame(() => loadLink(code));
    return () => cancelAnimationFrame(frame);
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
    if (importCrosshair(code, 'current_editor').ok) currentRef.current?.load(code, false);
    else {
      reportLegacyImport(code, false);
      legacyRef.current?.querySelector('summary')?.focus();
    }
    trackEvent('crosshair_preset', { player: slug });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Keep the editor still while the mobile account controls and locale load. */}
      <div className="min-h-[129px] bg-gray-900 md:min-h-0 [&_nav]:whitespace-nowrap"><Header /></div>
      <main className="flex-1 py-6 sm:py-10 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Hero */}
          <div className="mb-8">
            <nav className="mb-4 text-sm">
              <Link href="/crosshairs" className="text-gray-400 hover:text-white">Crosshairs</Link>
              <span className="text-gray-600 mx-2">/</span>
              <span className="text-white">Generator</span>
            </nav>
            <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">{zh ? 'CS2 准星生成器' : 'CS2 Crosshair Generator'}</h1>
            <p className="text-gray-400 max-w-2xl min-h-12 sm:min-h-6">
              {zh ? '导入、调整并复制准星。两套编辑器分开保存当前页面的预览。' : 'Preview and copy a CS2 crosshair or inspect a CS:GO preset.'}
            </p>
          </div>

          <CurrentCrosshairEditor ref={currentRef} onLegacy={raw => reportLegacyImport(raw, true)} />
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

          <AdsterraAdSlot slotId="crosshair_generator_after_tool" />

          {/* 职业哥准星预设一键载入 */}
          <section className="bg-gray-800 rounded-xl p-5 mt-8 mb-8" aria-labelledby="pro-presets-heading">
            <h2 id="pro-presets-heading" className="text-lg font-bold text-white mb-2">Pro crosshair presets — one-click load</h2>
            <p className="text-sm text-gray-400 mb-4">
              {zh ? '点击姓名载入对应格式。以下是资料快照或重建值，不能确认选手今天仍在使用。' : 'Select a name to open its compatible editor. These are snapshots or reconstructions. A player’s live settings may differ.'}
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
                onClick={() => { setC({ ...DEFAULT_CROSSHAIR }); setImportValue(''); setImportError(''); setCanMove(false); }}
                className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors text-white"
              >
                Reset legacy preview
              </button>
            </div>
          </section>

          <details id="legacy-inspector" ref={legacyRef} className="mb-8">
          <summary className="mb-4 cursor-pointer text-lg font-semibold text-gray-300">Legacy V1 inspector and historical pro presets</summary>
          <p className="mb-4 text-sm text-amber-200">Historical units and preview only. This section exports historical V1, not a current CS code. Do not copy legacy pixel values one-for-one into the new system.</p>
          <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6 mb-10">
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
                <p className="text-gray-500 text-xs mt-2">Historical V1 output. Use the editor above for current CS exports.</p>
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
                <div className="flex flex-wrap gap-2">
                  <textarea
                    aria-label="Legacy share code or commands"
                    autoCapitalize="off" spellCheck={false}
                    value={importValue}
                    onChange={(e) => { setImportValue(e.target.value); setCanMove(false); setImportError(''); }}
                    placeholder="CSGO-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx"
                    className="min-w-0 flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white font-mono"
                  />
                  <button onClick={handleImport} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors">
                    Load
                  </button>
                </div>
                <p className="mt-2 text-xs text-gray-400">{crosshairImportHint('generator')}</p>
                {canMove && <button type="button" onClick={() => {
                  currentRef.current?.load(importValue, true); setCanMove(false); setImportError('');
                }} className="my-2 rounded bg-sky-700 px-4 py-3 text-white">{zh ? '转入当前编辑器' : 'Load in current editor'}</button>}
                {importError && <p role="status" className="text-red-400 text-xs mt-2">{importError}</p>}
              </div>
            </div>
          </div>

          </details>

          {children}
          <section className="mt-8 rounded-xl border border-blue-500/30 bg-gray-900 p-5">
              <h2 className="text-xl font-bold text-white mb-2">Free crosshair tools</h2>
              <p className="mb-3 text-gray-300">Import, preview, presets and both exports are free. Pro adds training history and progress reports.</p>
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
