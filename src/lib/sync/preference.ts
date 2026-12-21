'use client';

import { useCallback, useSyncExternalStore } from 'react';

export type CloudSyncPreference = 'enabled' | 'disabled' | 'unset';

const STORAGE_KEY = 'cs2practice-cloud-sync';
export const PER_MODE_CONSENT_KEY = 'cs2practice-baseline-scope';
const CHANGE_EVENT = 'cs2practice-cloud-sync-change';

export function readCloudSyncPreference(): CloudSyncPreference {
  if (typeof window === 'undefined') return 'unset';
  const value = window.localStorage.getItem(STORAGE_KEY);
  return value === 'enabled' || value === 'disabled' ? value : 'unset';
}

export function writeCloudSyncPreference(value: Exclude<CloudSyncPreference, 'unset'>) {
  if (value === 'enabled') window.localStorage.setItem(PER_MODE_CONSENT_KEY, 'per-mode');
  else window.localStorage.removeItem(PER_MODE_CONSENT_KEY);
  window.localStorage.setItem(STORAGE_KEY, value);
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: value }));
}

export function useCloudSyncPreference() {
  const preference = useSyncExternalStore(
    (update) => {
    window.addEventListener(CHANGE_EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(CHANGE_EVENT, update);
      window.removeEventListener('storage', update);
    };
    },
    readCloudSyncPreference,
    () => 'unset',
  );

  const setPreference = useCallback((value: Exclude<CloudSyncPreference, 'unset'>) => {
    writeCloudSyncPreference(value);
  }, []);

  return { preference, setPreference };
}
