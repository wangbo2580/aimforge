'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useEntitlements } from '@/lib/entitlements/context';
import { reportSiteEvent } from '@/lib/site-events';
import AdPosition from './AdPosition';
import { AdChoice, useAdChoice } from './AdChoice';

// Keep the legacy import path for existing pages. The sole publisher script
// runs directly in the top document. The provider controls its own creative.
const displayTag = 'https://bauval.org/22/990c69b703b175d4e350f1db4e92eb59';
const displayOptions = { key: '990c69b703b175d4e350f1db4e92eb59', format: 'iframe', height: 90, width: 728 };
const usedDocuments = new WeakSet<Document>();

const targetId = 'cs2-leaderboard-29592176';
const minWidth = displayOptions.width;

type Props = { className?: string; slotId?: string };

export default function LeaderboardAdSlot(props: Props) {
  const path = usePathname();
  const { isPro, loaded, unavailable, adMode } = useEntitlements();
  const choice = useAdChoice();
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || process.env.NEXT_PUBLIC_NATIVE_ADS_PAUSED === '1'
    || adMode === 'off' || !loaded || unavailable || isPro || choice === 'pending' || choice === 'denied' || choice === 'gpc'
    || typeof window === 'undefined' || window.location.origin !== 'https://www.cs2practice.com'
    || window.top !== window || navigator.webdriver) return null;

  const id = props.slotId ?? path.split('/')[1] + '_content';
  const automatic = adMode === 'notice';
  return <AdPosition key={path} path={path}><SizedSlot id={id} className={props.className} choice={choice}
    automatic={automatic} /></AdPosition>;
}

