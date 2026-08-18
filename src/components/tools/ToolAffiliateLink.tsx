'use client';

import { amazonSearchLink } from '@/lib/amazon-affiliate';
import { trackEvent } from '@/lib/analytics';

interface ToolAffiliateLinkProps {
  toolSlug: string;
  query: string;
  label: string;
  placement: string;
  description?: string;
}

export default function ToolAffiliateLink({
  toolSlug,
  query,
  label,
  placement,
  description,
}: ToolAffiliateLinkProps) {
  const href = amazonSearchLink(query);
  const handleClick = () => {
    const params = {
      tool_slug: toolSlug,
      placement,
      merchant: 'amazon',
      product_query: query,
    };
    trackEvent('tool_gear_cta_click', params);
    trackEvent('affiliate_outbound_click', params);
  };

  return (
    <aside className="rounded-xl border border-gray-700 bg-gray-950/70 p-4">
      <p className="text-sm font-semibold text-white">{label}</p>
      {description ? <p className="mt-1 text-sm leading-6 text-gray-400">{description}</p> : null}
      <a
        href={href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        onClick={handleClick}
        onAuxClick={handleClick}
        className="mt-3 inline-flex rounded-lg border border-blue-500/40 px-4 py-2 text-sm font-semibold text-blue-300 hover:bg-blue-500/10"
      >
        Compare current listings
        <span className="ml-2" aria-hidden="true">↗</span>
      </a>
      <p className="mt-2 text-[11px] leading-4 text-gray-600">
        Amazon search link. As an Amazon Associate we may earn from qualifying purchases at no extra cost to you.
      </p>
    </aside>
  );
}

