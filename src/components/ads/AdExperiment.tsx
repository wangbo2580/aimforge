'use client';

import { useEffect, useRef, useState } from 'react';
import { reportSiteEvent } from '@/lib/site-events';
import { AdChoice } from './AdChoice';

const desktop = '(min-width: 1024px) and (hover: hover) and (pointer: fine)';
const displayKey = 'cs2_display_v1';
const socialKey = 'cs2_social_v2';
const banner = { key: '990c69b703b175d4e350f1db4e92eb59', format: 'iframe', height: 90, width: 728, params: {} };
const socialUrl = 'https://bauval.org/14/902f5bb16e797e6242f653c19ea8d4b7';
type Kind = 'leaderboard' | 'social';
type Delivery = 'notice' | 'consent';
type Detail = { id: string; delivery: Delivery };

export function trialPage(path: string, id: string) {
  return path === '/' || path === '/guides' || path.startsWith('/guides/') ||
    path.startsWith('/tools/') || id === 'training_result' || id === 'warmup_summary';
}

// A tab holds only cohort labels. Never draw again after a provider failure.
function select(key: string, fraction: number) {
  try {
    if (sessionStorage.getItem(key) === null) {
      sessionStorage.setItem(key, Math.random() < fraction ? 'selected' : 'control');
    }
    return sessionStorage.getItem(key) === 'selected';
  } catch { return false; }
}

function signal(kind: Kind, detail: Detail, name: string, reason?: string) {
  const social = kind === 'social';
  try {
    reportSiteEvent(name, {
      slot_id: detail.id, delivery_mode: detail.delivery, device_format: 'desktop',
      tag_version: social ? 'social_31094134' : 'leaderboard_29592176',
      ad_format: social ? 'social_bar' : '728x90', reason,
    });
  } catch { /* Optional diagnostics. */ }
}

// Run the publisher's synchronous tags in a disposable document. No access to
// the game, session storage, global atOptions, top navigation or mouse lock.
// Only fixed publisher URLs and constants are interpolated, never page data.
function adDocument(kind: Kind) {
  const display = kind === 'leaderboard';
  const url = display ? 'https://bauval.org/22/' + banner.key : socialUrl;
  return [
    '<!doctype html><html><body style="margin:0">',
    '<script>',
    display ? 'window.atOptions=' + JSON.stringify(banner) + ';' : '',
    'const sendAdPhase=phase=>parent.postMessage({cs2AdPhase:phase},"*");',
    'const watchAd=new MutationObserver(()=>{',
    'for(const node of document.querySelectorAll("iframe,img,video,canvas,a[href]")){',
    'if(node.tagName==="IFRAME"&&!(node.srcdoc||node.src&&node.src!=="about:blank"))continue;',
    'const r=node.getBoundingClientRect();',
    'if(r.width>=40&&r.height>=16&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight){',
    'watchAd.disconnect();sendAdPhase("content");break;}}});',
    'watchAd.observe(document.body,{attributes:true,subtree:true,childList:true});',
    '</script>',
    '<script data-cfasync="false" src="' + url + '" onload="sendAdPhase(\'loaded\')" onerror="sendAdPhase(\'error\')"></script>',
    '</body></html>',
  ].join('');
}

