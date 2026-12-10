// Adds Ignite Peptides' product listings, as supplied from ignitepeptides.com,
// to the Supabase `offers` table. See scripts/lib/seed-vendor-offers.js.
const { runSeed } = require('./lib/seed-vendor-offers');

const SITE = 'https://ignitepeptides.com';
const REF = 'ref=peplookup';
const upload = (file) => `${SITE}/wp-content/uploads/${file}?${REF}`;
const vialImage = (file) => `${SITE}/wp-content/mu-plugins/ignite-storefront/assets/vials/trim/${file}.png?v=1795031838&${REF}`;
const product = (slug) => `${SITE}/product/${slug}/ref/peplookup/`;
// The vendor's COA library, supplied for listings that have no certificate of their own.
const COA_LIBRARY = `${SITE}/coas-library/ref/peplookup/`;

// No stock status was supplied, so every listing goes in as in stock (the seeder's default).
const listings = [
  { productSlug: 'bpc-157', mg: 10, priceCents: 5000, imageUrl: upload('2024/09/BPC-157-10mg.webp'), coaUrl: upload('2024/09/BPC-157-10mg-Test-Report-Janoshik-68285.webp'), productUrl: product('bpc-157-10mg') },
  { productSlug: 'tb-500', mg: 10, priceCents: 6500, imageUrl: vialImage('tb-500'), coaUrl: upload('2026/07/TB-500TB-4.webp'), productUrl: product('tb-500') },
  { productSlug: 'bpc-157-tb-500', mg: 10, priceCents: 9000, imageUrl: vialImage('bpc-157-5mg-tb-500-5mg'), coaUrl: COA_LIBRARY, productUrl: product('bpc-157-5mg-tb-500-5mg') },
  { productSlug: 'ghk-cu', mg: 100, priceCents: 6000, imageUrl: upload('2025/03/GHK-CU_100mg.webp'), coaUrl: upload('2025/03/GHK-Cu-100mg-COA-Freedom-Diagnostics.webp'), productUrl: product('ghk-cu-100mg') },
  { productSlug: 'retatrutide', mg: 10, priceCents: 6899, imageUrl: vialImage('ip3rt-10mg'), coaUrl: upload('2024/09/GLP-3-RT-Retatrutide-10mg-Test-Report-Janoshik-67261.webp'), productUrl: product('ip3rt-10mg') },
  { productSlug: 'retatrutide', mg: 20, priceCents: 12000, imageUrl: vialImage('ip3rt-20mg'), coaUrl: COA_LIBRARY, productUrl: product('ip3rt-20mg') },
  { productSlug: 'tirzepatide', mg: 10, priceCents: 7500, imageUrl: vialImage('ip2-trz10mg'), coaUrl: upload('2026/07/Tirzepatide-10mg.webp'), productUrl: product('ip2-trz10mg') },
  { productSlug: 'tirzepatide', mg: 30, priceCents: 15000, imageUrl: vialImage('ip2tz-30mg'), coaUrl: upload('2026/07/Tirzepatide_KVR-2026-D2DBE5.webp'), productUrl: product('ip2tz-30mg') },
  { productSlug: 'semaglutide', mg: 5, priceCents: 6000, imageUrl: vialImage('ip1-s5mg'), coaUrl: COA_LIBRARY, productUrl: product('ip1-s5mg') },
  { productSlug: 'semaglutide', mg: 20, priceCents: 17000, imageUrl: vialImage('ip1s-20mg'), coaUrl: COA_LIBRARY, productUrl: product('ip1s-20mg') },
  { productSlug: 'ipamorelin', mg: 10, priceCents: 5000, imageUrl: vialImage('ipamorelin-10mg'), coaUrl: COA_LIBRARY, productUrl: product('ipamorelin-10mg') },
  { productSlug: 'tesamorelin', mg: 10, priceCents: 10000, imageUrl: upload('2024/09/Tesa_10mg.webp'), coaUrl: upload('2026/07/Tesamorelin-10mg-COA-Freedom-Diagnostics_page-0001.webp'), productUrl: product('tesa-10mg') },
  { productSlug: 'sermorelin', mg: 5, priceCents: 5000, imageUrl: upload('2025/07/Sermorelin_5mg-1-1-1.webp'), coaUrl: upload('2025/07/Test-Report-154060-694x1024.png'), productUrl: product('sermorelin-5mg') },
  { productSlug: 'sermorelin', mg: 10, priceCents: 8000, imageUrl: upload('2026/07/Sermorelin_10mg.png'), coaUrl: upload('2026/07/Sermorelin.webp'), productUrl: product('sermorelin-10mg') },
  { productSlug: 'nad', mg: 500, priceCents: 8000, imageUrl: vialImage('nad-500mg'), coaUrl: upload('2026/07/NAD.webp'), productUrl: product('nad-500mg') },
  { productSlug: 'mots-c', mg: 10, priceCents: 4800, imageUrl: vialImage('mots-c-10mg'), coaUrl: COA_LIBRARY, productUrl: product('mots-c-10mg') },
  { productSlug: 'semax', mg: 10, priceCents: 4000, imageUrl: upload('2025/03/Semax-10mg-1.webp'), coaUrl: upload('2026/07/Semax-10mg-Test-Report-Janoshik-68287.webp'), productUrl: product('smax-10mg') },
  { productSlug: 'selank', mg: 10, priceCents: 3000, imageUrl: upload('2024/09/Selank_10mg.webp'), coaUrl: upload('2026/07/Selank-10mg-Test-Report-Janoshik-68288.webp'), productUrl: product('selank-10mg') },
  { productSlug: 'pt-141', mg: 10, priceCents: 4500, imageUrl: upload('2024/09/PT141_10mg.webp'), coaUrl: upload('2026/07/PT-141-10mg-Test-Report-Janoshik-67260.webp'), productUrl: product('pt-141-10mg') },
  { productSlug: '5-amino-1mq', mg: 5, priceCents: 5000, imageUrl: upload('2026/07/5amino1mq.jpeg'), coaUrl: upload('2026/07/5-Amino-1MQ.webp'), productUrl: product('5-amino-1mq') },
  { productSlug: 'dsip', mg: 5, priceCents: 3000, imageUrl: vialImage('dsip-5mg'), coaUrl: COA_LIBRARY, productUrl: product('dsip-5mg') },
  { productSlug: 'glutathione', mg: 750, priceCents: 4500, imageUrl: vialImage('glutathione-750mg'), coaUrl: COA_LIBRARY, productUrl: product('glutathione-750mg') },
  { productSlug: 'melanotan-2', mg: 10, priceCents: 4000, imageUrl: vialImage('mt2-10mg'), coaUrl: upload('2024/09/Test-Report-154058-694x1024.png'), productUrl: product('mt2-10mg') },
  { productSlug: 'cjc-1295-no-dac', mg: 10, priceCents: 5000, imageUrl: upload('2026/07/cjc.webp'), coaUrl: upload('2026/07/CJC-1295-no-DAC.webp'), productUrl: product('cjc-1295-without-dac') },
  { productSlug: 'glow', mg: 70, priceCents: 15000, imageUrl: upload('2025/11/GLOW70-1.webp'), coaUrl: upload('2026/07/Glow_KVR-2026-F2BD4C.webp'), productUrl: product('glow70-peptide') },
  { productSlug: 'klow', mg: 80, priceCents: 15000, imageUrl: upload('2026/04/klow80-blend-bpc-tb-ghk-kpv-80mg.webp'), coaUrl: upload('2026/07/Klow_KVR-2026-6BA165-scaled.webp'), productUrl: product('bpc-157-tb-500-ghk-cu-kpv-klow80-blend') },
  // Water is sized in ml, stored on the mg field like every other vendor's bacteriostatic water.
  { productSlug: 'bacteriostatic-water', mg: 10, priceCents: 1799, imageUrl: vialImage('reconstitution-solution'), coaUrl: COA_LIBRARY, productUrl: product('reconstitution-solution') },
];

runSeed({ supplierSlug: 'ignite-peptides', listings });
