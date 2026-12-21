// Supabase persistence for Creem billing. Every write uses the service_role admin
// client; the browser never touches billing tables directly.

import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '../supabase/admin';
import type { CreemMode, PlanKey } from '../creem/config';
import type { BillingStatus, EntitlementDecision } from './state';

export type BillingOrderStatus = 'pending' | 'completed' | 'expired' | 'failed';

export interface BillingOrderRow {
  id: string;
  user_id: string;
  provider: string;
  mode: CreemMode;
  plan_key: PlanKey;
  product_id: string;
  status: BillingOrderStatus;
  creem_checkout_id: string | null;
  creem_checkout_url: string | null;
  creem_order_id: string | null;
  creem_subscription_id: string | null;
  creem_customer_id: string | null;
  amount: number | null;
  currency: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionRow {
  id: number;
  user_id: string;
  provider: string;
  status: BillingStatus | string | null;
  plan_key: PlanKey | null;
  creem_subscription_id: string | null;
  creem_customer_id: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  last_event_at: string | null;
  mode: CreemMode | null;
}

export class BillingRepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BillingRepositoryError';
  }
}

function db(): SupabaseClient {
  return createAdminClient();
}

function nowIso(): string {
  return new Date().toISOString();
}

export async function createPendingOrder(input: {
  orderId: string;
  userId: string;
  mode: CreemMode;
  plan: PlanKey;
  productId: string;
  amount: number;
  currency: string;
}): Promise<BillingOrderRow> {
  const { data, error } = await db()
    .from('billing_orders')
    .insert({
      id: input.orderId,
      user_id: input.userId,
      provider: 'creem',
      mode: input.mode,
      plan_key: input.plan,
      product_id: input.productId,
      amount: input.amount,
      currency: input.currency,
      status: 'pending',
    })
    .select()
    .single();
  if (error) throw new BillingRepositoryError(`create_pending_order: ${error.code ?? 'unknown'}`);
  return data as BillingOrderRow;
}

export async function attachCheckout(orderId: string, checkoutId: string, checkoutUrl: string): Promise<void> {
  const { error } = await db()
    .from('billing_orders')
    .update({ creem_checkout_id: checkoutId, creem_checkout_url: checkoutUrl, updated_at: nowIso() })
    .eq('id', orderId);
  if (error) throw new BillingRepositoryError(`attach_checkout: ${error.code ?? 'unknown'}`);
}

export async function markOrderFailed(orderId: string): Promise<void> {
  const { error } = await db()
    .from('billing_orders')
    .update({ status: 'failed', updated_at: nowIso() })
    .eq('id', orderId)
    .eq('status', 'pending');
  if (error) throw new BillingRepositoryError(`mark_order_failed: ${error.code ?? 'unknown'}`);
}

export async function markOrderCompleted(
  orderId: string,
  refs: { providerOrderId: string | null; subscriptionId: string | null; customerId: string | null },
): Promise<void> {
  const { error } = await db()
    .from('billing_orders')
    .update({
      status: 'completed',
      creem_order_id: refs.providerOrderId,
      creem_subscription_id: refs.subscriptionId,
      creem_customer_id: refs.customerId,
      updated_at: nowIso(),
    })
    .eq('id', orderId);
  if (error) throw new BillingRepositoryError(`mark_order_completed: ${error.code ?? 'unknown'}`);
}

export async function getOrder(orderId: string): Promise<BillingOrderRow | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId)) return null;
  const { data, error } = await db().from('billing_orders').select('*').eq('id', orderId).maybeSingle();
  if (error) throw new BillingRepositoryError(`get_order: ${error.code ?? 'unknown'}`);
  return (data as BillingOrderRow | null) ?? null;
}

export async function getOrderByCheckoutId(checkoutId: string): Promise<BillingOrderRow | null> {
  const { data, error } = await db()
    .from('billing_orders')
    .select('*')
    .eq('creem_checkout_id', checkoutId)
    .maybeSingle();
  if (error) throw new BillingRepositoryError(`get_order_by_checkout: ${error.code ?? 'unknown'}`);
  return (data as BillingOrderRow | null) ?? null;
}

