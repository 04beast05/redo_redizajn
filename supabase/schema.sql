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

-- ---------- CMS NADOGRADNJA (povijest, uloge, upiti, ponude, statistika) ----------
-- (isto kao supabase/update-cms.sql)
- ---------------------------------------------------------
-- 3. KORISNICI I ULOGE
-- ---------------------------------------------------------
alter table public.admins add column if not exists role text not null default 'owner';
alter table public.admins add column if not exists name text not null default '';
alter table public.admins add column if not exists created_at timestamptz not null default now();
do $$ begin
  alter table public.admins add constraint admins_role_check check (role in ('owner', 'editor'));
exception when duplicate_object then null; end $$;

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins
                  where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) and role = 'owner');
$$;
grant execute on function public.is_owner() to anon, authenticated;

create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''));
$$;
grant execute on function public.my_role() to authenticated;

-- korisnike dodaje/briše samo vlasnik; vlasnik ne može obrisati sam sebe
drop policy if exists "owner manage admins" on public.admins;
create policy "owner manage admins" on public.admins for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
grant select, insert, update, delete on public.admins to authenticated;

create or replace function public.admins_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op in ('DELETE', 'UPDATE') and lower(old.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
     and (tg_op = 'DELETE' or new.role <> 'owner') then
    raise exception 'Ne možeš ukloniti ili smanjiti prava samom sebi.';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  new.email := lower(trim(new.email));
  return new;
end $$;
drop trigger if exists admins_guard on public.admins;
create trigger admins_guard before insert or update or delete on public.admins
  for each row execute function public.admins_guard();

-- ---------------------------------------------------------
-- 1. POVIJEST IZMJENA
-- ---------------------------------------------------------
create table if not exists public.content_history (
  id         bigint generated always as identity primary key,
  tbl        text not null,
  row_key    text not null,
  action     text not null,          -- update / delete
  label      text not null default '',
  old_data   jsonb not null,
  changed_by text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists content_history_row on public.content_history (tbl, row_key, created_at desc);
create index if not exists content_history_time on public.content_history (created_at desc);
alter table public.content_history enable row level security;
drop policy if exists "admin history" on public.content_history;
create policy "admin history" on public.content_history for select to authenticated using (public.is_admin());
drop policy if exists "owner history delete" on public.content_history;
create policy "owner history delete" on public.content_history for delete to authenticated using (public.is_owner());
grant select, delete on public.content_history to authenticated;

create or replace function public.track_history()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  k text; lbl text; who text := coalesce(auth.jwt() ->> 'email', '');
  last_at timestamptz;
begin
  k := case tg_table_name
         when 'page_content' then to_jsonb(old) ->> 'key'
         when 'home_videos' then to_jsonb(old) ->> 'slot'
         else to_jsonb(old) ->> 'id' end;
  lbl := case tg_table_name
           when 'projects' then coalesce(to_jsonb(old) ->> 'title', '')
           when 'categories' then coalesce(to_jsonb(old) ->> 'name', '')
           when 'home_videos' then coalesce(to_jsonb(old) ->> 'title', '')
           else k end;
  if tg_op = 'UPDATE' then
    if to_jsonb(old) = to_jsonb(new) then return new; end if;
    -- automatsko spremanje: jedna verzija u 3 minute po stavci
    select max(created_at) into last_at from public.content_history
     where tbl = tg_table_name and row_key = k and action = 'update' and changed_by = who;
    if last_at is not null and last_at > now() - interval '3 minutes' then return new; end if;
  end if;
  insert into public.content_history (tbl, row_key, action, label, old_data, changed_by)
  values (tg_table_name, k, lower(tg_op), lbl, to_jsonb(old), who);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

do $$ declare t text; begin
  foreach t in array array['projects', 'categories', 'page_content', 'home_videos'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists track_history on public.%I', t);
      execute format('create trigger track_history after update or delete on public.%I for each row execute function public.track_history()', t);
    end if;
  end loop;
end $$;

-- vraćanje stare verzije (samo admin)
create or replace function public.restore_version(p_id bigint)
returns text language plpgsql security definer set search_path = public as $$
declare h public.content_history; cols text; upd text; pk text;
begin
  if not public.is_admin() then raise exception 'unauthorized'; end if;
  select * into h from public.content_history where id = p_id;
  if h.id is null then raise exception 'not_found'; end if;
  if h.tbl not in ('projects', 'categories', 'page_content', 'home_videos') then raise exception 'bad_table'; end if;
  pk := case h.tbl when 'page_content' then 'key' when 'home_videos' then 'slot' else 'id' end;
  select string_agg(format('%I', c.column_name), ','),
         string_agg(format('%1$I = excluded.%1$I', c.column_name), ',') filter (where c.column_name <> pk)
    into cols, upd
    from information_schema.columns c
   where c.table_schema = 'public' and c.table_name = h.tbl and h.old_data ? c.column_name;
  execute format('insert into public.%1$I (%2$s) select %2$s from jsonb_populate_record(null::public.%1$I, $1) on conflict (%3$I) do update set %4$s',
                 h.tbl, cols, pk, upd)
  using h.old_data;
  return h.tbl;
end $$;
grant execute on function public.restore_version(bigint) to authenticated;

-- ---------------------------------------------------------
-- 2. PROJEKTI: NACRT, ZAKAZANA OBJAVA, PREGLED
-- ---------------------------------------------------------
alter table public.projects add column if not exists publish_at timestamptz;
alter table public.projects add column if not exists preview_token text not null default md5(random()::text || clock_timestamp()::text);
alter table public.projects add column if not exists seo_description text not null default '';
alter table public.projects add column if not exists updated_at timestamptz not null default now();

create or replace function public.touch_updated()
returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists touch_updated on public.projects;
create trigger touch_updated before update on public.projects for each row execute function public.touch_updated();

-- pregled nacrta preko tajnog linka (projects.html?preview=ID.TOKEN)
create or replace function public.project_preview(p_id uuid, p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select to_jsonb(p) - 'preview_token' from public.projects p where p.id = p_id and p.preview_token = p_token;
$$;
grant execute on function public.project_preview(uuid, text) to anon, authenticated;

-- zakazane objave (provjera svakih 5 minuta)
create or replace function public.publish_scheduled()
returns void language sql security definer set search_path = public as $$
  update public.projects set published = true, publish_at = null
   where publish_at is not null and publish_at <= now() and not published;
$$;
revoke all on function public.publish_scheduled() from public, anon, authenticated;

-- ---------------------------------------------------------
-- 4. UPITI (CRM)
-- ---------------------------------------------------------
do $$ declare t text; begin
  foreach t in array array['briefs', 'contact_messages'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I add column if not exists status text not null default ''new''', t);
      execute format('alter table public.%I add column if not exists note text not null default ''''', t);
      execute format('alter table public.%I add column if not exists status_at timestamptz not null default now()', t);
      execute format('alter table public.%I add column if not exists value numeric', t);
    end if;
  end loop;
end $$;
drop policy if exists "admin update" on public.contact_messages;
create policy "admin update" on public.contact_messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------
-- 5. PONUDE
-- ---------------------------------------------------------
create table if not exists public.offers (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]{8,40}$'),
  number      text not null default '',
  title       text not null default '',
  client      text not null default '',
  email       text not null default '',
  intro       text not null default '',
  items       jsonb not null default '[]'::jsonb,
  notes       text not null default '',
  vat         numeric not null default 25,
  discount    numeric not null default 0,
  valid_until date,
  status      text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'declined')),
  lead_kind   text not null default '',
  lead_id     text not null default '',
  accepted_at timestamptz,
  accepted_by text not null default '',
  accept_note text not null default '',
  viewed_at   timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.offers enable row level security;
drop policy if exists "admin offers" on public.offers;
create policy "admin offers" on public.offers for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.offers to authenticated;
drop trigger if exists touch_updated on public.offers;
create trigger touch_updated before update on public.offers for each row execute function public.touch_updated();

-- klijent otvara ponudu preko linka (samo poslane, ne nacrte)
create or replace function public.offer_get(p_slug text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offers;
begin
  select * into o from public.offers where slug = lower(p_slug) and status <> 'draft';
  if o.id is null then raise exception 'not_found'; end if;
  if o.viewed_at is null then update public.offers set viewed_at = now() where id = o.id; end if;
  return to_jsonb(o) - 'id' - 'lead_kind' - 'lead_id' - 'email' - 'viewed_at' - 'created_at' - 'updated_at' || jsonb_build_object('created', o.created_at);
end $$;
grant execute on function public.offer_get(text) to anon, authenticated;

create or replace function public.offer_respond(p_slug text, p_accept boolean, p_name text, p_note text)
returns text language plpgsql security definer set search_path = public as $$
declare o public.offers;
begin
  select * into o from public.offers where slug = lower(p_slug) and status = 'sent';
  if o.id is null then raise exception 'not_open'; end if;
  if o.valid_until is not null and o.valid_until < current_date then raise exception 'expired'; end if;
  if char_length(trim(coalesce(p_name, ''))) = 0 then raise exception 'name'; end if;
  update public.offers
     set status = case when p_accept then 'accepted' else 'declined' end,
         accepted_at = now(), accepted_by = left(trim(p_name), 80), accept_note = left(trim(coalesce(p_note, '')), 2000)
   where id = o.id;
  return case when p_accept then 'accepted' else 'declined' end;
end $$;
grant execute on function public.offer_respond(text, boolean, text, text) to anon, authenticated;

-- ---------------------------------------------------------
-- 6. ANONIMNA STATISTIKA (bez kolačića, bez IP adrese, bez identifikatora)
-- ---------------------------------------------------------
create table if not exists public.page_views (
  id      bigint generated always as identity primary key,
  day     date not null default current_date,
  path    text not null,
  ref     text not null default '',
  device  text not null default '',
  lang    text not null default '',
  at      timestamptz not null default now()
);
create index if not exists page_views_day on public.page_views (day);
alter table public.page_views enable row level security;
drop policy if exists "admin views" on public.page_views;
create policy "admin views" on public.page_views for select to authenticated using (public.is_admin());
grant select on public.page_views to authenticated;

create or replace function public.track_view(p_path text, p_ref text, p_device text, p_lang text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if char_length(coalesce(p_path, '')) = 0 or char_length(p_path) > 200 then return; end if;
  -- zaštita od preplavljivanja: najviše 20 000 zapisa dnevno
  if (select count(*) from public.page_views where day = current_date) > 20000 then return; end if;
  insert into public.page_views (path, ref, device, lang)
  values (left(p_path, 200), left(coalesce(p_ref, ''), 100),
          case when p_device in ('mobile', 'tablet', 'desktop') then p_device else '' end,
          case when p_lang in ('hr', 'en') then p_lang else '' end);
end $$;
grant execute on function public.track_view(text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------
-- 7. ČIŠĆENJE (zamjenjuje stari redo_cleanup)
--   • upiti: novi/odbijeni 30 dana; u pregovorima 90 dana od zadnje promjene;
--     „dogovoreno” ostaje dok ga sam ne obrišeš (suradnja)
--   • ponude: nacrti i odbijene 90 dana; prihvaćene ostaju (ugovorni odnos)
--   • povijest izmjena 90 dana, statistika 13 mjeseci
-- ---------------------------------------------------------
create or replace function public.redo_cleanup()
returns void language plpgsql security definer set search_path = public as $$
begin
  if to_regclass('public.contact_messages') is not null then
    delete from public.contact_messages
     where (status in ('new', 'lost') and created_at < now() - interval '30 days')
        or (status in ('contacted', 'offer') and status_at < now() - interval '90 days');
  end if;
  if to_regclass('public.briefs') is not null then
    delete from public.briefs
     where (status in ('new', 'lost') and created_at < now() - interval '30 days')
        or (status in ('contacted', 'offer') and status_at < now() - interval '90 days');
  end if;
  if to_regclass('public.shares') is not null then
    delete from public.shares where coalesce(expires_at, created_at + interval '30 days') < now() - interval '30 days';
  end if;
  delete from public.offers where status in ('draft', 'sent', 'declined') and updated_at < now() - interval '90 days';
  delete from public.content_history where created_at < now() - interval '90 days';
  delete from public.page_views where day < current_date - interval '13 months';
end $$;
revoke all on function public.redo_cleanup() from public, anon, authenticated;

do $$ begin perform cron.unschedule('redo-publish'); exception when others then null; end $$;
do $$ begin
  perform cron.schedule('redo-publish', '*/5 * * * *', 'select public.publish_scheduled()');
exception when others then raise notice 'pg_cron nije uključen – pokreni prvo update-privatnost.sql'; end $$;
