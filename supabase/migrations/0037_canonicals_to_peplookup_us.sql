-- Moves saved canonical links from www.peplookup.com to peplookup.us.
--
-- Run this once in the Supabase SQL editor ON THE DAY the site moves to
-- peplookup.us, not before: these values are read live, so running it
-- while the site is still served from .com would point every page's canonical
-- at a domain that isn't serving it yet. It is safe to re-run.
--
-- Saved canonical_url values (most written by 0026_coupon_review_seo.sql)
-- override the canonical the code builds from site.domain, so without this the
-- home, supplier, coupon, review and guide pages would keep naming the old
-- domain as their canonical address. Only the domain changes; each path stays
-- exactly as saved. Email addresses are not in this table and are untouched.

update public.seo_pages
set canonical_url = 'https://peplookup.us' || substr(canonical_url, length('https://www.peplookup.com') + 1)
where canonical_url like 'https://www.peplookup.com%';

update public.seo_pages
set canonical_url = 'https://peplookup.us' || substr(canonical_url, length('https://peplookup.com') + 1)
where canonical_url like 'https://peplookup.com%';
