-- ============================================================
-- cs2practice / AimForge — AI Coach Pro 变现系统 schema v1
-- 目标：Supabase Auth(Google) + Postgres + RLS
-- 用法：Supabase Dashboard → SQL Editor → 粘贴运行一次
-- 设计文档：productList/cs2practice/运营诊断记录/cs2practice_变现系统设计_AI_Coach_Pro_v1_2026-07-06.md
-- 原则：客户端(anon key)只能读写自己的行；plan/订阅/周报/配额一律由服务端(service_role)写。
-- ============================================================

-- ---------- 1. profiles：与 auth.users 1:1，挂权益 ----------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,
  name          text,
  avatar_url    text,
  plan          text not null default 'free' check (plan in ('free','pro')),
  plan_expires_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 新用户注册时自动建 profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 仅允许数据库 trigger 调用；禁止通过 Data API/RPC 直接执行 SECURITY DEFINER 函数
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ---------- 2. training_runs：云端训练历史（本地同步上来） ----------
create table if not exists public.training_runs (
  id                 bigint generated always as identity primary key,
  user_id            uuid not null references auth.users(id) on delete cascade,
  client_run_id      text not null,               -- 本地生成的去重键
  training_type      text,                         -- gridshot|tracking|flicking
  routine_id         text,
  routine_step_id    text,
  routine_step_name  text,
  score              integer,
  accuracy           real,
  avg_reaction_time  real,
  best_reaction_time real,
  total_targets      integer,
  hits               integer,
  misses             integer,
  click_misses       integer,
  expired_targets    integer,
  tracking_time      real,                         -- milliseconds
  total_active_time  real,                         -- milliseconds
  duration           integer,
  input_mode         text,                         -- raw|pointer-lock|browser-fallback
  calibration_multiplier real,
  aim_engine         text,                         -- cursor|angular
  performed_at       timestamptz,                  -- 客户端 timestamp
  created_at         timestamptz not null default now(),
  unique (user_id, client_run_id)                  -- 幂等：刷新/多设备不重复导入
);
create index if not exists idx_training_runs_user_time
  on public.training_runs (user_id, performed_at desc);

-- ---------- 3. weekly_reports：周报缓存 ----------
create table if not exists public.weekly_reports (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  week_start   date not null,
  week_end     date not null,
  metrics      jsonb,          -- 规则算出的结构化事实
  report_body  text,           -- AI 写的解释
  plan_json    jsonb,          -- 下周计划
  model        text,
  token_usage  integer,
  status       text not null default 'pending' check (status in ('pending','ready','failed')),
  created_at   timestamptz not null default now(),
  unique (user_id, week_start)
);

-- ---------- 4. subscriptions：PayPal 订阅状态 ----------
create table if not exists public.subscriptions (
  id                     bigint generated always as identity primary key,
  user_id                uuid not null references auth.users(id) on delete cascade,
  paypal_subscription_id text unique,
  plan_id                text,
  status                 text,   -- APPROVAL_PENDING|ACTIVE|SUSPENDED|CANCELLED|EXPIRED
  current_period_start   timestamptz,
  current_period_end     timestamptz,
  cancel_at_period_end   boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index if not exists idx_subscriptions_user on public.subscriptions (user_id);

-- ---------- 5. webhook_events：PayPal 幂等 ----------
create table if not exists public.webhook_events (
  id              bigint generated always as identity primary key,
  paypal_event_id text unique not null,
  event_type      text,
  payload_hash    text,
  processed_at    timestamptz not null default now(),
  result          text
);

-- ---------- 6. usage_counters：Free/Pro AI 配额与成本控制 ----------
create table if not exists public.usage_counters (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  ai_call_type text not null,                -- weekly_report | coach | ...
  period       text not null,                -- '2026-W27' 或 '2026-07-06'
  count        integer not null default 0,
  token_usage  integer not null default 0,
  unique (user_id, ai_call_type, period)
);

-- ---------- 7. AI Coach conversations: follow-ups bound to a training run ----------
create table if not exists public.ai_coach_conversations (
  id               bigint generated always as identity primary key,
  user_id          uuid not null references auth.users(id) on delete cascade,
  client_run_id    text not null,
  training_context jsonb not null,
  diagnosis        jsonb not null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (user_id, client_run_id)
);

create table if not exists public.ai_coach_messages (
  id              bigint generated always as identity primary key,
  conversation_id bigint not null references public.ai_coach_conversations(id) on delete cascade,
  role            text not null check (role in ('user','assistant')),
  content         text not null,
  model           text,
  token_usage     integer not null default 0,
  created_at      timestamptz not null default now()
);
create index if not exists idx_ai_coach_messages_conversation_time
  on public.ai_coach_messages (conversation_id, created_at);

-- ============================================================
-- RLS：全部开启。客户端只碰自己的可读写表；敏感表仅服务端。
-- service_role key 绕过 RLS（webhook / 周报生成 / 配额用它）。
-- ============================================================
alter table public.profiles        enable row level security;
alter table public.training_runs   enable row level security;
alter table public.weekly_reports  enable row level security;
alter table public.subscriptions   enable row level security;
alter table public.webhook_events  enable row level security;
alter table public.usage_counters  enable row level security;
alter table public.ai_coach_conversations enable row level security;
alter table public.ai_coach_messages enable row level security;

-- New Supabase projects no longer expose tables to the Data API by default.
-- These private tables are intentionally granted only to the trusted server role.
grant select, insert, update, delete on table public.ai_coach_conversations to service_role;
grant select, insert, update, delete on table public.ai_coach_messages to service_role;
grant usage, select on sequence public.ai_coach_conversations_id_seq to service_role;
grant usage, select on sequence public.ai_coach_messages_id_seq to service_role;

-- profiles：本人可读；不允许客户端改 plan（plan 只由服务端改）
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using ((select auth.uid()) = id);

-- training_runs：本人可读、可插入自己的记录；账号页可删除自己的云端历史
drop policy if exists "runs_select_own" on public.training_runs;
create policy "runs_select_own" on public.training_runs
  for select using ((select auth.uid()) = user_id);
drop policy if exists "runs_insert_own" on public.training_runs;
create policy "runs_insert_own" on public.training_runs
  for insert with check ((select auth.uid()) = user_id);
drop policy if exists "runs_delete_own" on public.training_runs;
create policy "runs_delete_own" on public.training_runs
  for delete using ((select auth.uid()) = user_id);

-- weekly_reports：本人只读（生成走服务端）
drop policy if exists "reports_select_own" on public.weekly_reports;
create policy "reports_select_own" on public.weekly_reports
  for select using ((select auth.uid()) = user_id);

-- subscriptions：本人只读（写走 webhook 服务端）
drop policy if exists "subs_select_own" on public.subscriptions;
create policy "subs_select_own" on public.subscriptions
  for select using ((select auth.uid()) = user_id);

-- webhook_events / usage_counters：无客户端策略 = 客户端零访问，仅 service_role
