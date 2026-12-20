'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useEntitlements } from '@/lib/entitlements/context';
import { trackEvent } from '@/lib/analytics';
import { AdChoice, useAdChoice } from './AdChoice';

// Public placement identifiers, checked against the publisher dashboard on 2026-12-18.
const desktop = { key: '990c69b703b175d4e350f1db4e92eb59', format: 'iframe', height: 90, width: 728, params: {} };
const mobile = { key: 'e88a96a414fbf4b7b15b2bf3f783b5b3', format: 'iframe', height: 50, width: 320, params: {} };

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
  const notice = choice === 'ask' && adMode === 'notice' && signedIn === false && !path.startsWith('/play');
  return (
    <aside className={`mx-auto my-8 w-full max-w-5xl ${props.className ?? ''}`} aria-label="Advertisement">
      {choice === 'granted' ? <Banner key={path} id={id} delivery="consent" /> :
        notice ? <NoticeBanner key={path} id={id} /> : <AdChoice key={path} slotId={id} />}
    </aside>
  );
}

function NoticeBanner({ id }: { id: string }) {
  const [ready, setReady] = useState(false);
  const show = useCallback(() => setReady(true), []);
  return (
    <>
      <AdChoice slotId={id} onNoticeReady={show} />
      <div className="mt-5 @container">
        <div className="min-h-[74px] @min-[728px]:min-h-[114px]">
          {ready && <Banner id={id} delivery="notice" />}
        </div>
      </div>
    </>
  );
}

function Banner({ id, delivery }: { id: string; delivery: 'consent' | 'notice' }) {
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
    let banner: typeof desktop;
    function report(name: string) {
      trackEvent(name, { slot_id: id, delivery_mode: delivery, ad_format: 'banner', device_format: banner.width === 728 ? 'desktop' : 'mobile', page_path: location.pathname });
    }
    function fail() {
      if (disposed || mounted) return;
      report('ad_slot_error');
      setFailed(true);
    }
    function check() {
      window.clearTimeout(timer);
      if (disposed || document.hidden) return;
      const width = root!.clientWidth;
      if (!started && near && width >= 320) {
        started = true;
        banner = width >= 728 ? desktop : mobile;
        // Same options and tag as Get Code. Never put the tag in a wrapper iframe.
        const options = document.createElement('script');
        options.text = 'atOptions = ' + JSON.stringify(banner) + ';';
        const tag = document.createElement('script');
        tag.setAttribute('data-cfasync', 'false');
        tag.src = 'https://bauval.org/22/' + banner.key;
        tag.onerror = fail;
        timeout = window.setTimeout(fail, 15000);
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
      if (!frame || mounted || disposed) return;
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
  }, [id, failed, delivery]);

  if (failed) return null;
  return (
    <div data-ad-slot={id} className="@container text-center">
      <div className="mb-2 text-[11px] uppercase tracking-wide text-gray-400">Advertisement</div>
      <div ref={container} className="flex min-h-[50px] items-center justify-center @min-[728px]:min-h-[90px]" />
    </div>
  );
}
