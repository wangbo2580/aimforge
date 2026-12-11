'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { RangeField, ToolPanel, ToolStat } from '@/components/tools/ToolControls';
import { trackToolComplete, trackToolCopy, trackToolStart } from '@/lib/tool-analytics';
import TrackedLink from '@/components/ui/TrackedLink';
import UpgradeLink from '@/components/upgrade/UpgradeLink';

interface ViewmodelSettings {
  fov: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
}

export interface ViewmodelPreset extends ViewmodelSettings {
  slug: string;
  name: string;
  lastUpdated?: string;
}

const DEFAULT_SETTINGS: ViewmodelSettings = { fov: 68, offsetX: 2.5, offsetY: 0, offsetZ: -1.5 };

export default function ViewmodelGeneratorClient({ presets }: { presets: ViewmodelPreset[] }) {
  const [settings, setSettings] = useState<ViewmodelSettings>(DEFAULT_SETTINGS);
  const [selectedPreset, setSelectedPreset] = useState<string>('custom');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [baseline, setBaseline] = useState<ViewmodelSettings | null>(null);
  const startedRef = useRef(false);

  const commands = [
    'viewmodel_presetpos "0"',
    `viewmodel_fov "${settings.fov}"`,
    `viewmodel_offset_x "${settings.offsetX}"`,
    `viewmodel_offset_y "${settings.offsetY}"`,
    `viewmodel_offset_z "${settings.offsetZ}"`,
  ].join('; ');

  const update = (patch: Partial<ViewmodelSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
    setSelectedPreset('custom');
    if (!startedRef.current) {
      startedRef.current = true;
      trackToolStart('viewmodel-generator', 'command_configuration');
    }
  };

  const loadPreset = (preset: ViewmodelPreset) => {
    setSettings({ fov: preset.fov, offsetX: preset.offsetX, offsetY: preset.offsetY, offsetZ: preset.offsetZ });
    setSelectedPreset(preset.slug);
    if (!startedRef.current) {
      startedRef.current = true;
      trackToolStart('viewmodel-generator', 'pro_database_preset');
    }
  };

  const copyCommands = async () => {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(commands);
      setCopied(true);
      trackToolCopy('viewmodel-generator', 'console_commands');
      trackToolComplete('viewmodel-generator', 'clear');
      window.setTimeout(() => setCopied(false), 1600);
    } catch { setCopied(false); setCopyError(true); }
  };

  const previewX = 55 + (settings.offsetX / 2.5) * 18;
  const previewY = 62 - (settings.offsetZ / 2) * 12;
  const previewScale = 0.84 + ((settings.offsetY + 2) / 4) * 0.24 + ((68 - settings.fov) / 14) * 0.08;

  return (
    <ToolPanel>
      <div className="grid gap-7 lg:grid-cols-[1fr_1.05fr]">
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-white">Configure the viewmodel</h2>
            <p className="mt-2 text-sm leading-6 text-gray-400">Adjust the four supported position values, start from a database preset, then copy one command line into the CS2 console.</p>
          </div>

          <div className="rounded-xl border border-gray-800 bg-gray-950/70 p-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-white">Pro database presets</p>
              <Link href="/pro" className="text-xs text-blue-400 hover:underline">Open profiles</Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button key={preset.slug} onClick={() => loadPreset(preset)} className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${selectedPreset === preset.slug ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                  {preset.name}
                </button>
              ))}
              <button onClick={() => update(DEFAULT_SETTINGS)} className="rounded-lg bg-gray-800 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700">Reset custom</button>
            </div>
            <p className="mt-3 text-[11px] leading-4 text-gray-600">Presets come from this site&apos;s dated player-profile snapshot. They can change; open a profile for its review context.</p>
          </div>

          <div className="space-y-5 rounded-xl border border-gray-800 bg-gray-950/70 p-5">
            <RangeField label="Viewmodel FOV" value={settings.fov} onChange={(value) => update({ fov: value })} min={54} max={68} step={1} valueLabel={`${settings.fov}°`} />
            <RangeField label="Horizontal offset (X)" value={settings.offsetX} onChange={(value) => update({ offsetX: value })} min={-2.5} max={2.5} step={0.1} valueLabel={settings.offsetX.toFixed(1)} />
            <RangeField label="Depth offset (Y)" value={settings.offsetY} onChange={(value) => update({ offsetY: value })} min={-2} max={2} step={0.1} valueLabel={settings.offsetY.toFixed(1)} />
            <RangeField label="Vertical offset (Z)" value={settings.offsetZ} onChange={(value) => update({ offsetZ: value })} min={-2} max={2} step={0.1} valueLabel={settings.offsetZ.toFixed(1)} />
          </div>
          <section className="space-y-3 rounded-xl border border-blue-500/30 p-4">
            <h3 className="font-semibold text-white">Compare visibility without losing setup A</h3>
            <p className="text-sm leading-6 text-gray-400">Set these controls to your existing CS2 values, then save A here. Change one control for B and compare both in the same offline location with the same weapon and resolution. This page cannot read your game settings.</p>
            <div className="flex flex-wrap gap-3">
              <button onClick={()=>setBaseline({...settings})} className="rounded bg-blue-600 px-3 py-2 text-sm text-white">Save current controls as A</button>
              <button disabled={!baseline} onClick={()=>{if(baseline)update(baseline);}} className="rounded bg-gray-800 px-3 py-2 text-sm text-white disabled:opacity-40">Restore A to controls</button>
            </div>
            {baseline&&<p className="text-sm text-blue-200">Saved A: FOV {baseline.fov}, X {baseline.offsetX}, Y {baseline.offsetY}, Z {baseline.offsetZ}. Kept only while this page stays open. Restoring controls does not change CS2 until you copy and run the commands.</p>}
            <p className="text-xs leading-5 text-gray-400">Check whether the weapon blocks a useful angle and whether the placement feels comfortable. A viewmodel comparison does not establish better aim; browser training does not reproduce this viewmodel.</p>
          </section>
        </div>

        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-gray-700 bg-gradient-to-b from-sky-950 via-gray-900 to-gray-950">
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-gray-800 to-gray-950" />
            <div className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 bg-green-400/70" />
            <div className="absolute left-1/2 top-1/2 h-5 w-px -translate-y-1/2 bg-green-400/70" />
            <div
              className="absolute h-32 w-72 origin-bottom-right transition-transform duration-150"
              style={{ left: `${previewX}%`, top: `${previewY}%`, transform: `translate(-45%, -30%) scale(${previewScale})` }}
              aria-label="Illustrative viewmodel preview"
            >
              <svg viewBox="0 0 320 150" className="h-full w-full drop-shadow-2xl" aria-hidden="true">
                <path d="M42 90 L100 66 L205 72 L278 52 L302 60 L270 76 L238 79 L226 98 L176 98 L155 112 L82 112 Z" fill="#475569" stroke="#94a3b8" strokeWidth="3" />
                <path d="M185 98 L223 98 L216 140 L182 140 Z" fill="#334155" stroke="#64748b" strokeWidth="3" />
                <path d="M70 108 C112 102 145 105 178 126 L165 150 L58 150 Z" fill="#9a6b4f" />
                <rect x="106" y="59" width="72" height="16" rx="5" fill="#1e293b" />
                <circle cx="160" cy="67" r="6" fill="#60a5fa" />
              </svg>
            </div>
            <p className="absolute bottom-3 left-3 rounded bg-black/50 px-2 py-1 text-[11px] text-gray-400">Illustrative 2D position preview — verify in CS2</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            <ToolStat label="FOV" value={settings.fov} tone="blue" />
            <ToolStat label="X" value={settings.offsetX.toFixed(1)} tone="purple" />
            <ToolStat label="Y" value={settings.offsetY.toFixed(1)} tone="green" />
            <ToolStat label="Z" value={settings.offsetZ.toFixed(1)} tone="amber" />
          </div>

          <div className="mt-4 rounded-xl border border-gray-700 bg-gray-950 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-white">Generated CS2 commands</p>
              <button onClick={copyCommands} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500">{copied ? 'Copied' : 'Copy'}</button>
            </div>
            <code className="mt-3 block break-words font-mono text-xs leading-6 text-green-400">{commands}</code>
            <p role="status" className="mt-2 text-sm text-amber-200">{copyError ? 'Clipboard access was blocked. Select and copy the command text above instead.' : copied ? 'Copied. Apply and verify these values inside CS2.' : ''}</p>
            <p className="mt-3 text-xs leading-5 text-gray-500">Open the developer console with ~, paste, and press Enter. This output does not run host_writeconfig. Test first and back up your config; deliberately add chosen values to your own autoexec if you want persistence.</p>
          </div>

          <div className="mt-4 rounded-xl border border-blue-500/30 bg-blue-950/40 p-4">
            <p className="text-sm font-semibold text-white">Want more than a one-off copy?</p>
            <p className="mt-1 text-sm leading-6 text-gray-300">After you export this command line, Pro adds saved setups, cross-day result comparison and guided warm-up drills. Current plans and prices are rendered live from the site&apos;s plan contract on the pricing page — nothing is hard-coded here.</p>
            <UpgradeLink href="/pricing" source="viewmodel-generator" placement="export" trigger="pro_value" className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">View Pro plans &amp; pricing</UpgradeLink>
          </div>

          <div className="mt-4 rounded-xl border border-gray-800 bg-gray-950/70 p-4 text-sm text-gray-400">
            <p className="font-semibold text-white">Undo the custom viewmodel</p>
            <p className="mt-1">Paste <code className="text-green-400">viewmodel_presetpos 1</code> to select the first built-in preset. This is not your previous custom setup; use your saved A values to recover that.</p>
          </div>
        </div>
      </div>
      <section className="mt-7 space-y-4 border-t border-gray-700 pt-6">
        <h2 className="text-xl font-bold text-white">After copying: apply, verify, then practice</h2>
        <p className="text-sm leading-6 text-gray-300">Keep your old values before applying changes. Check visibility with a rifle, pistol and grenade in CS2. A copied command is not proof that it loaded, and this browser preview cannot test your in-game viewmodel.</p>
        <div className="grid gap-3 sm:grid-cols-3">{[
          ['/commands/config-troubleshooter', 'Values reset or do not load?', 'Check file loading and later config overrides.'],
          ['/maps/aim-training', 'Check visibility on a practice map', 'Use a fixed weapon and position before judging the change.'],
          ['/maps/workshop-troubleshooting', 'Practice map will not launch?', 'Separate download, launch and map-feature problems.'],
        ].map(([href,title,description]) => <TrackedLink key={href} href={href} eventName="tool_workflow_click" eventParams={{tool_slug:'viewmodel-generator',destination:href}} className="rounded-lg border border-gray-700 p-4 hover:border-blue-400"><h3 className="font-semibold text-blue-300">{title}</h3><p className="mt-2 text-sm text-gray-400">{description}</p></TrackedLink>)}</div>
      </section>
    </ToolPanel>
  );
}
