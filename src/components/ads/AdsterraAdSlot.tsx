'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useEntitlements } from '@/lib/entitlements/context';
import { reportSiteEvent } from '@/lib/site-events';
import { AdChoice, useAdChoice } from './AdChoice';

// Get Code checked on 2026-12-28 for active placements 29592176 and 29592177.
const desktop = { key: '990c69b703b175d4e350f1db4e92eb59', format: 'iframe', height: 90, width: 728, params: {} };

const mobile = { key: 'e88a96a414fbf4b7b15b2bf3f783b5b3', format: 'iframe', height: 50, width: 320, params: {} };

type Props = { className?: string; slotId?: string };

export default function AdsterraAdSlot(props: Props) {
  const path = usePathname();
  const { isPro, loaded, unavailable, adMode } = useEntitlements();
  const choice = useAdChoice();
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || process.env.NEXT_PUBLIC_ADSTERRA_PAUSED === '1'
    || adMode === 'off' || !loaded || unavailable || isPro || choice === 'pending' || choice === 'denied' || choice === 'gpc'
    || typeof window === 'undefined' || window.location.origin !== 'https://www.cs2practice.com'
    || window.top !== window || navigator.webdriver) return null;

  const id = props.slotId ?? path.split('/')[1] + '_content';
  return <SizedSlot key={path} id={id} className={props.className} choice={choice} automatic={adMode === 'notice'} />;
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
      const rect = el.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const room = Math.min(center, document.documentElement.clientWidth - center) * 2;
      // A full-width column may have more than 20px of page padding on each
      // side. Allow the mobile banner to use those gutters, never the offscreen area.
      const measured = rect.width >= 240 ? Math.max(el.clientWidth, mobile.width) : el.clientWidth;
      const available = Math.min(measured, Math.floor(room));
      setWidth(available);
      if (allowed && available >= mobile.width) setReady(true);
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
  return (
    <div ref={box} className={['mx-auto w-full max-w-5xl', className].join(' ')}>
      {width >= mobile.width && !allowed && !automatic && (choice === 'ask' || choice === 'unavailable') &&
        <aside className="my-6 sm:my-8" aria-label="Advertisement"><AdChoice consent slotId={id} /></aside>}
      {ready && allowed && <Banner id={id} width={width} delivery={notice ? 'notice' : 'consent'} />}
    </div>
  );
}

