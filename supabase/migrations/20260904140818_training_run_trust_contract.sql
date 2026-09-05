alter table public.training_runs
  add column if not exists target_size text,
  add column if not exists target_count integer,
  add column if not exists move_pattern text,
  add column if not exists speed text,
  add column if not exists target_distance text,
  add column if not exists target_lifetime_ms integer,
  add column if not exists difficulty_level text,
  add column if not exists engine_version text,
  add column if not exists scoring_version text,
  add column if not exists comparison_key text,
  add column if not exists frame_count integer,
  add column if not exists frame_delta_p50_ms real,
  add column if not exists frame_delta_p95_ms real,
  add column if not exists frames_over_50_ms integer,
  add column if not exists viewport_width integer,
  add column if not exists viewport_height integer,
  add column if not exists device_pixel_ratio real,
  add column if not exists sensitivity_factor real,
  add column if not exists run_validity text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'training_runs_target_size_check' and conrelid = 'public.training_runs'::regclass) then
    alter table public.training_runs add constraint training_runs_target_size_check
      check (target_size is null or target_size in ('micro', 'small', 'medium', 'large'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'training_runs_move_pattern_check' and conrelid = 'public.training_runs'::regclass) then
    alter table public.training_runs add constraint training_runs_move_pattern_check
      check (move_pattern is null or move_pattern in ('linear', 'curve', 'random', 'strafe'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'training_runs_speed_check' and conrelid = 'public.training_runs'::regclass) then
    alter table public.training_runs add constraint training_runs_speed_check
      check (speed is null or speed in ('slow', 'medium', 'fast', 'extreme'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'training_runs_target_distance_check' and conrelid = 'public.training_runs'::regclass) then
    alter table public.training_runs add constraint training_runs_target_distance_check
      check (target_distance is null or target_distance in ('close', 'medium', 'far', 'extreme'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'training_runs_positive_dimensions_check' and conrelid = 'public.training_runs'::regclass) then
    alter table public.training_runs add constraint training_runs_positive_dimensions_check
      check (
        (target_count is null or target_count > 0) and
        (target_lifetime_ms is null or target_lifetime_ms between 500 and 10000) and
        (frame_count is null or frame_count >= 0) and
        (frame_delta_p50_ms is null or frame_delta_p50_ms >= 0) and
        (frame_delta_p95_ms is null or frame_delta_p95_ms >= 0) and
        (frames_over_50_ms is null or frames_over_50_ms >= 0) and
        (viewport_width is null or viewport_width > 0) and
        (viewport_height is null or viewport_height > 0) and
        (device_pixel_ratio is null or device_pixel_ratio > 0)
        and (sensitivity_factor is null or sensitivity_factor > 0)
      );
  end if;
  if not exists (select 1 from pg_constraint where conname = 'training_runs_difficulty_level_check' and conrelid = 'public.training_runs'::regclass) then
    alter table public.training_runs add constraint training_runs_difficulty_level_check
      check (difficulty_level is null or difficulty_level in ('foundation', 'standard', 'advanced', 'challenge', 'custom'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'training_runs_validity_check' and conrelid = 'public.training_runs'::regclass) then
    alter table public.training_runs add constraint training_runs_validity_check
      check (run_validity is null or run_validity in ('valid', 'low-confidence'));
  end if;
end $$;

create index if not exists training_runs_user_comparison_performed_idx
  on public.training_runs (user_id, comparison_key, performed_at desc)
  where comparison_key is not null;
