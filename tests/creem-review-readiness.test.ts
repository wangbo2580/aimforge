import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { AI_COACH_DISCLOSURE_EN } from '../src/lib/ai-coach-disclosure.ts';

const source = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

/** Order matters: a guard that appears after the effect it guards protects nothing. */
function assertOrdered(file: string, patterns: RegExp[], label: string) {
  let cursor = -1;
  for (const pattern of patterns) {
    const index = file.slice(cursor + 1).search(pattern);
    assert.ok(index >= 0, `${label}: missing or out of order ${pattern}`);
    cursor = cursor + 1 + index;
  }
}

test('the legacy PayPal signup route is retired with 410; webhook and cancel stay for earlier subscriptions', () => {
  const route = source('src/app/api/paypal/create-subscription/route.ts');
  assert.match(route, /status: 410/);
  assert.match(route, /checkout_moved/);
  assert.doesNotMatch(route, /createSubscription|approveUrl|PAYPAL_PLAN_ID/);

  const paypal = source('src/lib/paypal.ts');
  assert.doesNotMatch(paypal, /export async function createSubscription/, 'no code path may create a PayPal subscription');
  assert.doesNotMatch(paypal, /checkout-pause|PAID_CHECKOUT_PAUSED/);
  assert.match(paypal, /export async function getSubscription/);
  assert.match(paypal, /export async function cancelSubscription/);
  assert.match(paypal, /export async function verifyWebhookSignature/);
  assert.match(paypal, /PAYPAL_WEBHOOK_ID/);

  const webhook = source('src/app/api/paypal/webhook/route.ts');
  assert.match(webhook, /verifyWebhookSignature/);
  assert.match(webhook, /getSubscription/);
  assert.match(source('src/app/api/paypal/cancel/route.ts'), /cancelSubscription/);
  assert.equal(existsSync(new URL('../src/lib/checkout-pause.ts', import.meta.url)), false, 'the pause module is removed');
});

