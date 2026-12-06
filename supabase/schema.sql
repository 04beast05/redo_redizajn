-- =========================================================
-- AGENCY REDO – Supabase baza
-- Pokreni CIJELU ovu datoteku jednom: Supabase → SQL Editor → New query →
-- zalijepi sve → Run. (Sigurno ju je pokrenuti i više puta.)
-- =========================================================

-- ---------- ADMINI ----------
-- Samo mailovi iz ove tablice mogu mijenjati sadržaj kroz admin panel.
create table if not exists public.admins (
  email text primary key
);

-- >>> UPIŠI SVOJ MAIL (isti kojim ćeš se prijaviti u admin panel) <<<
insert into public.admins (email) values ('os.agency.redo@gmail.com')
on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- KATEGORIJE PROJEKATA ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- PROJEKTI ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  subtitle text not null default '',      -- npr. "Ads", "Fashion", "Interview"
  year text not null default '',
  description text not null default '',
  cover_url text not null default '',
  gallery text[] not null default '{}',        -- glavne fotografije (do 6)
  gallery_extra text[] not null default '{}',  -- dodatne fotografije (do 4)
  client text not null default '',
  location text not null default '',
  website_url text not null default '',
  website_enabled boolean not null default false,
  goal text not null default '',               -- cilj i zadatak
  videos jsonb not null default '[]'::jsonb,   -- YouTube / Shorts / Vimeo linkovi
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ako je tablica projects već postojala (starija verzija), dodaj nova polja
alter table public.projects add column if not exists gallery_extra text[] not null default '{}';
alter table public.projects add column if not exists client text not null default '';
alter table public.projects add column if not exists location text not null default '';
alter table public.projects add column if not exists website_url text not null default '';
alter table public.projects add column if not exists website_enabled boolean not null default false;
alter table public.projects add column if not exists goal text not null default '';
alter table public.projects add column if not exists videos jsonb not null default '[]'::jsonb;

