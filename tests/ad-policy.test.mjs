import test from 'node:test';
import assert from 'node:assert/strict';
import { adModeForRequest } from '../src/lib/ad-policy.ts';

const texas = { country: 'US', regionCode: 'TX' };
const policy = (edge, headers = {}, account = 'guest', disabled = false) =>
  adModeForRequest(new Headers(headers), edge, account, disabled);

test('a trusted edge location is required for the notice pilot', () => {
  for (const regionCode of ['TX', 'IN', 'TN', 'VA']) {
    assert.equal(policy({country: 'US', regionCode}), 'notice');
  }
  for (const edge of [undefined, {}, {country: 'US'}, {regionCode: 'TX'}, {country: 'IN', regionCode: 'TN'},
    {country: 'US', regionCode: 'CA'}, {country: 'US', regionCode: 'FL'}, {country: 'GB'}, {country: 'DE'},
    {...texas, isEUCountry: '1'}, {...texas, isEUCountry: true}]) {
    assert.equal(policy(edge, {'cf-ipcountry': 'US', 'cf-region-code': 'TX'}), 'ask');
  }
  assert.equal(policy(texas, {'cf-ipcountry': 'GB'}), 'ask');
  assert.equal(policy(texas, {}, 'guest', true), 'ask');
});

test('privacy signals and unresolved accounts take precedence', () => {
  for (const h of [{'Sec-GPC':'1'}, {DNT:'1'}]) {
    assert.equal(policy(texas, h), 'off');
    assert.equal(policy(undefined, h), 'off');
  }
  assert.equal(policy(texas, {}, 'pro'), 'off');
  assert.equal(policy(texas, {}, 'unknown'), 'off');
  assert.equal(policy(texas, {}, 'signed-in'), 'ask');
});
