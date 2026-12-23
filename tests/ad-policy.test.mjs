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
  assert.equal(policy({country:'CA', regionCode:'QC'}), 'ask');
  assert.equal(policy({country:'US', regionCode:'CA'}), 'notice');
  assert.equal(policy({country:'US'}, {}, 'guest', true), 'ask');
});

test('unresolved and conflicting geography cannot enable automatic tags', () => {
  for (const edge of [undefined, {}, {country:'T1'}, {country:'XX'}, {country:'ZZ'},
    {country:'US',isEUCountry:'1'}, {country:'US',isEUCountry:true}, {country:'CA'}]) {
    assert.equal(policy(edge, {'cf-ipcountry':'US'}), 'ask');
    assert.equal(stats(edge), 'ask');
  }
  assert.equal(policy({country:'US'}, {'cf-ipcountry':'DE'}), 'ask');
  for (const country of ['GB','PL','DE','TR','CN','CH','VN','BR','FR','IS','NO','NL','ES']) {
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
  assert.equal(policy({country:'JP'}, {}, 'signed-in'), 'ask');
  assert.equal(policy({country:'SG'}), 'ask');
  assert.equal(stats({country:'SG'}), 'automatic');
});
