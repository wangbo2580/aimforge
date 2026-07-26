'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ComponentProps, type MouseEvent } from 'react';
import type { TrackEventParams } from '@/lib/analytics';
import { useEntitlements } from '@/lib/entitlements/context';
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
  const trackedView = useRef(false);
  const destination = typeof href === 'string' ? href : href.pathname ?? '';

  useEffect(() => {
    trackingParamsRef.current = trackingParams;
  }, [trackingParams]);

  useEffect(() => {
    if (
      !loaded
      || trackedView.current
      || hasViewedPlacement(pagePath, placement)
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
        if (!entry || entry.intersectionRatio < 0.5) {
          clearViewTimer();
          return;
        }
        if (timerId !== null) return;

        timerId = window.setTimeout(() => {
          if (hasViewedPlacement(pagePath, placement)) {
            trackedView.current = true;
            timerId = null;
            observer.disconnect();
            return;
          }
          markPlacementViewed(pagePath, placement);
          trackedView.current = true;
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
    return () => {
      clearViewTimer();
      observer.disconnect();
    };
  }, [destination, loaded, pagePath, placement, signedIn, source, trigger, variant]);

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
