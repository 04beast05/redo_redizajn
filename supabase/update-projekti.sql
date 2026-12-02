-- =========================================================
-- AGENCY REDO – raspored stranice projekta + dodatni tekstovi
-- Zalijepi u Supabase → SQL Editor → New query → Run (jednom).
-- Ništa se ne briše.
-- =========================================================
alter table public.projects add column if not exists content jsonb default '{}'::jsonb;
notify pgrst, 'reload schema';
