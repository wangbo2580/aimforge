'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useEntitlements } from '@/lib/entitlements/context';
import { reportSiteEvent } from '@/lib/site-events';
import { AdChoice, useAdChoice } from './AdChoice';

// Original tags for 29592176 and 29592177, both active on 2026-12-23.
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
  const allowed = automatic || choice === 'granted';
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
  const notice = automatic && (choice === 'ask' || choice === 'unavailable');
  return (
    <div ref={box} className={['mx-auto w-full max-w-5xl', className].join(' ')}>
      {(ready || width >= mobile.width) && <aside hidden={width < mobile.width} className="my-6 sm:my-8" aria-label="Advertisement">
        {choice !== 'granted' && <AdChoice slotId={id} notice={notice} />}
        {ready && (notice || choice === 'granted') && <Banner id={id} width={width} delivery={notice ? 'notice' : 'consent'} />}
      </aside>}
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
  useEffect(() => {
    const root = container.current;
    if (!root || root.firstChild) return;
    let disposed = false;
    let settled = false;
    let scriptReady = false;
    let ended = false;
    const started = performance.now();
    let frame: HTMLIFrameElement | null = null;
    let timeout: number | undefined;
    const scriptUrl = 'https://www.highperformanceformat.com/' + banner.key + '/invoke.js';
    const device = banner.width === 320 ? 'mobile' : 'desktop';
    function report(name: string, reason?: string) {
      // Diagnostics use the existing privacy-gated reporter and no visitor IDs.
      // Keep the last observed phase even when the next page has already mounted.
      try {
        const props = {
          slot_id: id, delivery_mode: delivery, ad_format: 'banner', device_format: device, reason,
          phase: frame ? 'frame' : scriptReady ? 'script' : 'request',
          elapsed_ms: Math.round(performance.now() - started),
        };
        reportSiteEvent(name, props);
        if (name === 'ad_slot_error') reportSiteEvent('ad_failure_' + reason, props);
      } catch { /* Analytics must not stop a banner from loading. */ }
    }
    function recordExit(reason: 'pagehide' | 'unmounted') {
      if (ended || settled || disposed) return;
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
      if (event.blockedURI === scriptUrl || event.blockedURI === 'https://www.highperformanceformat.com') fail('tag_csp');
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
    const options = document.createElement('script');
    options.type = 'text/javascript';
    options.text = 'window.atOptions = ' + JSON.stringify(banner) + ';';
    const tag = document.createElement('script');
    tag.type = 'text/javascript';
    tag.setAttribute('data-cfasync', 'false');
    if (root.getBoundingClientRect().top < window.innerHeight) tag.fetchPriority = 'high';
    tag.src = scriptUrl;
    tag.onerror = () => window.setTimeout(() => fail(navigator.onLine === false ? 'offline' : 'script_error'), 0);
    tag.onload = () => {
      if (disposed || ended || scriptReady) return;
      scriptReady = true;
      report('ad_slot_script_loaded');
      // Cross-origin Resource Timing can mask a real response as zero bytes.
      // Wait for the actual DOM, including on slow mobile connections.
      if (!frame && !settled) {
        window.clearTimeout(timeout);
        timeout = window.setTimeout(() => fail('no_frame'), 20000);
      }
    };
    window.addEventListener('pagehide', onPageHide);
    timeout = window.setTimeout(() => fail('script_timeout'), 20000);
    root.appendChild(options);
    root.appendChild(tag);
    report('ad_slot_eligible');
    report('ad_slot_request');
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      recordExit('unmounted');
      disposed = true;
      window.clearTimeout(timeout);
      changes.disconnect();
      root.removeEventListener('load', onLoad, true);
      document.removeEventListener('securitypolicyviolation', onPolicy);
      root.replaceChildren();
    };
  }, [banner, delivery, id, failed]);

  if (failed) return null;
  return (
    <div data-ad-slot={id} className="mt-3 text-center" hidden={width < banner.width}>
      <div className="mb-2 text-[11px] uppercase tracking-wide text-gray-400">Advertisement</div>
      <div ref={container} className="flex items-center justify-center" style={{ width: banner.width, marginLeft: 'calc(50% - ' + banner.width / 2 + 'px)', minHeight: banner.height }} />
    </div>
  );
}
