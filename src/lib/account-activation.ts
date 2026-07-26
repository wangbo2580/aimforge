import { trackEvent } from '@/lib/analytics';
import { getCommunityAttributionParams } from '@/lib/community-attribution';
import { normalizeAuthSource } from '@/lib/auth-flow';

type ActivationMethod = 'import' | 'save';

interface AccountActivationInput {
  userId: string;
  activationMethod: ActivationMethod;
  source: string;
  baselineCount: number;
}

const STORAGE_KEY_PREFIX = 'cs2practice:account-activated:v1:';
const VALID_USER_ID = /^[A-Za-z0-9_-]{8,128}$/;
const activatedThisPage = new Set<string>();

function getStorageKey(userId: string) {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

export function trackAccountActivation({
  userId,
  activationMethod,
  source,
  baselineCount,
}: AccountActivationInput): boolean {
  if (typeof window === 'undefined' || !VALID_USER_ID.test(userId) || baselineCount < 1) {
    return false;
  }

  if (activatedThisPage.has(userId)) return false;

  let dedupeScope: 'browser' | 'page' = 'page';
  try {
    const storageKey = getStorageKey(userId);
    if (window.localStorage.getItem(storageKey)) return false;
    window.localStorage.setItem(storageKey, String(Date.now()));
    dedupeScope = 'browser';
  } catch {
    // Private browsing and storage policies can block localStorage. The in-memory
    // guard still prevents duplicate events during the current page lifecycle.
  }

  activatedThisPage.add(userId);
  trackEvent('account_activated', {
    activation_method: activationMethod,
    source: normalizeAuthSource(source, 'baseline'),
    baseline_count: Math.floor(baselineCount),
    page_path: window.location.pathname,
    dedupe_scope: dedupeScope,
    ...getCommunityAttributionParams(),
  });
  return true;
}
