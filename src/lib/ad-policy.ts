export type AdMode = 'off' | 'ask' | 'notice';
export type MeasurementMode = 'ask' | 'automatic' | 'off';
export type EdgeLocation = { country?: string; regionCode?: string; isEUCountry?: string | boolean };

// Applies to the current third-party tags, not first-party aggregate page counts.
// Fail closed for unlocated requests, Tor exits, inconsistent or missing edge data.
const europe = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB CH GG JE IM GI AX GF GP MQ RE YT BL MF';
const measurementConsent = new Set((europe + ' AL RS ME MK BA XK TR CN VN RU BY KZ MD UA BR TH MY ID KR ZA SA QA EG DZ MA TN NG KE CO PE UY EC').split(' '));
// Japan APPI art. 31 applies to anticipated matching to personal data. The
// public banner receives no account context. Keep the prompt for signed-in users.
// Adsterra uses third-party cookies and can profile across sites. Keep this
// decision independent of analytics. Review the actual tag before changing it.
const bannerConsent = new Set((
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB' +
  ' CH GG GI AX GF GP MQ RE YT BL MF AL RS ME MK BA TR CN VN RU BY KZ MD UA' +
  ' MY SA QA EG DZ MA TN NG KE CO PE UY EC SG MN AE AZ AM OM JO GH'
).split(' '));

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
  return noticeDisabled || !country || (country === 'JP' && account === 'signed-in') || bannerConsent.has(country) ? 'ask' : 'notice';
}
