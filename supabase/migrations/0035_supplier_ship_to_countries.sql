-- Verified ship-to countries for the /supplier directory's "Ships to" filter.
--
-- Each value was read from the supplier's own shipping policy / FAQ / terms
-- page on 2026-11-27 (source URL on each line). `supply_countries` isn't shown
-- anywhere on the public site, only in the admin vendor form, so this changes
-- nothing but the new filter.
--
-- Besides country names, three markers are used (see src/lib/supplier-directory-filters.ts):
--   'Worldwide'             policy says it ships worldwide; matches every country
--   'Ships internationally' ships abroad but names no countries; matches only that option
--   'European Union'        matches the EU and each EU member
--
-- Not updated, because their sites blocked the check, needed a login, or showed
-- no shipping text; they keep their current value until someone checks by hand:
--   axon-chems, cielo-crew, crownwell-research, ech3lon-labs, gen-peptide, genx,
--   la-peptides, peptime, qureshi-labs, ramp-peptides, rivn-research, vortex-research
--
-- Run this in the Supabase SQL editor. Safe to re-run.

update public.suppliers as s
set supply_countries = v.countries
from (values
  ('99-purity-peptides',            array['United States', 'Canada', 'United Kingdom', 'Australia']::text[]), -- https://99puritypeptides.com/shipping-policy/
  ('aero-peptides',                 array['United States']::text[]), -- https://aeropeptides.com/shipping
  ('alpha-peptides',                array['United States']::text[]), -- https://alpha-peptides.com/shipping-refund-policy/
  ('ameano-peptides',               array['United States']::text[]), -- https://ameanopeptide.com/shipping-and-delivery-policy/
  ('american-peptides',             array['United States']::text[]), -- https://www.americanpeptides.us/pages/refund-shipping-policy
  ('aminexa',                       array['United States']::text[]), -- https://aminexa.net/terms
  ('amino-club',                    array['United States']::text[]), -- https://www.aminoclub.com/us/shipping
  ('amino-science',                 array['United States']::text[]), -- https://aminoscience.io/terms
  ('aminovault',                    array['United States']::text[]), -- https://aminovault.com/shipping-and-returns-policy/
  ('apex-peptides',                 array['United States']::text[]), -- https://apexpeptideslab.com/
  ('ares-research-lab',             array['United States']::text[]), -- https://aresresearchlab.com/shipping-policy
  ('arizen-biolabs',                array['United States']::text[]), -- https://arizenbiolabs.com/faq
  ('ascension-peptides',            array['United States']::text[]), -- https://ascensionpeptides.com/shipping-policies/
  ('averix-labs',                   array['United States']::text[]), -- https://averixlabs.com/shipping-returns-refunds/
  ('axis-peptide-labs',             array['United States', 'Canada']::text[]), -- https://axispeptidelabs.com/shipping-policy/
  ('bioinfinity',                   array['United States']::text[]), -- https://www.bioinfinity.co/faq
  ('biologix-labs',                 array['United States', 'Ships internationally']::text[]), -- https://www.biologixlabsresearch.com/faq
  ('bionova-peptides',              array['United States']::text[]), -- https://bionovaclub.com/shipping-policy
  ('biopeptide-technologies',       array['United States', 'Ships internationally']::text[]), -- https://biopeptitech.com/policies/shipping-policy
  ('blank-peptides',                array['Worldwide']::text[]), -- https://blankpeptides.com/shipping-returns/
  ('blue-ridge-peptides',           array['United States']::text[]), -- https://blueridgepeptides.com/shipping-policy/
  ('disguised-alpha',               array['United States', 'Australia', 'Canada', 'United Kingdom', 'Germany', 'France']::text[]), -- https://disguisedalpha.com/shipping-policy/
  ('elevate-research-co',           array['United States']::text[]), -- https://elevateresearchco.com/shipping.html
  ('elite-edge-biotech',            array['United States']::text[]), -- https://eliteedgebiotech.com/
  ('elite-research-peptides',       array['United States']::text[]), -- https://www.eliteresearchlab.com/shipping-and-returns/
  ('elytra-labs',                   array['United States']::text[]), -- https://elytralabs.shop/
  ('eon-peptides',                  array['United States']::text[]), -- https://eonpeptides.com/faq
  ('heez-research',                 array['United States']::text[]), -- https://heezresearch.com/shipping-policy/
  ('hlx-labs',                      array['United States', 'Ships internationally']::text[]), -- https://hlxlabs.shop/shipping-policy/
  ('hospira-bacteriostatic-water',  array['United States']::text[]), -- https://hospirabacteriostaticwater.com/shipping-returns
  ('idun-peptides',                 array['United States']::text[]), -- https://idunpeptides.shop/shipping-policy/
  ('kalyx-labs',                    array['United States']::text[]), -- https://kalyx-labs.com/shipping-policy/
  ('kylo-peptides',                 array['United States']::text[]), -- https://kylopeptides.com/shipping-policy/
  ('licensed-peptides',             array['United States']::text[]), -- https://licensedpeptides.com/shipping-delivery/
  ('msamino',                       array['United States']::text[]), -- https://msamino.com/shipping-policy
  ('neurolabs-research',            array['United States', 'Ships internationally']::text[]), -- https://neurolabsresearch.com/shipping-policy/
  ('nextgen-peps',                  array['United States']::text[]), -- https://nextgenpeps.com/pages/shipping-policy
  ('nextgen-peptides',              array['United States']::text[]), -- https://www.ngpeptide.com/legal/shipping-policy
  ('nura-peptide',                  array['United States']::text[]), -- https://nurapeptide.com/shipping-returns/
  ('palmetto-peptides',             array['United States']::text[]), -- https://palmettopeptides.com/pages/shipping-returns
  ('peak-lab-peptides',             array['United States']::text[]), -- https://peaklabpeptides.com/shipping-delivery-policy/
  ('peppy-me',                      array['United States', 'Ships internationally']::text[]), -- https://peppyandme.com/shipping-policy/
  ('peptide-giants',                array['United States']::text[]), -- https://peptidegiants.com/shipping-policy/
  ('peptide-labs-inc',              array['United States']::text[]), -- https://peptidelabsinc.com/faq/
  ('peptide-titans',                array['United States']::text[]), -- https://peptidetitans.com/shipping-policy/
  ('peptides-canada',               array['Canada']::text[]), -- https://www.peptidescanada.store/shipping
  ('peptix-usa',                    array['United States']::text[]), -- https://peptixusa.com/
  ('peptixa-labs',                  array['United States']::text[]), -- https://peptixalabs.com/shipping-policy/
  ('pepvida',                       array['Worldwide']::text[]), -- https://pepvida.com/learn/
  ('pepvida-labs',                  array['United States']::text[]), -- https://pepvidalabs.com/return-policy/
  ('pivot-labs',                    array['United States']::text[]), -- https://pivotlabsglobal.com/
  ('prime-peptide-solutions',       array['United States']::text[]), -- https://primepepsolutions.com/page/shipping
  ('pspeptides',                    array['United States', 'Canada', 'European Union', 'United Kingdom', 'Australia']::text[]), -- https://pspeptides.com/
  ('puratek',                       array['United States']::text[]), -- https://puratekpeptides.com/shipping-policy/
  ('pure-amino',                    array['United States']::text[]), -- https://www.pureamino.com/faq/
  ('pure-peptides',                 array['United States']::text[]), -- https://purepeptides.com/policies/shipping
  ('pure-peptides-uk',              array['United Kingdom', 'Ships internationally']::text[]), -- https://purepeptidesuk.com/delivery-returns/
  ('purgo-labs',                    array['United States']::text[]), -- https://www.purgolabs.com/shipping
  ('rejuven8-peptides',             array['United States']::text[]), -- https://rejuven8peptides.com/shipping-returns/
  ('renova-peptides',               array['United States']::text[]), -- https://renovapeptides.net/shipping/
  ('reta-one-labs',                 array['United States', 'Ships internationally']::text[]), -- https://retaonelabs.com/faq/
  ('royal-peptides',                array['United States', 'Canada', 'European Union']::text[]), -- https://royal-peptides.com/faq/
  ('simms-research',                array['United States', 'Ships internationally']::text[]), -- https://simmsresearch.com/shipping-policy/
  ('synthesis-peptides',            array['United States']::text[]), -- https://synthesispeptides.co/shipping-returns
  ('true-peptides',                 array['United States']::text[]), -- https://true-peptides.com/shipping-policy
  ('vantage-aminos',                array['United States']::text[]), -- https://vantageaminos.co/shipping-policy/
  ('ventra-sciences',               array['United States']::text[]), -- https://ventrasciences.com/shipping-policy
  ('vertex-labs',                   array['United States']::text[]), -- https://vertexpeptideslab.org/refund_returns/
  ('void-research',                 array['Ships internationally']::text[]), -- https://voidresearch.shop/shipping-and-returns
  ('zc-labs',                       array['United States']::text[]) -- https://zc-labs.com/shipping-returns/
) as v(slug, countries)
where s.slug = v.slug;
