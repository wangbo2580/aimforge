-- Immutable seven-day baselines. Existing run records remain the completion ledger.
create table public.personal_training_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('gridshot','tracking','flicking')),
  start_date date not null,
  seed jsonb not null check (jsonb_typeof(seed) = 'array' and jsonb_array_length(seed) between 3 and 6 and octet_length(seed::text) <= 65536),
  rule_version text not null default 'personal-v1' check (rule_version = 'personal-v1'),
  created_at timestamptz not null default now(),
  unique(user_id, mode, start_date)
);
alter table public.personal_training_programs enable row level security;
revoke all on public.personal_training_programs from authenticated;
grant select, insert, delete on public.personal_training_programs to authenticated;
revoke all on public.personal_training_programs from anon;
create policy "Own program read" on public.personal_training_programs for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Active Pro creates own program" on public.personal_training_programs for insert to authenticated
with check ((select auth.uid()) = user_id and start_date = current_date and exists (
  select 1 from public.profiles p where p.id = (select auth.uid()) and p.plan = 'pro'
    and (p.plan_expires_at is null or p.plan_expires_at > now())
));
create policy "Own program delete" on public.personal_training_programs for delete to authenticated
using ((select auth.uid()) = user_id);
-- No UPDATE grant or policy. DELETE is reserved for the existing explicit history-clear flow.
