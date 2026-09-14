'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';
import { observeActivity } from '@/lib/activity-measurement';

export default function RetentionTracker() {
  useEffect(() => {
    const observe = () => {
      if (document.visibilityState !== 'visible') return;
      try {
        for (const event of observeActivity(window.localStorage, 'visit')) trackEvent(event.name, event.params);
      } catch { /* Storage access can be disabled by the browser. */ }
    };
    observe();
    window.addEventListener('focus', observe);
    document.addEventListener('visibilitychange', observe);
    const timer = window.setInterval(observe, 60_000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', observe);
      document.removeEventListener('visibilitychange', observe);
    };
  }, []);

  return null;
}
