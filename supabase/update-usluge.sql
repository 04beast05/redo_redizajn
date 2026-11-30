-- =========================================================
-- AGENCY REDO – nove usluge, kategorije i naslovi videa (prosinac 2026.)
-- Zalijepi u Supabase → SQL Editor → Run.
-- =========================================================

-- 1) KATEGORIJE PROJEKATA: makne stare (Advertising, Cinema...) i doda nove.
--    (projekti iz starih kategorija ostaju, samo im u adminu odaberi novu kategoriju)
delete from public.categories
 where slug not in ('web-app-development', 'software-design', 'photo-video-production', 'social-media-management', 'marketing', 'pr');

insert into public.categories (slug, name, sort) values
  ('web-app-development', 'Web & app development', 1),
  ('software-design', 'Software design', 2),
  ('photo-video-production', 'Photo/video production', 3),
  ('social-media-management', 'Social media management', 4),
  ('marketing', 'Marketing', 5),
  ('pr', 'PR', 6)
on conflict (slug) do update set name = excluded.name, sort = excluded.sort;

-- 2) NASLOVNICA: naslovi 3 videa i kamo vodi "Discover all the projects"
update public.home_videos set title = 'PRODUCTION', category_slug = 'photo-video-production' where slot = 1;
update public.home_videos set title = 'SOFTWARE', category_slug = 'web-app-development' where slot = 2;
update public.home_videos set title = 'MARKETING', category_slug = 'marketing' where slot = 3;

-- 3) SERVICES: nove usluge (lista klijenata ostaje kakva je)
update public.page_content
   set data = jsonb_set(coalesce(data, '{}'::jsonb), '{sections}', $json$[{"title": "Our services", "columns": 3, "items": [{"title": "Web & app\ndevelopment", "lines": ["Websites & landing pages", "Web shops", "Mobile apps (iOS & Android)", "CMS & admin panels", "SEO optimization", "Maintenance & hosting"]}, {"title": "Software\ndesign", "lines": ["UX/UI design", "Prototyping", "Custom software", "System architecture", "Integrations & automation", "AI Workflows"]}, {"title": "Photo/video\nproduction", "lines": ["Photos & videos", "2D/3D animation", "Video editing", "Color grading", "Sound design", "VFX & CGI"]}, {"title": "Social media\nmanagement", "lines": ["Communication & content strategy", "Content creation", "Community management", "Paid ads (Meta, TikTok, Google)", "Analytics & reporting"]}, {"title": "Marketing", "lines": ["Creative strategy & direction", "360° campaigns & comms plans", "Brand positioning", "Visual identity", "Brand activations"]}, {"title": "PR", "lines": ["Media relations", "Press releases", "Experiential events", "Partnerships & brand collaborations", "Crisis communication"]}]}]$json$::jsonb),
       updated_at = now()
 where key = 'services';

-- 4) POSTAVKE: broj mobitela, lokacija, LinkedIn (samo ako su postavke već spremane u adminu)
update public.page_content
   set data = data || '{"phone": "+385 99 8459 320", "address": "Osijek"}'::jsonb,
       updated_at = now()
 where key = 'settings';
