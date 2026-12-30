'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useEntitlements } from '@/lib/entitlements/context';
import { reportSiteEvent } from '@/lib/site-events';
import { AdChoice, useAdChoice } from './AdChoice';

// The provider's format field controls its own creative. Both publisher tags
// are inserted into the top document, never into a site-created frame.
const displayKey = 'cs2_direct_display_v1';
const displayTag = 'https://bauval.org/22/990c69b703b175d4e350f1db4e92eb59';
const displayOptions = { key: '990c69b703b175d4e350f1db4e92eb59', format: 'iframe', height: 90, width: 728 };
const usedDocuments = new WeakSet<Document>();

function displayArm(eligible: boolean, width: number) {
  if (!eligible || width < 728 || !window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches) return 'outside';
  try {
    if (sessionStorage.getItem(displayKey) === null) {
      sessionStorage.setItem(displayKey, Math.random() < 0.5 ? 'leaderboard' : 'native');
    }
    const value = sessionStorage.getItem(displayKey);
    return value === 'leaderboard' || value === 'native' ? value : 'outside';
  } catch { return 'outside'; }
}

const nativeTag = 'https://bauval.org/21/464eea82695f320eca005cd55dce7249';
const targetId = 'container-464eea82695f320eca005cd55dce7249';
const minWidth = 240;

type Props = { className?: string; slotId?: string };

export default function NativeAdSlot(props: Props) {
  const path = usePathname();
  const { isPro, loaded, unavailable, adMode } = useEntitlements();
  const choice = useAdChoice();
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || process.env.NEXT_PUBLIC_NATIVE_ADS_PAUSED === '1'
    || adMode === 'off' || !loaded || unavailable || isPro || choice === 'pending' || choice === 'denied' || choice === 'gpc'
    || typeof window === 'undefined' || window.location.origin !== 'https://www.cs2practice.com'
    || window.top !== window || navigator.webdriver) return null;

  const id = props.slotId ?? path.split('/')[1] + '_content';
  const automatic = adMode === 'notice';
  // Keep results on the responsive placement. No floating or second unit.
  const trial = (path === '/' || path === '/guides' || path.startsWith('/guides/') || path.startsWith('/tools/')) && (choice === 'granted' || (automatic && choice === 'ask'));
  return <SizedSlot key={path} id={id} className={props.className} choice={choice}
    automatic={automatic} trial={trial} />;
}

function SizedSlot({ id, className, choice, automatic, trial = false }: {
  id: string; className?: string; choice: string; automatic: boolean; trial?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [ready, setReady] = useState(false);
  const allowed = choice === 'granted' || (automatic && (choice === 'ask' || choice === 'unavailable'));
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      const available = el.clientWidth;
      setWidth(available);
      if (allowed && available >= minWidth) setReady(true);
    };
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [allowed]);
  const notice = automatic && choice !== 'granted';
  const delivery = notice ? 'notice' : 'consent';
  return (
    <div ref={box} className={['mx-auto w-full min-w-0 max-w-4xl', className].join(' ')}>
      {width >= minWidth && !allowed && !automatic && (choice === 'ask' || choice === 'unavailable') &&
        <aside className="my-6 sm:my-8" aria-label="Advertisement"><AdChoice consent slotId={id} /></aside>}
      {ready && allowed && <Banner id={id} width={width} delivery={delivery} trial={trial} />}
    </div>
  );
}

// Diagnostic only. Measure one continuous foreground second per rendered unit.
function measureVisibility(unit: HTMLElement, visible: () => void) {
  if (typeof IntersectionObserver !== 'function') return;
  let enough = false;
  let timer: number | undefined;
  const observer = new IntersectionObserver(([entry]) => {
    enough = entry.isIntersecting && entry.intersectionRatio >= 0.5;
    update();
  }, { threshold: 0.5 });
  function stop() {
    window.clearTimeout(timer);
    observer.disconnect();
    document.removeEventListener('visibilitychange', update);
  }
  function update() {
    window.clearTimeout(timer);
    if (document.hidden || !enough) return;
    timer = window.setTimeout(() => {
      if (!unit.isConnected || document.hidden || !enough || !unit.getClientRects().length) return;
      stop();
      visible();
    }, 1000);
  }
  document.addEventListener('visibilitychange', update);
  observer.observe(unit);
  return stop;
}

