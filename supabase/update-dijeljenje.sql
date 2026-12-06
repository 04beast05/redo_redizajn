-- =========================================================
-- AGENCY REDO – DIJELJENJE S KLIJENTOM (galerija + review + preuzimanje)
-- Pokreni jednom: Supabase → SQL Editor → New query → zalijepi → Run.
-- Ne dira postojeće tablice.
-- =========================================================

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