function SizedSlot({ id, className, choice, automatic }: {
  id: string; className?: string; choice: string; automatic: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [ready, setReady] = useState(false);
  const allowed = choice === 'granted' || (automatic && (choice === 'ask' || choice === 'unavailable'));
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      // Fractional layout widths can round up in clientWidth.
      const available = Math.floor(Math.min(el.clientWidth, el.getBoundingClientRect().width, document.documentElement.clientWidth));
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
    <div ref={box} data-banner-host={id} className={['mx-auto w-full min-w-0 max-w-4xl', className].join(' ')}>
      {width >= minWidth && !allowed && !automatic && (choice === 'ask' || choice === 'unavailable') &&
        <aside className="my-6 sm:my-8" aria-label="Advertisement"><AdChoice consent slotId={id} /></aside>}
      {ready && allowed && width >= minWidth && <Banner id={id} width={width} delivery={delivery} />}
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

function Banner({ id, width, delivery }: { id: string; width: number; delivery: 'consent' | 'notice' }) {
  const [device] = useState(() => window.matchMedia('(pointer: fine)').matches ? 'desktop' : 'touch');
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const tooSmall = width < minWidth;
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
    let lostConnection = false;
    let awaitingTiming = false;
    let hadProviderNodes = false;
    let lastSignal = 'none';
    function offlineDuringLoad() {
      if (attempts && !settled && !scriptReady) lostConnection = true;
    }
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
          flow_version: 2, signal: lastSignal, slot_id: id, display_arm: 'leaderboard', tag_version: 'only_29592176', attempt: attempts, delivery_mode: initialDelivery, ad_format: '728x90', device_format: device, reason,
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
      report('ad_slot_error', reason);
      setFailed(true);
    }
    function onPolicy(event: SecurityPolicyViolationEvent) {
      if (event.disposition !== 'enforce' || disposed || settled) return;
      if (event.blockedURI === displayTag || event.blockedURI === 'https://bauval.org' || event.blockedURI === 'https://bauval.org/') fail('tag_csp');
      else if (event.effectiveDirective === 'frame-src' || event.effectiveDirective.startsWith('script-src')) {
        report('ad_slot_policy_signal', event.effectiveDirective);
      }
    }
    // A visible creative is a diagnostic signal only, never a paid impression.
    function observeContent() {
      if (!target || disposed || ended || settled) return;
      if (hasCreative()) hadProviderNodes = true;
      for (const item of target.querySelectorAll('a[href], img, iframe, video, canvas')) {
        const rect = item.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 16) continue;
        rendered = true;
        settled = true;
        window.clearTimeout(timeout);
        window.clearTimeout(recovery);
        changes.disconnect();
        report('ad_leaderboard_content');
        stopVisibility = measureVisibility(root!, () => report('ad_leaderboard_visible'));
        if (attempts === 2) report('ad_tag_recovered');
        return;
      }
    }
    const changes = new MutationObserver(observeContent);
    root.addEventListener('load', observeContent, true);
    document.addEventListener('securitypolicyviolation', onPolicy);
    let tag: HTMLScriptElement | undefined;
    // The tag itself is a child of the slot. If it inserted anything else,
    // never issue a recovery request, even if the creative is still loading.
    function hasCreative() {
      return !!target && Array.from(target.children).some(child => child !== tag);
    }
    function resource() {
      // Some WebViews expose the API but throw or populate the entry late.
      try {
        const entries = performance.getEntriesByName?.(displayTag, 'resource') ?? [];
        const last = entries.at(-1) as PerformanceResourceTiming | undefined;
        return last && last.startTime >= started ? last : undefined;
      } catch { return undefined; }
    }
    function onScriptFailure() {
      if (disposed || ended || settled || scriptReady || rendered || waiting) return;
      window.clearTimeout(timeout);
      const timing = resource();
      if (!timing && !awaitingTiming && !lostConnection && navigator.onLine !== false) {
        awaitingTiming = true;
        recovery = window.setTimeout(onScriptFailure, 250);
        return;
      }
      const status = timing?.responseStatus;
      const offline = navigator.onLine === false;
      const gateway = status === 502 || status === 503 || status === 504;
      const transient = gateway || status === 408 || status === 500;
      lastSignal = status ? 'http_' + status : offline || lostConnection ? 'disconnected'
        : !timing ? 'timing_missing' : timing.duration >= 50 ? 'network_window' : 'immediate';
      // Browsers usually mask cross-origin HTTP status. Use the resource's
      // own elapsed time, never a delayed JS callback, as a retry heuristic.
      // Leave immediate failures and missing timings alone. Never reload a
      // completed script, including an empty 200, or change the publisher URL.
      // Connection resets can finish well before 250 ms.
      const delayed = !status && timing && timing.duration >= 50;
      if (!status && !offline) {
        report('ad_tag_error_timing', !timing ? 'missing' : delayed ? 'network_window' : 'immediate');
      }
      if (!hadProviderNodes && !hasCreative() && attempts === 1 && (transient || (!status && (offline || delayed || lostConnection)))) {
        waiting = true;
        report('ad_tag_wait', offline ? 'offline' : transient ? 'gateway' : lostConnection ? 'connection_restored' : 'opaque_delayed');
        due = performance.now() + (offline ? 0 : 1800);
        if (!offline) recovery = window.setTimeout(resume, 1800);
        return;
      }
      if (!status && !offline) report('ad_network_' + lastSignal);
      fail(offline && !status ? 'offline' : gateway ? 'gateway_error' : status === 403 ? 'http_forbidden'
        : status === 429 ? 'rate_limited' : 'script_error');
    }
    function resume() {
      if (!waiting || navigator.onLine === false || disposed || ended || settled || rendered || scriptReady
        || document.hidden) return;
      if (hasCreative() || hadProviderNodes) {
        // A late provider node cancels the retry, but still needs an end state.
        waiting = false;
        observeContent();
        if (!settled) timeout = window.setTimeout(() => fail('partial_content'), 10000);
        return;
      }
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
          document.documentElement.setAttribute?.('data-placement-existing', '');
          setFailed(true);
          return;
        }
        usedDocuments.add(document);
      }
      started = performance.now();
      lostConnection = false;
      awaitingTiming = false;
      hadProviderNodes = false;
      attempts++;
      if (document.getElementById(targetId)) {
        fail('duplicate_container');
        return;
      }
      target = document.createElement('div');
      target.id = targetId;
      tag = document.createElement('script');
      tag.async = false;
      tag.fetchPriority = 'high';
      tag.setAttribute('data-cfasync', 'false');
      tag.src = displayTag;
      const current = tag;
      tag.onerror = () => {
        if (disposed || ended || settled || tag !== current) return;
        window.clearTimeout(timeout);
        recovery = window.setTimeout(onScriptFailure, 0);
      };
      tag.onload = () => {
        if (disposed || ended || (settled && !rendered) || scriptReady || tag !== current) return;
        scriptReady = true;
        report('ad_slot_script_loaded');
        if (!settled) {
          window.clearTimeout(timeout);
          timeout = window.setTimeout(() => {
            observeContent();
            if (settled) return;
            // A delayed provider child can resize or finish after the initial
            // five seconds. Do not request another script or replace its frame.
            if (hasCreative() || hadProviderNodes) {
              report('ad_content_wait');
              timeout = window.setTimeout(() => {
                observeContent();
                if (!settled) fail('partial_content');
              }, 10000);
              return;
            }
            const entry = resource();
            // Zero sizes are also reported when cross-origin timing is masked.
            lastSignal = entry && entry.responseStatus === 200 && entry.transferSize > 0
              && entry.encodedBodySize === 0 && entry.decodedBodySize === 0
              ? 'empty_response_possible' : 'no_visible_child';
            report('ad_' + lastSignal);
            fail('no_content');
          }, 5000);
          observeContent();
        }
      };
      timeout = window.setTimeout(() => fail('script_timeout'), 20000);
      try {
        root.appendChild(target);
        changes.observe(target, { childList: true, subtree: true, attributes: true });
        publisher.atOptions = options;
        target.appendChild(tag);
      } catch {
        fail('insert_error');
      }
      if (!settled) {
        if (attempts === 1) {
          const doc = document.documentElement;
          doc.setAttribute?.('data-placement-started', '');
          const delayedBy = doc.getAttribute?.('data-placement-delay');
          if (delayedBy) report('ad_late_start', delayedBy);
          report('ad_slot_eligible');
          report('ad_slot_request');
        } else {
          report('ad_tag_retry');
        }
      }
    }
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('online', resume);
    window.addEventListener('offline', offlineDuringLoad);
    window.addEventListener('pageshow', resume);
    document.addEventListener('visibilitychange', resume);
    if (document.hidden) waiting = true;
    else request();
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('online', resume);
      window.removeEventListener('offline', offlineDuringLoad);
      window.removeEventListener('pageshow', resume);
      document.removeEventListener('visibilitychange', resume);
      window.clearTimeout(recovery);
      recordExit('unmounted');
      disposed = true;
      if (tag) tag.onload = tag.onerror = null;
      window.clearTimeout(timeout);
      changes.disconnect();
      stopVisibility?.();
      if (publisher.atOptions === options) delete publisher.atOptions;
      root.removeEventListener('load', observeContent, true);
      document.removeEventListener('securitypolicyviolation', onPolicy);
      root.replaceChildren();
    };
  }, [device, initialDelivery, id, failed, tooSmall]);

  return (
    <aside aria-label="Advertisement" data-ad-slot={failed || tooSmall ? undefined : id} className="my-6 text-center sm:my-8">
      <AdChoice slotId={id} />
      {!failed && !tooSmall && <>
        <div className="mt-2 mb-2 text-[11px] uppercase tracking-wide text-gray-400">Advertisement</div>
        <div ref={container} style={{ width: displayOptions.width, minHeight: displayOptions.height }} className="mx-auto w-full min-w-0 max-w-4xl text-left" />
      </>}
    </aside>
  );
}