test('Creem checkout authenticates first, creates the local pending order before the provider call, and trusts only a plan key', () => {
  const route = source('src/app/api/checkout/creem/route.ts');
  assertOrdered(
    route,
    [
      /checkoutConfiguration\(\)/,
      /getEntitlements\(\)/,
      /planKey\(/,
      /productIdFor\(plan\)/,
      /createPendingOrder\(\{/,
      /createCheckout\(\{/,
    ],
    'checkout route',
  );
  assert.match(route, /if \(!ent\.userId\) return json\(\{ error: 'unauthorized' \}, 401\)/);
  assert.match(route, /if \(ent\.isPro\) return json\(\{ error: 'already_pro' \}, 409\)/);
  assert.match(route, /requestId: orderId/);
  assert.match(route, /metadata: \{ userId: ent\.userId, plan, orderId \}/);
  assert.doesNotMatch(route, /body\.product|productId:\s*body|approveUrl|paypal/i);
  assert.match(route, /cache-control': 'no-store'/);

  // The browser may only send a plan key; nothing else about the purchase.
  const client = source('src/app/upgrade/UpgradeClient.tsx');
  assert.match(client, /fetch\('\/api\/checkout\/creem'/);
  assert.match(client, /JSON\.stringify\(\{ plan \}\)/);
  assert.equal(client.includes('/^https:\\/\\//i.test(url)'), true, 'redirect only to an https checkout URL');
  assert.doesNotMatch(client, /create-subscription|approveUrl|paypal/i);
  assert.match(client, /Creem, our Merchant of Record/);

  const api = source('src/lib/creem/client.ts');
  assert.match(api, /request_id: input\.requestId/);
  assert.match(api, /product_id: input\.productId/);
});

test('the Creem webhook verifies the untouched raw body before parsing and deduplicates by event id', () => {
  const handler = source('src/lib/billing/webhook.ts');
  assertOrdered(handler, [/request\.text\(\)/, /verifyWebhookSignature\(rawBody, request\.headers, secret\)/, /JSON\.parse\(rawBody\)/], 'webhook handler');
  assert.match(handler, /return json\(\{ error: 'invalid_signature' \}, 401\)/);
  assert.match(handler, /claimWebhookEvent\(eventId, eventType\)/);
  assert.match(handler, /claim === 'duplicate'/);
  assert.match(handler, /return json\(\{ error: 'webhook_processing_failed' \}, 500\)/);
  assert.match(handler, /objectMode !== mode/);
  assert.doesNotMatch(handler, /request\.json\(/);
  assert.match(handler, /timingSafeEqual|verifyWebhookSignature/);

  const client = source('src/lib/creem/client.ts');
  assert.match(client, /timingSafeEqual/);
  assert.match(client, /webhook-signature/);
  assert.match(client, /creem-signature/);
  assert.doesNotMatch(client, /console\.(log|error|warn)/, 'never log provider payloads');

  const route = source('src/app/api/webhooks/creem/route.ts');
  assert.match(route, /handleCreemWebhook\(request\)/);
  assert.equal(source('src/app/billing/return/page.tsx').includes('index: false'), true, 'success page stays noindex');
});

test('portal and reconcile only act on server-side records that belong to the signed-in user', () => {
  const portal = source('src/app/api/billing/portal/route.ts');
  assert.match(portal, /getEntitlements\(\)/);
  assert.match(portal, /getCreemCustomerId\(ent\.userId\)/);
  assert.doesNotMatch(portal, /request\.json|customer_id:\s*(body|data)/);

  const reconcile = source('src/app/api/billing/reconcile/route.ts');
  assert.match(reconcile, /getEntitlements\(\)/);
  assert.match(reconcile, /order\.user_id !== ent\.userId/);
  assert.match(reconcile, /order\.mode !== mode/);
  assert.match(reconcile, /getOrderByCheckoutId\(requestedCheckoutId\)/, 'bind to a local order before trusting the provider');
  assert.doesNotMatch(reconcile, /applyEntitlement|upsertCreemSubscription/, 'reconcile reuses the shared completion path');

  const completion = source('src/lib/billing/webhook.ts');
  assert.match(completion, /metadataUserId !== order\.user_id/);
  assert.match(completion, /productId !== order\.product_id/);
  assert.match(completion, /plan !== order\.plan_key/);
  assert.match(completion, /order\.mode !== mode/);
});

test('purchase surfaces start a Creem checkout (or show the explicit kill switch), never a paused or PayPal checkout', () => {
  const label = source('src/components/billing/CheckoutPausedLabel.tsx');
  assert.match(label, /if \(CHECKOUT_DISABLED\)/);
  assert.match(label, /Unlock Pro — \$4\.99\/mo/);
  assert.match(label, /解锁 Pro — 每月 \$4\.99/);
  assert.doesNotMatch(label, /disabled/);

  for (const path of [
    'src/components/HomeClient.tsx',
    'src/components/play/PlayClient.tsx',
    'src/components/play/WarmupClient.tsx',
    'src/components/growth/SevenDayPlan.tsx',
    'src/components/pages/ProPlayersContent.tsx',
    'src/components/pages/ProPlayerDetailContent.tsx',
    'src/components/game/AiCoachFollowUp.tsx',
    'src/app/account/report/page.tsx',
    'src/app/account/AccountClient.tsx',
  ]) {
    const file = source(path);
    assert.match(file, /CheckoutPausedLabel|CHECKOUT_DISABLED/, path);
    assert.doesNotMatch(file, /create-subscription|approveUrl/, path);
  }

  const home = source('src/components/HomeClient.tsx');
  assert.match(home, /Secure checkout by Creem/);
  const coach = source('src/components/game/AiCoachFollowUp.tsx');
  assert.match(coach, /Upgrade to Pro/);
  assert.match(coach, /升级 Pro/);

  const account = source('src/app/account/AccountClient.tsx');
  assert.match(account, /fetch\('\/api\/billing\/portal', \{ method: 'POST' \}\)/);
  assert.equal(account.includes('/^https:\\/\\//i.test(data.url)'), true, 'portal redirects only to an https URL');
  assert.match(account, /billingProvider === 'paypal'/);
  // No billing record (or still loading) must not surface a dead portal button.
  assert.match(account, /\) : billingProvider === 'creem' \? \(/);
  assert.match(account, /href="\/upgrade"/);

  const accountPage = source('src/app/account/page.tsx');
  assert.match(accountPage, /plan_expires_at/);
  assert.match(accountPage, /plan=\{proActive \? 'pro' : 'free'\}/);

  const billingReturn = source('src/app/billing/return/BillingReturnClient.tsx');
  assert.match(billingReturn, /provider: 'creem'/);
  assert.match(billingReturn, /\/api\/billing\/reconcile\?checkout_id=/);
  assert.doesNotMatch(billingReturn, /paypal/i);

  const me = source('src/app/api/me/route.ts');
  assert.match(me, /getBillingProvider\(ent\.userId\)/);
  assert.match(me, /billingProvider/);
});

test('legal pages name Creem as Merchant of Record, keep PayPal only for earlier subscriptions, and keep the operator notice', () => {
  for (const path of [
    'src/app/privacy/page.tsx',
    'src/app/terms/page.tsx',
    'src/app/refund/page.tsx',
    'src/app/cookies/page.tsx',
    'src/app/about/page.tsx',
    'src/app/contact/page.tsx',
  ]) {
    const file = source(path);
    assert.match(file, /OperatorNotice/, path);
    assert.doesNotMatch(file, /Vercel/, path);
    assert.doesNotMatch(file, /integration is in progress|payment integration/i, path);
  }
  for (const path of ['src/app/privacy/page.tsx', 'src/app/terms/page.tsx', 'src/app/refund/page.tsx', 'src/app/cookies/page.tsx', 'src/app/about/page.tsx']) {
    const file = source(path);
    assert.match(file, /Creem/, path);
    assert.match(file, /PayPal/, `${path}: earlier PayPal subscriptions stay documented`);
  }
  assert.match(source('src/app/contact/page.tsx'), /contact@cs2practice\.com/);

  const terms = source('src/app/terms/page.tsx');
  assert.match(terms, /\$4\.99 per month/);
  assert.match(terms, /\$39\.99 per year/);
  assert.match(terms, /renew automatically until you cancel/);
  assert.match(terms, /Creem customer portal/);

  const refund = source('src/app/refund/page.tsx');
  assert.match(refund, /You can cancel Pro from the Account page/);
  assert.match(refund, /Taxes are\s+calculated and handled by Creem at checkout/);
  assert.match(refund, /Last updated: December 26, 2026/);
  assert.match(refund, /\$2\.99 diagnostic does not renew/);
  assert.match(terms, /one-time purchase through Creem/);

  const privacy = source('src/app/privacy/page.tsx');
  assert.match(privacy, /We do not receive or store your full payment-card or bank-account details/);
  assert.match(privacy, /Cloudflare — application hosting and delivery/);

  assert.match(source('src/app/cookies/page.tsx'), /Creem may set cookies/);
  assert.match(source('src/app/about/page.tsx'), /hosted on Cloudflare/);

  // The SDK is not a dependency: the integration is a reviewed minimal client.
  const pkg = JSON.parse(source('package.json')) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
  assert.deepEqual(
    [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})].filter((name) => /creem/i.test(name)),
    [],
  );
});

test('command metadata describes official sv_cheats practice and keeps the real pages', () => {
  const esp = source('src/app/commands/esp-command-practice/page.tsx');
  const list = source('src/app/commands/cheats-commands-list/page.tsx');
  const catalog = source('src/data/commands.ts');
  for (const file of [esp, list, catalog, source('src/app/commands/page.tsx'), source('src/app/commands/noclip-bind/page.tsx')]) {
    assert.doesNotMatch(file, /wallhack/i);
    assert.doesNotMatch(file, /See Through Walls/);
    assert.doesNotMatch(file, /\bESP\b/);
  }
  assert.match(esp, /sv_cheats/);
  assert.match(esp, /ent_skeleton/);
  assert.match(esp, /r_drawothermodels/);
  assert.match(esp, /PracticeCommandDisclosure/);
  assert.match(esp, /canonical: '\/commands\/esp-command-practice'/);
  assert.match(list, /sv_cheats 1/);
  assert.match(list, /PracticeCommandDisclosure/);
  assert.match(list, /canonical: '\/commands\/cheats-commands-list'/);
  const disclosure = source('src/components/commands/PracticeCommandDisclosure.tsx');
  assert.match(disclosure, /not a cheat product/);
  assert.match(disclosure, /Valve matchmaking/);
  assert.match(disclosure, /does not sell cheats, accounts, boosting, or in-game items/);
  assert.match(source('src/components/commands/ChineseCommandGuide.tsx'), /私人服务器骨骼显示练习（sv_cheats）/);
  assert.match(catalog, /CS2 sv_cheats Visibility Overlay for Private Servers/);
});

test('text-only AI Coach disclosure stays on the public review surfaces', () => {
  assert.match(AI_COACH_DISCLOSURE_EN, /deterministic in-browser tool/);
  assert.match(AI_COACH_DISCLOSURE_EN, /text-only AI Coach/);
  assert.match(AI_COACH_DISCLOSURE_EN, /OpenRouter/);
  assert.match(AI_COACH_DISCLOSURE_EN, /does not generate images or video/);
  for (const path of [
    'src/components/HomeClient.tsx',
    'src/app/upgrade/page.tsx',
    'src/app/about/page.tsx',
    'src/app/privacy/page.tsx',
    'src/app/terms/page.tsx',
  ]) {
    const file = source(path);
    assert.match(file, /AiCoachDisclosure/);
    assert.doesNotMatch(file, /no AI|does not use AI|without AI/i);
  }
  assert.match(source('src/components/layout/SiteFooter.tsx'), /not affiliated with Valve Corporation/);
  assert.match(source('src/app/layout.tsx'), /CS2 Practice/);
});
