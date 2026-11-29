import Script from 'next/script';

// Microsoft Clarity: heatmaps and masked session recordings. The project id is
// public (visible in page source), but the script only loads when the variable
// is configured — the same fail-closed pattern as GoogleAnalytics.
// Consent/cookie behaviour is documented on /cookies and /privacy.
const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;

// The id is interpolated into an inline script, so only accept Microsoft's
// alphanumeric token shape, never arbitrary text from the environment.
const isValidProjectId = (value: string | undefined): value is string =>
  typeof value === 'string' && /^[a-z0-9]{6,20}$/i.test(value);

export default function ClarityAnalytics() {
  if (!isValidProjectId(CLARITY_PROJECT_ID)) {
    return null;
  }

  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");`}
    </Script>
  );
}
