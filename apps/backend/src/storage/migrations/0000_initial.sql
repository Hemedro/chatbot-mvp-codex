create extension if not exists pgcrypto;

create table if not exists conversation_sessions (
  id uuid primary key,
  browser_session_key text not null unique,
  customer_key text not null default 'default',
  status text not null,
  host_domain text not null,
  host_page_url text not null,
  started_at timestamptz not null,
  last_message_at timestamptz not null,
  expires_at timestamptz not null
);

alter table if exists conversation_sessions
  add column if not exists customer_key text not null default 'default';

update conversation_sessions
set customer_key = host_domain
where customer_key = 'default';

create index if not exists conversation_sessions_last_message_idx
  on conversation_sessions (last_message_at desc);

create index if not exists conversation_sessions_customer_idx
  on conversation_sessions (customer_key, last_message_at desc);

create index if not exists conversation_sessions_expires_idx
  on conversation_sessions (expires_at);

create table if not exists messages (
  id uuid primary key,
  conversation_session_id uuid not null references conversation_sessions(id) on delete cascade,
  role text not null,
  content text not null,
  status text not null,
  created_at timestamptz not null,
  retrieval_used boolean not null default false,
  fallback_reason text not null default 'none'
);

create index if not exists messages_conversation_created_idx
  on messages (conversation_session_id, created_at asc);

create table if not exists usage_records (
  id uuid primary key default gen_random_uuid(),
  conversation_session_id uuid not null references conversation_sessions(id) on delete cascade,
  message_id uuid references messages(id) on delete set null,
  provider text not null,
  model_route text not null,
  prompt_tokens integer not null,
  completion_tokens integer not null,
  estimated_cost_usd numeric(10, 4) not null,
  budget_threshold integer not null,
  budget_outcome text not null,
  created_at timestamptz not null default now()
);

create index if not exists usage_records_conversation_created_idx
  on usage_records (conversation_session_id, created_at asc);

create table if not exists knowledge_source_references (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages(id) on delete cascade,
  source_type text not null,
  source_key text not null,
  match_score double precision not null,
  excerpt text not null,
  created_at timestamptz not null default now()
);

create index if not exists knowledge_refs_message_created_idx
  on knowledge_source_references (message_id, created_at asc);

create table if not exists knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  customer_key text not null,
  source_type text not null,
  source_key text not null,
  title text not null,
  content text not null,
  tags text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_key, source_key)
);

create index if not exists knowledge_documents_customer_idx
  on knowledge_documents (customer_key, is_active);

create table if not exists staff_reviewers (
  id uuid primary key default gen_random_uuid(),
  sso_subject text not null unique,
  email text not null,
  display_name text not null,
  last_login_at timestamptz not null
);

create table if not exists staff_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  display_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists customer_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  company_name text not null,
  customer_key text not null unique,
  widget_id text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
