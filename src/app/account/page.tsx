import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import AccountClient from './AccountClient';
import Header from '@/components/layout/Header';
import AccountHeading from './AccountHeading';
import AuthButton from '@/components/auth/AuthButton';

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
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="mb-4 text-2xl font-bold text-white">Sign in</h1>
        <p className="mb-6 text-gray-400">
          Sign in with Google to save your latest three runs as a free baseline. Pro keeps your complete cross-device history, trends, plans, and reports.
        </p>
        <AuthButton source="account_page" intent="account" nextPath="/account" />
      </div>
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
