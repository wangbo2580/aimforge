import test from 'node:test';
import assert from 'node:assert/strict';
import { adModeForRequest, measurementModeForRequest } from '../src/lib/ad-policy.ts';

const policy = (edge, headers = {}, account = 'guest', disabled = false) =>
  adModeForRequest(new Headers(headers), edge, account, disabled);
const stats = (edge, headers = {}) => measurementModeForRequest(new Headers(headers), edge);

test('automatic delivery for free users does not depend on login or the former pilot', () => {
  for (const country of ['US', 'AU', 'NZ', 'HK', 'IN']) {
    assert.equal(policy({country}), 'notice');
    assert.equal(policy({country}, {}, 'signed-in'), 'notice');
    assert.equal(stats({country}), 'automatic');
  }
  assert.equal(policy({country:'CA', regionCode:'ON'}), 'notice');
  for (const regionCode of ['QC', undefined]) {
    const canada = {country:'CA', regionCode};
    assert.equal(policy(canada), 'notice');
    assert.equal(policy(canada, {}, 'signed-in'), 'notice');
    assert.equal(stats(canada), 'ask');
  }
  assert.equal(policy({country:'US', regionCode:'CA'}), 'notice');
  assert.equal(policy({country:'US'}, {}, 'guest', true), 'ask');
});

test('unresolved and conflicting geography cannot enable automatic tags', () => {
  for (const edge of [undefined, {}, {country:'T1'}, {country:'XX'}, {country:'ZZ'},
    {country:'US',isEUCountry:'1'}, {country:'US',isEUCountry:true}]) {
    assert.equal(policy(edge, {'cf-ipcountry':'US'}), 'ask');
    assert.equal(stats(edge), 'ask');
  }
  assert.equal(policy({country:'US'}, {'cf-ipcountry':'DE'}), 'ask');
  for (const country of ['GB','PL','DE','TR','FR','IS','NO','NL','ES']) {
    assert.equal(policy({country}), 'ask');
    assert.equal(stats({country}), 'ask');
  }
});

test('analytics and ads are independent, privacy signals and Pro override ads', () => {
  const us = {country:'US'};
  for (const h of [{'Sec-GPC':'1'}, {DNT:'1'}]) {
    assert.equal(policy(us, h), 'off');
    assert.equal(stats(us,h), 'off');
    assert.equal(policy(undefined, h), 'off');
  }
  assert.equal(policy(us, {}, 'pro'), 'off');
  assert.equal(policy(us, {}, 'unknown'), 'off');
  assert.equal(policy({country:'JP'}), 'notice');
  assert.equal(policy({country:'JP'}, {}, 'signed-in'), 'notice');
  assert.equal(policy({country:'SG'}), 'notice');
  assert.equal(stats({country:'SG'}), 'automatic');
});

test('all 89 reviewed markets use their own banner rule without changing measurement', () => {
  const ask = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB GG GI AX GF GP MQ RE YT BL MF AL RS ME MK BA TR MD MA NG'.split(' ');
  const automatic = 'JE IM XK BR TH ID KR ZA PH BH KW LK UZ CH RU UA QA EG DZ GH CN VN BY KZ MY SA TN KE CO PE UY EC SG MN AE AZ AM OM JO'.split(' ');
  const autoStats = 'SG PH MN AE AZ AM UZ BH KW OM JO LK GH'.split(' ');
  assert.equal(ask.length, 50);
  assert.equal(automatic.length, 39);
  assert.equal(new Set([...ask, ...automatic]).size, 89);
  for (const country of [...ask, ...automatic]) {
    const edge = {country};
    const mode = ask.includes(country) ? 'ask' : 'notice';
    for (const account of ['guest', 'signed-in']) {
      assert.equal(policy(edge, {'cf-ipcountry':country}, account), mode, country);
    }
    assert.equal(stats(edge), autoStats.includes(country) ? 'automatic' : 'ask', country);
    assert.equal(policy(edge, {}, 'pro'), 'off');
    assert.equal(policy(edge, {}, 'unknown'), 'off');
    assert.equal(policy(edge, {'Sec-GPC':'1'}), 'off');
    assert.equal(policy(edge, {DNT:'1'}), 'off');
    assert.equal(policy(edge, {}, 'guest', true), 'ask');
    assert.equal(policy(edge, {'cf-ipcountry':'XX'}), 'ask');
  }
});

test('public display banners use notice independently of direct outreach and analytics', () => {
  for (const country of 'CH RU UA QA EG DZ GH'.split(' ')) {
    const edge = {country};
    assert.equal(policy(edge), 'notice', country);
    assert.equal(policy(edge, {}, 'signed-in'), 'notice', country);
    assert.equal(policy(edge, {DNT:'1'}), 'off');
    assert.equal(policy(edge, {'Sec-GPC':'1'}), 'off');
    assert.equal(stats(edge), country === 'GH' ? 'automatic' : 'ask', country);
  }
});
