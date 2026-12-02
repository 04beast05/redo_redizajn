-- =========================================================
-- AGENCY REDO – BRIEF (upitnik za klijente)
-- Pokreni jednom: Supabase → SQL Editor → New query → zalijepi → Run.
-- Ne dira postojeće projekte ni ostale tablice.
-- =========================================================
create table if not exists public.briefs (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (char_length(email) between 3 and 160 and email like '%@%.%'),
  company    text default '' check (char_length(company) <= 160),
  services   text default '' check (char_length(services) <= 400),
  lang       text default 'hr' check (char_length(lang) <= 5),
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) < 60000),
  read       boolean not null default false
);

alter table public.briefs enable row level security;

-- posjetitelj smije samo poslati brief (ne može ga čitati ni mijenjati)
drop policy if exists "anyone can send brief" on public.briefs;
create policy "anyone can send brief" on public.briefs
  for insert to anon, authenticated with check (read = false);

-- admin čita, označava pročitano i briše
drop policy if exists "admin read briefs" on public.briefs;
create policy "admin read briefs" on public.briefs
  for select to authenticated using (public.is_admin());
drop policy if exists "admin update briefs" on public.briefs;
create policy "admin update briefs" on public.briefs
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete briefs" on public.briefs;
create policy "admin delete briefs" on public.briefs
  for delete to authenticated using (public.is_admin());

grant insert on public.briefs to anon, authenticated;
grant select, update, delete on public.briefs to authenticated;

-- (Dodatno) ukloni pogrešan prijevod "Website" → "krug.gfos.hr"
update public.page_content
   set data = jsonb_set(data, '{pairs}', (data->'pairs') - 'Website')
 where key = 'translations'
   and data->'pairs'->>'Website' ~* '^(https?://)?[a-z0-9-]+(\.[a-z0-9-]+)+';
