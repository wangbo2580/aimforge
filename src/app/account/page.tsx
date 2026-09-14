import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import AccountClient from './AccountClient';
import Header from '@/components/layout/Header';
import AccountHeading from './AccountHeading';
import AuthEntryContent from '@/components/auth/AuthEntryContent';

export const metadata: Metadata = {
  title: 'Account — CS2 Practice',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return (<><Header />
      <div className="container mx-auto px-4 py-16 text-center text-gray-300">
        Accounts are not enabled yet.
      </div>
    </>);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (<><Header />
      <AuthEntryContent
        variant="account"
        source="account_page"
        intent="account"
        nextPath="/account"
      />
    </>);
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, email, name, avatar_url')
    .eq('id', user.id)
    .single();

  return (<><Header />
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <AccountHeading />
      <Link href="/account/program" className="mb-6 block rounded-lg border border-blue-500/40 p-4 font-semibold text-blue-300">Personal training program / 个性化训练计划 →</Link>
      <AccountClient
        user={{
          id: user.id,
          email: profile?.email ?? user.email ?? '',
          name: profile?.name ?? '',
          avatarUrl: profile?.avatar_url ?? (user.user_metadata?.avatar_url as string | undefined) ?? '',
        }}
        plan={(profile?.plan as 'free' | 'pro') ?? 'free'}
      />
    </div>
  </>);
}
