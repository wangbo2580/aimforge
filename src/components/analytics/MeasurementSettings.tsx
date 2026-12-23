'use client';

import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { useEntitlements } from '@/lib/entitlements/context';
import { useI18n } from '@/lib/i18n';

import { privacySignal } from '@/lib/measurement';

const key = 'cs2_measurement_v1';
const replayKey = 'cs2_replay_v1';
const changed = 'cs2:measurement';
type Choice = 'yes' | 'no';
const memory = new Map<string, Choice>();
function preference(name: string) {
  try {
    const value = memory.get(name) ?? localStorage.getItem(name);
    return value === 'yes' || value === 'no' ? value : null;
  } catch { return memory.get(name) ?? null; }
}
function subscribe(refresh: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === key || event.key === replayKey || event.key === null) {
      memory.clear();
      refresh();
    }
  }
  window.addEventListener(changed, refresh);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener(changed, refresh);
    window.removeEventListener('storage', sync);
  };
}
function choose(name: string, value: Choice) {
  memory.set(name, value);
  try { localStorage.setItem(name, value); } catch { /* This tab only. */ }
  window.dispatchEvent(new Event(changed));
}
export function useMeasurement() {
  const { loaded, measurementMode } = useEntitlements();
  const choice = useSyncExternalStore(subscribe, () => preference(key), () => null);
  const replay = useSyncExternalStore(subscribe, () => preference(replayKey), () => null);
  const blocked = useSyncExternalStore(subscribe, privacySignal, () => false) || measurementMode === 'off';
  const ask = measurementMode !== 'automatic';
  return {
    loaded, ask, choice, blocked,
    enabled: loaded && !blocked && (choice === 'yes' || (!ask && choice !== 'no')),
    recording: loaded && !blocked && replay === 'yes',
  };
}

export function MeasurementSettings({ inline = false, footer = false }: { inline?: boolean; footer?: boolean }) {
  const path = usePathname();
  const { loaded, ask, choice, enabled, blocked, recording } = useMeasurement();
  const zh = useI18n().locale === 'zh';
  if (footer && (path.startsWith('/play/') || path === '/cookies')) return null;
  if (!loaded || (inline && (blocked || !ask || choice))) return null;
  if (blocked) return <p>{zh ? '已按浏览器的隐私设置关闭统计和录屏。' : 'Your privacy preferences disable analytics and recording.'}</p>;
  const button = 'min-h-10 rounded-md border border-slate-500 bg-slate-800 px-3 text-white hover:bg-slate-700';
  function control(name: string, text: string, enabledNow: boolean, label: string) {
    return <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-3 border-t border-slate-700 p-4 text-sm text-slate-200">
      <p className="flex-1 basis-72">{text}
        {!inline && <strong className="block" aria-live="polite">{enabledNow ? (zh ? '已开启' : 'On') : (zh ? '已关闭' : 'Off')}</strong>}
      </p>
      <button type="button" className={button} onClick={() => choose(name, 'yes')}>{zh ? '允许' : 'Allow '}{label}</button>
      <button type="button" className={button} onClick={() => choose(name, 'no')}>{zh ? '拒绝' : 'Decline '}{label}</button>
    </div>;
  }
  return <>
    {control(key, zh ? '允许 Google Analytics 使用 Cookie 统计访问和工具使用情况？' :
      'Allow Google Analytics cookies to measure visits and tool usage?', enabled, zh ? '统计' : 'analytics')}
    {!inline && control(replayKey, zh ? '允许 Microsoft Clarity 录制你在公开页面的操作？' :
      'Allow Microsoft Clarity to record interactions on public pages?', recording, zh ? '录屏' : 'recording')}
  </>;
}
