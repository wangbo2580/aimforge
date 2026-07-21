'use client';

import Script from 'next/script';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function GoogleAnalytics() {
  if (!GA_ID) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          var identity = window.__cs2AnalyticsIdentity;
          if (identity) {
            gtag('set', 'user_properties', { login_state: identity.loginState });
            gtag('config', '${GA_ID}', { user_id: identity.userId });
          } else {
            gtag('config', '${GA_ID}');
          }
          (window.__cs2AnalyticsQueue || []).forEach(function(item) {
            gtag('event', item[0], item[1]);
          });
          window.__cs2AnalyticsQueue = [];
        `}
      </Script>
    </>
  );
}
