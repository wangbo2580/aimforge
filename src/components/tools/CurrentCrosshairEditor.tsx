'use client';

import { useEffect, useState } from 'react';
import { crosshairToConVars } from 'csgo-sharecode';
import { CURRENT_CROSSHAIR, readCurrentCrosshair, writeCurrentCrosshair } from '@/lib/current-crosshair';
import CopyButton from '@/components/ui/CopyButton';
import { trackEvent } from '@/lib/analytics';

const styles = ['Dynamic Cross', 'Dynamic Circle', 'Dynamic Cross (Legacy)', 'Static Circle', 'Static Cross', 'Static Cross (Shot Feedback)', 'Dot Only', 'Dynamic Quad', 'Static Square'];

export default function CurrentCrosshairEditor() {
  const [crosshair, setCrosshair] = useState({ ...CURRENT_CROSSHAIR });
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    if (!code) return;
    try {
      // One-time URL import. Do not persist or silently overwrite a saved setup.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCrosshair(readCurrentCrosshair(code));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not read this code.');
    }
  }, []);
  const code = writeCurrentCrosshair(crosshair);
  const color = `#${[crosshair.red, crosshair.green, crosshair.blue].map(x => x.toString(16).padStart(2, '0')).join('')}`;
  const importCode = () => {
    try {
      setCrosshair(readCurrentCrosshair(input));
      setMessage('Imported. Exports use V4; pixel dimensions and reference screen height are retained.');
      trackEvent('crosshair_import', { source: 'current_editor', format_version: 4 });
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not read this code.'); }
  };
  return (
    <section id="current-crosshair" aria-labelledby="current-crosshair-title" className="mb-8 rounded-2xl border border-blue-500/40 bg-gray-900 p-5 sm:p-7">
      <h2 id="current-crosshair-title" className="text-2xl font-bold text-white">Current CS2 editor · V4</h2>
      <p className="mt-2 text-sm text-gray-300">Import V3 or V4, edit pixel settings and export V4. Legacy codes use different units; recover them separately below. Back up your in-game code before applying a new one.</p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <label className="flex-1 text-sm text-gray-300">Current share code
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="CSGO-…" className="mt-1 w-full rounded bg-gray-800 p-3 font-mono" />
        </label>
        <button type="button" onClick={importCode} className="self-end rounded bg-blue-600 px-5 py-3 font-semibold">Import current code</button>
      </div>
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
        {([['length', 'Length (pixels)', 0, 255], ['thickness', 'Thickness (pixels)', 0, 31], ['gap', 'Gap (pixels)', 0, 255], ['alpha', 'Opacity (0–255)', 0, 255], ['screenHeight', 'Reference screen height (pixels)', 1, 65535]] as const).map(([key, label, min, max]) => (
          <label key={key} className="text-sm text-gray-300">{label}
            <input type="number" min={min} max={max} step={1} value={crosshair[key]} onChange={e => {
              const value = e.target.valueAsNumber;
              if (Number.isInteger(value) && value >= min && value <= max) setCrosshair(c => ({ ...c, [key]: value }));
            }} className="mt-1 w-full rounded bg-gray-800 p-2" />
          </label>
        ))}
        {([['centerDotEnabled', 'Center dot'], ['tStyleEnabled', 'T style'], ['followRecoil', 'Follow recoil']] as const).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={crosshair[key]} onChange={e => setCrosshair(c => ({ ...c, [key]: e.target.checked }))} />{label}</label>
        ))}
      </div>
      <p className="mt-4 text-sm text-gray-400">Dimensions refer to the saved screen height. Changing that height does not convert an old code or rescale these fields. Dynamic behavior, weapon spread and final appearance must be checked in CS2.</p>
      <div className="mt-5 rounded-lg bg-gray-950 p-4">
        <p className="mb-2 text-sm text-gray-300">Export V4 · Settings → Crosshair/Scopes → Share or Import</p>
        <code className="block break-all text-cyan-300">{code}</code>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={code} trackingEvent="copy_crosshair" trackingParams={{ source: 'current_editor', format_version: 4 }} />
          <details className="text-sm text-gray-300"><summary className="cursor-pointer p-2">Current console commands</summary><pre className="mt-2 whitespace-pre-wrap break-all">{crosshairToConVars(crosshair)}</pre></details>
        </div>
      </div>
      <p className="mt-4 text-sm text-gray-400">Format support uses <a href="https://github.com/akiver/csgo-sharecode" className="text-blue-400 underline">csgo-sharecode 6.0.0</a>. Codec tests are separate from in-game visual verification.</p>
    </section>
  );
}
