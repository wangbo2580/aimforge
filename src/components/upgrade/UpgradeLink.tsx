'use client';

import Link from 'next/link';
import type { ComponentProps, MouseEvent } from 'react';
import type { TrackEventParams } from '@/lib/analytics';
import { trackUpgradeCtaClick } from '@/lib/upgrade-tracking';

interface UpgradeLinkProps extends ComponentProps<typeof Link> {
  source: string;
  trackingParams?: Omit<TrackEventParams, 'source'>;
}

export default function UpgradeLink({
  source,
  trackingParams,
  href,
  onClick,
  ...props
}: UpgradeLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const destination = typeof href === 'string' ? href : href.pathname ?? '';
    trackUpgradeCtaClick(source, destination, trackingParams);
    onClick?.(event);
  };

  return <Link {...props} href={href} onClick={handleClick} />;
}
