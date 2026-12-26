-- One task per order. No write path to subscriptions, profiles or existing orders.
create table public.aim_diagnostic_orders (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 mode text not null check (mode in ('test','prod')),
 task_id uuid not null,
 product_id text not null,
 state text not null default 'pending' check(state in ('pending','paid','refunded','disputed')),
 checkout_id text, checkout_url text,
 provider_order text, transaction_id text, created_at timestamptz not null default now(),
 paid_at timestamptz, revoked_at timestamptz,
 baseline jsonb not null,
 progress jsonb not null default '[]'::jsonb, revision integer not null default 0,
 report jsonb, completed_at timestamptz, retest jsonb, retested_at timestamptz,
 unique(mode,user_id,task_id),unique(mode,checkout_id),unique(mode,provider_order),unique(mode,transaction_id),
 check ((state='pending' and paid_at is null) or (state<>'pending' and paid_at is not null and transaction_id is not null and provider_order is not null)),
 check(retested_at is null or completed_at is not null)
);
alter table public.aim_diagnostic_orders enable row level security;
revoke all on public.aim_diagnostic_orders from public,anon,authenticated;
grant select,insert,update on public.aim_diagnostic_orders to service_role;
create index aim_diagnostic_owner on public.aim_diagnostic_orders(user_id,mode,created_at desc);
-- Do not allow simultaneous live checkouts for a returning owner with a missing draft.
create unique index aim_diagnostic_open on public.aim_diagnostic_orders(user_id,mode) where state='pending';
