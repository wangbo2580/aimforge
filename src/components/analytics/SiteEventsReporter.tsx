'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { installKeyEventTap, reportPageViewForRoute } from '@/lib/site-events';

// The shared root layout's measurement mount. It renders nothing and
// touches no styling: on mount it arms the key-event tap once, and on every
// committed route it reports page_view through the site-events helper at
// the moment the route happens — never batched on page load.
export default function SiteEventsReporter() {
  const pathname = usePathname();

  useEffect(() => {
    installKeyEventTap();
    reportPageViewForRoute(pathname);
  }, [pathname]);

  return null;
}
