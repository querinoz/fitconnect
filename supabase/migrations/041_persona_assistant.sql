-- 041_persona_assistant.sql
-- FitConnect Persona AI — Leo & Maya
-- Persistent, multimodal, tool-using assistant data layer with strict RLS.
-- Additive. Does not modify 001–040. Does not modify migration 016.
--;;

insert into public.data_schema_meta (key, value, updated_at)
values ('persona_ai_version', '041', now())
on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at;
--;;

-- 1) Persona profiles (Leo or Maya choice, tone, language, voice)
create table if not exists public.persona_profiles (
  user_id text primary key references public.identity_profiles(id) on delete cascade,
  name text not null check (name in ('leo', 'maya')),
  tone text not null check (tone in ('friendly', 'coach', 'technical', 'energetic', 'calm')) default 'friendly',
  language text not null default 'pt-BR',
  voice_id text,
  proactive_enabled boolean not null default true,
  memory_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
--;;

create index if not exists persona_profiles_name_idx on public.persona_profiles (name);
--;;

-- 2) Persona preferences (structured memory)
create table if not exists public.persona_preferences (
  user_id text not null references public.identity_profiles(id) on delete cascade,
  key text not null,
  value jsonb not null,
  category text not null default 'general',
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
--;;

create index if not exists persona_preferences_category_idx on public.persona_preferences (user_id, category);
--;;

-- 3) Persona memories (semantic memory layer)
create table if not exists public.persona_memories (
  id text primary key,
  user_id text not null references public.identity_profiles(id) on delete cascade,
  category text not null default 'general',
  content text not null,
  source text not null default 'user_explicit',
  confidence double precision not null default 1.0,
  sensitivity text not null check (sensitivity in ('NORMAL', 'SENSITIVE')) default 'NORMAL',
  consent_given boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_used_at timestamptz
);
--;;

create index if not exists persona_memories_user_idx on public.persona_memories (user_id, created_at desc);
create index if not exists persona_memories_cat_idx on public.persona_memories (user_id, category);
--;;

-- 4) Persona memory events (audit trail of memory additions, updates, deletions)
create table if not exists public.persona_memory_events (
  id text primary key,
  user_id text not null references public.identity_profiles(id) on delete cascade,
  memory_id text,
  action text not null check (action in ('STORE', 'UPDATE', 'DELETE', 'RETRIEVE', 'CLEAR_ALL')),
  reason text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
--;;

create index if not exists persona_mem_events_user_idx on public.persona_memories (user_id, created_at desc);
--;;

-- 5) Persona sessions (chat/voice conversation threads)
create table if not exists public.persona_sessions (
  id text primary key,
  user_id text not null references public.identity_profiles(id) on delete cascade,
  persona_name text not null check (persona_name in ('leo', 'maya')),
  mode text not null check (mode in ('online', 'offline', 'hybrid')) default 'online',
  context_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
--;;

create index if not exists persona_sessions_user_idx on public.persona_sessions (user_id, updated_at desc);
--;;

-- 6) Persona messages
create table if not exists public.persona_messages (
  id text primary key,
  session_id text not null references public.persona_sessions(id) on delete cascade,
  user_id text not null references public.identity_profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system', 'tool')),
  content text not null,
  tool_calls jsonb,
  data_provenance jsonb,
  audio_url text,
  created_at timestamptz not null default now()
);
--;;

create index if not exists persona_messages_session_idx on public.persona_messages (session_id, created_at asc);
create index if not exists persona_messages_user_idx on public.persona_messages (user_id, created_at desc);
--;;

-- 7) Persona tool execution logs
create table if not exists public.persona_tool_calls (
  id text primary key,
  session_id text references public.persona_sessions(id) on delete cascade,
  user_id text not null references public.identity_profiles(id) on delete cascade,
  tool_name text not null,
  arguments jsonb not null default '{}'::jsonb,
  result jsonb,
  status text not null check (status in ('PENDING', 'SUCCESS', 'CONFIRMATION_REQUIRED', 'PERMISSION_DENIED', 'OFFLINE_BLOCKED', 'ERROR')),
  execution_ms int,
  created_at timestamptz not null default now()
);
--;;

