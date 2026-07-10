// 服务端 Supabase 客户端（anon key + 用户会话 cookie + RLS）。
// 用于 Server Component / Route Handler 读取当前登录用户。

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // 在 Server Component 里 set 会抛错，可忽略——middleware 已负责刷新会话
          }
        },
      },
    }
  );
}
