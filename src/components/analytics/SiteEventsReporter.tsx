'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { installKeyEventTap, reportPageViewForRoute, reportSiteEvent } from '@/lib/site-events';

// The shared root layout's measurement mount. It renders nothing and
// touches no styling: on mount it arms the key-event tap once, and on every
// committed route it reports page_view through the site-events helper at
// the moment the route happens — never batched on page load.
export default function SiteEventsReporter() {
  const pathname = usePathname();

  useEffect(() => {
    installKeyEventTap();
    const onExport = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[download], [data-shipsite-export]')) {
        reportSiteEvent('export');
      }
    };
    document.addEventListener('click', onExport, true);
    return () => document.removeEventListener('click', onExport, true);
  }, []);

  useEffect(() => {
    reportPageViewForRoute(pathname);
  }, [pathname]);

  return null;
}