create index if not exists persona_tool_calls_user_idx on public.persona_tool_calls (user_id, created_at desc);
create index if not exists persona_tool_calls_tool_idx on public.persona_tool_calls (tool_name);
--;;

-- 8) Persona permission states
create table if not exists public.persona_permissions (
  user_id text not null references public.identity_profiles(id) on delete cascade,
  permission text not null,
  status text not null check (status in ('NOT_REQUESTED', 'REQUESTED', 'GRANTED', 'PARTIALLY_GRANTED', 'DENIED', 'RESTRICTED', 'UNAVAILABLE')),
  updated_at timestamptz not null default now(),
  primary key (user_id, permission)
);
--;;

create index if not exists persona_permissions_user_idx on public.persona_permissions (user_id);
--;;

-- 9) Persona voice catalog (system catalog of Leo and Maya voices)
create table if not exists public.persona_voice_profiles (
  id text primary key,
  persona text not null check (persona in ('leo', 'maya')),
  gender text not null check (gender in ('male', 'female')),
  tone text not null,
  provider text not null default 'elevenlabs',
  voice_id text not null,
  locale text not null default 'pt-BR',
  name text not null,
  is_default boolean not null default false
);
--;;

insert into public.persona_voice_profiles (id, persona, gender, tone, provider, voice_id, locale, name, is_default)
values
  ('leo-friendly', 'leo', 'male', 'friendly', 'elevenlabs', 'leo-pt-friendly-01', 'pt-BR', 'Leo Amigável', true),
  ('leo-coach', 'leo', 'male', 'coach', 'elevenlabs', 'leo-pt-coach-01', 'pt-BR', 'Leo Treinador', false),
  ('leo-technical', 'leo', 'male', 'technical', 'elevenlabs', 'leo-pt-tech-01', 'pt-BR', 'Leo Técnico', false),
  ('leo-energetic', 'leo', 'male', 'energetic', 'elevenlabs', 'leo-pt-energy-01', 'pt-BR', 'Leo Energético', false),
  ('leo-calm', 'leo', 'male', 'calm', 'elevenlabs', 'leo-pt-calm-01', 'pt-BR', 'Leo Sereno', false),
  ('maya-friendly', 'maya', 'female', 'friendly', 'elevenlabs', 'maya-pt-friendly-01', 'pt-BR', 'Maya Amigável', true),
  ('maya-coach', 'maya', 'female', 'coach', 'elevenlabs', 'maya-pt-coach-01', 'pt-BR', 'Maya Treinadora', false),
  ('maya-technical', 'maya', 'female', 'technical', 'elevenlabs', 'maya-pt-tech-01', 'pt-BR', 'Maya Técnica', false),
  ('maya-energetic', 'maya', 'female', 'energetic', 'elevenlabs', 'maya-pt-energy-01', 'pt-BR', 'Maya Energética', false),
  ('maya-calm', 'maya', 'female', 'calm', 'elevenlabs', 'maya-pt-calm-01', 'pt-BR', 'Maya Serena', false)
on conflict (id) do update set
  voice_id = excluded.voice_id,
  name = excluded.name,
  is_default = excluded.is_default;
--;;

-- 10) Persona actions and confirmations
create table if not exists public.persona_actions (
  id text primary key,
  user_id text not null references public.identity_profiles(id) on delete cascade,
  action_type text not null,
  payload jsonb not null default '{}'::jsonb,
  requires_confirmation boolean not null default true,
  status text not null check (status in ('PENDING', 'CONFIRMED', 'REJECTED', 'EXECUTED', 'FAILED')) default 'PENDING',
  confirmed_at timestamptz,
  executed_at timestamptz,
  created_at timestamptz not null default now()
);
--;;

create index if not exists persona_actions_user_idx on public.persona_actions (user_id, created_at desc);
--;;

