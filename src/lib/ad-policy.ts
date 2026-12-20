export type AdMode = 'off' | 'ask' | 'notice';

export type EdgeLocation = { country?: string; regionCode?: string; isEUCountry?: string | boolean };

const noticeStates = new Set(['IN', 'TN', 'TX', 'VA']);

export function adModeForRequest(
  headers: Headers, edge: EdgeLocation | undefined, account: 'pro' | 'signed-in' | 'guest' | 'unknown',
  noticeDisabled = false,
): AdMode {
  if (account === 'pro' || account === 'unknown' || headers.get('sec-gpc') === '1' || headers.get('dnt') === '1') return 'off';
  if (noticeDisabled || account !== 'guest' || edge?.country !== 'US' || edge.isEUCountry === '1' || edge.isEUCountry === true) return 'ask';
  // Request headers alone must never enable this mode.
  const country = headers.get('cf-ipcountry');
  if (country !== null && country !== 'US') return 'ask';
  return noticeStates.has(edge.regionCode ?? '') ? 'notice' : 'ask';
}
