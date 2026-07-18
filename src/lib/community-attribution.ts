import type { TrackEventParams } from '@/lib/analytics';

const ATTRIBUTION_STORAGE_KEY = 'cs2practice:community-attribution:v1';
const LANDING_VIEW_SESSION_PREFIX = 'cs2practice:community-landing-view:v1:';
const ATTRIBUTION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_FUTURE_SKEW_MS = 5 * 60 * 1000;

const UTM_LIMITS = {
  utm_source: 100,
  utm_medium: 100,
  utm_campaign: 160,
  utm_content: 160,
} as const;

const UTM_KEYS = Object.keys(UTM_LIMITS) as Array<keyof typeof UTM_LIMITS>;

type CommunityUtm = Pick<
  CommunityAttribution,
  'utm_source' | 'utm_medium' | 'utm_campaign' | 'utm_content'
>;

export type CommunityAttribution = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  landing_path: string;
  captured_at: number;
};

function sanitizeValue(value: string | null, maxLength: number): string {
  return (value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function sanitizeLandingPath(pathname: string): string {
  const safePath = sanitizeValue(pathname, 300);
  return safePath.startsWith('/') ? safePath : '/';
}

function readSanitizedUtm(url: URL): CommunityUtm {
  return {
    utm_source: sanitizeValue(url.searchParams.get('utm_source'), UTM_LIMITS.utm_source),
    utm_medium: sanitizeValue(url.searchParams.get('utm_medium'), UTM_LIMITS.utm_medium),
    utm_campaign: sanitizeValue(url.searchParams.get('utm_campaign'), UTM_LIMITS.utm_campaign),
    utm_content: sanitizeValue(url.searchParams.get('utm_content'), UTM_LIMITS.utm_content),
  };
}

function hasUtmValues(utm: CommunityUtm): boolean {
  return Boolean(utm.utm_source || utm.utm_medium || utm.utm_campaign || utm.utm_content);
}

function campaignFingerprint(attribution: CommunityUtm): string {
  const value = [
    attribution.utm_source,
    attribution.utm_medium,
    attribution.utm_campaign,
    attribution.utm_content,
  ].join('|');
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(36);
}

function landingViewSessionKey(attribution: CommunityUtm): string {
  return `${LANDING_VIEW_SESSION_PREFIX}${campaignFingerprint(attribution)}`;
}

function hasViewedCampaignThisSession(attribution: CommunityUtm): boolean {
  if (typeof window === 'undefined') return false;

  try {
    return window.sessionStorage.getItem(landingViewSessionKey(attribution)) === '1';
  } catch {
    return false;
  }
}

function parseStoredAttribution(value: string): CommunityAttribution | null {
  try {
    const parsed = JSON.parse(value) as Partial<CommunityAttribution>;
    const capturedAt = typeof parsed.captured_at === 'number' ? parsed.captured_at : NaN;
    const now = Date.now();

    if (
      !Number.isFinite(capturedAt)
      || capturedAt <= 0
      || capturedAt > now + MAX_FUTURE_SKEW_MS
      || now - capturedAt > ATTRIBUTION_TTL_MS
    ) {
      return null;
    }

    const attribution: CommunityAttribution = {
      utm_source: sanitizeValue(parsed.utm_source ?? null, UTM_LIMITS.utm_source),
      utm_medium: sanitizeValue(parsed.utm_medium ?? null, UTM_LIMITS.utm_medium),
      utm_campaign: sanitizeValue(parsed.utm_campaign ?? null, UTM_LIMITS.utm_campaign),
      utm_content: sanitizeValue(parsed.utm_content ?? null, UTM_LIMITS.utm_content),
      landing_path: sanitizeLandingPath(parsed.landing_path ?? '/'),
      captured_at: capturedAt,
    };

    return attribution.utm_source
      || attribution.utm_medium
      || attribution.utm_campaign
      || attribution.utm_content
      ? attribution
      : null;
  } catch {
    return null;
  }
}

export function captureCommunityAttribution(url: URL): CommunityAttribution | null {
  const utm = readSanitizedUtm(url);

  if (!hasUtmValues(utm)) {
    return null;
  }

  const attribution: CommunityAttribution = {
    ...utm,
    landing_path: sanitizeLandingPath(url.pathname),
    captured_at: Date.now(),
  };

  if (typeof window !== 'undefined') {
    const existing = getCommunityAttribution();
    if (
      existing
      && campaignFingerprint(existing) === campaignFingerprint(attribution)
      && hasViewedCampaignThisSession(attribution)
    ) {
      return existing;
    }

    try {
      window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(attribution));
    } catch {
      // Attribution must never interrupt navigation or conversion flows.
    }
  }

  return attribution;
}

export function buildCommunityDesktopLink(
  url: URL,
  fallbackAttribution = getCommunityAttribution(),
): string {
  const currentUtm = readSanitizedUtm(url);
  const hasCurrentUtmParams = UTM_KEYS.some((key) => url.searchParams.has(key));
  const utm = hasCurrentUtmParams ? currentUtm : fallbackAttribution;
  const destination = new URL(url.origin);
  destination.pathname = sanitizeLandingPath(url.pathname);

  if (utm) {
    UTM_KEYS.forEach((key) => {
      const value = sanitizeValue(utm[key], UTM_LIMITS[key]);
      if (value) destination.searchParams.set(key, value);
    });
  }

  return destination.toString();
}

export function getCommunityAttribution(): CommunityAttribution | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = window.localStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!stored) return null;
    const attribution = parseStoredAttribution(stored);
    if (!attribution) {
      window.localStorage.removeItem(ATTRIBUTION_STORAGE_KEY);
    }
    return attribution;
  } catch {
    return null;
  }
}

export function getCommunityAttributionParams(
  attribution = getCommunityAttribution(),
): TrackEventParams {
  if (!attribution) return {};

  return {
    campaign_source: attribution.utm_source || 'unknown',
    campaign_medium: attribution.utm_medium || 'unknown',
    campaign_name: attribution.utm_campaign || 'unknown',
    campaign_content: attribution.utm_content || 'unknown',
    landing_path: attribution.landing_path,
  };
}

export function markCommunityLandingViewed(attribution: CommunityAttribution): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const key = landingViewSessionKey(attribution);
    if (window.sessionStorage.getItem(key) === '1') return false;
    window.sessionStorage.setItem(key, '1');
    return true;
  } catch {
    // If session storage is unavailable, favor recording the landing over losing it.
    return true;
  }
}