/** Most recent still-payable checkout for this user in this environment (resume support). */
export async function getResumableOrder(userId: string, mode: CreemMode, plan: PlanKey): Promise<BillingOrderRow | null> {
  const { data, error } = await db()
    .from('billing_orders')
    .select('*')
    .eq('user_id', userId)
    .eq('provider', 'creem')
    .eq('mode', mode)
    .eq('plan_key', plan)
    .eq('status', 'pending')
    .not('creem_checkout_url', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new BillingRepositoryError(`get_resumable_order: ${error.code ?? 'unknown'}`);
  return (data as BillingOrderRow | null) ?? null;
}

export async function hasBlockingOrder(userId: string, mode: CreemMode): Promise<boolean> {
  const { data, error } = await db()
    .from('billing_orders')
    .select('id')
    .eq('user_id', userId)
    .eq('provider', 'creem')
    .eq('mode', mode)
    .in('status', ['pending', 'completed'])
    .limit(1);
  if (error) throw new BillingRepositoryError(`has_blocking_order: ${error.code ?? 'unknown'}`);
  return Array.isArray(data) && data.length > 0;
}

export async function findSubscription(subscriptionId: string): Promise<SubscriptionRow | null> {
  const { data, error } = await db()
    .from('subscriptions')
    .select('id, user_id, provider, status, plan_key, creem_subscription_id, creem_customer_id, current_period_end, cancel_at_period_end, last_event_at, mode')
    .eq('creem_subscription_id', subscriptionId)
    .maybeSingle();
  if (error) throw new BillingRepositoryError(`find_subscription: ${error.code ?? 'unknown'}`);
  return (data as SubscriptionRow | null) ?? null;
}

export async function findUserIdForCustomer(customerId: string): Promise<string | null> {
  const profile = await db()
    .from('profiles')
    .select('id')
    .eq('creem_customer_id', customerId)
    .maybeSingle();
  if (profile.error) throw new BillingRepositoryError(`find_customer_profile: ${profile.error.code ?? 'unknown'}`);
  const profileId = (profile.data as { id?: string } | null)?.id;
  if (profileId) return profileId;
  const sub = await db()
    .from('subscriptions')
    .select('user_id')
    .eq('creem_customer_id', customerId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (sub.error) throw new BillingRepositoryError(`find_customer_subscription: ${sub.error.code ?? 'unknown'}`);
  return (sub.data as { user_id?: string } | null)?.user_id ?? null;
}

/**
 * Upsert one Creem subscription. Returns false when the event is older than the last
 * applied event for that subscription (out-of-order delivery) so callers skip it.
 */
export async function upsertCreemSubscription(input: {
  subscriptionId: string;
  userId: string;
  plan: PlanKey;
  productId: string;
  customerId: string | null;
  status: BillingStatus;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  mode: CreemMode;
  eventAt: string;
}): Promise<boolean> {
  const existing = await findSubscription(input.subscriptionId);
  if (existing && (existing.user_id !== input.userId || existing.mode !== input.mode)) {
    throw new BillingRepositoryError('subscription_owner_or_mode_mismatch');
  }
  if (existing && existing.last_event_at) {
    const lastMs = Date.parse(existing.last_event_at);
    const eventMs = Date.parse(input.eventAt);
    if (Number.isFinite(lastMs) && Number.isFinite(eventMs) && eventMs + 1000 < lastMs) return false;
  }
  const row: Record<string, unknown> = {
    user_id: input.userId,
    provider: 'creem',
    creem_subscription_id: input.subscriptionId,
    plan_key: input.plan,
    plan_id: input.productId,
    status: input.status.toUpperCase(),
    current_period_end: input.periodEnd,
    cancel_at_period_end: input.cancelAtPeriodEnd,
    creem_customer_id: input.customerId ?? existing?.creem_customer_id ?? null,
    mode: input.mode,
    last_event_at: input.eventAt,
    updated_at: nowIso(),
  };
  const { error } = await db().from('subscriptions').upsert(row, { onConflict: 'creem_subscription_id' });
  if (error) throw new BillingRepositoryError(`upsert_subscription: ${error.code ?? 'unknown'}`);
  return true;
}

/** Apply the entitlement decision to profiles. Never clears plan_expires_at for a Pro grant. */
export async function applyEntitlement(userId: string, decision: EntitlementDecision): Promise<void> {
  const patch: Record<string, unknown> = { plan: decision.plan, updated_at: nowIso() };
  if (decision.planExpiresAt || decision.plan === 'free') patch.plan_expires_at = decision.planExpiresAt;
  const { error } = await db().from('profiles').update(patch).eq('id', userId);
  if (error) throw new BillingRepositoryError(`apply_entitlement: ${error.code ?? 'unknown'}`);
}

export async function setCreemCustomer(userId: string, customerId: string): Promise<void> {
  const { error } = await db()
    .from('profiles')
    .update({ creem_customer_id: customerId, updated_at: nowIso() })
    .eq('id', userId);
  if (error) throw new BillingRepositoryError(`set_creem_customer: ${error.code ?? 'unknown'}`);
}

export async function getCreemCustomerId(userId: string): Promise<string | null> {
  const profile = await db()
    .from('profiles')
    .select('creem_customer_id')
    .eq('id', userId)
    .maybeSingle();
  if (profile.error) throw new BillingRepositoryError(`get_customer_profile: ${profile.error.code ?? 'unknown'}`);
  const fromProfile = (profile.data as { creem_customer_id?: string | null } | null)?.creem_customer_id;
  if (fromProfile) return fromProfile;
  const sub = await db()
    .from('subscriptions')
    .select('creem_customer_id')
    .eq('user_id', userId)
    .eq('provider', 'creem')
    .not('creem_customer_id', 'is', null)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (sub.error) throw new BillingRepositoryError(`get_customer_subscription: ${sub.error.code ?? 'unknown'}`);
  return (sub.data as { creem_customer_id?: string | null } | null)?.creem_customer_id ?? null;
}

/**
 * Who the user most recently paid. Drives which management control the Account page
 * shows (Creem customer portal vs. the legacy PayPal cancel endpoint).
 */
export async function getBillingProvider(userId: string): Promise<'creem' | 'paypal' | null> {
  const { data, error } = await db()
    .from('subscriptions')
    .select('provider')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new BillingRepositoryError(`get_billing_provider: ${error.code ?? 'unknown'}`);
  const provider = (data as { provider?: string } | null)?.provider;
  return provider === 'creem' || provider === 'paypal' ? provider : null;
}

export type WebhookClaim = 'new' | 'duplicate' | 'retry';

/** Idempotent claim on (provider, event_id). 'retry' means a previous attempt failed and is re-run. */
export async function claimWebhookEvent(eventId: string, eventType: string): Promise<WebhookClaim> {
  const client = db();
  const { error: insertError } = await client.from('webhook_events').insert({
    provider: 'creem',
    event_id: eventId,
    event_type: eventType,
    result: 'processing',
  });
  if (!insertError) return 'new';

  const { data: existing, error: readError } = await client
    .from('webhook_events')
    .select('result, processed_at')
    .eq('provider', 'creem')
    .eq('event_id', eventId)
    .maybeSingle();
  if (readError || !existing) throw new BillingRepositoryError(`claim_webhook_read: ${readError?.code ?? 'missing'}`);
  const result = (existing as { result?: string | null }).result;
  if (result === 'ok') return 'duplicate';
  if (result === 'processing') {
    const processedAt = Date.parse((existing as { processed_at?: string }).processed_at ?? '');
    // A claim stuck in 'processing' for over a minute is treated as abandoned and re-claimed.
    if (Number.isFinite(processedAt) && Date.now() - processedAt < 60_000) return 'duplicate';
  }
  const { error: reclaimError } = await client
    .from('webhook_events')
    .update({ result: 'processing', processed_at: nowIso(), event_type: eventType })
    .eq('provider', 'creem')
    .eq('event_id', eventId);
  if (reclaimError) throw new BillingRepositoryError(`claim_webhook_reclaim: ${reclaimError.code ?? 'unknown'}`);
  return 'retry';
}

export async function completeWebhookEvent(eventId: string): Promise<void> {
  const { error } = await db()
    .from('webhook_events')
    .update({ result: 'ok', processed_at: nowIso() })
    .eq('provider', 'creem')
    .eq('event_id', eventId);
  if (error) throw new BillingRepositoryError(`complete_webhook: ${error.code ?? 'unknown'}`);
}

export async function failWebhookEvent(eventId: string, reason: string): Promise<void> {
  const { error } = await db()
    .from('webhook_events')
    .update({ result: `error: ${reason.slice(0, 200)}`, processed_at: nowIso() })
    .eq('provider', 'creem')
    .eq('event_id', eventId);
  if (error) throw new BillingRepositoryError(`fail_webhook: ${error.code ?? 'unknown'}`);
}
