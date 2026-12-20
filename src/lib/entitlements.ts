// 服务端权益判定：读 profiles.plan（由 PayPal webhook 写）+ 到期校验。
// 所有 Pro 功能的 API 必须用它做服务端校验，不能只靠前端隐藏。

import { createClient } from '@/lib/supabase/server';

// Free 每周 AI Coach 次数上限；Pro 视为无限（设一个防滥用的高上限）
export interface Entitlements {
  userId: string | null;
  email: string | null;
  isPro: boolean;
  lookupFailed?: boolean;
}

export async function getEntitlements(): Promise<Entitlements> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return { userId: null, email: null, isPro: false, lookupFailed: true };
  }

  const supabase = await createClient();
  const {
    data: { user }, error: authError,
  } = await supabase.auth.getUser();
  if (!user) return {
    userId: null, email: null, isPro: false,
    lookupFailed: !!authError && authError.name !== 'AuthSessionMissingError',
  };

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('plan, plan_expires_at')
    .eq('id', user.id)
    .single();

  const plan = (profile?.plan as string) ?? 'free';
  const notExpired =
    !profile?.plan_expires_at || new Date(profile.plan_expires_at).getTime() > Date.now();
  const isPro = plan === 'pro' && notExpired;

  return { userId: user.id, email: user.email ?? null, isPro, lookupFailed: !!profileError || !profile };
}
