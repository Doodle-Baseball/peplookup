-- The Index / Noindex button on each /admin/seo card and in its edit dialog.
--
-- Run this once in the Supabase SQL editor. It is safe to re-run.
--
-- seo_pages.index_choice:
--   null  the page follows the site default (only the home page and the
--         supplier pages listed in src/lib/seo/indexing.ts are indexed)
--   true  the admin clicked "Index"
--   false the admin clicked "Noindex"
--
-- Every existing row starts null, so running this changes no page's robots tag.
-- robots_index ("Allow search engines to index this page") can't be used for
-- this: it is true on almost every saved row, so it would have indexed them all.

alter table public.seo_pages
  add column if not exists index_choice boolean;
