# CS2 Practice — Creem Production Integration Record

Site-local record required by the Creem integration runbook. **No secrets, API keys,
webhook secrets, customer PII or raw webhook bodies belong in this file.**

## Status

| Layer | State | Evidence |
|---|---|---|
| Code + local checks | `LOCAL_VERIFIED` | `npx tsc --noEmit` clean; `npm run test:billing` (34 tests) and the full suite (153 tests) pass; `opennextjs-cloudflare build` passes |
| Test Mode platform + transactions | `PENDING` | Needs Test API key from the Store owner (Test products, Test webhook, test Worker) |
| Production products / key / webhook / secrets | `PENDING` | Needs Production API key + Store confirmation |
| Deployed live no-charge smoke | `PENDING` | After production secrets are bound |
| First real payment | `FIRST_REAL_PAYMENT_PENDING` | Requires separate explicit authorization |

## Manifest

| Field | Value |
|---|---|
| Store approval evidence | Store owner reports the Creem Store as APPROVED (2026-11-28). Store name/ID to be confirmed by the owner before platform mutations. |
| Site origin | `https://www.cs2practice.com` (Cloudflare Worker `cs2practice`, OpenNext; Workers Routes, no DNS change) |
| Success path | `/billing/return?checkout_id={checkout_id}` — `noindex`; calls `/api/billing/reconcile` then polls `/api/me` |
| Webhook path | `POST /api/webhooks/creem` — raw-body signature, idempotent by event id |
| Account path | `/account` — "Manage subscription" → `POST /api/billing/portal` (Creem customer portal) |
| Checkout route | `POST /api/checkout/creem` — body `{ plan: 'monthly' \| 'annual' }` only |
| Legacy PayPal | `POST /api/paypal/create-subscription` retired with HTTP 410; `/api/paypal/webhook` and `/api/paypal/cancel` kept for earlier subscriptions |
| Auth provider | Supabase (cookie session via `src/proxy.ts`) |
| Database and migration | Supabase Postgres — `supabase/migrations/20261128120000_creem_billing.sql` (adds `billing_orders`, Creem columns on `profiles`/`subscriptions`/`webhook_events`; RLS enabled, service_role only) |
| Deployment | `wrangler.jsonc` → Worker `cs2practice`; secrets via `wrangler secret bulk .dev.vars` |
| Plan keys and entitlements | `monthly` = $4.99 USD / every-month; `annual` = $39.99 USD / every-year. Entitlement = `profiles.plan='pro'` + `profiles.plan_expires_at`. No one-time products. |
| Tax presentation | **Owner decision pending:** `inclusive` (price shown includes tax) vs `exclusive` (tax added at checkout). Site displays $4.99 / $39.99. |
| Renewal / cancellation / refund | Auto-renew until cancelled from the Creem portal; access continues to the end of the paid period; full refund or dispute revokes access, partial refund does not; refund requests via contact@cs2practice.com (Refund Policy) |
| Test product IDs | _to be recorded after Test setup_ (names must contain "TEST") |
| Production product IDs | _to be recorded after Production setup_ |
| Environment tuple | `CREEM_MODE` (`test`\|`prod`) + `CREEM_API_KEY` + `CREEM_WEBHOOK_SECRET` + `CREEM_PRODUCT_MONTHLY` + `CREEM_PRODUCT_ANNUAL`; switched together, never partially |
| Checkout flag | `NEXT_PUBLIC_CHECKOUT_DISABLED=true` = kill switch (labels + 503). Unset = live. |
| Expected secret names | `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET` (secrets); `CREEM_MODE`, `CREEM_PRODUCT_MONTHLY`, `CREEM_PRODUCT_ANNUAL` (vars) |
| API key permissions | Runtime key: Checkouts read/write, Customers read/write. Setup-only key (revoked afterwards): Products read/write, Webhooks read/write. |
| Webhook events | `checkout.completed`, `subscription.active`, `subscription.paid`, `subscription.trialing`, `subscription.scheduled_cancel`, `subscription.canceled`, `subscription.expired`, `subscription.unpaid`, `subscription.past_due`, `subscription.paused`, `subscription.update`, `refund.created`, `dispute.created` |

## Security invariants implemented

- Browser sends only a plan key; the server maps it to a product through environment variables.
- A local `billing_orders` row (`status=pending`) is created **before** calling Creem; `request_id` = order id; `metadata.userId` = authenticated user.
- Webhook verifies the untouched raw body (Standard Webhooks `v1` scheme or legacy `creem-signature`, constant-time compare, 24h tolerance covering Creem's retry window) **before** parsing; event ids are claimed idempotently in `webhook_events`; processing failures return 500 so Creem retries.
- `checkout.completed` grants only when a local order exists for the current environment, `metadata.userId === order.user_id`, product and plan match. Success URLs, dashboard samples, external payment links and client-supplied products never grant access.
- Reconcile only acts on the signed-in user's own pending order and reuses the same completion path.
- Portal customer id is read from server records (`profiles.creem_customer_id` / `subscriptions.creem_customer_id`).
- Test-mode events are ignored by a production worker (`object.mode !== CREEM_MODE`) and vice versa.
- Out-of-order events are dropped (`last_event_at` guard); a missing period end never grants indefinite access (bounded fallback).
- Secrets live only in the deployment platform; nothing is logged from provider payloads.

## Runbook (next steps)

1. Owner provides: Store name/ID, Test + Production API keys (written to `.dev.vars`, never pasted in chat), tax mode, legacy PayPal subscription decision.
2. Apply migration to production Supabase (with authorization); back up `profiles`/`subscriptions` first.
3. Test Mode: create TEST products + test webhook → `cs2practice-creem-test.<account>.workers.dev`; run a real test-card payment; verify order → subscription → `profiles.plan='pro'`, portal link, duplicate/unsigned/webhook negatives; clean up exact test records.
4. Production: create products, least-privilege key, webhook at the canonical URL; bind secrets; deploy; no-charge smoke (live checkout creation, signed dashboard event → 2xx, unsigned → 401).
5. Report `PRODUCTION_CHECKOUT_READY`; first real charge only with explicit authorization.

## Rollback / disable

- Set `NEXT_PUBLIC_CHECKOUT_DISABLED=true` and redeploy: all purchase buttons show "Integration in progress", `/api/checkout/creem` returns 503 before creating an order; webhooks/portal keep serving existing subscribers.
- Legacy PayPal code paths are untouched except the retired create route (410).
