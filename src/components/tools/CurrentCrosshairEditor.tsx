'use client';

import { useEffect, useEffectEvent, useState, useImperativeHandle, type Ref } from 'react';
import { crosshairToConVars } from 'csgo-sharecode';
import { CURRENT_CROSSHAIR, writeCurrentCrosshair } from '@/lib/current-crosshair';
import { crosshairImportEventParams, crosshairImportHint, importCrosshair } from '@/lib/crosshair-import';
import { useI18n } from '@/lib/i18n';
import CopyButton from '@/components/ui/CopyButton';
import { trackEvent } from '@/lib/analytics';
import CurrentCrosshairPreview from '@/components/ui/CurrentCrosshairPreview';

const styles = ['Dynamic Cross', 'Dynamic Circle', 'Dynamic Cross (Legacy)', 'Static Circle', 'Static Cross', 'Static Cross (Shot Feedback)', 'Dot Only', 'Dynamic Quad', 'Static Square', 'Static Quad'];

export type CurrentEditor = { load: (code: string, track: boolean) => void };

export default function CurrentCrosshairEditor({ ref, onLegacy }: {
  ref: Ref<CurrentEditor>;
  onLegacy: (raw: string) => void;
}) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const [canMove, setCanMove] = useState(false);
  const [crosshair, setCrosshair] = useState({ ...CURRENT_CROSSHAIR });
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const reportImport = (raw: string, track: boolean) => {
    const result = importCrosshair(raw, 'current_editor');
    setCanMove(false);
    const params = { source: 'current_editor' as const, ...crosshairImportEventParams(result) };
    if (result.ok && result.entry === 'current_editor') {
      setCrosshair(result.crosshair);
      setMessage(zh ? '已载入当前编辑器。请核对参数，导出使用 CS 格式。' : 'Loaded in the current editor. Check the preview and export the CS code below.');
      if (track) trackEvent('crosshair_import', params);
      return;
    }
    if (!result.ok && result.reason === 'version_unsupported' && importCrosshair(raw, 'generator').ok) {
      if (!track) return;
      setCanMove(true);
      setMessage(zh ? '已识别旧版参数。转入会替换旧版预览，当前编辑保持不变。' : 'Legacy settings found. Loading replaces the legacy preview and keeps this setup.');
    } else setMessage(result.ok ? 'Could not read this code.' : result.message);
    // Deep links are shared across both editors. Only a button import is a user attempt.
    if (track) trackEvent('crosshair_import_failed', params);
  };
  useImperativeHandle(ref, () => ({
    load(raw, track) {
      setInput(raw);
      reportImport(raw, track);
      document.getElementById('current-crosshair-title')?.focus();
    },
  }));
  // Changing display language must not reapply a deep link over later edits.
  const loadLink = useEffectEvent((raw: string) => reportImport(raw, false));
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    if (!code) return;
    const frame = requestAnimationFrame(() => loadLink(code));
    return () => cancelAnimationFrame(frame);
  }, []);
  const code = writeCurrentCrosshair(crosshair);
  const color = `#${[crosshair.red, crosshair.green, crosshair.blue].map(x => x.toString(16).padStart(2, '0')).join('')}`;
  const importCode = () => reportImport(input, true);
  return (
    <section id="current-crosshair" aria-labelledby="current-crosshair-title" className="mb-8 rounded-2xl border border-blue-500/40 bg-gray-900 p-5 sm:p-7">
      <h2 tabIndex={-1} id="current-crosshair-title" className="text-2xl font-bold text-white">Current CS2 editor · CS format</h2>
      <p className="mt-2 min-h-16 sm:min-h-10 text-sm text-gray-300">{zh ? '先备份游戏中的原码。这里可读取 CS、旧版 V3/V4 和参数命令，V1 可转入下方检查器。' : 'Save your original first. Paste a CS code, CSGO- code or commands. Open older V1 setups separately below.'}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="min-w-0 flex-1 text-sm text-gray-300">{zh ? '分享码或准星命令' : 'Current share code or commands'}
          <textarea rows={2} value={input} spellCheck={false} autoCapitalize="off" onChange={e => { setInput(e.target.value); setCanMove(false); setMessage(''); }} placeholder="CS… / CSGO-… / cl_crosshair_length 8" className="mt-1 block w-full rounded bg-gray-800 p-3 font-mono" />
        </label>
        <button type="button" onClick={importCode} className="self-end rounded bg-blue-600 px-5 py-3 font-semibold">{zh ? '导入准星' : 'Import current code'}</button>
      </div>
      <p className="mt-2 min-h-16 sm:min-h-8 text-xs text-gray-400">{zh ? '请保留字母大小写。命令会从默认值建立一套配置，未指定的字段不会沿用上次设置。' : crosshairImportHint('current_editor')}</p>
      <p role="status" className="mt-2 text-sm text-amber-200">{message}</p>
      {canMove && <button type="button" onClick={() => {
        onLegacy(input); setCanMove(false);
        setMessage(zh ? '已载入旧版检查器。' : 'Loaded in the legacy inspector.');
      }} className="mt-2 rounded bg-sky-700 px-4 py-3 text-white">{zh ? '转入旧版检查器' : 'Load in legacy inspector'}</button>}
      <div className="mt-4 flex flex-wrap gap-4"><CurrentCrosshairPreview crosshair={crosshair}/><CurrentCrosshairPreview crosshair={crosshair} background="#c9c5b8"/><p className="max-w-sm text-xs text-gray-400">Enlarged static schematics on two backgrounds—not in-game scale, dynamic spread or recoil simulation. Compare at your playing resolution in CS2.</p></div>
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
