export function isPublicPath(path: string) {
  return !/^\/(?:account|admin|api|auth|billing|login|upgrade|settings|stats|pro-beta|checkout|payment|callback)(?:\/|$)/i.test(path);
}

export function privacySignal() {
  return typeof navigator !== 'undefined' && (navigator.doNotTrack === '1'
    || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
}

export function validSource(value: string | null) {
  return value && /^[a-z0-9_-]{1,48}$/i.test(value) ? value : undefined;
}

export function basicAllowed() {
  if (typeof window === 'undefined' || privacySignal() || !isPublicPath(window.location.pathname)) return false;
  if (window.location.origin && window.location.origin !== 'https://www.cs2practice.com') return false;
  try { return window.localStorage.getItem('cs2_measurement_v1') !== 'no'; } catch { return true; }
}

export function pageDetails(path: string, search: string, referrer: string) {
  let referringOrigin = '';
  try {
    const link = new URL(referrer);
    if (link.protocol === 'https:' || link.protocol === 'http:') referringOrigin = link.origin;
  } catch { /* direct */ }
  const source = validSource(new URLSearchParams(search).get('utm_source'));
  return {
    page_location: 'https://www.cs2practice.com' + path,
    page_referrer: referringOrigin,
    ...(source ? { campaign_source: source } : {}),
  };
}
