'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { reportSiteEvent } from '@/lib/site-events';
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

// Render the opt-in only in a reserved placement or on the settings page.
export function AdChoice({ settings = false, consent = false, slotId }: { settings?: boolean; consent?: boolean; slotId?: string }) {
  const zh = useI18n().locale === 'zh';
  const choice = useAdChoice();
  const { adMode, isPro } = useEntitlements();
  const panel = useRef<HTMLDivElement>(null);
  const viewed = useRef(false);
  useEffect(() => {
    const root = panel.current;
    if (!root || settings || typeof IntersectionObserver === 'undefined') return;
    let visible = false;
    function check() {
      if (visible && !document.hidden && !viewed.current) {
        viewed.current = true;
        trackChoice(consent ? 'ad_consent_view' : 'ad_notice_view', { slot_id: slotId });
      }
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
  }, [consent, settings, slotId]);

  function select(value: Choice) {
    choose(value);
    const source = settings ? 'settings' : consent ? 'consent' : 'notice';
    trackChoice('ad_' + source + (value === 'granted' ? '_allow' : '_decline'), { slot_id: slotId });
  }
  if (settings && isPro) return <p>{zh ? 'Pro 已享受全站免广告。' : 'Pro includes ad-free access across the site.'}</p>;
  if (choice === 'gpc' || (settings && adMode === 'off')) {
    return settings ? <p>{zh ? '广告已关闭，浏览器隐私信号或账户状态优先。' : 'Ads off due to privacy signals or account status.'}</p> : null;
  }
  const style = 'min-h-10 rounded-md border border-slate-500 bg-slate-800 px-3 font-semibold text-white hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-blue-300';
  if (consent) return (
    <div ref={panel} data-ad-consent="" className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-left text-sm text-slate-200">
      <p className="flex-1 basis-80">
        {zh ? '允许 广告服务商及其合作方使用 Cookie、IP、设备信息和跨站活动投放并衡量个性化广告？拒绝不影响训练，可随时更改。' : 'Allow our advertising provider and its partners to use cookies, IP, device info and cross-site activity to personalise and measure ads? Declining won’t affect practice. Change your choice anytime.'}
        {' '}<a className="underline" href="/cookies#ads">{zh ? '详情' : 'Details'}</a>
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={style} onClick={() => select('granted')}>{zh ? '允许广告' : 'Allow ads'}</button>
        <button type="button" className={style} onClick={() => select('denied')}>{zh ? '拒绝广告' : 'Decline ads'}</button>
      </div>
    </div>
  );
  if (!settings) return (
    <div ref={panel} className="mx-auto flex max-w-3xl flex-wrap justify-center gap-x-3 text-xs text-gray-400">
      <span>{zh ? '广告服务商及其合作方可用 Cookie、IP、设备信息和跨站活动投放并衡量个性化广告。' : 'Our advertising provider and its partners may use cookies, IP, device info and cross-site activity to personalise and measure ads.'}</span>
      <a className="underline" href="/cookies#ads">{zh ? '详情' : 'Details'}</a>
      <button className="underline" onClick={() => select('denied')}>{zh ? '关闭广告' : 'Opt out of ads'}</button>
    </div>
  );
  return (
    <div ref={panel} role="region" aria-label={zh ? '广告设置' : 'Ad settings'}
      className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-600 bg-slate-900 p-4 text-left text-sm text-slate-200">
      <div className="flex-1 basis-80 space-y-2">
        <p>{zh ? '允许个性化广告后，广告服务商及其合作方可使用 Cookie、IP 地址、设备信息和跨站浏览记录投放及衡量广告。' : 'Allowing personalised ads lets our advertising provider and its partners use cookies, your IP address, device information and cross-site activity to serve and measure ads.'} <a href="/privacy" className="underline">{zh ? '详情' : 'Details'}</a></p>
        <strong className="block" aria-live="polite">{choice === 'granted' ? (zh ? '已允许个性化广告' : 'Personalised ads allowed') : choice === 'denied' ? (zh ? '已关闭广告' : 'Ads declined') : adMode === 'notice' ? (zh ? '默认显示个性化广告，可随时关闭。' : 'Personalised ads are on by default here. You can opt out below.') : (zh ? '未允许个性化广告' : 'Personalised ads are off unless allowed here.')}</strong>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={style} onClick={() => select('granted')}>{zh ? '允许个性化广告' : 'Allow personalised ads'}</button>
        <button type="button" className={style} onClick={() => select('denied')}>{zh ? '关闭广告，拒绝出售或共享' : 'Opt out of ads / Do not sell or share'}</button>
      </div>
    </div>
  );
}
