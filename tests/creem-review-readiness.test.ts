import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAID_CHECKOUT_PAUSED, pausedCheckoutPayload } from '../src/lib/checkout-pause.ts';
import { AI_COACH_DISCLOSURE_EN } from '../src/lib/ai-coach-disclosure.ts';

const source = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

const LIVE_PAYPAL_SIGNUP = [
  /billed by PayPal/,
  /Payments are handled by PayPal/,
  /PayPal processes subscription payments/,
  /When you start or manage a subscription/,
  /To subscribe to Pro/,
  /Starting checkout/,
  /Go Pro —/,
  /Unlock Pro —/,
];

test('paused checkout payload cannot start a PayPal subscription', () => {
  assert.equal(PAID_CHECKOUT_PAUSED, true);
  const payload = pausedCheckoutPayload();
  assert.equal(payload.error, 'checkout_paused');
  assert.match(payload.message, /temporarily unavailable/);
  assert.equal('approveUrl' in payload, false);
  assert.equal('subscriptionId' in payload, false);

  const route = source('src/app/api/paypal/create-subscription/route.ts');
  const guard = route.indexOf('if (PAID_CHECKOUT_PAUSED)');
  const createCall = route.indexOf('createSubscription(');
  assert.ok(guard >= 0 && createCall > guard);
  assert.match(route, /return NextResponse\.json\(pausedCheckoutPayload\(\), \{ status: 503 \}\)/);

  const paypal = source('src/lib/paypal.ts');
  const createStart = paypal.indexOf('export async function createSubscription');
  const readStart = paypal.indexOf('export async function getSubscription');
  const createBody = paypal.slice(createStart, readStart);
  assert.ok(createBody.indexOf('PAID_CHECKOUT_PAUSED') < createBody.indexOf('fetch('));
  assert.match(paypal, /PAYPAL_CLIENT_ID/);
  assert.match(paypal, /PAYPAL_CLIENT_SECRET/);
  assert.match(paypal, /PAYPAL_WEBHOOK_ID/);

  const webhook = source('src/app/api/paypal/webhook/route.ts');
  assert.match(webhook, /verifyWebhookSignature/);
  assert.match(webhook, /getSubscription/);
  assert.match(webhook, /PAYPAL_WEBHOOK_ID/);
  assert.match(source('src/app/api/paypal/cancel/route.ts'), /cancelSubscription/);
});

test('upgrade and other purchase buttons show integration in progress and do not call PayPal', () => {
  const upgrade = source('src/app/upgrade/UpgradeClient.tsx');
  assert.match(upgrade, /checkout_integration_in_progress/);
  assert.match(upgrade, /type="button"/);
  assert.match(upgrade, /disabled/);
  assert.doesNotMatch(upgrade, /create-subscription/);
  assert.doesNotMatch(upgrade, /approveUrl/);
  assert.doesNotMatch(upgrade, /window\.location/);

  const translations = source('src/lib/i18n/translations.ts');
  assert.match(translations, /checkout_integration_in_progress: 'Integration in progress'/);
  assert.match(translations, /checkout_integration_in_progress: '接入中'/);
  assert.match(translations, /Paid checkout is temporarily unavailable while payment integration is in progress\./);
  assert.match(translations, /支付接入进行中，付费结账暂时不可用。/);

  for (const path of [
    'src/components/HomeClient.tsx',
    'src/app/account/AccountClient.tsx',
    'src/components/play/PlayClient.tsx',
    'src/components/play/WarmupClient.tsx',
    'src/components/growth/SevenDayPlan.tsx',
    'src/components/pages/ProPlayersContent.tsx',
    'src/components/pages/ProPlayerDetailContent.tsx',
    'src/components/game/AiCoachFollowUp.tsx',
    'src/app/account/report/page.tsx',
    'src/app/account/program/page.tsx',
    'src/app/account/experiments/page.tsx',
    'src/components/training/PersonalProgramPreview.tsx',
  ]) {
    const file = source(path);
    assert.match(file, /CheckoutPausedLabel|checkout_integration_in_progress|Integration in progress/);
    assert.doesNotMatch(file, /create-subscription/);
    assert.doesNotMatch(file, /Unlock Pro —/);
    assert.doesNotMatch(file, /Go Pro —/);
  }
  assert.match(source('src/components/billing/CheckoutPausedLabel.tsx'), /checkout_integration_in_progress/);
});

test('legal pages describe paused checkout and do not name Creem as the processor', () => {
  for (const path of [
    'src/app/privacy/page.tsx',
    'src/app/terms/page.tsx',
    'src/app/refund/page.tsx',
    'src/app/cookies/page.tsx',
    'src/app/about/page.tsx',
    'src/app/upgrade/page.tsx',
    'src/app/contact/page.tsx',
  ]) {
    const file = source(path);
    assert.doesNotMatch(file, /creem/i);
    for (const pattern of LIVE_PAYPAL_SIGNUP) assert.doesNotMatch(file, pattern);
  }
  for (const path of [
    'src/app/privacy/page.tsx',
    'src/app/terms/page.tsx',
    'src/app/refund/page.tsx',
    'src/app/cookies/page.tsx',
    'src/app/about/page.tsx',
    'src/app/contact/page.tsx',
  ]) {
    assert.match(source(path), /OperatorNotice/);
  }
  assert.match(source('src/app/contact/page.tsx'), /contact@cs2practice\.com/);

  assert.match(source('src/app/privacy/page.tsx'), /temporarily unavailable/);
  assert.match(source('src/app/privacy/page.tsx'), /already purchased through PayPal/);
  assert.match(source('src/app/terms/page.tsx'), /temporarily unavailable/);
  assert.match(source('src/app/terms/page.tsx'), /\$4\.99 per month/);
  assert.match(source('src/app/refund/page.tsx'), /not an invitation to start a subscription today/);
  assert.match(source('src/app/refund/page.tsx'), /You can cancel Pro from the Account page/);
  assert.match(source('src/app/cookies/page.tsx'), /does not currently send you to PayPal to start a new subscription/);
  assert.match(source('src/app/about/page.tsx'), /Earlier Pro subscriptions were processed by PayPal/);
  assert.doesNotMatch(source('package.json'), /creem/i);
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
    assert.doesNotMatch(file, /creem/i);
  }
  assert.match(source('src/components/layout/SiteFooter.tsx'), /not affiliated with Valve Corporation/);
  assert.match(source('src/app/layout.tsx'), /CS2 Practice/);
});
