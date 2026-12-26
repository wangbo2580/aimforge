import { handleDiagnostic } from './diagnostic-repository';
// Creem webhook processing: raw-body signature verification, idempotent claims,
// provider-event -> local order/subscription/entitlement. Shared with the reconcile
// route so a delayed webhook can be recovered for the current user's own order.

import { planForProductId, type CreemMode, type PlanKey } from '../creem/config';
import { verifyWebhookSignature } from '../creem/client';
import {
  applyEntitlement,
  claimWebhookEvent,
  completeWebhookEvent,
  failWebhookEvent,
  findSubscription,
  findUserIdForCustomer,
  getOrderByCheckoutId,
  getOrder,
  markOrderCompleted,
  setCreemCustomer,
  upsertCreemSubscription,
} from './repository';
import { entitlementFor, fallbackPeriodEnd, statusForEvent, type BillingStatus } from './state';

type UnknownRecord = Record<string, unknown>;

export interface CreemEvent {
  id?: unknown;
  eventType?: unknown;
  created_at?: unknown;
  object?: unknown;
}

export type WebhookOutcome =
  | { ok: true; duplicate?: boolean; ignored?: string; subscriptionId?: string; status?: BillingStatus }
  | { ok: false; error: string };

export function record(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

export function stringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/** Accepts "id" strings and expanded entities alike. */
export function objectId(value: unknown): string | null {
  return stringOrNull(value) ?? stringOrNull(record(value).id);
}

export function productIdOf(value: UnknownRecord): string | null {
  const direct = objectId(value.product);
  if (direct) return direct;
  const items = Array.isArray(value.items) ? value.items : [];
  return stringOrNull(record(items[0]).product_id);
}

export function customerIdOf(value: UnknownRecord): string | null {
  return objectId(value.customer);
}

export function periodEndOf(subscription: unknown): string | null {
  return stringOrNull(record(subscription).current_period_end_date);
}

function eventTime(event: CreemEvent): string {
  const created = event.created_at;
  if (typeof created === 'number' && Number.isFinite(created)) {
    return new Date(created < 1e12 ? created * 1000 : created).toISOString();
  }
  if (typeof created === 'string' && Number.isFinite(Date.parse(created))) return new Date(created).toISOString();
  return new Date().toISOString();
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

export const MAX_WEBHOOK_BYTES = 1_000_000;

/** Persistence seam for subscription-level events (paid, canceled, refunded, ...). */
export interface SubscriptionSyncDeps {
  findSubscription: typeof findSubscription;
  findUserIdForCustomer: typeof findUserIdForCustomer;
  upsertCreemSubscription: typeof upsertCreemSubscription;
  applyEntitlement: typeof applyEntitlement;
}

const defaultSubscriptionDeps = (): SubscriptionSyncDeps => ({
  findSubscription,
  findUserIdForCustomer,
  upsertCreemSubscription,
  applyEntitlement,
});

/** Persistence seam: production uses the Supabase repository, tests pass fakes. */
export interface WebhookDeps {
  claimWebhookEvent: typeof claimWebhookEvent;
  processEvent: typeof processEvent;
  completeWebhookEvent: typeof completeWebhookEvent;
  failWebhookEvent: typeof failWebhookEvent;
  subscriptionDeps?: SubscriptionSyncDeps;
}

const defaultWebhookDeps = (): WebhookDeps => ({
  claimWebhookEvent,
  processEvent,
  completeWebhookEvent,
  failWebhookEvent,
});

export async function handleCreemWebhook(request: Request, deps: WebhookDeps = defaultWebhookDeps()): Promise<Response> {
  const secret = process.env.CREEM_WEBHOOK_SECRET;
  const mode = (process.env.CREEM_MODE === 'test' || process.env.CREEM_MODE === 'prod') ? process.env.CREEM_MODE : null;
  if (!secret || secret.length < 8 || !mode) return json({ error: 'not_configured' }, 503);

  const declared = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > MAX_WEBHOOK_BYTES) return json({ error: 'payload_too_large' }, 413);
  const rawBody = await request.text();
  if (rawBody.length > MAX_WEBHOOK_BYTES) return json({ error: 'payload_too_large' }, 413);

  // Always verify over the untouched raw body before parsing.
  if (!(await verifyWebhookSignature(rawBody, request.headers, secret))) {
    return json({ error: 'invalid_signature' }, 401);
  }

  let event: CreemEvent;
  try {
    event = JSON.parse(rawBody) as CreemEvent;
  } catch {
    return json({ error: 'invalid_event' }, 400);
  }
  const eventId = stringOrNull(event.id);
  const eventType = stringOrNull(event.eventType);
  if (!eventId || !eventType || !event.object || typeof event.object !== 'object') {
    return json({ error: 'invalid_event' }, 400);
  }

  // Environment guard: a test-mode event (including the dashboard's signed sample) must
  // never mutate production billing state, and production events never touch a test worker.
  const objectMode = stringOrNull(record(event.object).mode);
  if (objectMode && objectMode !== mode) return json({ ok: true, ignored: 'environment_mismatch' });

  const claim = await deps.claimWebhookEvent(eventId, eventType);
  if (claim === 'duplicate') return json({ ok: true, duplicate: true });

  try {
    const outcome = await deps.processEvent(event, eventId, eventType, mode, deps.subscriptionDeps);
    await deps.completeWebhookEvent(eventId);
    return json({ ok: true, ...(claim === 'retry' ? { retried: true } : {}), ...outcome }, 200);
  } catch (error) {
    await deps.failWebhookEvent(eventId, error instanceof Error ? error.message : String(error));
    console.error('[creem] webhook processing failed', { eventId, eventType });
    // Non-2xx so Creem retries; a retry of the same event id re-claims the failed row above.
    return json({ error: 'webhook_processing_failed' }, 500);
  }
}

type ProcessOutcome = { ignored?: string; subscriptionId?: string; status?: BillingStatus };

export async function processEvent(
  event: CreemEvent,
  eventId: string,
  eventType: string,
  mode: CreemMode,
  subscriptionDeps: SubscriptionSyncDeps = defaultSubscriptionDeps(),
): Promise<ProcessOutcome> {
  const object = record(event.object);
  const eventAt = eventTime(event);
  if (await handleDiagnostic(eventType, object, mode)) return {};

  if (eventType === 'checkout.completed') {
    const outcome = await completeCheckoutFromProvider(object, mode, eventAt);
    if (!outcome.ok) {
      console.warn('[creem] checkout.completed ignored', { eventId, reason: outcome.reason });
      return { ignored: outcome.reason };
    }
    return { subscriptionId: outcome.subscriptionId ?? undefined, status: 'active' };
  }

  if (eventType === 'refund.created') {
    const transaction = record(object.transaction);
    const refundAmount = Number(object.refund_amount ?? 0);
    const paidAmount = Number(transaction.amount_paid ?? transaction.amount ?? 0);
    const subscription = record(object.subscription);
    // Only a full refund of a paid subscription revokes access; partial refunds do not.
    if (objectId(subscription) && paidAmount > 0 && refundAmount >= paidAmount) {
      return syncSubscription(subscription, 'refunded', eventAt, mode, subscriptionDeps);
    }
    return { ignored: 'partial_or_unknown_refund' };
  }

  if (eventType === 'dispute.created') {
    const subscription = record(object.subscription);
    if (objectId(subscription)) return syncSubscription(subscription, 'disputed', eventAt, mode, subscriptionDeps);
    return { ignored: 'dispute_without_subscription' };
  }

  const status = statusForEvent(eventType, object.status);
  if (!status) return { ignored: 'unhandled_event' };
  return syncSubscription(object, status, eventAt, mode, subscriptionDeps);
}

export async function syncSubscription(
  object: UnknownRecord,
  status: BillingStatus,
  eventAt: string,
  mode: CreemMode,
  deps: SubscriptionSyncDeps = defaultSubscriptionDeps(),
): Promise<ProcessOutcome> {
  const subscriptionId = objectId(object.id);
  if (!subscriptionId) return { ignored: 'missing_subscription_id' };

  const productId = productIdOf(object);
  let plan = planForProductId(productId);
  const customerId = customerIdOf(object);

  // Identity: a stored subscription row is authoritative. Checkout metadata (set by our
  // own server) binds a subscription the first time it is seen; a signed event whose
  // metadata names a different owner than the stored row is ignored instead of moving
  // the subscription (or failing on a foreign key) — the customer mapping is the last resort.
  const existing = await deps.findSubscription(subscriptionId);
  const metadataUserId = stringOrNull(record(object.metadata).userId);
  let userId: string | null;
  if (existing) {
    if (metadataUserId && metadataUserId !== existing.user_id) {
      return { ignored: 'user_mismatch', subscriptionId, status };
    }
    userId = existing.user_id;
    plan = plan ?? existing.plan_key;
  } else {
    userId = metadataUserId;
  }
  if (!userId && customerId) userId = await deps.findUserIdForCustomer(customerId);
  if (!userId || !plan) return { ignored: 'unmappable_subscription' };

  const periodEnd = periodEndOf(object) ?? fallbackPeriodEnd(plan);
  const decision = entitlementFor(status, periodEnd);
  const applied = await deps.upsertCreemSubscription({
    subscriptionId,
    userId,
    plan,
    productId: productId ?? '',
    customerId,
    status,
    periodEnd,
    cancelAtPeriodEnd: decision.cancelAtPeriodEnd,
    mode,
    eventAt,
  });
  if (!applied) return { ignored: 'stale_event', subscriptionId, status };
  await deps.applyEntitlement(userId, decision);
  return { subscriptionId, status };
}

export type CompletionOutcome =
  | { ok: true; orderId: string; userId: string; subscriptionId: string | null }
  | { ok: false; reason: string };

/** Persistence seam for checkout completion (webhook + reconcile share it). */
export interface CheckoutCompletionDeps {
  getOrder: typeof getOrder;
  getOrderByCheckoutId: typeof getOrderByCheckoutId;
  upsertCreemSubscription: typeof upsertCreemSubscription;
  applyEntitlement: typeof applyEntitlement;
  setCreemCustomer: typeof setCreemCustomer;
  markOrderCompleted: typeof markOrderCompleted;
}

const defaultCompletionDeps = (): CheckoutCompletionDeps => ({
  getOrder,
  getOrderByCheckoutId,
  upsertCreemSubscription,
  applyEntitlement,
  setCreemCustomer,
  markOrderCompleted,
});

/**
 * Bind a completed Creem checkout to the local pending order that created it, then
 * grant the entitlement. Every mismatch fails closed without touching access.
 * Used by the webhook and by the authenticated reconcile route.
 */
export async function completeCheckoutFromProvider(
  checkout: UnknownRecord,
  mode: CreemMode,
  eventAt: string = new Date().toISOString(),
  deps: CheckoutCompletionDeps = defaultCompletionDeps(),
): Promise<CompletionOutcome> {
  if (stringOrNull(checkout.status) !== 'completed') return { ok: false, reason: 'checkout_not_completed' };

  const checkoutId = objectId(checkout.id) ?? stringOrNull(checkout.id) ?? '';
  const requestId = stringOrNull(checkout.request_id);
  let order = requestId ? await deps.getOrder(requestId) : null;
  if (!order && checkoutId) order = await deps.getOrderByCheckoutId(checkoutId);
  if (!order) return { ok: false, reason: 'no_local_order' };
  if (order.mode !== mode) return { ok: false, reason: 'order_environment_mismatch' };

  const metadataUserId = stringOrNull(record(checkout.metadata).userId);
  if (!metadataUserId || metadataUserId !== order.user_id) return { ok: false, reason: 'user_mismatch' };

  const productId = productIdOf(checkout);
  const planFromProduct = planForProductId(productId);
  if (productId && productId !== order.product_id) return { ok: false, reason: 'product_mismatch' };
  const plan = (planFromProduct ?? order.plan_key) as PlanKey;
  if (plan !== order.plan_key) return { ok: false, reason: 'plan_mismatch' };

  if (order.creem_checkout_id && order.creem_checkout_id !== checkoutId) return { ok: false, reason: 'checkout_mismatch' };
  if (requestId && requestId !== order.id) return { ok: false, reason: 'request_mismatch' };
  if (order.status === 'completed') return { ok: true, orderId: order.id, userId: order.user_id, subscriptionId: order.creem_subscription_id };

  const subscription = record(checkout.subscription);
  const subscriptionId = objectId(checkout.subscription) ?? (checkoutId ? `checkout:${checkoutId}` : null);
  const customerId = customerIdOf(checkout) ?? objectId(subscription.customer);
  const providerOrderId = objectId(checkout.order);
  const periodEnd = periodEndOf(subscription) ?? fallbackPeriodEnd(plan);
  const decision = entitlementFor('active', periodEnd);

  if (subscriptionId) {
    const applied = await deps.upsertCreemSubscription({
      subscriptionId,
      userId: order.user_id,
      plan,
      productId: order.product_id,
      customerId,
      status: 'active',
      periodEnd,
      cancelAtPeriodEnd: false,
      mode,
      eventAt,
    });
    if (!applied) return { ok: false, reason: 'stale_event' };
  }
  await deps.applyEntitlement(order.user_id, decision);
  if (customerId) await deps.setCreemCustomer(order.user_id, customerId);
  await deps.markOrderCompleted(order.id, {
    providerOrderId,
    subscriptionId,
    customerId,
  });
  return { ok: true, orderId: order.id, userId: order.user_id, subscriptionId };
}
