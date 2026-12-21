import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { getEntitlements } from '@/lib/entitlements';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';
import ExperimentClient from './ExperimentClient';

export const metadata: Metadata = {
  title: 'Sensitivity A/B experiment — Pro Beta',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function Page() {
  const ent = await getEntitlements();
  if (ent.isPro) {
    return (
      <>
        <Header />
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 text-gray-300">
          <h1 className="text-3xl font-bold text-white">Sensitivity A/B experiment / 灵敏度对照实验 · Pro Beta</h1>
          <ExperimentClient />
        </main>
      </>
    );
  }

  const cta = ent.userId ? '/upgrade' : '/login?next=%2Faccount%2Fexperiments';
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 text-gray-300">
        <h1 className="text-3xl font-bold text-white">Sensitivity A/B experiment / 灵敏度对照实验 · Pro Beta</h1>
        <p>Keep the same drill and compare two settings across two days. This is an individual experiment, not a promise of optimal sensitivity.</p>
        {CHECKOUT_DISABLED && (
          <p>Integration in progress / 接入中. Paid checkout is temporarily unavailable while payment integration is in progress.</p>
        )}
        <Link className="text-blue-400 underline" href={cta}>
          {ent.userId ? 'View Pro / 查看 Pro' : 'Sign in / 登录'}
        </Link>
      </main>
    </>
  );
}
