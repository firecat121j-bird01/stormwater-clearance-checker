-- Stormwater clearance checker: database setup for a NEW Supabase project.
-- Paste all of this into Supabase -> SQL Editor -> New query, then click Run.
-- Safe to run more than once.
--
-- Creates:
--   plans        one row per uploaded plan (file name, type, link to the file)
--   annotations  the highlighted sections drawn on each plan
--   storage bucket "plans" for the uploaded PDF / image files
--
-- ACCESS: the site has no log-in, so these policies let anyone who has the
-- website link view, upload and delete plans. Keep the link within your team,
-- or add Supabase Auth later and tighten the policies.

-- ---- tables -----------------------------------------------------------------
create table if not exists public.plans (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  file_type    text,
  storage_path text,
  url          text,
  created_at   timestamptz not null default now()
);

-- One plan per file name (case-insensitive): the site also checks this and
-- offers to open the existing plan.
create unique index if not exists plans_name_unique on public.plans (lower(name));

create table if not exists public.annotations (
  id                 uuid primary key default gen_random_uuid(),
  plan_id            uuid not null references public.plans (id) on delete cascade,
  points             jsonb,          -- outline of the highlight (fractions of the plan image)
  rect               jsonb,          -- bounding box of the highlight
  page               integer default 1,
  proposed_type      text,
  proposed_key       text,
  proposed_authority text,           -- asset owner of the proposed service
  existing           jsonb,          -- nearby services, trees, footings (with owners)
  note               text,
  created_at         timestamptz not null default now()
);
create index if not exists annotations_plan_id_idx on public.annotations (plan_id);

-- ---- table access for the website ------------------------------------------
-- Newer Supabase projects do not give the website (the anon / authenticated
-- roles) access to tables created here automatically. Without these grants
-- uploads fail with "permission denied for table plans".
grant usage on schema public to anon, authenticated;
grant select, insert, delete on public.plans to anon, authenticated;
grant select, insert, delete on public.annotations to anon, authenticated;

-- ---- row level security (open to anyone with the link, see ACCESS above) -----
alter table public.plans enable row level security;
alter table public.annotations enable row level security;

drop policy if exists "plans read"   on public.plans;
drop policy if exists "plans insert" on public.plans;
drop policy if exists "plans delete" on public.plans;
create policy "plans read"   on public.plans for select to anon, authenticated using (true);
create policy "plans insert" on public.plans for insert to anon, authenticated with check (true);
create policy "plans delete" on public.plans for delete to anon, authenticated using (true);

drop policy if exists "annotations read"   on public.annotations;
drop policy if exists "annotations insert" on public.annotations;
drop policy if exists "annotations delete" on public.annotations;
create policy "annotations read"   on public.annotations for select to anon, authenticated using (true);
create policy "annotations insert" on public.annotations for insert to anon, authenticated with check (true);
create policy "annotations delete" on public.annotations for delete to anon, authenticated using (true);

-- ---- file storage -----------------------------------------------------------
-- Public bucket so the site can display the uploaded plan from its link.
insert into storage.buckets (id, name, public)
values ('plans', 'plans', true)
on conflict (id) do update set public = true;

drop policy if exists "plan files read"   on storage.objects;
drop policy if exists "plan files upload" on storage.objects;
drop policy if exists "plan files delete" on storage.objects;
create policy "plan files read"   on storage.objects for select to anon, authenticated using (bucket_id = 'plans');
create policy "plan files upload" on storage.objects for insert to anon, authenticated with check (bucket_id = 'plans');
create policy "plan files delete" on storage.objects for delete to anon, authenticated using (bucket_id = 'plans');
