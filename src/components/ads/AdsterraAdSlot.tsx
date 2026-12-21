'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useEntitlements } from '@/lib/entitlements/context';
import { trackEvent } from '@/lib/analytics';
import { AdChoice, useAdChoice } from './AdChoice';

// Only 728x90 is active in the publisher dashboard (2026-12-21).
const desktop = { key: '990c69b703b175d4e350f1db4e92eb59', format: 'iframe', height: 90, width: 728, params: {} };

type Props = { className?: string; slotId?: string };

export default function AdsterraAdSlot(props: Props) {
  const path = usePathname();
  const { isPro, loaded, unavailable, signedIn, adMode } = useEntitlements();
  const choice = useAdChoice();
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || process.env.NEXT_PUBLIC_ADSTERRA_PAUSED === '1'
    || adMode === 'off' || !loaded || unavailable || isPro || choice === 'pending' || choice === 'denied' || choice === 'gpc'
    || typeof window === 'undefined' || window.location.origin !== 'https://www.cs2practice.com'
    || window.top !== window || navigator.webdriver) return null;

  const id = props.slotId ?? path.split('/')[1] + '_content';
  return <SizedSlot key={path} id={id} className={props.className} path={path} choice={choice} adMode={adMode} signedIn={signedIn} />;
}

// Measure the slot, not the screen. A narrow desktop column must not prompt
// for a banner it cannot serve. Do not reload an impression on resize.
function SizedSlot({ id, className, path, choice, adMode, signedIn }: {
  id: string; className?: string; path: string; choice: string; adMode?: string; signedIn: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const requested = useRef(false);
  const [fits, setFits] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const measure = () => setFits(el.clientWidth >= desktop.width);
    const resize = new ResizeObserver(measure);
    measure();
    resize.observe(el);
    return () => resize.disconnect();
  }, []);
  const claim = useCallback(() => {
    if (requested.current) return false;
    requested.current = true;
    return true;
  }, []);
  const notice = choice === 'ask' && adMode === 'notice' && signedIn === false && !path.startsWith('/play');
  return (
    <div ref={box} className={`mx-auto w-full max-w-5xl ${className ?? ''}`}>
      {fits && <aside className="my-8" aria-label="Advertisement">
      {choice === 'granted' ? <Banner key={path} id={id} claim={claim} delivery="consent" /> :
        notice ? <NoticeBanner key={path} claim={claim} id={id} /> : <AdChoice key={path} slotId={id} />}
      </aside>}
    </div>
  );
}

function NoticeBanner({ id, claim }: { id: string; claim: () => boolean }) {
  const [ready, setReady] = useState(false);
  const show = useCallback(() => setReady(true), []);
  return (
    <>
      <AdChoice slotId={id} onNoticeReady={show} />
      <div className="mt-5 @container">
        <div className="min-h-[114px]">
          {ready && <Banner id={id} claim={claim} delivery="notice" />}
        </div>
      </div>
    </>
  );
}

function Banner({ id, delivery, claim }: { id: string; claim: () => boolean; delivery: 'consent' | 'notice' }) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    let started = false;
    let mounted = false;
    let visible = false;
    let reported = false;
    let disposed = false;
    let timer: number | undefined;
    let timeout: number | undefined;
    const banner = desktop;
    let settled = false;
    let scriptReady = false;
    let eligible = false;
    function report(name: string, reason?: string) {
      trackEvent(name, { slot_id: id, delivery_mode: delivery, ad_format: 'banner', device_format: 'desktop', page_path: location.pathname, reason });
    }
    function fail(reason: string) {
      if (disposed || mounted || settled) return;
      settled = true;
      window.clearTimeout(timeout);
      report('ad_slot_error', reason);
      setFailed(true);
    }
    function check() {
      window.clearTimeout(timer);
      if (disposed || settled || document.hidden) return;
      const width = root!.clientWidth;
      if (!eligible && width >= desktop.width) {
        eligible = true;
        report('ad_slot_eligible');
      }
      if (!started && near && width >= desktop.width) {
        if (!claim()) {
          setFailed(true);
          return;
        }
        started = true;
        // Same options and tag as Get Code. Never put the tag in a wrapper iframe.
        const options = document.createElement('script');
        options.text = 'atOptions = ' + JSON.stringify(banner) + ';';
        const tag = document.createElement('script');
        tag.setAttribute('data-cfasync', 'false');
        tag.src = 'https://bauval.org/22/' + banner.key;
        tag.onerror = () => fail('script_error');
        tag.onload = () => {
          if (disposed || settled) return;
          scriptReady = true;
          report('ad_slot_script_loaded');
        };
        timeout = window.setTimeout(() => fail(scriptReady ? 'no_frame' : 'script_timeout'), 15000);
        report('ad_slot_request');
        root!.append(options, tag);
      }
      if (started && width < banner.width) {
        // No cropping or second request on resize.
        setFailed(true);
        return;
      }
      if (mounted && visible && !reported) {
        timer = window.setTimeout(() => {
          if (document.hidden || disposed || !visible || !root!.querySelector('iframe')) return;
          reported = true;
          report('ad_slot_view');
        }, 1000);
      }
    }
    let near = false;
    const proximity = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      check();
    }, { rootMargin: '180px 0px' });
    const exposure = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      check();
    }, { threshold: 0.5 });
    const changes = new MutationObserver(() => {
      const frame = root.querySelector('iframe');
      if (!frame || mounted || disposed || settled) return;
      mounted = true;
      window.clearTimeout(timeout);
      report('ad_slot_frame');
      exposure.observe(frame);
    });
    const resize = new ResizeObserver(check);
    changes.observe(root, { childList: true, subtree: true });
    proximity.observe(root);
    resize.observe(root);
    document.addEventListener('visibilitychange', check);
    return () => {
      if (started && !mounted && !settled && !document.hidden) report('ad_slot_aborted', 'unmounted');
      disposed = true;
      document.removeEventListener('visibilitychange', check);
      window.clearTimeout(timer);
      window.clearTimeout(timeout);
      proximity.disconnect();
      exposure.disconnect();
      changes.disconnect();
      resize.disconnect();
      root.replaceChildren();
    };
  }, [id, failed, delivery, claim]);

  if (failed) return null;
  return (
    <div data-ad-slot={id} className="@container text-center">
      <div className="mb-2 text-[11px] uppercase tracking-wide text-gray-400">Advertisement</div>
      <div ref={container} className="flex min-h-[90px] items-center justify-center" />
    </div>
  );
}
