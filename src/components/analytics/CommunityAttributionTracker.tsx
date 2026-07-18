'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';
import {
  captureCommunityAttribution,
  getCommunityAttributionParams,
  markCommunityLandingViewed,
} from '@/lib/community-attribution';

export default function CommunityAttributionTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  useEffect(() => {
    const attribution = captureCommunityAttribution(new URL(window.location.href));
    if (!attribution || !markCommunityLandingViewed(attribution)) return;

    trackEvent('community_landing_view', {
      ...getCommunityAttributionParams(attribution),
      page_path: window.location.pathname,
    });
  }, [pathname, queryString]);

  return null;
}
