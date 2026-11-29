create table if not exists public.gc_docs (
  coll text not null,
  id text not null,
  body jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);
grant all on public.gc_docs to service_role;
alter table public.gc_docs enable row level security;