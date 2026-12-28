export type AdMode = 'off' | 'ask' | 'notice';
export type MeasurementMode = 'ask' | 'automatic' | 'off';
export type EdgeLocation = { country?: string; regionCode?: string; isEUCountry?: string | boolean };

// Applies to the current third-party tags, not first-party aggregate page counts.
// Fail closed for unlocated requests, Tor exits, inconsistent or missing edge data.
const europe = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB CH GG JE IM GI AX GF GP MQ RE YT BL MF';
const measurementConsent = new Set((europe + ' AL RS ME MK BA XK TR CN VN RU BY KZ MD UA BR TH MY ID KR ZA SA QA EG DZ MA TN NG KE CO PE UY EC').split(' '));
// Requirements for nonessential storage or advertising trackers, including
// local regulator decisions. Do not inherit analytics or direct-message rules.
const adStorageConsent = new Set((
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB' +
  ' GG GI AX GF GP MQ RE YT BL MF AL RS ME MK BA TR MD MA NG'
).split(' '));

// Specific to the current Adsterra integration (device identifiers, possible
// cross-site profiling). These are not blanket restrictions on showing ads.
// Revisit separately if a verified tracking-free placement becomes available.
const adDataConsent = new Set('CN VN BY KZ MY SA TN KE CO PE UY EC SG MN AE AZ AM OM JO'.split(' '));

function region(headers: Headers, edge?: EdgeLocation): string | undefined {
  const country = edge?.country;
  const supplied = headers.get('cf-ipcountry');
  if (!country || !/^[A-Z]{2}$/.test(country) || ['XX', 'ZZ', 'EU', 'UN'].includes(country)
    || (supplied !== null && supplied !== country) || edge?.isEUCountry === true || edge?.isEUCountry === '1') return;
  if (country === 'CA' && (!edge?.regionCode || edge.regionCode === 'QC')) return;
  return country;
}

export function measurementModeForRequest(headers: Headers, edge?: EdgeLocation): MeasurementMode {
  if (headers.get('sec-gpc') === '1' || headers.get('dnt') === '1') return 'off';
  const country = region(headers, edge);
  return !country || measurementConsent.has(country) ? 'ask' : 'automatic';
}

export function adModeForRequest(
  headers: Headers, edge: EdgeLocation | undefined, account: 'pro' | 'signed-in' | 'guest' | 'unknown',
  noticeDisabled = false,
): AdMode {
  if (account === 'pro' || account === 'unknown' || headers.get('sec-gpc') === '1' || headers.get('dnt') === '1') return 'off';
  const country = region(headers, edge);
  if (noticeDisabled || !country) return 'ask';
  // Keep the existing Japan account-matching rule separate from public guests.
  if (country === 'JP' && account === 'signed-in') return 'ask';
  return adStorageConsent.has(country) || adDataConsent.has(country) ? 'ask' : 'notice';
}
