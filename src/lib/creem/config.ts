import { CHECKOUT_DISABLED } from '../checkout-status';

// Creem billing configuration: the single source of truth for plan keys, prices and
// product mapping. The browser may only send a plan key; the server maps it to a
// product through environment variables and never trusts a client-supplied product.

export type PlanKey = 'monthly' | 'annual';
export type CreemMode = 'test' | 'prod';

export interface PlanDefinition {
  key: PlanKey;
  priceCents: number;
  currency: 'USD';
  billingPeriod: 'every-month' | 'every-year';
  productEnv: 'CREEM_PRODUCT_MONTHLY' | 'CREEM_PRODUCT_ANNUAL';
  productName: string;
  productDescription: string;
}

export const PLANS: Record<PlanKey, PlanDefinition> = {
  monthly: {
    key: 'monthly',
    priceCents: 499,
    currency: 'USD',
    billingPeriod: 'every-month',
    productEnv: 'CREEM_PRODUCT_MONTHLY',
    productName: 'CS2 Practice Pro — Monthly',
    productDescription:
      'CS2 Practice Pro, billed monthly. Unlimited cloud history, weekly reports, personal training plans and unlimited AI Coach follow-ups.',
  },
  annual: {
    key: 'annual',
    priceCents: 3999,
    currency: 'USD',
    billingPeriod: 'every-year',
    productEnv: 'CREEM_PRODUCT_ANNUAL',
    productName: 'CS2 Practice Pro — Annual',
    productDescription:
      'CS2 Practice Pro, billed yearly. Unlimited cloud history, weekly reports, personal training plans and unlimited AI Coach follow-ups.',
  },
};

export function planKey(value: unknown): PlanKey | null {
  return value === 'monthly' || value === 'annual' ? value : null;
}

/** Exactly 'test' or 'prod'; anything else fails closed. */
export function creemMode(): CreemMode | null {
  const value = process.env.CREEM_MODE;
  return value === 'test' || value === 'prod' ? value : null;
}

export function creemApiBase(mode: CreemMode): string {
  return mode === 'prod' ? 'https://api.creem.io' : 'https://test-api.creem.io';
}

export function isPlaceholder(value: string | undefined | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed.length < 8 || /^(PLACEHOLDER|PENDING|FILL_ME|YOUR_|CHANGE_ME|TODO)/i.test(trimmed);
}

export function productIdFor(plan: PlanKey): string | null {
  const value = process.env[PLANS[plan].productEnv];
  return isPlaceholder(value) ? null : (value as string).trim();
}

export function planForProductId(productId: unknown): PlanKey | null {
  if (typeof productId !== 'string' || !productId) return null;
  for (const key of Object.keys(PLANS) as PlanKey[]) {
    if (productIdFor(key) === productId) return key;
  }
  return null;
}

export interface CheckoutConfiguration {
  enabled: boolean;
  reason: string | null;
}

/** Checkout stays disabled until the complete environment tuple is present. */
export function checkoutConfiguration(): CheckoutConfiguration {
  if (CHECKOUT_DISABLED) return { enabled: false, reason: 'checkout_disabled' };
  if (!creemMode()) return { enabled: false, reason: 'mode_not_configured' };
  if (isPlaceholder(process.env.CREEM_API_KEY)) return { enabled: false, reason: 'api_key_not_configured' };
  if (isPlaceholder(process.env.CREEM_WEBHOOK_SECRET)) return { enabled: false, reason: 'webhook_secret_not_configured' };
  if (!productIdFor('monthly') || !productIdFor('annual')) return { enabled: false, reason: 'products_not_configured' };
  return { enabled: true, reason: null };
}

/** Canonical https origin used for success URLs. */
export function siteOrigin(requestUrl?: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured && /^https:\/\//.test(configured)) return configured.replace(/\/+$/, '');
  if (requestUrl) {
    try {
      const url = new URL(requestUrl);
      if (url.protocol === 'https:') return url.origin;
    } catch {
      // fall through to the canonical default
    }
  }
  return 'https://www.cs2practice.com';
}
