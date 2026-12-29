'use client';

import { useEffect } from 'react';
import { reportSiteEvent } from '@/lib/site-events';

const key = 'cs2_guide_trial_v1';
const url = 'https://bauval.org/14/902f5bb16e797e6242f653c19ea8d4b7';

// Only mounted on eligible, signed-out guide detail pages. No persistent ID.
export default function GuideTrial() {
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
    if (!desktop.matches) return;
    try {
      if (sessionStorage.getItem(key) === null) {
        sessionStorage.setItem(key, Math.random() < 0.10 ? 'selected' : 'control');
      }
      if (sessionStorage.getItem(key) !== 'selected') return;
    } catch { return; }

    let tag: HTMLScriptElement | undefined;
    let timer: number | undefined;
    let engaged = false;
    function signal(name: string) {
      try { reportSiteEvent(name, { slot_id: 'guide_trial', ad_format: 'social_bar' }); }
      catch { /* Optional diagnostics. */ }
    }
    function check() {
      if (tag || !engaged || !desktop.matches || document.hidden || !navigator.onLine ||
          document.fullscreenElement || document.pointerLockElement ||
          document.activeElement?.matches('input,textarea,select,[contenteditable]')) return;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      if (distance <= 0 || window.scrollY < distance / 4) return;
      try {
        if (sessionStorage.getItem(key) !== 'selected') return;
        sessionStorage.setItem(key, 'requested');
      } catch { return; }
      tag = document.createElement('script');
      tag.setAttribute('data-cfasync', 'false');
      tag.src = url;
      tag.onload = () => signal('ad_social_loaded');
      tag.onerror = () => signal('ad_social_error');
      try {
        document.body.appendChild(tag);
        signal('ad_social_request');
      } catch { signal('ad_social_error'); }
    }
    function restart() {
      window.clearTimeout(timer);
      engaged = false;
      if (document.hidden || tag) return;
      timer = window.setTimeout(() => { engaged = true; check(); }, 15000);
    }
    restart();
    document.addEventListener('visibilitychange', restart);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('online', check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', restart);
      window.removeEventListener('scroll', check);
      window.removeEventListener('online', check);
      if (tag) {
        tag.onload = tag.onerror = null;
        tag.remove();
        // Discard any third-party nodes and handlers on in-place opt-out.
        if (location.pathname.startsWith('/guides/')) window.location.reload();
      }
    };
  }, []);
  return null;
}
