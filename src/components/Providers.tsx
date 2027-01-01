'use client';

// 客户端 Provider 包装器

import { ReactNode, Suspense, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import BannerCoverage from '@/components/ads/BannerCoverage';
import bannerPages from '@/config/banner-pages.json';
import { I18nProvider } from '@/lib/i18n';
import { EntitlementsProvider } from '@/lib/entitlements/context';
import CloudSyncManager from '@/components/sync/CloudSyncManager';
import AuthFlowTracker from '@/components/auth/AuthFlowTracker';
import CommunityAttributionTracker from '@/components/analytics/CommunityAttributionTracker';
import AuthSessionTracker from '@/components/analytics/AuthSessionTracker';

const bannerPaths = new Set(bannerPages);

function bannerDocument(path: string) {
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || !bannerPaths.has(path)) return 'strict';
  // A new ad-enabled URL needs its own document. In-place state changes
  // (including starting another round) keep the one-placement limit.
  return path;
}

export default function Providers({ children }: { children: ReactNode }) {
  // A client-side navigation does not apply the destination document's CSP.
  // Keep normal Next navigation within each group and load a fresh document
  // across groups, before any destination components or trackers mount.
  const path = usePathname();
  const [initialPolicy] = useState(() => bannerDocument(path));
  const needsDocument = initialPolicy !== bannerDocument(path);

  useEffect(() => {
    if (needsDocument) {
      // Fallback for router-driven navigation without an anchor click.
      window.location.reload();
      return;
    }
    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
        || event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      if (link.origin !== location.origin || bannerDocument(link.pathname) === initialPolicy) return;
      event.preventDefault();
      window.location.assign(link.href);
    }
    document.addEventListener('click', navigate, true);
    return () => document.removeEventListener('click', navigate, true);
  }, [initialPolicy, needsDocument]);

  if (needsDocument) return null;
  return (
    <I18nProvider>
      <AuthSessionTracker>
        <EntitlementsProvider>
          <Suspense fallback={null}>
            <CommunityAttributionTracker />
          </Suspense>
          <BannerCoverage enabled={bannerPaths.has(path)} />
          {children}
          <AuthFlowTracker />
          <CloudSyncManager />
        </EntitlementsProvider>
      </AuthSessionTracker>
    </I18nProvider>
  );
}
