-- =========================================================
-- AGENCY REDO – kontakt forma bez Edge funkcije
-- Zalijepi u Supabase → SQL Editor → Run (može se pokrenuti više puta).
-- Posjetitelji smiju SAMO upisati novu poruku (ne vide tuđe poruke).
-- Poruke čitaš u adminu → Poruke.
-- =========================================================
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
