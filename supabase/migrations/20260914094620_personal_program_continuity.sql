-- Additive; existing immutable seeds and v1 cycles remain readable.
alter table public.personal_training_programs drop constraint personal_training_programs_rule_version_check;
alter table public.personal_training_programs add constraint personal_training_programs_rule_version_check check (rule_version in ('personal-v1','personal-v2'));
alter table public.training_runs add column aim_evidence jsonb
  check (aim_evidence is null or (jsonb_typeof(aim_evidence)='object' and octet_length(aim_evidence::text)<=2048));
alter table public.personal_training_programs
  add column continuity jsonb check (continuity is null or (jsonb_typeof(continuity)='object' and octet_length(continuity::text)<=4096)),
  add column schedule jsonb check (schedule is null or (jsonb_typeof(schedule)='array' and jsonb_array_length(schedule)=7 and octet_length(schedule::text)<=256)),
  add column revision integer not null default 0 check (revision>=0);
-- The client role may reschedule, but cannot mutate the seed, identity or decision.
grant update (schedule,revision) on public.personal_training_programs to authenticated;
create policy "Active Pro reschedules own program" on public.personal_training_programs
  for update to authenticated
  using ((select auth.uid())=user_id and exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.plan='pro' and (p.plan_expires_at is null or p.plan_expires_at>now())))
  with check ((select auth.uid())=user_id and exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.plan='pro' and (p.plan_expires_at is null or p.plan_expires_at>now())));

create table public.sensitivity_experiments (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(), baseline jsonb not null check (jsonb_typeof(baseline)='object' and octet_length(baseline::text)<=16384),
 factor_b double precision not null check (factor_b>0 and factor_b<100),
 hardware text not null check (length(hardware) between 1 and 80),
 trials jsonb not null default '[]' check (jsonb_typeof(trials)='array' and jsonb_array_length(trials)<=8 and octet_length(trials::text)<=131072),
 revision integer not null default 0 check (revision>=0)
);
alter table public.sensitivity_experiments enable row level security;
revoke all on public.sensitivity_experiments from anon,authenticated;
grant select,insert,delete on public.sensitivity_experiments to authenticated;
grant update(trials,revision) on public.sensitivity_experiments to authenticated;
create policy "Own experiment read" on public.sensitivity_experiments for select to authenticated using ((select auth.uid())=user_id);
create policy "Own experiment delete" on public.sensitivity_experiments for delete to authenticated using ((select auth.uid())=user_id);
create policy "Pro experiment insert" on public.sensitivity_experiments for insert to authenticated with check ((select auth.uid())=user_id and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.plan='pro' and (p.plan_expires_at is null or p.plan_expires_at>now())));
create policy "Pro experiment trials" on public.sensitivity_experiments for update to authenticated using ((select auth.uid())=user_id and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.plan='pro' and (p.plan_expires_at is null or p.plan_expires_at>now()))) with check ((select auth.uid())=user_id and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.plan='pro' and (p.plan_expires_at is null or p.plan_expires_at>now())));
create index sensitivity_experiments_user_created on public.sensitivity_experiments(user_id,created_at desc);
create unique index sensitivity_experiments_one_active on public.sensitivity_experiments(user_id) where jsonb_array_length(trials)<8;
