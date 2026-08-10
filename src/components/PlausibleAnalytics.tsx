import Script from 'next/script';

const PLAUSIBLE_SCRIPT_URL =
  'https://plausible.shipsolo.io/js/pa-0_FILSs_urAK3a-vAP3ib.js';

export default function PlausibleAnalytics() {
  return (
    <>
      <Script async src={PLAUSIBLE_SCRIPT_URL} strategy="afterInteractive" />
      <Script id="plausible-init" strategy="afterInteractive">
        {`
          window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
          plausible.init()
        `}
      </Script>
    </>
  );
}
