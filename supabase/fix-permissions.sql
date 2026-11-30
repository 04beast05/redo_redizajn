-- =========================================================
-- AGENCY REDO – popravak "permission denied for table ..."
-- Zalijepi u Supabase → SQL Editor → Run.
-- Daje pristup tablicama preko API-ja. Tko smije što
-- i dalje određuju RLS pravila iz schema.sql
-- (posjetitelji samo čitaju, mijenjati može samo admin).
-- =========================================================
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
