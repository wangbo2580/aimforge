'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { reportSiteEvent } from '@/lib/site-events';
import { createPortal } from 'react-dom';
import { useEntitlements } from '@/lib/entitlements/context';
import { useI18n } from '@/lib/i18n';

const storageKey = 'cs2_ad_consent_v1';
const eventName = 'cs2:ad-consent-changed';
type Choice = 'granted' | 'denied';
let memory: Choice | undefined;

function readChoice() {
  if (navigator.doNotTrack === '1' || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return 'gpc';
  try {
    const value = memory ?? window.localStorage.getItem(storageKey);
    if (value === 'granted' || value === 'denied') return value;
    if (value !== null) return 'unavailable';
  } catch { return 'unavailable'; }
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
  window.addEventListener('pageshow', syncPage);
  function syncPage() {
    try { if (localStorage.getItem(storageKey) === 'denied') memory = 'denied'; } catch { /* Tab only. */ }
    update();
  }
  window.addEventListener(eventName, update);
  return () => {
    window.removeEventListener('storage', sync);
    window.removeEventListener('pageshow', syncPage);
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

function trackChoice(event: string, props: { slot_id?: string }) {
  try {
    reportSiteEvent(event, { slot_id: props.slot_id ?? 'settings' });
  } catch { /* A blocked counter must never affect the choice. */ }
}

type ChoiceProps = { settings?: boolean; slotId?: string; notice?: boolean };
let dismissed = false;

export function AdChoice({ settings = false, slotId, notice = false }: ChoiceProps) {
  const zh = useI18n().locale === 'zh';
  const choice = useAdChoice();
  const { adMode, isPro } = useEntitlements();
  const mode = settings ? 'settings' : notice ? 'notice' : 'prompt';
  const panel = useRef<HTMLDivElement>(null);
  const viewed = useRef(false);
  const [floating, setFloating] = useState(false);
  useEffect(() => {
    if (!settings && !notice && !dismissed && !location.pathname.startsWith('/play')
      && window.matchMedia?.('(min-width: 1024px) and (min-height: 640px)').matches) {
      const id = window.requestAnimationFrame(() => setFloating(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, [settings, notice]);

  useEffect(() => {
    const root = panel.current;
    if (!root || settings || typeof IntersectionObserver === 'undefined') return;
    let visible = false;

    function check() {

      if (!visible || document.hidden) return;
      if (!viewed.current) {
        viewed.current = true;
        trackChoice('ad_' + mode + '_view', { slot_id: slotId });
      }
      // A notice is never a saved grant. Wait until it is actually on screen.
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      check();
    }, { threshold: 0.01 });
    observer.observe(root);
    document.addEventListener('visibilitychange', check);
    return () => {
      observer.disconnect();

      document.removeEventListener('visibilitychange', check);
    };
  }, [settings, floating, mode, slotId]);

  function select(value: Choice) {
    choose(value);
    trackChoice('ad_' + mode + (value === 'granted' ? '_allow' : '_decline'), { slot_id: slotId });
  }
  if (choice === 'gpc' || (settings && adMode === 'off' && !isPro)) {
    return settings ? <p>{zh ? '广告已关闭，浏览器隐私信号或账户状态优先。' : 'Ads off due to privacy signals or account status.'}</p> : null;
  }
  const style = 'min-h-10 rounded-md border border-slate-500 bg-slate-800 px-3 font-semibold text-white hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-blue-300';
  if (notice) return (
    <div ref={panel} className="mx-auto flex max-w-3xl flex-wrap justify-center gap-x-3 text-xs text-gray-400">
      <span>{zh ? '广告合作方使用 Cookie 投放个性化广告。' : 'Our ad partners use cookies for personalised ads.'}</span>
      <a className="underline" href="/cookies#ads">{zh ? '详情' : 'Details'}</a>
      <button className="underline" onClick={() => select('denied')}>{zh ? '关闭广告' : 'Opt out of ads'}</button>
    </div>
  );
  const card = (
    <div ref={panel} role="region" aria-label="Ad choices"
      className={`flex flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-600 bg-slate-900 p-4 text-left text-sm text-slate-200 ${floating ? 'fixed bottom-4 left-4 z-30 w-[min(48rem,calc(100vw-2rem))] shadow-lg' : 'mx-auto max-w-4xl'}`}>
      <p className="flex-1 basis-80">
        <strong>{(zh ? '允许个性化广告，支持免费训练？' : 'Allow personalised ads to support free training?')}</strong>{' '}
        {zh ? '广告合作方可能使用 Cookie、IP 地址、设备信息及跨站浏览记录来投放广告并衡量广告效果。' :
          'Our ad partners may use cookies, your IP address, device data and cross-site activity to serve and measure ads.'}
        {' '}<a href={settings ? '/privacy' : '/cookies#ads'} className="underline">{zh ? '详情' : 'Details'}</a>
        {settings && <strong className="mt-2 block" aria-live="polite">{choice === 'granted' ? 'Ads allowed' : choice === 'denied' ? 'Ads declined' : 'No choice saved'}</strong>}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={style} onClick={() => select('granted')}>{zh ? '允许' : 'Allow ads'}</button>
        <button type="button" className={style} onClick={() => select('denied')}>{settings ? (zh ? '关闭广告，拒绝出售或共享' : 'Opt out of ads / Do not sell or share') : (zh ? '拒绝' : 'Decline')}</button>
        {floating && <button type="button" className="min-h-10 px-2 underline" onClick={() => {
          dismissed = true;
          setFloating(false);
          trackChoice('ad_prompt_dismiss', { slot_id: slotId });
        }}>{zh ? '稍后' : 'Later'}</button>}
      </div>
    </div>
  );
  return floating ? createPortal(card, document.body) : card;
}
