import { trackEvent, type TrackEventParams } from '@/lib/analytics';
import { getCommunityAttributionParams } from '@/lib/community-attribution';

export function isUpgradeDestination(destination: string): boolean {
  try {
    const url = new URL(destination, 'https://cs2practice.local');
    return url.origin === 'https://cs2practice.local' && url.pathname === '/upgrade';
  } catch {
    return false;
  }
}

export function trackUpgradeCtaClick(
  source: string,
  destination: string,
  params: Omit<TrackEventParams, 'source'> = {},
): void {
  if (!isUpgradeDestination(destination)) return;

  trackEvent('upgrade_cta_click', {
    source,
    ...params,
    ...getCommunityAttributionParams(),
  });
}

export function trackUpgradeCtaView(
  source: string,
  destination: string,
  params: Omit<TrackEventParams, 'source'>,
): void {
  if (!isUpgradeDestination(destination) || typeof window === 'undefined') return;

  trackEvent('upgrade_cta_view', {
    source,
    ...params,
    page_path: window.location.pathname,
    ...getCommunityAttributionParams(),
  });
}
