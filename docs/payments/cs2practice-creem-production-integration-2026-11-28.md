# CS2 Practice — Creem Production Integration Record

Site-local record required by the Creem integration runbook. **No secrets, API keys,
webhook secrets, customer PII or raw webhook bodies belong in this file.**

## Status (2026-11-28)

| Layer | State | Evidence |
|---|---|---|
| Code + local checks | `LOCAL_VERIFIED` | `npx tsc --noEmit` clean; `npm run test:billing` 39/39; full suite 158/158; eslint 0 errors; `opennextjs-cloudflare build` passes |
| Test Mode platform + transactions | `TEST_MODE_VERIFIED` | Real test-card payments on `cs2practice-creem-test.<account>.workers.dev` for **monthly and annual**: order → `checkout.completed`/`subscription.paid` webhooks → `subscriptions` ACTIVE → `profiles.plan='pro'`; Customer Portal + cancellation → `subscription.canceled`; negatives: unsigned 401, replay → `duplicate`, foreign environment → ignored, unknown order/subscription → ignored, metadata/owner conflict → `user_mismatch`. Test users, orders and events removed afterwards (production DB back to baseline). |
| Production products / key / webhook / secrets | `PRODUCTION_CONFIGURED` | Products `prod_1CeMvIosL8cYXfJoX0kI0G` (monthly) and `prod_1Hsk0x4MQJXK1Os5eSaZR3` (annual); webhook `wh_3NPwtPtlAPnTRo22tPf1sL` (13 events, enabled); API key `cs2practice-live-runtime-2` (8 permissions); full tuple bound to Worker `cs2practice` via `wrangler secret bulk .dev.vars` |
| Deployed live no-charge smoke | `PRODUCTION_CHECKOUT_READY` | Worker version `82dda3b3-f74e-4b07-a6ff-4395bc34267d` on `cs2practice.com/*` + `www.cs2practice.com/*`: `/api/me` 200 (Cloudflare), `/upgrade` live buttons, Creem **Dashboard "Send test event" → HTTP 200 `{"ok":true,"ignored":"no_local_order"}`**, unsigned → 401, signed local event → 200, PayPal create → 410, authenticated live checkout `ch_3zk78eNOl1WPSxg3ZKNqm0` created and resumed (`www.creem.io/checkout/…`, $4.99 / 月, 小计 = 总计 = $4.99, Merchant of Record footer) **without entering payment details**; smoke order marked `failed` |
| First real payment | `FIRST_REAL_PAYMENT_PENDING` | Requires separate explicit authorization |

## Manifest

| Field | Value |
|---|---|
| Store approval evidence | Creem Dashboard (live mode): banner "您已上线。cs2practice 现在可以接受付款", onboarding step "已验证 — 进行首次付款" (2026-11-28). Store identifier `cs2practice`. |
| Site origin | `https://www.cs2practice.com` (Cloudflare Worker `cs2practice`, OpenNext; Workers Routes, no DNS change) |
| Success path | `/billing/return?checkout_id={checkout_id}` — `noindex`; calls `/api/billing/reconcile` then polls `/api/me` |
| Webhook path | `POST /api/webhooks/creem` — raw-body signature, idempotent by event id |
| Account path | `/account` — "Manage subscription" → `POST /api/billing/portal` (Creem customer portal); "Cancel subscription (PayPal)" only when the latest subscription row is PayPal; lapsed `pro` rows render as Free |
| Checkout route | `POST /api/checkout/creem` — body `{ plan: 'monthly' \| 'annual' }` only; resumable pending checkout |
| Legacy PayPal | `POST /api/paypal/create-subscription` retired with HTTP 410; `/api/paypal/webhook` and `/api/paypal/cancel` kept for earlier subscriptions |
| Auth provider | Supabase (Google only; cookie session via `src/proxy.ts`) |
| Database and migration | Supabase project `tpwprczizgpntathvnkb` — `supabase/migrations/20261128120000_creem_billing.sql` **applied 2026-11-28** after exporting `profiles`/`subscriptions`/`webhook_events` to a local gitignored backup |
| Deployment | `wrangler.jsonc` → Worker `cs2practice` (version `82dda3b3-f74e-4b07-a6ff-4395bc34267d`); test worker `wrangler.creem-test.jsonc` → `cs2practice-creem-test.<account>.workers.dev` (version `e8c63bea-af8a-4a70-a907-67ba5549aa0e`) |
| Plan keys and entitlements | `monthly` = $4.99 USD / every-month; `annual` = $39.99 USD / every-year. Entitlement = `profiles.plan='pro'` + `profiles.plan_expires_at` (no expiry = lifetime; lapsed = free — `src/lib/plan-status.ts`). No one-time products. |
| Tax presentation | **`inclusive`** (owner decision 2026-11-28): listed price is the total paid; Creem splits tax out of it. Live checkout verified 小计 = 总计 = $4.99. Changing `tax_mode` later creates a new price version for new checkouts only. |
| Test product IDs | `prod_2SQijUMo9gfhkyR4HHKvQh` (TEST — Monthly), `prod_6WTCyGmJ2UTMV4QBzeYiTr` (TEST — Annual) — mode `test`, external_id `cs2practice-test-pro-*` |
| Production product IDs | `prod_1CeMvIosL8cYXfJoX0kI0G` (CS2 Practice Pro — Monthly), `prod_1Hsk0x4MQJXK1Os5eSaZR3` (CS2 Practice Pro — Annual) — mode `prod`, external_id `cs2practice-pro-*`, `tax_mode=inclusive`, `tax_category=saas` |
| Webhook endpoints | Test: `wh_test_6wZeqItLRLpLE5C5kOKdwA` → `https://cs2practice-creem-test.<account>.workers.dev/api/webhooks/creem`; Production: `wh_3NPwtPtlAPnTRo22tPf1sL` → `https://www.cs2practice.com/api/webhooks/creem` |
| Environment tuple | `CREEM_MODE` (`test`\|`prod`) + `CREEM_API_KEY` + `CREEM_WEBHOOK_SECRET` + `CREEM_PRODUCT_MONTHLY` + `CREEM_PRODUCT_ANNUAL`; switched together, never partially. Production = `prod` + live key + production secret + production product IDs (all present in `.dev.vars`, bound to the Worker). |
| Checkout flag | `NEXT_PUBLIC_CHECKOUT_DISABLED=true` = kill switch (labels + 503). Unset = live (current production state). |
| Expected secret names | `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY` (secrets); `CREEM_MODE`, `CREEM_PRODUCT_MONTHLY`, `CREEM_PRODUCT_ANNUAL` (vars) |
| API key permissions | One key per environment, least privilege: `checkouts:read/write`, `customers:read/write`, `products:read/write`, `webhooks:read/write`. Test: `cs2practice-test-runtime`; Production: `cs2practice-live-runtime-2`. (Orphan `cs2practice-live-runtime` was created but its value was never stored anywhere — delete it in the Dashboard.) |
| Supabase service key | Rotated 2026-11-28: new secret key `cs2practice_cloudflare_worker` bound to both Workers and `.dev.vars*`; the previously leaked `default` secret key was **deleted** (verified HTTP 401). `vercel_cs2practice_integration` untouched. |
| Renewal / cancellation / refund | Auto-renew until cancelled from the Creem portal; access continues to the end of the paid period; full refund or dispute revokes access, partial refund does not; refund requests via contact@cs2practice.com (Refund Policy) |

