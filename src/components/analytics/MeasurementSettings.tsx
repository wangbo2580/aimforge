'use client';

import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { useEntitlements } from '@/lib/entitlements/context';
import { useI18n } from '@/lib/i18n';

const key = 'cs2_measurement_v1';
const changed = 'cs2:measurement';
type Choice = 'yes' | 'no';
let sessionChoice: Choice | undefined;
function preference() {
  try {
    const value = sessionChoice ?? localStorage.getItem(key);
    return value === 'yes' || value === 'no' ? value : null;
  } catch { return sessionChoice ?? null; }
}
function subscribe(refresh: () => void) {
  function sync(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    sessionChoice = undefined;
    refresh();
  }
  window.addEventListener(changed, refresh);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener(changed, refresh);
    window.removeEventListener('storage', sync);
  };
}
function choose(value: Choice) {
  sessionChoice = value;
  try { localStorage.setItem(key, value); } catch { /* Applies within this tab. */ }
  window.dispatchEvent(new Event(changed));
}
export function useMeasurement() {
  const { loaded, measurementMode } = useEntitlements();
  const choice = useSyncExternalStore(subscribe, preference, () => null);
  const ask = measurementMode !== 'automatic';
  return { loaded, ask, choice, enabled: loaded && (choice === 'yes' || (!ask && choice !== 'no')) };
}

export function MeasurementSettings({ inline = false, footer = false }: { inline?: boolean; footer?: boolean }) {
  const path = usePathname();

  const { loaded, ask, choice, enabled } = useMeasurement();
  const zh = useI18n().locale === 'zh';
  if (footer && (path.startsWith('/play/') || path === '/cookies')) return null;
  if (!loaded || (inline && (!ask || choice))) return null;
  const button = 'min-h-10 rounded-md border border-slate-500 px-3 text-white hover:bg-slate-700';
  return <div className={`flex w-full flex-wrap items-center gap-3 border-t border-slate-700 pt-3 text-sm text-slate-200 ${footer ? 'mx-auto max-w-5xl px-4 pb-3' : ''}`}>
    <p className="flex-1 basis-72">{zh ? '允许 Google Analytics 使用 Cookie 分析访问、Clarity 录制操作以改进训练？' :
      'Allow Google Analytics cookies and Clarity session recordings to help improve training?'}
      {!inline && <strong className="block" aria-live="polite">{enabled ? 'Analytics on' : 'Analytics off'}</strong>}
    </p>
    <button type="button" className={button} onClick={() => choose('yes')}>{zh ? '允许统计' : 'Allow analytics'}</button>
    <button type="button" className={button} onClick={() => choose('no')}>{zh ? '拒绝统计' : 'Decline analytics'}</button>
  </div>;
}
