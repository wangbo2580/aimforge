'use client';

import { useSyncExternalStore } from 'react';
import { useI18n } from '@/lib/i18n';

const storageKey = 'cs2_ad_consent_v1';
const eventName = 'cs2:ad-consent-changed';
type Choice = 'granted' | 'denied';
let memory: Choice | undefined;

function readChoice() {
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return 'gpc';
  try {
    const value = memory ?? window.localStorage.getItem(storageKey);
    if (value === 'granted' || value === 'denied') return value;
  } catch { /* Storage is optional. */ }
  return 'ask';
}

function subscribe(update: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) {
      memory = undefined;
      update();
    }
  }
  window.addEventListener('storage', sync);
  window.addEventListener(eventName, update);
  return () => {
    window.removeEventListener('storage', sync);
    window.removeEventListener(eventName, update);
  };
}

function choose(value: Choice) {
  memory = value;
  try { localStorage.setItem(storageKey, value); } catch { /* This tab only. */ }
  window.dispatchEvent(new Event(eventName));
}

export function useAdChoice() {
  return useSyncExternalStore(subscribe, readChoice, () => 'pending' as const);
}

export function AdChoice({ settings = false }: { settings?: boolean }) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const choice = useAdChoice();
  if (choice === 'gpc') return settings ? <p>Global Privacy Control · {zh ? '广告已关闭' : 'Ads off'}</p> : null;
  const style = 'min-h-10 rounded-md border border-slate-500 bg-slate-800 px-4 font-semibold text-white hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-blue-300';
  return (
    <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-4 rounded-xl border border-slate-700 bg-slate-900 p-4 text-left text-sm text-slate-200">
      <p className="flex-1 basis-80">
        {zh ? '是否允许 Adsterra 使用 Cookie、IP 和设备信息投放、个性化和衡量横幅广告？拒绝不影响免费训练。' :
          'May Adsterra use cookies, your IP address and device data to serve, personalise and measure banner ads? Training stays free either way.'}
        {' '}<a href="/cookies#ads" className="underline">{zh ? '广告设置' : 'Ad settings'}</a>
        {settings && <strong className="block mt-2" aria-live="polite">{choice === 'granted' ? 'Ads allowed' : choice === 'denied' ? 'Ads declined' : 'No choice saved'}</strong>}
      </p>
      <div className="flex gap-3">
        <button type="button" className={style} onClick={() => choose('granted')}>{zh ? '允许' : 'Allow ads'}</button>
        <button type="button" className={style} onClick={() => choose('denied')}>{zh ? '拒绝' : 'Decline'}</button>
      </div>
    </div>
  );
}
