const FALLBACK_PATH = '/account';

export type AuthIntent = 'account' | 'save_baseline' | 'upgrade' | 'ai_followup';

export function normalizeNextPath(value: string | null | undefined, fallback = FALLBACK_PATH) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback;

  try {
    const url = new URL(value, 'https://cs2practice.local');
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

export function appendQueryParams(path: string, params: Record<string, string | undefined>) {
  const url = new URL(normalizeNextPath(path), 'https://cs2practice.local');
  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });
  return `${url.pathname}${url.search}${url.hash}`;
}
