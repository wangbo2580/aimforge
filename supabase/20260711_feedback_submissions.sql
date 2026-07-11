create table if not exists public.feedback_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null references auth.users(id) on delete set null,
  category text not null,
  message text not null,
  email text null,
  context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.feedback_submissions enable row level security;
revoke all on table public.feedback_submissions from anon, authenticated;
grant select, insert on table public.feedback_submissions to service_role;

create index if not exists feedback_submissions_created_at_idx
  on public.feedback_submissions (created_at desc);
create index if not exists feedback_submissions_category_idx
  on public.feedback_submissions (category, created_at desc);