-- 11) Persona audit events
create table if not exists public.persona_audit_events (
  id text primary key,
  user_id text not null references public.identity_profiles(id) on delete cascade,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
--;;

create index if not exists persona_audit_events_user_idx on public.persona_audit_events (user_id, created_at desc);
--;;

-- ============================================================
-- ROW LEVEL SECURITY (Strict Isolation)
-- User A MUST NEVER see User B's memories, messages, or preferences
-- ============================================================

alter table public.persona_profiles enable row level security;
alter table public.persona_profiles force row level security;

alter table public.persona_preferences enable row level security;
alter table public.persona_preferences force row level security;

alter table public.persona_memories enable row level security;
alter table public.persona_memories force row level security;

alter table public.persona_memory_events enable row level security;
alter table public.persona_memory_events force row level security;

alter table public.persona_sessions enable row level security;
alter table public.persona_sessions force row level security;

alter table public.persona_messages enable row level security;
alter table public.persona_messages force row level security;

alter table public.persona_tool_calls enable row level security;
alter table public.persona_tool_calls force row level security;

alter table public.persona_permissions enable row level security;
alter table public.persona_permissions force row level security;

alter table public.persona_voice_profiles enable row level security;
alter table public.persona_voice_profiles force row level security;

alter table public.persona_actions enable row level security;
alter table public.persona_actions force row level security;

alter table public.persona_audit_events enable row level security;
alter table public.persona_audit_events force row level security;
--;;

-- Policies for persona_profiles
create policy persona_profiles_all_own on public.persona_profiles
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_preferences
create policy persona_preferences_all_own on public.persona_preferences
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_memories
create policy persona_memories_all_own on public.persona_memories
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_memory_events
create policy persona_mem_events_all_own on public.persona_memory_events
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_sessions
create policy persona_sessions_all_own on public.persona_sessions
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_messages
create policy persona_messages_all_own on public.persona_messages
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_tool_calls
create policy persona_tool_calls_all_own on public.persona_tool_calls
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_permissions
create policy persona_permissions_all_own on public.persona_permissions
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_voice_profiles (catalog is public read for authenticated, system-only write)
create policy persona_voice_profiles_select on public.persona_voice_profiles
  for select using (true);
--;;

-- Policies for persona_actions
create policy persona_actions_all_own on public.persona_actions
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Policies for persona_audit_events
create policy persona_audit_events_all_own on public.persona_audit_events
  for all using (user_id = public.firebase_uid())
  with check (user_id = public.firebase_uid());
--;;

-- Grants to authenticated, revokes from anon
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    grant select, insert, update, delete on table public.persona_profiles to authenticated;
    grant select, insert, update, delete on table public.persona_preferences to authenticated;
    grant select, insert, update, delete on table public.persona_memories to authenticated;
    grant select, insert, update, delete on table public.persona_memory_events to authenticated;
    grant select, insert, update, delete on table public.persona_sessions to authenticated;
    grant select, insert, update, delete on table public.persona_messages to authenticated;
    grant select, insert, update, delete on table public.persona_tool_calls to authenticated;
    grant select, insert, update, delete on table public.persona_permissions to authenticated;
    grant select on table public.persona_voice_profiles to authenticated;
    grant select, insert, update, delete on table public.persona_actions to authenticated;
    grant select, insert on table public.persona_audit_events to authenticated;
  end if;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table public.persona_profiles from anon;
    revoke all on table public.persona_preferences from anon;
    revoke all on table public.persona_memories from anon;
    revoke all on table public.persona_memory_events from anon;
    revoke all on table public.persona_sessions from anon;
    revoke all on table public.persona_messages from anon;
    revoke all on table public.persona_tool_calls from anon;
    revoke all on table public.persona_permissions from anon;
    revoke all on table public.persona_voice_profiles from anon;
    revoke all on table public.persona_actions from anon;
    revoke all on table public.persona_audit_events from anon;
  end if;
end $$;
