// Pure billing state mapping (no I/O) so the lifecycle rules are unit-testable:
// Creem event -> stored status -> profile entitlement.

import type { PlanKey } from '@/lib/creem/config';

export type BillingStatus =
  | 'pending'
  | 'active'
  | 'trialing'
  | 'scheduled_cancel'
  | 'past_due'
  | 'canceled'
  | 'unpaid'
  | 'expired'
  | 'paused'
  | 'refunded'
  | 'disputed';

const STATUSES: readonly BillingStatus[] = [
  'pending',
  'active',
  'trialing',
  'scheduled_cancel',
  'past_due',
  'canceled',
  'unpaid',
  'expired',
  'paused',
  'refunded',
  'disputed',
];

export function billingStatus(value: unknown): BillingStatus | null {
  return typeof value === 'string' && (STATUSES as readonly string[]).includes(value) ? (value as BillingStatus) : null;
}

/** Creem event types this integration acts on. Anything else is acknowledged and ignored. */
export const HANDLED_EVENTS = [
  'checkout.completed',
  'subscription.active',
  'subscription.paid',
  'subscription.trialing',
  'subscription.scheduled_cancel',
  'subscription.canceled',
  'subscription.expired',
  'subscription.unpaid',
  'subscription.past_due',
  'subscription.paused',
  'subscription.update',
  'refund.created',
  'dispute.created',
] as const;

export function statusForEvent(eventType: string, objectStatus: unknown): BillingStatus | null {
  switch (eventType) {
    case 'checkout.completed':
      return 'active';
    case 'subscription.active':
    case 'subscription.paid':
      return billingStatus(objectStatus) ?? 'active';
    case 'subscription.update':
      return billingStatus(objectStatus) ?? 'active';
    case 'subscription.trialing':
      return 'trialing';
    case 'subscription.scheduled_cancel':
      return 'scheduled_cancel';
    case 'subscription.canceled':
      return 'canceled';
    case 'subscription.expired':
      return 'expired';
    case 'subscription.unpaid':
      return 'unpaid';
    case 'subscription.past_due':
      return 'past_due';
    case 'subscription.paused':
      return 'paused';
    case 'refund.created':
      return 'refunded';
    case 'dispute.created':
      return 'disputed';
    default:
      return null;
  }
}

export interface EntitlementDecision {
  plan: 'pro' | 'free';
  /** ISO timestamp; null means "leave the existing expiry untouched". */
  planExpiresAt: string | null;
  cancelAtPeriodEnd: boolean;
}

/** Conservative period end when the provider omits it: never grants indefinite access. */
export function fallbackPeriodEnd(plan: PlanKey, now = Date.now()): string {
  const days = plan === 'annual' ? 400 : 35;
  return new Date(now + days * 24 * 60 * 60 * 1000).toISOString();
}

export function entitlementFor(
  status: BillingStatus,
  periodEnd: string | null | undefined,
  now = Date.now(),
): EntitlementDecision {
  const endMs = periodEnd ? Date.parse(periodEnd) : NaN;
  const validEnd = Number.isFinite(endMs) ? new Date(endMs).toISOString() : null;
  switch (status) {
    case 'active':
    case 'trialing':
    case 'past_due':
    case 'scheduled_cancel':
      // Paid (or in dunning grace) until the end of the current period. Renewals extend it
      // through subscription.paid; a cancel-at-period-end keeps access until the same date.
      return {
        plan: 'pro',
        planExpiresAt: validEnd,
        cancelAtPeriodEnd: status === 'scheduled_cancel',
      };
    case 'canceled':
      return validEnd && endMs > now
        ? { plan: 'pro', planExpiresAt: validEnd, cancelAtPeriodEnd: true }
        : { plan: 'free', planExpiresAt: null, cancelAtPeriodEnd: true };
    case 'pending':
    case 'unpaid':
    case 'expired':
    case 'paused':
    case 'refunded':
    case 'disputed':
      return { plan: 'free', planExpiresAt: null, cancelAtPeriodEnd: false };
  }
}
