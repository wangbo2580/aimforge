-- Membership checks are never recorded as receipts. Keep purchases separate from Pro status.
alter table public.aim_diagnostic_orders
  add column cleared_at timestamptz,
  drop constraint aim_diagnostic_orders_check,
  drop constraint aim_diagnostic_orders_state_check,
  add constraint diagnostic_state check (state in ('pending','paid','refunded','disputed','included')),
  add constraint diagnostic_source check (
    (state='included' and product_id='pro-included' and paid_at is null and transaction_id is null
     and provider_order is null and checkout_id is null and checkout_url is null)
    or (state='pending' and paid_at is null and product_id <> 'pro-included')
    or (state in ('paid','refunded','disputed') and paid_at is not null and product_id <> 'pro-included'
        and transaction_id is not null and provider_order is not null));
-- Clear only training fields after the access window, never billing references.
create function public.clear_expired_aim_reports(p_mode text)
returns void language sql security invoker set search_path = '' as $$
  update public.aim_diagnostic_orders set baseline='{}'::jsonb, progress='[]'::jsonb,
    report=null, retest=null, cleared_at=now(), revision=revision+1
  where mode=p_mode and cleared_at is null and state <> 'pending'
    and coalesce(retested_at,completed_at,paid_at,created_at) <= now()-interval '1 year';
$$;
revoke all on function public.clear_expired_aim_reports(text) from public, anon, authenticated;
grant execute on function public.clear_expired_aim_reports(text) to service_role;
