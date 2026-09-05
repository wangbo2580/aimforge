-- Private feedback inbox lifecycle fields.
-- The table remains unavailable to anon/authenticated clients; only server-side service_role may read or update it.

alter table public.feedback_submissions
  add column if not exists status text not null default 'new',
  add column if not exists resolved_at timestamptz null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'feedback_submissions_status_check'
  ) then
    alter table public.feedback_submissions
      add constraint feedback_submissions_status_check
      check (status in ('new', 'reviewed', 'planned', 'shipped', 'declined', 'resolved', 'closed'));
  end if;
end $$;

revoke all on table public.feedback_submissions from anon, authenticated;
grant select, insert, update on table public.feedback_submissions to service_role;

create index if not exists feedback_submissions_status_created_at_idx
  on public.feedback_submissions (status, created_at desc);
