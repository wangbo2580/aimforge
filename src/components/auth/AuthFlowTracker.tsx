'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

const TRACKING_PARAMS = [
  'auth_result',
  'auth_source',
  'auth_intent',
  'auth_error',
  'profile_created',
];

export default function AuthFlowTracker() {
  useEffect(() => {
    const url = new URL(window.location.href);
    const result = url.searchParams.get('auth_result');
    if (result !== 'success' && result !== 'error') return;

    const source = url.searchParams.get('auth_source') ?? 'unknown';
    const intent = url.searchParams.get('auth_intent') ?? 'account';

    if (result === 'success') {
      trackEvent('auth_callback_success', { source, intent, provider: 'google' });
      if (url.searchParams.get('profile_created') === '1') {
        trackEvent('profile_created', { source, intent, provider: 'google' });
      }
    } else {
      trackEvent('auth_callback_error', {
        source,
        intent,
        provider: 'google',
        error_code: url.searchParams.get('auth_error') ?? 'unknown',
      });
    }

    TRACKING_PARAMS.forEach((param) => url.searchParams.delete(param));
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return null;
}