-- ---------- NASLOVNICA: slike u luku ----------
create table if not exists public.wheel_images (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- NASLOVNICA: 4 videa (0 = uvodni, 1–3 = kategorije) ----------
create table if not exists public.home_videos (
  slot int primary key check (slot >= 0),
  video_url text not null default '',
  title text not null default '',
  category_slug text not null default ''
);

-- ---------- SADRŽAJ STRANICA (settings, home, about, services) ----------
create table if not exists public.page_content (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- PORUKE S KONTAKT FORME ----------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  service text not null default '',
  message text not null default '',
  created_at timestamptz not null default now()
);

-- =========================================================
-- PRAVA PRISTUPA (Row Level Security)
-- Svi mogu ČITATI sadržaj stranice, samo admini ga mogu MIJENJATI.
-- Poruke s forme upisuje samo Edge funkcija, a čitaju ih samo admini.
-- =========================================================
alter table public.admins           enable row level security;
alter table public.categories       enable row level security;
alter table public.projects         enable row level security;
alter table public.wheel_images     enable row level security;
alter table public.home_videos      enable row level security;
alter table public.page_content     enable row level security;
alter table public.contact_messages enable row level security;

do $$
declare t text;
begin
  foreach t in array array['categories','wheel_images','home_videos','page_content'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "public read" on public.projects;
create policy "public read" on public.projects
  for select using (published or public.is_admin());
drop policy if exists "admin write" on public.projects;
create policy "admin write" on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin read" on public.contact_messages;
create policy "admin read" on public.contact_messages
  for select to authenticated using (public.is_admin());
drop policy if exists "admin delete" on public.contact_messages;
create policy "admin delete" on public.contact_messages
  for delete to authenticated using (public.is_admin());

drop policy if exists "admin read" on public.admins;
create policy "admin read" on public.admins
  for select to authenticated using (public.is_admin());

-- =========================================================
-- SPREMIŠTE ZA SLIKE I VIDEE (Storage bucket "media")
-- =========================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- =========================================================
-- POČETNI PODACI (kategorije i videi – kasnije mijenjaš u adminu)
-- =========================================================
insert into public.categories (slug, name, sort) values
  ('web-app-development', 'Web & app development', 1),
  ('branding-design', 'Branding & design', 2),
  ('photo-video-production', 'Photo/video production', 3),
  ('social-media-management', 'Social media management', 4),
  ('marketing', 'Marketing', 5),
  ('pr', 'PR', 6)
on conflict (slug) do nothing;

insert into public.home_videos (slot, title, category_slug) values
  (0, '', ''),
  (1, 'PRODUCTION', 'photo-video-production'),
  (2, 'SOFTWARE', 'web-app-development'),
  (3, 'MARKETING', 'marketing')
on conflict (slot) do nothing;

-- ---------- pristup tablicama (novi Supabase projekti ga ne daju automatski) ----------
grant usage on schema public to anon, authenticated, service_role;

grant select on public.categories, public.projects, public.wheel_images,
               public.home_videos, public.page_content
  to anon, authenticated;

grant insert, update, delete on public.categories, public.projects, public.wheel_images,
               public.home_videos, public.page_content
  to authenticated;

grant select on public.admins to authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant insert on public.contact_messages to anon, authenticated;

grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated;

-- da API odmah vidi promjene
notify pgrst, 'reload schema';

-- ---------- kontakt forma upisuje izravno u bazu (radi i bez Edge funkcije) ----------
grant insert on public.contact_messages to anon, authenticated;

drop policy if exists "public insert" on public.contact_messages;
create policy "public insert" on public.contact_messages
  for insert to anon, authenticated
  with check (
    char_length(name) between 2 and 120
    and char_length(email) between 5 and 160
    and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    and char_length(service) between 1 and 120
    and char_length(phone) <= 40
    and char_length(message) <= 4000
  );

notify pgrst, 'reload schema';

-- ---------- poseban video za mobitel na naslovnici ----------
alter table public.home_videos add column if not exists video_url_mobile text default '';

-- ---------- prosinac 2026: uključi/isključi video, oznaka projekta ----------
alter table public.home_videos add column if not exists enabled boolean not null default true;
alter table public.projects add column if not exists tag text default '';
alter table public.projects add column if not exists content jsonb default '{}'::jsonb;

-- ---------- BRIEFOVI (brief.html) ----------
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

-- ---------- DIJELJENJE S KLIJENTOM (/s/kod) ----------
create table if not exists public.shares (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{6,60}$'),
  title       text not null default '' check (char_length(title) <= 160),
  client      text not null default '' check (char_length(client) <= 160),
  message     text not null default '' check (char_length(message) <= 4000),
  options     jsonb not null default '{"download":true,"select":false,"comment":true,"approve":false}'::jsonb,
  pin         text not null default '' check (char_length(pin) <= 40),
  expires_at  timestamptz,
  enabled     boolean not null default true,
  drive_folder text not null default '',
  approved_at timestamptz,
  approved_by text not null default '',
  created_at  timestamptz not null default now()
);

create table if not exists public.share_items (
  id         uuid primary key default gen_random_uuid(),
  share_id   uuid not null references public.shares(id) on delete cascade,
  drive_id   text not null,
  name       text not null default '',
  mime       text not null default '',
  size       bigint not null default 0,
  sort       int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists share_items_share on public.share_items(share_id, sort);

create table if not exists public.share_feedback (
  id         uuid primary key default gen_random_uuid(),
  share_id   uuid not null references public.shares(id) on delete cascade,
  item_id    uuid references public.share_items(id) on delete cascade,
  kind       text not null check (kind in ('comment', 'select', 'approve')),
  time_sec   numeric,
  body       text not null default '' check (char_length(body) <= 2000),
  author     text not null default '' check (char_length(author) <= 80),
  resolved   boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists share_feedback_share on public.share_feedback(share_id, created_at);

alter table public.shares enable row level security;
alter table public.share_items enable row level security;
alter table public.share_feedback enable row level security;

-- admin smije sve
drop policy if exists "admin shares" on public.shares;
create policy "admin shares" on public.shares for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin share_items" on public.share_items;
create policy "admin share_items" on public.share_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin share_feedback" on public.share_feedback;
create policy "admin share_feedback" on public.share_feedback for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.shares, public.share_items, public.share_feedback to authenticated;

-- ---------- klijent: pristup SAMO preko linka (+ PIN ako je postavljen) ----------
create or replace function public._share_open(p_slug text, p_pin text)
returns public.shares
language plpgsql stable security definer set search_path = public as $$
declare s public.shares;
begin
  select * into s from public.shares where slug = lower(p_slug);
  if s.id is null or not s.enabled or (s.expires_at is not null and s.expires_at < now()) then
    raise exception 'not_found';
  end if;
  if s.pin <> '' and coalesce(p_pin, '') <> s.pin then
    raise exception 'pin';
  end if;
  return s;
end $$;

create or replace function public.share_get(p_slug text, p_pin text default '')
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare s public.shares;
begin
  s := public._share_open(p_slug, p_pin);
  return jsonb_build_object(
    'title', s.title, 'client', s.client, 'message', s.message, 'options', s.options,
    'expires_at', s.expires_at, 'approved_at', s.approved_at, 'approved_by', s.approved_by,
    'folder', case when (s.options->>'download')::boolean then s.drive_folder else '' end,
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'drive_id', i.drive_id, 'name', i.name, 'mime', i.mime, 'size', i.size) order by i.sort, i.created_at)
                       from public.share_items i where i.share_id = s.id), '[]'::jsonb),
    'feedback', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'item_id', f.item_id, 'kind', f.kind, 'time_sec', f.time_sec, 'body', f.body, 'author', f.author, 'created_at', f.created_at) order by f.created_at)
                       from public.share_feedback f where f.share_id = s.id and f.kind <> 'approve'), '[]'::jsonb)
  );
