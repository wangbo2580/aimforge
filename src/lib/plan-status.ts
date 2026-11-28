// Single source of truth for "is this profile row a Pro member right now?".
// Used by the server-side entitlement check and by the Account page so a lapsed
// `pro` row (paid period ended) is treated identically everywhere: a free account.

export function isPlanActive(
  plan: string | null | undefined,
  planExpiresAt: string | null | undefined,
  now: number = Date.now(),
): boolean {
  if (plan !== 'pro') return false;
  // No expiry means lifetime Pro; otherwise Pro lasts until the paid period ends.
  if (!planExpiresAt) return true;
  const expiresAt = new Date(planExpiresAt).getTime();
  return Number.isFinite(expiresAt) && expiresAt > now;
}
