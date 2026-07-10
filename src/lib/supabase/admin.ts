// 服务端管理客户端（service_role key，绕过 RLS）。
// 只能在服务端用：PayPal webhook / 周报生成 / 配额与 plan 变更。
// ⚠️ 绝不可在客户端 import（service_role key 会泄露）。

import { createClient } from '@supabase/supabase-js';

export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