end $$;

-- komentar (samo ako je uključeno)
create or replace function public.share_comment(p_slug text, p_pin text, p_item uuid, p_time numeric, p_body text, p_author text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare s public.shares; nid uuid;
begin
  s := public._share_open(p_slug, p_pin);
  if not coalesce((s.options->>'comment')::boolean, false) then raise exception 'disabled'; end if;
  if p_item is not null and not exists (select 1 from public.share_items where id = p_item and share_id = s.id) then raise exception 'bad_item'; end if;
  if char_length(trim(coalesce(p_body, ''))) = 0 then raise exception 'empty'; end if;
  if (select count(*) from public.share_feedback where share_id = s.id) > 3000 then raise exception 'limit'; end if;
  insert into public.share_feedback (share_id, item_id, kind, time_sec, body, author)
  values (s.id, p_item, 'comment', p_time, left(trim(p_body), 2000), left(trim(coalesce(p_author, '')), 80))
  returning id into nid;
  return nid;
end $$;

-- odabir (srce) – uključi/isključi
create or replace function public.share_select(p_slug text, p_pin text, p_item uuid, p_on boolean, p_author text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare s public.shares;
begin
  s := public._share_open(p_slug, p_pin);
  if not coalesce((s.options->>'select')::boolean, false) then raise exception 'disabled'; end if;
  if not exists (select 1 from public.share_items where id = p_item and share_id = s.id) then raise exception 'bad_item'; end if;
  delete from public.share_feedback where share_id = s.id and item_id = p_item and kind = 'select';
  if p_on then
    insert into public.share_feedback (share_id, item_id, kind, author) values (s.id, p_item, 'select', left(trim(coalesce(p_author, '')), 80));
  end if;
  return p_on;
end $$;

-- odobravanje
create or replace function public.share_approve(p_slug text, p_pin text, p_author text, p_note text)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare s public.shares;
begin
  s := public._share_open(p_slug, p_pin);
  if not coalesce((s.options->>'approve')::boolean, false) then raise exception 'disabled'; end if;
  update public.shares set approved_at = now(), approved_by = left(trim(coalesce(p_author, '')), 80) where id = s.id;
  insert into public.share_feedback (share_id, kind, body, author) values (s.id, 'approve', left(trim(coalesce(p_note, '')), 2000), left(trim(coalesce(p_author, '')), 80));
  return now();
end $$;

revoke all on function public._share_open(text, text) from public, anon, authenticated;
grant execute on function public.share_get(text, text) to anon, authenticated;
grant execute on function public.share_comment(text, text, uuid, numeric, text, text) to anon, authenticated;
grant execute on function public.share_select(text, text, uuid, boolean, text) to anon, authenticated;
grant execute on function public.share_approve(text, text, text, text) to anon, authenticated;