function IsolatedUnit({ kind, detail, onEmpty }: {
  kind: Kind; detail: Detail; onEmpty: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [initial] = useState(() => ({ detail, onEmpty }));
  useEffect(() => {
    const root = host.current!;
    const social = kind === 'social';
    const report = (phase: string, reason?: string) =>
      signal(kind, initial.detail, (social ? 'ad_social_' : 'ad_leaderboard_') + phase, reason);
    let frame: HTMLIFrameElement | undefined;
    let done = false;
    let loaded = false;
    let timeout: number | undefined;
    let visibleTimer: number | undefined;
    let observer: IntersectionObserver | undefined;
    let inView = false;
    function update() {
      window.clearTimeout(visibleTimer);
      if (!inView || document.hidden) return;
      visibleTimer = window.setTimeout(() => {
        if (!document.hidden && frame?.isConnected && inView) {
          report('visible');
          observer?.disconnect();
          document.removeEventListener('visibilitychange', update);
        }
      }, 1000);
    }
    function empty(reason: string) {
      if (done) return;
      done = true;
      window.clearTimeout(timeout);
      frame?.remove();
      report('error', reason);
      initial.onEmpty();
    }
    function message(event: MessageEvent) {
      if (!frame || event.source !== frame.contentWindow || event.origin !== 'null' || done) return;
      const phase = event.data?.cs2AdPhase;
      if (phase === 'error') empty('script_error');
      if (phase === 'loaded' && !loaded) {
        loaded = true;
        report('loaded');
        window.clearTimeout(timeout);
        timeout = window.setTimeout(() => empty('no_content'), social ? 15000 : 4000);
      }
      if (phase !== 'content') return;
      done = true;
      window.clearTimeout(timeout);
      report('content');
      if (typeof IntersectionObserver !== 'function') return;
      observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        update();
      }, { threshold: 0.5 });
      document.addEventListener('visibilitychange', update);
      observer.observe(frame);
    }
    function start() {
      if (frame || done || document.hidden || !navigator.onLine ||
          document.fullscreenElement || document.pointerLockElement) return;
      if (social) {
        try {
          if (sessionStorage.getItem(socialKey) !== 'selected') return;
          sessionStorage.setItem(socialKey, 'requested');
        } catch { return; }
      }
      frame = document.createElement('iframe');
      frame.title = 'Advertisement';
      frame.width = social ? '100%' : '728';
      frame.height = social ? '280' : '90';
      frame.style.display = 'block';
      frame.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
      frame.srcdoc = adDocument(kind);
      timeout = window.setTimeout(() => empty('script_timeout'), 10000);
      try {
        root.appendChild(frame);
        report('request');
      } catch { empty('insert_error'); }
    }
    window.addEventListener('message', message);
    window.addEventListener('online', start);
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      window.removeEventListener('message', message);
      window.removeEventListener('online', start);
      document.removeEventListener('visibilitychange', start);
      document.removeEventListener('visibilitychange', update);
      window.clearTimeout(timeout);
      window.clearTimeout(visibleTimer);
      observer?.disconnect();
      if (frame && !done) report('aborted');
      frame?.remove();
    };
  }, [kind, initial]);
  return <div ref={host} className="mx-auto" style={{ maxWidth: kind === 'social' ? 480 : 728 }} />;
}

export function DisplayTrial({ id, delivery, width, eligible, children }: Detail & {
  width: number; eligible: boolean; children: (arm: string) => React.ReactNode;
}) {
  const [arm, setArm] = useState(() => {
    if (!eligible || width < 728 || !window.matchMedia(desktop).matches) return 'outside';
    if (select(displayKey, 0.5)) return 'leaderboard';
    try { return sessionStorage.getItem(displayKey) === 'control' ? 'native' : 'outside'; }
    catch { return 'outside'; }
  });
  const [detail] = useState({ id, delivery });
  // A collapsed slot cannot re-request the test tag when it grows again.
  if (arm === 'leaderboard' && width < 728) setArm('narrow');
  if (arm !== 'leaderboard') return children(arm);
  return <aside aria-label="Advertisement" data-ad-slot={id} className="my-6 text-center sm:my-8">
    <AdChoice slotId={id} />
    <div className="my-2 text-[11px] uppercase tracking-wide text-gray-400">Advertisement</div>
    {width >= 728 && <IsolatedUnit kind="leaderboard" detail={detail} onEmpty={() => {
      try { sessionStorage.setItem(displayKey, 'failed'); } catch { /* Storage changed. */ }
      setArm('fallback');
    }} />}
  </aside>;
}

export function SocialTrial({ id, delivery }: Detail) {
  const anchor = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(desktop);
    if (!media.matches || !select(socialKey, 0.30) || typeof IntersectionObserver !== 'function') return;
    let engaged = false;
    let seen = false;
    let started = false;
    let timer: number | undefined;
    function check() {
      if (!media.matches || document.fullscreenElement || document.pointerLockElement) {
        setShow(false);
        return;
      }
      if (started || !engaged || !seen || document.hidden || !navigator.onLine ||
          document.activeElement?.matches('input,textarea,select,[contenteditable]')) return;
      started = true;
      setShow(true);
    }
    function restart() {
      window.clearTimeout(timer);
      engaged = false;
      if (document.hidden || started) return;
      timer = window.setTimeout(() => { engaged = true; check(); }, 15000);
    }
    const observer = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      check();
    });
    observer.observe(anchor.current!);
    restart();
    media.addEventListener('change', check);
    document.addEventListener('visibilitychange', restart);
    document.addEventListener('focusin', check);
    document.addEventListener('focusout', check);
    document.addEventListener('fullscreenchange', check);
    document.addEventListener('pointerlockchange', check);
    window.addEventListener('online', check);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      media.removeEventListener('change', check);
      document.removeEventListener('visibilitychange', restart);
      document.removeEventListener('focusin', check);
      document.removeEventListener('focusout', check);
      document.removeEventListener('fullscreenchange', check);
      document.removeEventListener('pointerlockchange', check);
      window.removeEventListener('online', check);
    };
  }, []);
  return <div ref={anchor}>
    {show && <aside aria-label="Advertisement" className="my-4 text-center">
      <button type="button" className="mb-1 p-2 text-xs text-gray-400" onClick={() => setShow(false)}>Advertisement ×</button>
      <IsolatedUnit kind="social" detail={{ id, delivery }} onEmpty={() => setShow(false)} />
    </aside>}
  </div>;
}
