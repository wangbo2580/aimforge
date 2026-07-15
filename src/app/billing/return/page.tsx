import type { Metadata } from 'next';
import BillingReturnClient from './BillingReturnClient';

export const metadata: Metadata = {
  title: 'Subscription — CS2 Practice',
  robots: { index: false, follow: false },
};

export default function BillingReturnPage() {
  return <BillingReturnClient />;
}