// The provider uses one fixed container ID. Never remount on a resize.
function Banner({ id, width, delivery, trial = false }: { trial?: boolean; id: string; width: number; delivery: 'consent' | 'notice' }) {
  const [device] = useState(() => width < 728 ? 'mobile' : 'desktop');
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [arm] = useState(() => displayArm(trial, width));
  const wide = arm === 'leaderboard';
  const scriptUrl = wide ? displayTag : nativeTag;
  const tooSmall = wide && width < displayOptions.width;
  // A saved grant in another tab must not refresh an already allowed slot.
  const [initialDelivery] = useState(delivery);
  useEffect(() => {
    const root = container.current;
    if (failed || tooSmall || !root || root.firstChild) return;
    const publisher = window as Window & { atOptions?: unknown };
    const options = { ...displayOptions, params: {} };
    let disposed = false;
    let settled = false;
    let scriptReady = false;
    let ended = false;
    let started = performance.now();
    let attempts = 0;
    let waiting = false;
    let recovery: number | undefined;
    let due = 0;
    let target: HTMLDivElement | undefined;
    let rendered = false;
    let stopVisibility: (() => void) | undefined;
    let timeout: number | undefined;
    function report(name: string, reason?: string) {
      // Diagnostics use the existing privacy-gated reporter and no visitor IDs.
      // Keep the last observed phase even when the next page has already mounted.
      try {
        const props = {
          slot_id: id, display_arm: arm, tag_version: wide ? 'direct_29592176' : 'native_33167588', attempt: attempts, delivery_mode: initialDelivery, ad_format: wide ? '728x90' : 'native_banner', device_format: device, reason,
          phase: rendered ? 'content' : scriptReady ? 'script' : 'request',
          elapsed_ms: Math.round(performance.now() - started),
        };
        reportSiteEvent(name, props);
        if (name === 'ad_slot_error') reportSiteEvent('ad_failure_' + reason, props);
      } catch { /* Analytics must not stop a banner from loading. */ }
    }
    function recordExit(reason: 'pagehide' | 'unmounted') {
      if (ended || settled || disposed || !attempts) return;
      ended = true;
      window.clearTimeout(timeout);
      report('ad_slot_aborted', reason);
    }
    function onPageHide(event: PageTransitionEvent) {
      if (!event.persisted) recordExit('pagehide');
    }
    function fail(reason: string) {
      if (disposed || ended || settled) return;
      settled = true;
      window.clearTimeout(timeout);
      // Never substitute a second ad on this page, even for a zero-byte 200.
      if (wide) {
        try { sessionStorage.setItem(displayKey, 'failed'); } catch { /* storage blocked */ }
      }
      report('ad_slot_error', reason);
      setFailed(true);
    }
    function onPolicy(event: SecurityPolicyViolationEvent) {
      if (event.disposition !== 'enforce' || disposed || settled) return;
      if (event.blockedURI === scriptUrl || event.blockedURI === 'https://bauval.org' || event.blockedURI === 'https://bauval.org/') fail('tag_csp');
      else if (event.effectiveDirective === 'frame-src' || event.effectiveDirective.startsWith('script-src')) {
        report('ad_slot_policy_signal', event.effectiveDirective);
      }
    }
    // A native unit may render regular links and images, or a frame. A
    // visible element is a diagnostic signal only, never a paid impression.
    function observeContent() {
      if (!target || disposed || ended || settled) return;
      for (const item of target.querySelectorAll('a[href], img, iframe, video, canvas')) {
        const rect = item.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 16) continue;
        rendered = true;
        settled = true;
        window.clearTimeout(timeout);
        window.clearTimeout(recovery);
        changes.disconnect();
        report(wide ? 'ad_leaderboard_content' : 'ad_native_content');
        stopVisibility = measureVisibility(root!, () => report(wide ? 'ad_leaderboard_visible' : 'ad_native_visible'));
        if (attempts === 2) report('ad_tag_recovered');
        return;
      }
    }
    const changes = new MutationObserver(observeContent);
    root.addEventListener('load', observeContent, true);
    document.addEventListener('securitypolicyviolation', onPolicy);
    let tag: HTMLScriptElement | undefined;
    function onScriptFailure() {
      if (disposed || ended || settled || scriptReady || rendered || waiting) return;
      window.clearTimeout(timeout);
      if (wide) return fail('script_error');
      const entries = performance.getEntriesByName?.(scriptUrl, 'resource') ?? [];
      const last = entries.at(-1) as PerformanceResourceTiming | undefined;
      const timing = last && last.startTime >= started ? last : undefined;
      const status = timing?.responseStatus;
      const offline = navigator.onLine === false;
      const gateway = status === 502 || status === 503 || status === 504;
      // Browsers usually mask cross-origin HTTP status. Use the resource's
      // own elapsed time, never a delayed JS callback, as a retry heuristic.
      // Leave immediate failures and missing timings alone. Never reload a
      // completed script, including an empty 200, or change the publisher URL.
      // Connection resets can finish well before 250 ms.
      const delayed = !status && timing && timing.duration >= 50;
      if (!status && !offline) {
        report('ad_tag_error_timing', !timing ? 'missing' : delayed ? 'network_window' : 'immediate');
      }
      if (!target?.firstElementChild && attempts === 1 && (gateway || (!status && (offline || delayed)))) {
        waiting = true;
        report('ad_tag_wait', offline ? 'offline' : gateway ? 'gateway' : 'opaque_delayed');
        due = performance.now() + (offline ? 0 : 1800);
        if (!offline) recovery = window.setTimeout(resume, 1800);
        return;
      }
      fail(offline && !status ? 'offline' : gateway ? 'gateway_error' : status === 403 ? 'http_forbidden'
        : status === 429 ? 'rate_limited' : 'script_error');
    }
    function resume() {
      if (!waiting || navigator.onLine === false || disposed || ended || settled || rendered || scriptReady
        || document.hidden || target?.firstElementChild) return;
      window.clearTimeout(recovery);
      const remaining = due - performance.now();
      if (remaining > 0) {
        recovery = window.setTimeout(resume, remaining);
        return;
      }
      waiting = false;
      if (tag) tag.onload = tag.onerror = null;
      root!.replaceChildren();
      request();
    }
    function request() {
      if (!root || disposed || ended || settled || rendered || scriptReady || attempts >= 2) return;
      if (navigator.onLine === false) {
        waiting = true;
        report('ad_tag_wait', 'offline');
        return;
      }
      // Claim once, before insertion. A remount, repeated result or format
      // change must not create a second placement in this document.
      if (!attempts) {
        if (usedDocuments.has(document) || document.querySelector?.('script[src^="https://bauval.org/"]')) {
          setFailed(true);
          return;
        }
        usedDocuments.add(document);
      }
      started = performance.now();
      attempts++;
      if (document.getElementById(targetId)) {
        fail('duplicate_container');
        return;
      }
      target = document.createElement('div');
      if (!wide) target.id = targetId;
      tag = document.createElement('script');
      if (wide) tag.async = false;
      else tag.async = true;
      tag.fetchPriority = 'high';
      tag.setAttribute('data-cfasync', 'false');
      tag.src = scriptUrl;
      tag.onerror = () => { recovery = window.setTimeout(onScriptFailure, 0); };
      tag.onload = () => {
        if (disposed || ended || (settled && !rendered) || scriptReady) return;
        scriptReady = true;
        report('ad_slot_script_loaded');
        if (!settled) {
          window.clearTimeout(timeout);
          timeout = window.setTimeout(() => {
            observeContent();
            if (!settled) fail('no_content');
          }, wide ? 5000 : 20000);
          observeContent();
        }
      };
      timeout = window.setTimeout(() => fail('script_timeout'), 20000);
      try {
        // Mount the matching target before the async script can execute.
        root.appendChild(target);
        changes.observe(target, { childList: true, subtree: true, attributes: true });
        if (wide) {
          publisher.atOptions = options;
          target.appendChild(tag);
        } else {
          root.insertBefore(tag, target);
        }
      } catch {
        fail('insert_error');
      }
      if (!settled) {
        if (attempts === 1) {
          report('ad_slot_eligible');
          report('ad_slot_request');
        } else {
          report('ad_tag_retry');
        }
      }
    }
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('online', resume);
    document.addEventListener('visibilitychange', resume);
    if (document.hidden) waiting = true;
    else request();
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('online', resume);
      document.removeEventListener('visibilitychange', resume);
      window.clearTimeout(recovery);
      recordExit('unmounted');
      disposed = true;
      if (tag) tag.onload = tag.onerror = null;
      window.clearTimeout(timeout);
      changes.disconnect();
      stopVisibility?.();
      if (wide && publisher.atOptions === options) delete publisher.atOptions;
      root.removeEventListener('load', observeContent, true);
      document.removeEventListener('securitypolicyviolation', onPolicy);
      root.replaceChildren();
    };
  }, [device, initialDelivery, id, failed, arm, scriptUrl, wide, tooSmall]);

  return (
    <aside aria-label="Advertisement" data-ad-slot={failed || tooSmall ? undefined : id} className="my-6 text-center sm:my-8">
      <AdChoice slotId={id} />
      {!failed && !tooSmall && <>
        <div className="mt-2 mb-2 text-[11px] uppercase tracking-wide text-gray-400">Advertisement</div>
        <div ref={container} style={wide ? { width: 728 } : undefined} className="mx-auto w-full min-w-0 max-w-4xl text-left" />
      </>}
    </aside>
  );
}
