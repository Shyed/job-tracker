-- Example for a NEW Supabase project. Existing deployments should review and migrate separately.
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null check (btrim(company) <> ''),
  job_title text not null check (btrim(job_title) <> ''),
  status text not null default 'Applied' check (status in ('Applied', 'Interview', 'Offer', 'Rejected')),
  notes text,
  interview_date date,
  job_link text check (job_link is null or job_link ~* '^https?://'),
  created_at timestamptz not null default now()
);

create index applications_user_created on public.applications (user_id, created_at desc);
alter table public.applications enable row level security;

revoke all on public.applications from anon, authenticated;
grant select, insert, update, delete on public.applications to authenticated;

create policy "Users manage only their own applications"
on public.applications for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
