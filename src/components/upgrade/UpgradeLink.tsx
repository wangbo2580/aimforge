'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ComponentProps, type MouseEvent } from 'react';
import type { TrackEventParams } from '@/lib/analytics';
import { useEntitlements } from '@/lib/entitlements/context';
import { isQualifiedHistoryOffer } from '@/lib/qualified-offer';
import {
  isUpgradeDestination,
  trackUpgradeCtaClick,
  trackUpgradeCtaView,
} from '@/lib/upgrade-tracking';

let activePagePath: string | null = null;
const viewedPlacements = new Set<string>();

function hasViewedPlacement(pagePath: string, placement: string) {
  if (activePagePath !== pagePath) {
    activePagePath = pagePath;
    viewedPlacements.clear();
  }
  return viewedPlacements.has(placement);
}

function markPlacementViewed(pagePath: string, placement: string) {
  if (activePagePath !== pagePath) {
    activePagePath = pagePath;
    viewedPlacements.clear();
  }
  viewedPlacements.add(placement);
}

interface UpgradeLinkProps extends Omit<ComponentProps<typeof Link>, 'ref'> {
  source: string;
  placement?: string;
  trigger?: string;
  variant?: string;
  trackingParams?: Omit<TrackEventParams, 'source'>;
}

export default function UpgradeLink({
  source,
  placement = source,
  trigger = 'pro_value',
  variant = 'default',
  trackingParams,
  href,
  onClick,
  ...props
}: UpgradeLinkProps) {
  const { loaded, signedIn } = useEntitlements();
  const pagePath = usePathname() ?? '';
  const linkRef = useRef<HTMLAnchorElement>(null);
  const trackingParamsRef = useRef(trackingParams);
  const trackedView = useRef<string | null>(null);
  const qualified = isQualifiedHistoryOffer({ ...trackingParams, trigger });
  const viewKey = `${pagePath}:${placement}:${trigger}:${variant}:${qualified}`;
  const destination = typeof href === 'string' ? href : href.pathname ?? '';

  useEffect(() => {
    trackingParamsRef.current = trackingParams;
  }, [trackingParams]);

  useEffect(() => {
    if (
      !loaded
      || trackedView.current === viewKey
      || hasViewedPlacement(pagePath, viewKey)
      || !isUpgradeDestination(destination)
      || typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const element = linkRef.current;
    if (!element) return;

    let timerId: number | null = null;
    const clearViewTimer = () => {
      if (timerId === null) return;
      window.clearTimeout(timerId);
      timerId = null;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry || entry.intersectionRatio < 0.5 || document.visibilityState !== 'visible') {
          clearViewTimer();
          return;
        }
        if (timerId !== null) return;

        timerId = window.setTimeout(() => {
          if (document.visibilityState !== 'visible') {
            timerId = null;
            return;
          }
          if (hasViewedPlacement(pagePath, viewKey)) {
            trackedView.current = viewKey;
            timerId = null;
            observer.disconnect();
            return;
          }
          markPlacementViewed(pagePath, viewKey);
          trackedView.current = viewKey;
          timerId = null;
          observer.disconnect();
          trackUpgradeCtaView(source, destination, {
            ...trackingParamsRef.current,
            placement,
            auth_state: signedIn ? 'signed_in' : 'anonymous',
            trigger,
            variant,
          });
        }, 1000);
      },
      { threshold: [0.5] },
    );

    observer.observe(element);
    const visibilityChanged = () => {
      clearViewTimer();
      if (trackedView.current === viewKey) return;
      observer.unobserve(element);
      if (document.visibilityState === 'visible') observer.observe(element);
    };
    document.addEventListener('visibilitychange', visibilityChanged);
    return () => {
      clearViewTimer();
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibilityChanged);
    };
  }, [destination, loaded, pagePath, placement, signedIn, source, trigger, variant, viewKey]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    trackUpgradeCtaClick(source, destination, {
      ...trackingParams,
      placement,
      auth_state: loaded ? (signedIn ? 'signed_in' : 'anonymous') : 'unknown',
      trigger,
      variant,
      page_path: window.location.pathname,
    });
    onClick?.(event);
  };

  return <Link {...props} ref={linkRef} href={href} onClick={handleClick} />;
}
