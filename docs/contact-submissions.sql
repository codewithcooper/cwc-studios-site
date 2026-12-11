-- Run ONLY in a dedicated Swing Arm Studios Supabase project.
-- Private inquiries: no anon/authenticated read or write policies.
create table if not exists public.studio_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 2 and 120),
  email text not null,
  phone text,
  project_type text not null,
  project_stage text not null,
  description text not null,
  source text not null default 'swingarmstudios.com'
);
alter table public.studio_inquiries enable row level security;
revoke all on public.studio_inquiries from anon, authenticated;
grant insert, select on public.studio_inquiries to service_role;
-- No public RLS policies: browser users cannot read or insert inquiries.
