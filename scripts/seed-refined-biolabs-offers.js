// Adds Refined Biolabs' product listings, as supplied from refinedbiolabs.com,
// to the Supabase `offers` table. See scripts/lib/seed-vendor-offers.js.
const { runSeed } = require('./lib/seed-vendor-offers');

const REF = '?utm_source=affiliate_marketing&code=PEPLOOKUP';
// The vendor's general COA page rather than a certificate per listing; it is the link supplied for every product.
const COA_PAGE = `https://refinedbiolabs.com/coa${REF}`;
const image = (file) => `https://refinedbiolabs.com/products/v2/${file}.webp${REF}`;
const product = (slug) => `https://refinedbiolabs.com/shop/${slug}${REF}`;

// No stock status was supplied, so every listing goes in as in stock (the seeder's default).
const listings = [
  { productSlug: 'bpc-157', mg: 10, priceCents: 3999, imageUrl: image('bpc-157'), coaUrl: COA_PAGE, productUrl: product('bpc-157') },
  { productSlug: 'tb-500', mg: 10, priceCents: 3999, imageUrl: image('tb-500'), coaUrl: COA_PAGE, productUrl: product('tb-500') },
  { productSlug: 'ghk-cu', mg: 100, priceCents: 2799, imageUrl: image('ghk-cu'), coaUrl: COA_PAGE, productUrl: product('ghk-cu') },
  { productSlug: 'retatrutide', mg: 10, priceCents: 5999, imageUrl: image('rb-3-rt'), coaUrl: COA_PAGE, productUrl: product('rb-3-rt') },
  { productSlug: 'retatrutide', mg: 20, priceCents: 9999, imageUrl: image('rb-3-rt-20mg'), coaUrl: COA_PAGE, productUrl: product('rb-3-rt') },
  { productSlug: 'tirzepatide', mg: 10, priceCents: 3999, imageUrl: image('rb-2-tz'), coaUrl: COA_PAGE, productUrl: product('rb-2-tz') },
  { productSlug: 'tirzepatide', mg: 20, priceCents: 6999, imageUrl: image('rb-2-tz-20mg'), coaUrl: COA_PAGE, productUrl: product('rb-2-tz') },
  { productSlug: 'tirzepatide', mg: 30, priceCents: 9999, imageUrl: image('rb-2-tz-30mg'), coaUrl: COA_PAGE, productUrl: product('rb-2-tz') },
  { productSlug: 'tirzepatide', mg: 60, priceCents: 17999, imageUrl: image('rb-2-tz-60mg'), coaUrl: COA_PAGE, productUrl: product('rb-2-tz') },
  { productSlug: 'cagrilintide', mg: 10, priceCents: 6000, imageUrl: image('cagrilintide'), coaUrl: COA_PAGE, productUrl: product('cagrilintide') },
  { productSlug: 'ipamorelin', mg: 10, priceCents: 4999, imageUrl: image('ipamorelin'), coaUrl: COA_PAGE, productUrl: product('ipamorelin') },
  { productSlug: 'tesamorelin', mg: 10, priceCents: 7499, imageUrl: image('tesamorelin'), coaUrl: COA_PAGE, productUrl: product('tesamorelin') },
  { productSlug: 'nad', mg: 500, priceCents: 6000, imageUrl: image('nad-plus'), coaUrl: COA_PAGE, productUrl: product('nad-plus') },
  { productSlug: 'nad', form: 'spray', mg: 500, priceCents: 7999, imageUrl: image('nad-plus-mist'), coaUrl: COA_PAGE, productUrl: product('nad-plus-mist') },
  { productSlug: 'mots-c', mg: 10, priceCents: 3799, imageUrl: image('mots-c'), coaUrl: COA_PAGE, productUrl: product('mots-c') },
  { productSlug: 'mots-c', mg: 40, priceCents: 12999, imageUrl: image('mots-c-40mg'), coaUrl: COA_PAGE, productUrl: product('mots-c') },
  { productSlug: 'semax', mg: 10, priceCents: 2999, imageUrl: image('semax'), coaUrl: COA_PAGE, productUrl: product('semax') },
  // Supplied as "Vial", but its product page and image are the semax-mist spray, like the other "-mist" listings.
  { productSlug: 'semax', form: 'spray', mg: 10, priceCents: 7999, imageUrl: image('semax-mist'), coaUrl: COA_PAGE, productUrl: product('semax-mist') },
  { productSlug: 'selank', mg: 10, priceCents: 2999, imageUrl: image('selank'), coaUrl: COA_PAGE, productUrl: product('selank') },
  { productSlug: 'selank', form: 'spray', mg: 10, priceCents: 7999, imageUrl: image('selank-mist'), coaUrl: COA_PAGE, productUrl: product('selank-mist') },
  { productSlug: 'pt-141', mg: 10, priceCents: 4500, imageUrl: image('pt-141'), coaUrl: COA_PAGE, productUrl: product('pt-141') },
  { productSlug: '5-amino-1mq', mg: 50, priceCents: 4999, imageUrl: image('5-amino-1mq'), coaUrl: COA_PAGE, productUrl: product('5-amino-1mq') },
  { productSlug: 'ss-31-elamipretide', mg: 10, priceCents: 4999, imageUrl: image('ss-31'), coaUrl: COA_PAGE, productUrl: product('ss-31') },
  { productSlug: 'dsip', form: 'spray', mg: 10, priceCents: 7999, imageUrl: image('dsip-mist'), coaUrl: COA_PAGE, productUrl: product('dsip-mist') },
  { productSlug: 'glutathione', mg: 1500, priceCents: 5000, imageUrl: image('glutathione'), coaUrl: COA_PAGE, productUrl: product('glutathione') },
  { productSlug: 'ahk-cu', mg: 100, priceCents: 5200, imageUrl: image('ahk-cu'), coaUrl: COA_PAGE, productUrl: product('ahk-cu') },
  { productSlug: 'melanotan-1', mg: 10, priceCents: 2999, imageUrl: image('melanotan-1'), coaUrl: COA_PAGE, productUrl: product('melanotan-1') },
  { productSlug: 'melanotan-2', mg: 10, priceCents: 2999, imageUrl: image('melanotan-2'), coaUrl: COA_PAGE, productUrl: product('melanotan-2') },
  { productSlug: 'melanotan-2', form: 'spray', mg: 10, priceCents: 7999, imageUrl: image('melanotan-2-mist'), coaUrl: COA_PAGE, productUrl: product('melanotan-2-mist') },
  { productSlug: 'glow', mg: 70, priceCents: 7500, imageUrl: image('glow'), coaUrl: COA_PAGE, productUrl: product('glow') },
  { productSlug: 'klow', mg: 80, priceCents: 8500, imageUrl: image('klow'), coaUrl: COA_PAGE, productUrl: product('klow') },
  // Water is sized in ml, stored on the mg field like every other vendor's bacteriostatic water.
  { productSlug: 'bacteriostatic-water', mg: 10, priceCents: 1499, imageUrl: image('refined-h2o'), coaUrl: COA_PAGE, productUrl: product('refined-h2o') },
  { productSlug: 'ipamorelin-cjc-1295-no-dac', mg: 10, priceCents: 5499, imageUrl: image('cjc-1295-no-dac-ipamorelin'), coaUrl: COA_PAGE, productUrl: product('cjc-1295-no-dac-ipamorelin') },
  { productSlug: 'wolverine', mg: 10, priceCents: 5799, imageUrl: image('wolverine'), coaUrl: COA_PAGE, productUrl: product('wolverine') },
];

runSeed({ supplierSlug: 'refined-biolabs', listings });
