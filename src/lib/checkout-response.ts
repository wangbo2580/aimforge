export function paypalApprovalUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (!['www.paypal.com', 'www.sandbox.paypal.com'].includes(url.hostname)) return null;
    return url.href;
  } catch { return null; }
}

export function subscriptionPlan(body: unknown): 'monthly' | 'annual' | null {
  if (!body || typeof body !== 'object' || !('plan' in body)) return null;
  return body.plan === 'monthly' || body.plan === 'annual' ? body.plan : null;
}
