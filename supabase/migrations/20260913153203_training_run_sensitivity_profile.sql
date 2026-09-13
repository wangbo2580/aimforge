-- Persist the immutable sensitivity profile that produced each run.
-- This enables honest same-config A/B comparisons and cross-device Pro history.

alter table public.training_runs
  add column if not exists sensitivity_game text,
  add column if not exists sensitivity_value real,
  add column if not exists sensitivity_dpi integer,
  add column if not exists sensitivity_edpi real,
  add column if not exists sensitivity_cm360 real;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'training_runs_sensitivity_game_check'
      and conrelid = 'public.training_runs'::regclass
  ) then
    alter table public.training_runs add constraint training_runs_sensitivity_game_check
      check (sensitivity_game is null or sensitivity_game in ('cs2', 'valorant', 'custom'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'training_runs_sensitivity_values_check'
      and conrelid = 'public.training_runs'::regclass
  ) then
    alter table public.training_runs add constraint training_runs_sensitivity_values_check
      check (
        (sensitivity_value is null or sensitivity_value between 0.01 and 20) and
        (sensitivity_dpi is null or sensitivity_dpi between 100 and 10000) and
        (sensitivity_edpi is null or sensitivity_edpi between 1 and 100000) and
        (sensitivity_cm360 is null or sensitivity_cm360 between 1 and 500)
      );
  end if;
end $$;

create index if not exists training_runs_user_sensitivity_performed_idx
  on public.training_runs (user_id, sensitivity_game, sensitivity_edpi, performed_at desc)
  where sensitivity_game is not null;
