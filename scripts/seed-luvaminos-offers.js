// Adds Luvaminos' product listings, as supplied from luvaminos.com,
// to the Supabase `offers` table. See scripts/lib/seed-vendor-offers.js.
const { runSeed } = require('./lib/seed-vendor-offers');

const SITE = 'https://www.luvaminos.com';
const REF = '?partner=PEPLOOKUP';
const image = (file) => `${SITE}/products/sky/${file}.webp${REF}`;
const coa = (file) => `${SITE}/coa/${file}.pdf${REF}`;
const product = (slug) => `${SITE}/shop/${slug}${REF}`;
// The vendor's COA page, supplied for listings that have no certificate of their own.
const COA_PAGE = `${SITE}/coa${REF}`;

// No stock status was supplied, so every listing goes in as in stock (the seeder's default).
const listings = [
  { productSlug: 'bpc-157', mg: 10, priceCents: 3000, imageUrl: image('bpc-157-10mg'), coaUrl: coa('BPC-10-001'), productUrl: product('bpc-157') },
  { productSlug: 'bpc-157-tb-500', mg: 10, priceCents: 5000, imageUrl: image('wolv-10mg'), coaUrl: coa('WOLV-10-002'), productUrl: product('wolv') },
  { productSlug: 'ghk-cu', mg: 50, priceCents: 2000, imageUrl: image('ghk-cu-50mg'), coaUrl: coa('GHK-50-003'), productUrl: product('ghk-cu') },
  { productSlug: 'ghk-cu', mg: 100, priceCents: 2500, imageUrl: image('ghk-cu-50mg'), coaUrl: COA_PAGE, productUrl: product('ghk-cu') },
  { productSlug: 'retatrutide', mg: 10, priceCents: 4000, imageUrl: image('luv-rt-10mg'), coaUrl: coa('RT-10-006'), productUrl: product('luv-rt') },
  { productSlug: 'retatrutide', mg: 20, priceCents: 6500, imageUrl: image('luv-rt-10mg'), coaUrl: COA_PAGE, productUrl: product('luv-rt') },
  { productSlug: 'retatrutide', mg: 30, priceCents: 9000, imageUrl: image('luv-rt-10mg'), coaUrl: COA_PAGE, productUrl: product('luv-rt') },
  { productSlug: 'tirzepatide', mg: 30, priceCents: 5000, imageUrl: image('luv-trz-30mg'), coaUrl: coa('TRZ-30-002'), productUrl: product('luv-trz') },
  { productSlug: 'tirzepatide', mg: 60, priceCents: 11000, imageUrl: image('luv-trz-30mg'), coaUrl: COA_PAGE, productUrl: product('luv-trz') },
  { productSlug: 'cagrilintide', mg: 10, priceCents: 6500, imageUrl: image('cagrilintide-10mg'), coaUrl: coa('CAG-10-002'), productUrl: product('luv-cag') },
  { productSlug: 'tesamorelin', mg: 10, priceCents: 6000, imageUrl: image('luv-tes-10mg'), coaUrl: coa('TES-10-003'), productUrl: product('luv-tes') },
  { productSlug: 'nad', mg: 1000, priceCents: 6500, imageUrl: image('nad-plus-1000mg'), coaUrl: coa('NAD-1000-002'), productUrl: product('nad-plus') },
  { productSlug: 'mots-c', mg: 10, priceCents: 3500, imageUrl: image('mots-c-10mg'), coaUrl: coa('MOTSC-10-003'), productUrl: product('mots-c') },
  { productSlug: 'semax', mg: 10, priceCents: 3000, imageUrl: image('semax-10mg'), coaUrl: coa('SEMAX-10-001'), productUrl: product('semax') },
  { productSlug: 'selank', mg: 10, priceCents: 3000, imageUrl: image('selank-10mg'), coaUrl: coa('SELANK-10-002'), productUrl: product('selank') },
  { productSlug: 'pt-141', mg: 10, priceCents: 3500, imageUrl: image('pt-141-10mg'), coaUrl: coa('PT141-10-001'), productUrl: product('pt-141') },
  { productSlug: '5-amino-1mq', mg: 50, priceCents: 5000, imageUrl: image('5-amino-1mq-50mg'), coaUrl: coa('5AM-50-002'), productUrl: product('5-amino-1mq') },
  { productSlug: 'ss-31-elamipretide', mg: 10, priceCents: 4000, imageUrl: image('luv-31-10mg'), coaUrl: coa('SS-10-001'), productUrl: product('luv-31') },
  { productSlug: 'dsip', mg: 10, priceCents: 3500, imageUrl: image('dsip-10mg'), coaUrl: coa('DSIP-10-001'), productUrl: product('dsip') },
  { productSlug: 'glutathione', mg: 1500, priceCents: 4000, imageUrl: image('glutathione-1500mg'), coaUrl: coa('GLU-1500-002'), productUrl: product('glutathione') },
  { productSlug: 'melanotan-2', mg: 10, priceCents: 2500, imageUrl: image('mt-ii-10mg'), coaUrl: coa('MTII-10-001'), productUrl: product('mt-ii') },
  { productSlug: 'klow', mg: 80, priceCents: 8500, imageUrl: image('klow-80mg'), coaUrl: coa('KLOW-80-003'), productUrl: product('klow') },
  // Water is sized in ml, stored on the mg field like every other vendor's bacteriostatic water.
  { productSlug: 'bacteriostatic-water', mg: 10, priceCents: 1000, imageUrl: image('luv-h2o-10ml'), coaUrl: coa('BAC-10-003'), productUrl: product('luv-h2o') },
  { productSlug: 'ipamorelin-cjc-1295-no-dac', mg: 10, priceCents: 4000, imageUrl: image('cjc-ipa-10mg'), coaUrl: coa('CJCIPA-10-004'), productUrl: product('cjc-ipa') },
];

runSeed({ supplierSlug: 'luvaminos', listings });
