'use client';

import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';

interface CopyButtonProps {
  text: string;
  label?: string;
  className?: string;
  /** GA4 event name when copied, e.g. 'copy_crosshair' / 'copy_command' */
  trackingEvent?: string;
  /** Extra params to send with the GA event, e.g. { player: 's1mple' } */
  trackingParams?: Record<string, string | number | undefined>;
}

export default function CopyButton({
  text,
  label = 'Copy',
  className = '',
  trackingEvent,
  trackingParams,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleCopy = async () => {
    setFailed(false);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (trackingEvent) {
        trackEvent(trackingEvent, {
          ...trackingParams,
          content_length: text.length,
        });
      }
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setCopied(false);
      setFailed(true);
      console.error('Failed to copy:', err);
    }
  };

  return (
    <button
      type="button"
      aria-live="polite"
      onClick={handleCopy}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        copied
          ? 'bg-green-600 text-white'
          : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
      } ${className}`}
    >
      {copied ? (
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Copied!
        </span>
      ) : (
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
          {failed ? 'Copy blocked — select text manually' : label}
        </span>
      )}
    </button>
  );
}
