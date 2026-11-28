-- 20261128120000_creem_billing · add Creem (Merchant of Record) as the checkout provider.
-- Additive by design: PayPal columns and routes stay for legacy subscribers.
-- All billing writes go through service_role; nothing here is client-writable.

-- profiles: Creem customer id, used only server-side for the Customer Portal.
alter table public.profiles add column if not exists creem_customer_id text;

-- subscriptions: provider-neutral columns. Existing rows are PayPal (default).
alter table public.subscriptions add column if not exists provider text not null default 'paypal';
alter table public.subscriptions add column if not exists creem_subscription_id text unique;
alter table public.subscriptions add column if not exists creem_customer_id text;
alter table public.subscriptions add column if not exists plan_key text check (plan_key in ('monthly','annual'));
alter table public.subscriptions add column if not exists mode text check (mode in ('test','prod'));
alter table public.subscriptions add column if not exists last_event_at timestamptz;
create index if not exists idx_subscriptions_creem_customer on public.subscriptions (creem_customer_id);

-- billing_orders: one row per checkout attempt. Created BEFORE calling Creem so every
-- webhook can be bound to a local order; status stays provider-authoritative.
create table if not exists public.billing_orders (
  id                     uuid primary key,
  user_id                uuid not null references auth.users(id) on delete cascade,
  provider               text not null default 'creem',
  mode                   text not null check (mode in ('test','prod')),
  plan_key               text not null check (plan_key in ('monthly','annual')),
  product_id             text not null,
  status                 text not null default 'pending'
                           check (status in ('pending','completed','expired','failed')),
  creem_checkout_id      text unique,
  creem_checkout_url     text,
  creem_order_id         text,
  creem_subscription_id  text,
  creem_customer_id      text,
  amount                 integer,
  currency               text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index if not exists idx_billing_orders_user_status
  on public.billing_orders (user_id, status, created_at desc);
alter table public.billing_orders enable row level security;

-- webhook_events: provider-neutral idempotency. The PayPal path keeps using
-- paypal_event_id; Creem uses (provider, event_id). paypal_event_id becomes nullable.
alter table public.webhook_events alter column paypal_event_id drop not null;
alter table public.webhook_events add column if not exists provider text not null default 'paypal';
alter table public.webhook_events add column if not exists event_id text;
create unique index if not exists idx_webhook_events_provider_event
  on public.webhook_events (provider, event_id) where event_id is not null;
