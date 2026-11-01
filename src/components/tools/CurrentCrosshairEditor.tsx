'use client';

import { useEffect, useState } from 'react';
import { crosshairToConVars } from 'csgo-sharecode';
import { CURRENT_CROSSHAIR, writeCurrentCrosshair } from '@/lib/current-crosshair';
import { crosshairImportEventParams, crosshairImportHint, importCrosshair } from '@/lib/crosshair-import';
import CopyButton from '@/components/ui/CopyButton';
import { trackEvent } from '@/lib/analytics';
import CurrentCrosshairPreview from '@/components/ui/CurrentCrosshairPreview';

const styles = ['Dynamic Cross', 'Dynamic Circle', 'Dynamic Cross (Legacy)', 'Static Circle', 'Static Cross', 'Static Cross (Shot Feedback)', 'Dot Only', 'Dynamic Quad', 'Static Square', 'Static Quad'];

export default function CurrentCrosshairEditor() {
  const [crosshair, setCrosshair] = useState({ ...CURRENT_CROSSHAIR });
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const reportImport = (raw: string, track: boolean) => {
    const result = importCrosshair(raw, 'current_editor');
    const params = { source: 'current_editor' as const, ...crosshairImportEventParams(result) };
    if (result.ok && result.entry === 'current_editor') {
      setCrosshair(result.crosshair);
      setMessage('Imported. Export uses the current CS format. Legacy V3/V4 pixel settings are retained; new outline/scope fields start with defaults. Check the result in CS2.');
      if (track) trackEvent('crosshair_import', params);
      return;
    }
    setMessage(result.ok ? 'Could not read this code.' : result.message);
    // Deep links are shared across both editors. Only a button import is a user attempt.
    if (track) trackEvent('crosshair_import_failed', params);
  };
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    if (!code) return;
    // One-time URL import. Do not persist or silently overwrite a saved setup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reportImport(code, false);
  }, []);
  const code = writeCurrentCrosshair(crosshair);
  const color = `#${[crosshair.red, crosshair.green, crosshair.blue].map(x => x.toString(16).padStart(2, '0')).join('')}`;
  const importCode = () => reportImport(input, true);
  return (
    <section id="current-crosshair" aria-labelledby="current-crosshair-title" className="mb-8 rounded-2xl border border-blue-500/40 bg-gray-900 p-5 sm:p-7">
      <h2 id="current-crosshair-title" className="text-2xl font-bold text-white">Current CS2 editor · CS format</h2>
      <p className="mt-2 text-sm text-gray-300">Import a current CS code or migrate legacy V3/V4 pixel settings. Exports use cs2-v1, introduced September 30. Older V1 presets remain historical references below. Back up your in-game code first.</p>
      <div className="mt-4 flex flex-wrap gap-4"><CurrentCrosshairPreview crosshair={crosshair}/><CurrentCrosshairPreview crosshair={crosshair} background="#c9c5b8"/><p className="max-w-sm text-xs text-gray-400">Enlarged static schematics on two backgrounds—not in-game scale, dynamic spread or recoil simulation. Compare at your playing resolution in CS2.</p></div>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <label className="flex-1 text-sm text-gray-300">Current share code
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="CS… (current), CSGO-… (legacy), or cl_crosshair_length" className="mt-1 w-full rounded bg-gray-800 p-3 font-mono" />
        </label>
        <button type="button" onClick={importCode} className="self-end rounded bg-blue-600 px-5 py-3 font-semibold">Import current code</button>
      </div>
      <p className="mt-2 text-xs text-gray-400">{crosshairImportHint('current_editor')}</p>
      <p role="status" className="mt-2 text-sm text-amber-200">{message}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm text-gray-300">Style
          <select value={crosshair.style} onChange={e => setCrosshair(c => ({ ...c, style: Number(e.target.value) }))} className="mt-1 w-full rounded bg-gray-800 p-2">
            {styles.map((s, i) => <option key={s} value={i}>{s}</option>)}
          </select>
        </label>
        <label className="text-sm text-gray-300">Outline
          <select value={crosshair.outlineMode} onChange={e => setCrosshair(c => ({ ...c, outlineMode: Number(e.target.value) }))} className="mt-1 w-full rounded bg-gray-800 p-2">
            {['None', 'Full', 'Half'].map((s, i) => <option key={s} value={i}>{s}</option>)}
          </select>
        </label>
        <label className="text-sm text-gray-300">Color
          <input type="color" value={color} className="mt-1 block h-10 w-full" onChange={e => {
            const rgb = e.target.value;
            setCrosshair(c => ({ ...c, red: parseInt(rgb.slice(1, 3), 16), green: parseInt(rgb.slice(3, 5), 16), blue: parseInt(rgb.slice(5, 7), 16) }));
          }} />
        </label>
        {([['length', 'Length (pixels)', 0, 255], ['thickness', 'Thickness (pixels)', 0, 32], ['gap', 'Gap (pixels)', -3840, 3840], ['alpha', 'Opacity (0–255)', 0, 255], ['screenHeight', 'Reference screen height (pixels)', 240, 65535], ['outlineRed','Outline red',0,255],['outlineGreen','Outline green',0,255],['outlineBlue','Outline blue',0,255],['outlineAlpha','Outline opacity',0,255]] as const).map(([key, label, min, max]) => (
          <label key={key} className="text-sm text-gray-300">{label}
            <input type="number" min={min} max={max} step={1} value={crosshair[key]} onChange={e => {
              const value = e.target.valueAsNumber;
              if (Number.isInteger(value) && value >= min && value <= max) setCrosshair(c => ({ ...c, [key]: value }));
            }} className="mt-1 w-full rounded bg-gray-800 p-2" />
          </label>
        ))}
        <label className="text-sm text-gray-300">Scope dot scale<input type="number" min={0.1} max={2} step={0.01} value={crosshair.scopeDotScale} onChange={e=>{const v=e.target.valueAsNumber;if(Number.isFinite(v)&&v>=0.1&&v<=2)setCrosshair(c=>({...c,scopeDotScale:Math.round(v*100)/100}));}} className="mt-1 w-full rounded bg-gray-800 p-2"/></label>
        <label className="flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={crosshair.scopeDotUseCrosshairColor} onChange={e=>setCrosshair(c=>({...c,scopeDotUseCrosshairColor:e.target.checked}))}/>Use crosshair color for scope dot</label>
        {([['centerDotEnabled', 'Center dot'], ['tStyleEnabled', 'T style'], ['followRecoil', 'Follow recoil']] as const).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={crosshair[key]} onChange={e => setCrosshair(c => ({ ...c, [key]: e.target.checked }))} />{label}</label>
        ))}
      </div>
      <p className="mt-4 text-sm text-gray-400">Dimensions refer to the saved screen height. Changing that height does not convert an old code or rescale these fields. Dynamic behavior, weapon spread and final appearance must be checked in CS2.</p>
      <div className="mt-5 rounded-lg bg-gray-950 p-4">
        <p className="mb-2 text-sm text-gray-300">Export current CS code · Settings → Crosshair/Scopes → Share or Import</p>
        <code className="block break-all text-cyan-300">{code}</code>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={code} trackingEvent="copy_crosshair" trackingParams={{ source: 'current_editor', format_version: 'cs2-v1' }} />
          <details className="text-sm text-gray-300"><summary className="cursor-pointer p-2">Current console commands</summary><pre className="mt-2 whitespace-pre-wrap break-all">{crosshairToConVars(crosshair)}</pre></details>
        </div>
      </div>
      <p className="mt-4 text-sm text-gray-400">Format support uses <a href="https://github.com/akiver/csgo-sharecode" className="text-blue-400 underline">csgo-sharecode 7.0.1</a>, reviewed October 9, 2026. Codec tests are separate from in-game visual verification.</p>
    </section>
  );
}
