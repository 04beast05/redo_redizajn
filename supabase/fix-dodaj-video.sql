-- =========================================================
-- AGENCY REDO – omogući više od 4 videa na naslovnici
-- (stara tablica je dopuštala samo mjesta 0–3)
-- Zalijepi u Supabase → SQL Editor → New query → Run.
-- Ništa se ne briše.
-- =========================================================
alter table public.home_videos drop constraint if exists home_videos_slot_check;
alter table public.home_videos add constraint home_videos_slot_check check (slot >= 0);
notify pgrst, 'reload schema';
