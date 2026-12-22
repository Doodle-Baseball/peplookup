-- Drops "www." from saved canonical links: www.peplookup.us -> peplookup.us.
--
-- Run this once in the Supabase SQL editor. It is safe to re-run.
--
-- The site lives at https://peplookup.us (no www); www.peplookup.us only
-- redirects there. An earlier version of 0037 moved the saved canonicals to
-- https://www.peplookup.us, so those pages named a redirecting address as
-- their canonical, and the sitemap leaves out any page whose canonical names
-- another address. Only the domain changes; each path stays exactly as saved.

update public.seo_pages
set canonical_url = 'https://peplookup.us' || substr(canonical_url, length('https://www.peplookup.us') + 1)
where canonical_url like 'https://www.peplookup.us%';