## Security invariants implemented

- Browser sends only a plan key; the server maps it to a product through environment variables.
- A local `billing_orders` row (`status=pending`) is created **before** calling Creem; `request_id` = order id; `metadata.userId` = authenticated user.
- Webhook verifies the untouched raw body (Standard Webhooks `v1` scheme or legacy `creem-signature`, constant-time compare, 24h tolerance covering Creem's retry window) **before** parsing; event ids are claimed idempotently in `webhook_events`; processing failures return 500 so Creem retries.
- `checkout.completed` grants only when a local order exists for the current environment, `metadata.userId === order.user_id`, product and plan match. Success URLs, dashboard samples, external payment links and client-supplied products never grant access.
- Subscription events treat the **stored subscription row as authoritative**: metadata binds a subscription the first time; a later event whose metadata names a different owner is ignored (`user_mismatch`) instead of moving the subscription or failing on a foreign key (regression tests added 2026-11-28).
- Reconcile only acts on the signed-in user's own pending order and reuses the same completion path.
- Portal customer id is read from server records (`profiles.creem_customer_id` / `subscriptions.creem_customer_id`); the Account page renders no portal button when there is no billing record.
- Test-mode events are ignored by a production worker (`object.mode !== CREEM_MODE`) and vice versa.
- Out-of-order events are dropped (`last_event_at` guard); a missing period end never grants indefinite access (bounded fallback).
- Secrets live only in the deployment platform; nothing is logged from provider payloads.

## Production smoke evidence (no charge)

| Check | Result |
|---|---|
| `GET /api/me` | 200, includes `billingProvider` (new code live, `server: cloudflare`) |
| `GET /upgrade` | live "Subscribe monthly — $4.99/mo" / "Subscribe annually — $39.99/yr"; no "Integration in progress"; PayPal mentioned only as legacy |
| `GET /terms` | names Creem as Merchant of Record; no Vercel |
| Creem Dashboard → Send test event (`checkout.completed`) | **HTTP 200 `{"ok":true,"ignored":"no_local_order"}`** (delivery log `evt_4vmcM13G9CrKzwZfRuAkn6`) |
| Locally signed event, unknown order | 200 `{"ok":true,"ignored":"no_local_order"}` |
| Unsigned webhook | 401 `invalid_signature` |
| Unauthenticated checkout / portal | 401 |
| Authenticated live checkout (owner account) | `ch_3zk78eNOl1WPSxg3ZKNqm0` on `www.creem.io/checkout/prod_1CeMvIosL8cYXfJoX0kI0G/…`, "$4.99 / 月", 小计 $4.99, 总计 $4.99; second click resumed the same checkout; no payment details entered; local order `15244312-…` set to `failed` |
| Account page (lapsed legacy PayPal member) | shows "Free plan" + "Upgrade to Pro" (previously "Pro active" + a dead portal button) |
| Logs | `wrangler tail` could not connect from this network (WebSocket timeout); Workers observability is enabled in `wrangler.jsonc` |

## Remaining actions

1. **First real payment** — only with explicit authorization: smallest plan, verify charge/receipt/tax, webhook, entitlement, portal, cancellation, refund path.
2. Delete the orphan Creem live API key `cs2practice-live-runtime` in Dashboard → Settings → API keys (never stored, unusable).
3. The pending live checkout `ch_3zk78eNOl1WPSxg3ZKNqm0` expires on Creem's side on its own.
4. Legacy PayPal: 4 historical rows, none unexpired; existing `/api/paypal/*` routes stay for safety.
5. Push `feat/creem-billing` and merge when ready (branch is local only).

## Rollback / disable

- Set `NEXT_PUBLIC_CHECKOUT_DISABLED=true` (build-time) and redeploy: purchase buttons show "Integration in progress", `/api/checkout/creem` returns 503 before creating an order; webhooks/portal keep serving existing subscribers.
- Previous Worker versions remain available in the Cloudflare dashboard for rollback.
