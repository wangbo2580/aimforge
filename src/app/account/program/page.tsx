import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { getEntitlements } from '@/lib/entitlements';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';
import ProgramClient from './ProgramClient';

export const metadata: Metadata = {
  title: 'Personal Training Program — CS2 Practice Pro',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function ProgramPage() {
  const ent = await getEntitlements();
  if (ent.isPro) {
    return (
      <>
        <Header />
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
          <h1 className="text-3xl font-bold text-white">Personal training program / 个性化训练计划</h1>
          <ProgramClient />
        </main>
      </>
    );
  }

  const signedIn = Boolean(ent.userId);
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        <h1 className="text-3xl font-bold text-white">Personal training program / 个性化训练计划</h1>
        <section className="space-y-4 rounded-xl border border-gray-700 bg-gray-900 p-6 text-gray-300">
          <p>Turn comparable training records into a fixed baseline, a targeted exercise and a seven-day practice/retest schedule. This analyzes browser drills, not CS2 match performance.</p>
          <p>用同条件训练记录建立基线、专项处方与 7 日复测计划。不会用浏览器成绩推断实战段位。</p>
          {CHECKOUT_DISABLED ? (
            <>
              <p>Integration in progress / 接入中. Paid checkout is temporarily unavailable while payment integration is in progress. Planned price: $4.99/month or $39.99/year.</p>
              {signedIn && (
                <Link className="inline-block rounded-lg bg-gray-700 px-5 py-3 font-semibold text-white" href="/upgrade">
                  Integration in progress / 接入中
                </Link>
              )}
            </>
          ) : (
            <p>Pro is $4.99/month or $39.99/year, billed by Creem. / Pro 为每月 $4.99 或每年 $39.99，由 Creem 收款。</p>
          )}
          {!signedIn && (
            <Link className="inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white" href="/login?next=%2Faccount%2Fprogram">
              Sign in / 登录
            </Link>
          )}
          {signedIn && !CHECKOUT_DISABLED && (
            <Link className="inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white" href="/upgrade">
              View Pro / 查看 Pro
            </Link>
          )}
          <p>
            <Link className="text-blue-400 underline" href="/play/tracking">
              Start with free baseline training / 先做免费基线训练
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
