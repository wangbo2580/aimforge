import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Header from '@/components/layout/Header';
import AuthEntryContent from '@/components/auth/AuthEntryContent';
import {
  normalizeAuthIntent,
  normalizeAuthSource,
  normalizeNextPath,
} from '@/lib/auth-flow';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Sign in — CS2 Practice',
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; source?: string; intent?: string }>;
}) {
  const params = await searchParams;
  const nextPath = normalizeNextPath(params.next);
  const source = normalizeAuthSource(params.source, 'login_page');
  const intent = normalizeAuthIntent(params.intent);

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect(nextPath);
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <AuthEntryContent
        variant="login"
        source={source}
        intent={intent}
        nextPath={nextPath}
      />
    </div>
  );
}
