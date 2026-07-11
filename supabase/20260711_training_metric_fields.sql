alter table public.training_runs
  add column if not exists click_misses integer,
  add column if not exists expired_targets integer,
  add column if not exists tracking_time real,
  add column if not exists total_active_time real;
