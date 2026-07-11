create table if not exists public.ai_coach_conversations (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  client_run_id text not null,
  training_context jsonb not null,
  diagnosis jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, client_run_id)
);

create table if not exists public.ai_coach_messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references public.ai_coach_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  model text,
  token_usage integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_coach_messages_conversation_time
  on public.ai_coach_messages (conversation_id, created_at);

alter table public.ai_coach_conversations enable row level security;
alter table public.ai_coach_messages enable row level security;

grant select, insert, update, delete on table public.ai_coach_conversations to service_role;
grant select, insert, update, delete on table public.ai_coach_messages to service_role;
grant usage, select on sequence public.ai_coach_conversations_id_seq to service_role;
grant usage, select on sequence public.ai_coach_messages_id_seq to service_role;
