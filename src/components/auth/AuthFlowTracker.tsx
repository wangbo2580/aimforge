'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';
import { getCommunityAttributionParams } from '@/lib/community-attribution';
import {
  normalizeAuthError,
  normalizeAuthFlowId,
  normalizeAuthIntent,
  normalizeAuthSource,
} from '@/lib/auth-flow';

const TRACKING_PARAMS = [
  'auth_result',
  'auth_source',
  'auth_intent',
  'auth_error',
  'auth_flow_id',
  'profile_created',
] as const;

export default function AuthFlowTracker() {
  useEffect(() => {
    const url = new URL(window.location.href);
    const result = url.searchParams.get('auth_result');
    if (result !== 'success' && result !== 'error') return;

    const source = normalizeAuthSource(url.searchParams.get('auth_source'));
    const intent = normalizeAuthIntent(url.searchParams.get('auth_intent'));
    const authFlowId = normalizeAuthFlowId(url.searchParams.get('auth_flow_id'));
    const flowParams = authFlowId ? { auth_flow_id: authFlowId } : {};

    if (result === 'success') {
      trackEvent('auth_callback_success', {
        source,
        intent,
        provider: 'google',
        ...flowParams,
        ...getCommunityAttributionParams(),
      });
      if (url.searchParams.get('profile_created') === '1') {
        trackEvent('profile_created', {
          source,
          intent,
          provider: 'google',
          ...flowParams,
          ...getCommunityAttributionParams(),
        });
      }
    } else {
      trackEvent('auth_callback_error', {
        source,
        intent,
        provider: 'google',
        error_code: normalizeAuthError(url.searchParams.get('auth_error')),
        ...flowParams,
        ...getCommunityAttributionParams(),
      });
    }

    TRACKING_PARAMS.forEach((param) => url.searchParams.delete(param));
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return null;
}
