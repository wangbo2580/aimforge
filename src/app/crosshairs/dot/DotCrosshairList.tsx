'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Crosshair } from '@/data/crosshairs';
import { CrosshairCodePreview } from '@/components/ui/CrosshairPreview';
import { trackEvent } from '@/lib/analytics';
import CrosshairCodeNotice from '@/components/ui/CrosshairCodeNotice';

interface Props {
  items: Crosshair[];
}

export default function DotCrosshairList({ items }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyErrorId, setCopyErrorId] = useState<string | null>(null);

  const handleCopy = async (c: Crosshair) => {
    setCopyErrorId(null);
    try {
      await navigator.clipboard.writeText(c.code);
      trackEvent('copy_crosshair', {
        crosshair_id: c.id,
        source_page: 'dot_crosshairs',
      });
      setCopiedId(c.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      setCopyErrorId(c.id);
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {items.map((c) => (
        <div
          key={c.id}
          className="bg-gray-800 rounded-xl p-5 hover:bg-gray-700 transition-colors"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gray-900 rounded-lg flex items-center justify-center overflow-hidden">
              <CrosshairCodePreview
                code={c.code}
                size={46}
                background="transparent"
                fallback={<DotPreview color={c.color} />}
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white">{c.name}</h3>
              {c.player && c.team ? (
                <Link
                  href={`/pro/${c.id}`}
                  className="text-xs text-blue-400 hover:underline"
                >
                  {c.team}
                </Link>
              ) : (
                <span className="text-xs text-gray-500 capitalize">{c.category}</span>
              )}
            </div>
          </div>

          {c.description && (
            <p className="text-sm text-gray-400 mb-3">{c.description}</p>
          )}

          <CrosshairCodeNotice code={c.code}/>
          <div className="bg-gray-900 rounded-lg p-3 mb-3">
            <code className="text-xs text-green-400 break-all">{c.code}</code>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(c)}
            className={`w-full py-2 rounded-lg font-medium transition-colors ${
              copiedId === c.id
                ? 'bg-green-600 text-white'
                : 'bg-blue-600 hover:bg-blue-500 text-white'
            }`}
          >
            {copiedId === c.id ? '✓ Copied' : 'Copy code'}
          </button>
          {copyErrorId === c.id && <p role="alert" className="mt-2 text-sm text-amber-200">Clipboard access was blocked. Select and copy the code shown above.</p>}
        </div>
      ))}
    </div>
  );
}

function DotPreview({ color }: { color: string }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="2" fill={color} />
    </svg>
  );
}
