const FALLBACK_PATH = '/account';
const AUTH_TRACKING_VALUE_PATTERN = /^[A-Za-z0-9_.:-]+$/;
const AUTH_FLOW_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
const MAX_AUTH_SOURCE_LENGTH = 80;
const MAX_AUTH_ERROR_LENGTH = 80;

export type AuthIntent = 'account' | 'save_baseline' | 'upgrade' | 'ai_followup';
const AUTH_INTENTS = new Set<AuthIntent>(['account', 'save_baseline', 'upgrade', 'ai_followup']);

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

export function normalizeAuthIntent(value: string | null | undefined): AuthIntent {
  return AUTH_INTENTS.has(value as AuthIntent) ? value as AuthIntent : 'account';
}

export function normalizeAuthSource(
  value: string | null | undefined,
  fallback = 'unknown',
): string {
  const normalized = value?.trim() ?? '';
  return normalized
    && normalized.length <= MAX_AUTH_SOURCE_LENGTH
    && AUTH_TRACKING_VALUE_PATTERN.test(normalized)
    ? normalized
    : fallback;
}

export function normalizeAuthError(value: string | null | undefined): string {
  const normalized = value?.trim() ?? '';
  return normalized
    && normalized.length <= MAX_AUTH_ERROR_LENGTH
    && AUTH_TRACKING_VALUE_PATTERN.test(normalized)
    ? normalized
    : 'unknown';
}

export function normalizeAuthFlowId(value: string | null | undefined): string | undefined {
  const normalized = value?.trim() ?? '';
  return AUTH_FLOW_ID_PATTERN.test(normalized) ? normalized : undefined;
}

export function createAuthFlowId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `flow_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
}
