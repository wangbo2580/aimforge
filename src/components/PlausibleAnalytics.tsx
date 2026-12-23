'use client';

import { basicAllowed } from '@/lib/measurement';
import Script from 'next/script';
import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const live = () => basicAllowed() && window.location.origin === 'https://www.cs2practice.com';

const PLAUSIBLE_SCRIPT_URL =
  'https://plausible.shipsolo.io/js/pa-0_FILSs_urAK3a-vAP3ib.js';

export default function PlausibleAnalytics() {
  const production = useSyncExternalStore(subscribe, live, () => false);
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || !production) return null;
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
