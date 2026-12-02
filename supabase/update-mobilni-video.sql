-- =========================================================
-- AGENCY REDO – poseban video za mobitel na naslovnici
-- Zalijepi u Supabase → SQL Editor → New query → Run (jednom).
-- =========================================================
alter table public.home_videos add column if not exists video_url_mobile text default '';
notify pgrst, 'reload schema';
