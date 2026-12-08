-- =========================================================
-- AGENCY REDO – CMS NADOGRADNJA
--   1. povijest izmjena (vraćanje starih verzija)
--   2. projekti: nacrt, zakazana objava, pregled prije objave
--   3. korisnici i uloge (vlasnik / urednik)
--   4. upiti (CRM) – status i bilješke za briefove i poruke
--   5. ponude (link za klijenta + prihvaćanje)
--   6. anonimna statistika posjeta (bez kolačića i IP adresa)
--   7. automatsko čišćenje usklađeno s politikom privatnosti
-- Pokreni jednom: Supabase → SQL Editor → New query → zalijepi → Run.
-- Ne briše postojeći sadržaj.
-- =========================================================

-- ---------------------------------------------------------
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
