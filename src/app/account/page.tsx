import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import AccountClient from './AccountClient';

export const metadata: Metadata = {
  title: 'Account — CS2 Practice',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return (
      <div className="container mx-auto px-4 py-16 text-center text-gray-300">
        Accounts are not enabled yet.
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="mb-4 text-2xl font-bold text-white">Sign in</h1>
        <p className="mb-6 text-gray-400">
          Sign in to sync your training history across devices and unlock AI Coach Pro.
        </p>
        <AccountClient user={null} plan="free" />
      </div>
    );
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, email, name')
    .eq('id', user.id)
    .single();

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold text-white">Your account</h1>
      <AccountClient
        user={{
          id: user.id,
          email: profile?.email ?? user.email ?? '',
          name: profile?.name ?? '',
        }}
        plan={(profile?.plan as 'free' | 'pro') ?? 'free'}
      />
    </div>
  );
}
