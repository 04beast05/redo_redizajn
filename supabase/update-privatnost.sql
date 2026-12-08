-- =========================================================
-- AGENCY REDO – AUTOMATSKO BRISANJE NAKON 30 DANA (politika privatnosti)
-- Pokreni jednom: Supabase → SQL Editor → New query → zalijepi → Run.
-- Svaku noć (03:17 UTC) briše:
--   • poruke s kontakt forme starije od 30 dana
--   • briefove starije od 30 dana
--   • dijeljenja (linkove za pregled) 30 dana nakon isteka linka
--     (link bez datuma isteka smatra se istekao 30 dana nakon izrade)
-- =========================================================

create extension if not exists pg_cron;

create or replace function public.redo_cleanup()
returns void
language plpgsql security definer set search_path = public as $$
begin
  if to_regclass('public.contact_messages') is not null then
    delete from public.contact_messages where created_at < now() - interval '30 days';
  end if;
  if to_regclass('public.briefs') is not null then
    delete from public.briefs where created_at < now() - interval '30 days';
  end if;
  if to_regclass('public.shares') is not null then
    delete from public.shares
     where coalesce(expires_at, created_at + interval '30 days') < now() - interval '30 days';
  end if;
end $$;
revoke all on function public.redo_cleanup() from public, anon, authenticated;

-- dnevni zadatak (ako već postoji, zamijeni ga)
do $$ begin
  perform cron.unschedule('redo-cleanup');
exception when others then null;
end $$;
select cron.schedule('redo-cleanup', '17 3 * * *', 'select public.redo_cleanup()');

-- za Google skriptu: koristi li još neko dijeljenje ovu Drive mapu? (vraća samo da/ne)
create or replace function public.share_folder_active(p_folder text)
returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p_folder, '') <> '' and exists (select 1 from public.shares where drive_folder = p_folder)
$$;
grant execute on function public.share_folder_active(text) to anon, authenticated;

-- odmah očisti sve što je već starije od 30 dana
select public.redo_cleanup();
