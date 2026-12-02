-- =========================================================
-- AGENCY REDO – prosinac 2026.
-- Zalijepi u Supabase → SQL Editor → New query → Run (jednom).
-- Projekti, slike i ostali sadržaj se NE brišu.
-- =========================================================

-- 1) Naslovnica: uključi/isključi video + poseban video za mobitel
alter table public.home_videos add column if not exists enabled boolean not null default true;
alter table public.home_videos add column if not exists video_url_mobile text default '';
alter table public.home_videos drop constraint if exists home_videos_slot_check;
alter table public.home_videos add constraint home_videos_slot_check check (slot >= 0);

-- 2) Projekti: dodatna oznaka pored godine
alter table public.projects add column if not exists tag text default '';

-- 3) "Software design" -> "Branding & design"
--    (ista kategorija se samo preimenuje – projekti u njoj ostaju)
update public.categories
   set name = 'Branding & design', slug = 'branding-design'
 where slug = 'software-design';
update public.home_videos set category_slug = 'branding-design' where category_slug = 'software-design';

-- 4) Services: usluga "Software design" -> "Branding & design" (ostale usluge i klijenti ostaju)
update public.page_content p
   set data = jsonb_set(p.data, '{sections}', (
         select coalesce(jsonb_agg(
                  jsonb_set(sec, '{items}', coalesce((
                    select jsonb_agg(
                             case when it->>'title' in (E'Software\ndesign', 'Software design')
                                  then $json${"title": "Branding\n& design", "lines": ["Logo & visual identity", "Brand guidelines", "Graphic design", "Packaging design", "Print & promotional materials", "UX/UI design"]}$json$::jsonb
                                  else it end
                             order by ord)
                      from jsonb_array_elements(sec->'items') with ordinality as x(it, ord)
                  ), '[]'::jsonb))
                  order by sord), '[]'::jsonb)
           from jsonb_array_elements(p.data->'sections') with ordinality as y(sec, sord)
       )),
       updated_at = now()
 where p.key = 'services'
   and jsonb_typeof(p.data->'sections') = 'array';

notify pgrst, 'reload schema';
