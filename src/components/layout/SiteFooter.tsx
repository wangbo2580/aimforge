'use client';

import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import OperatorNotice from './OperatorNotice';

const linkClass = 'transition-colors hover:text-gray-300';

export default function SiteFooter() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-gray-800 px-4 py-8">
      <div className="container mx-auto text-center text-sm text-gray-500">
        <p>CS2 Practice - Free FPS Aim Trainer</p>
        <OperatorNotice className="mt-2" />
        <p className="mt-2">{t('footer_tagline')}</p>
        <nav aria-label="Footer" className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-3">
          <Link href="/about" className={linkClass}>
            {t('footer_about')}
          </Link>
          <Link href="/contact" className={linkClass}>
            {t('footer_contact')}
          </Link>
          <Link href="/upgrade" className={linkClass}>
            {t('footer_pricing')}
          </Link>
          <Link href="/terms" className={linkClass}>
            {t('footer_terms')}
          </Link>
          <Link href="/privacy" className={linkClass}>
            {t('footer_privacy')}
          </Link>
          <Link href="/refund" className={linkClass}>
            Refunds
          </Link>
          <Link href="/cookies" className={linkClass}>
            Cookies
          </Link>
          <Link href="/cookies#measurement" className={linkClass}>Analytics settings</Link>
          <Link href="/cookies#ads" className={linkClass}>Ad settings / Opt out</Link>
        </nav>
        <p className="mx-auto mt-4 max-w-3xl text-xs leading-5 text-gray-600">
          Counter-Strike, CS2, Steam, and other product names and logos are trademarks or
          registered trademarks of their respective owners. Their use does not imply affiliation
          or endorsement. CS2 Practice is not affiliated with Valve Corporation.
        </p>
      </div>
    </footer>
  );
}