// Pick one tag on mount. Resizing never reloads an impression.
function Banner({ id, width, delivery }: { id: string; width: number; delivery: 'consent' | 'notice' }) {
  const [banner] = useState(() => {
    // An initial landscape phone should still fit after rotating to portrait.
    if (window.matchMedia('(pointer: coarse) and (max-height: 500px)').matches) return mobile;
    return width >= desktop.width ? desktop : mobile;
  });
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  // A saved grant in another tab must not refresh an already allowed slot.
  const [initialDelivery] = useState(delivery);
  useEffect(() => {
    const root = container.current;
    if (failed || !root || root.firstChild) return;
    let disposed = false;
    let settled = false;
    let scriptReady = false;
    let ended = false;
    let started = performance.now();
    let attempts = 0;
    let waiting = false;
    let recovery: number | undefined;
    let due = 0;
    let frame: HTMLIFrameElement | null = null;
    let timeout: number | undefined;
    const scriptUrl = 'https://bauval.org/22/' + banner.key;
    const device = banner.width === 320 ? 'mobile' : 'desktop';
    function report(name: string, reason?: string) {
      // Diagnostics use the existing privacy-gated reporter and no visitor IDs.
      // Keep the last observed phase even when the next page has already mounted.
      try {
        const props = {
          slot_id: id, tag_version: 'publisher_22c', attempt: attempts, delivery_mode: initialDelivery, ad_format: 'banner', device_format: device, reason,
          phase: frame ? 'frame' : scriptReady ? 'script' : 'request',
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
      report(frame ? 'ad_slot_exit_after_frame' : 'ad_slot_aborted', reason);
    }
    function onPageHide(event: PageTransitionEvent) {
      if (!event.persisted) recordExit('pagehide');
    }
    function fail(reason: string) {
      if (disposed || ended || settled) return;
      settled = true;
      window.clearTimeout(timeout);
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
    function observeFrame() {
      if (disposed || ended || settled) return;
      const next = root!.querySelector('iframe');
      if (!next || next === frame) return;
      frame = next;
      report('ad_slot_frame');
      if (attempts === 2) report('ad_tag_recovered');
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => {
        if (disposed || ended || settled) return;
        // A tag can draw inside its original about:blank document without
        // navigating it. Never tear down that creative or count it as a load.
        if (next.isConnected && !next.contentDocument) {
          // The frame has navigated cross-origin. Its contents cannot be
          // inspected, so a missing load event is not proof of an empty ad.
          settled = true;
          return;
        }
        if (next.isConnected && next.contentDocument?.body) {
          const elements = next.contentDocument.body.querySelectorAll('iframe, img, video, canvas, a[href]');
          for (const element of elements) {
            const rect = element.getBoundingClientRect();
            if (rect.width >= banner.width / 2 && rect.height >= banner.height / 2) {
              settled = true;
              return;
            }
          }
        }
        fail('frame_timeout');
      }, 20000);
    }
    // Capture load before insertion, even if it precedes the mutation callback.
    function onLoad(event: Event) {
      if (!(event.target instanceof HTMLIFrameElement) || disposed || settled) return;
      const src = event.target.getAttribute('src')?.trim();
      if ((!src || src === 'about:blank') && !event.target.srcdoc) return;
      observeFrame();
      if (event.target !== frame) return;
      settled = true;
      window.clearTimeout(timeout);
      // Cross-origin load also fires for error documents. Only publisher stats count impressions.
      report('ad_frame_load_event');
    }
    const changes = new MutationObserver(observeFrame);
    changes.observe(root, { childList: true, subtree: true });
    root.addEventListener('load', onLoad, true);
    document.addEventListener('securitypolicyviolation', onPolicy);
    let tag: HTMLScriptElement | undefined;
    function onScriptFailure() {
      if (disposed || ended || settled || scriptReady || frame || waiting) return;
      window.clearTimeout(timeout);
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
      const delayed = !status && timing && timing.duration >= 250;
      if (attempts === 1 && (gateway || (!status && (offline || delayed)))) {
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
      if (!waiting || navigator.onLine === false || disposed || ended || settled || frame || scriptReady
        || document.hidden || root?.querySelector('iframe')) return;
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
      if (!root || disposed || ended || settled || frame || scriptReady || attempts >= 2) return;
      if (navigator.onLine === false) {
        waiting = true;
        report('ad_tag_wait', 'offline');
        return;
      }
      started = performance.now();
      attempts++;
      const options = document.createElement('script');
      options.type = 'text/javascript';
      options.text = 'window.atOptions = ' + JSON.stringify(banner) + ';';
      tag = document.createElement('script');
      tag.type = 'text/javascript';
      tag.setAttribute('data-cfasync', 'false');
      if (root.getBoundingClientRect().top < window.innerHeight) tag.fetchPriority = 'high';
      tag.src = scriptUrl;
      tag.onerror = () => { recovery = window.setTimeout(onScriptFailure, 0); };
      tag.onload = () => {
        if (disposed || ended || settled || scriptReady) return;
        scriptReady = true;
        report('ad_slot_script_loaded');
        // Cross-origin Resource Timing can mask a real response as zero bytes.
        // Wait for the actual DOM, including on slow mobile connections.
        if (!frame && !settled) {
          window.clearTimeout(timeout);
          timeout = window.setTimeout(() => fail('no_frame'), 20000);
        }
      };
      timeout = window.setTimeout(() => fail('script_timeout'), 20000);
      try {
        root.appendChild(options);
        root.appendChild(tag);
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
    request();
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
      root.removeEventListener('load', onLoad, true);
      document.removeEventListener('securitypolicyviolation', onPolicy);
      root.replaceChildren();
    };
  }, [banner, initialDelivery, id, failed]);

  return (
    <aside aria-label="Advertisement" data-ad-slot={failed ? undefined : id} className="my-6 text-center sm:my-8" hidden={!failed && width < banner.width}>
      <AdChoice slotId={id} />
      {!failed && <>
        <div className="mt-2 mb-2 text-[11px] uppercase tracking-wide text-gray-400">Advertisement</div>
        <div ref={container} className="flex items-center justify-center" style={{ width: banner.width, marginLeft: 'calc(50% - ' + banner.width / 2 + 'px)', minHeight: banner.height }} />
      </>}
    </aside>
  );
}
