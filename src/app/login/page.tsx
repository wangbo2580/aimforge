import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Header from '@/components/layout/Header';
import AuthButton from '@/components/auth/AuthButton';
import { normalizeNextPath, type AuthIntent } from '@/lib/auth-flow';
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
  const source = params.source ?? 'login_page';
  const intent = (['account', 'save_baseline', 'upgrade', 'ai_followup'].includes(params.intent ?? '')
    ? params.intent
    : 'account') as AuthIntent;

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect(nextPath);
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <main className="mx-auto max-w-lg px-4 py-16">
        <section className="rounded-2xl border border-blue-500/30 bg-gray-900 p-7 shadow-2xl shadow-black/30">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Your CS2 baseline</p>
          <h1 className="mt-3 text-3xl font-black text-white">Keep this result. Compare the next one.</h1>
          <p className="mt-3 leading-7 text-gray-300">
            Sign in with Google to save your latest three training runs as a free baseline. Your next session can then show whether your score, accuracy, and weakest signal improved.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-gray-300">
            <li>• Core drills remain free and still work without an account.</li>
            <li>• You choose when local results are saved to your account.</li>
            <li>• Pro keeps full cross-device history, trends, plans, and weekly reports.</li>
          </ul>
          <div className="mt-7">
            <AuthButton
              source={source}
              intent={intent}
              nextPath={nextPath}
              label={{ en: 'Continue with Google', zh: '使用 Google 继续' }}
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60"
            />
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-gray-500">
            Google is currently the only sign-in method. We use your account only for authentication and the training features you enable.
          </p>
        </section>
      </main>
    </div>
  );
}
