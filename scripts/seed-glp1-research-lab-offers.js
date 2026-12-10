// Adds GLP1 Research Lab's product listings, as supplied from glp1researchlab.com,
// to the Supabase `offers` table. See scripts/lib/seed-vendor-offers.js.
const { runSeed } = require('./lib/seed-vendor-offers');

const SITE = 'https://www.glp1researchlab.com';
const REF = '?aff=132';
const upload = (file) => `${SITE}/wp-content/uploads/${file}${REF}`;
const product = (slug) => `${SITE}/product/${slug}${REF}`;
// The vendor's COA database, supplied for listings that have no certificate of their own.
const COA_DATABASE = `${SITE}/coa-database${REF}`;

const RETA_IMAGE = upload('2026/09/GLP3-RT.png');
const TIRZ_IMAGE = upload('2026/09/GLP2-TZ.png');
const SEMA_IMAGE = upload('2026/09/GLP1-SE.png');

// A "10mg 10-vial kit" is `count: 10` at the per-vial `mg`, the convention used for other vendors' kits.
// No stock status was supplied, so every listing goes in as in stock (the seeder's default).
const listings = [
  { productSlug: 'tb-500', mg: 10, priceCents: 8990, imageUrl: upload('2026/09/tb500.png'), coaUrl: upload('2026/09/BT10_TB500_10mg.pdf'), productUrl: product('tb-500') },
  { productSlug: 'bpc-157-tb-500', mg: 10, priceCents: 6990, imageUrl: upload('2026/09/BP157TB500.png'), coaUrl: upload('2026/09/BB10_BPC-TB500_5-5mg.pdf'), productUrl: product('bpc-157-tb-500') },
  { productSlug: 'bpc-157-tb-500', mg: 20, priceCents: 11990, imageUrl: upload('2026/07/BPC157TB4.png'), coaUrl: upload('2026/09/BB20_BPC-TB500_10-10mg.pdf'), productUrl: product('bpc-tb500') },
  { productSlug: 'ghk-cu', mg: 10, priceCents: 5490, imageUrl: upload('2026/07/GHK-CU-2.png'), coaUrl: COA_DATABASE, productUrl: product('ghk-cu') },
  { productSlug: 'retatrutide', mg: 10, priceCents: 9990, imageUrl: RETA_IMAGE, coaUrl: upload('2026/09/RT10_G3-R_10mg.pdf'), productUrl: product('retatrutide') },
  { productSlug: 'retatrutide', mg: 15, priceCents: 12490, imageUrl: RETA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('retatrutide') },
  { productSlug: 'retatrutide', mg: 20, priceCents: 14990, imageUrl: RETA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('retatrutide') },
  { productSlug: 'retatrutide', mg: 30, priceCents: 19990, imageUrl: RETA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('retatrutide') },
  { productSlug: 'retatrutide', mg: 10, count: 10, priceCents: 79900, imageUrl: RETA_IMAGE, coaUrl: upload('2026/09/RT10_G3-R_10mg.pdf'), productUrl: product('retatrutide') },
  { productSlug: 'retatrutide', mg: 15, count: 10, priceCents: 104900, imageUrl: RETA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('retatrutide') },
  { productSlug: 'retatrutide', mg: 20, count: 10, priceCents: 129900, imageUrl: RETA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('retatrutide') },
  { productSlug: 'retatrutide', mg: 30, count: 10, priceCents: 159900, imageUrl: RETA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('retatrutide') },
  { productSlug: 'tirzepatide', mg: 10, priceCents: 7490, imageUrl: TIRZ_IMAGE, coaUrl: COA_DATABASE, productUrl: product('tirzepatide') },
  { productSlug: 'tirzepatide', mg: 15, priceCents: 10490, imageUrl: TIRZ_IMAGE, coaUrl: COA_DATABASE, productUrl: product('tirzepatide') },
  { productSlug: 'tirzepatide', mg: 20, priceCents: 13490, imageUrl: TIRZ_IMAGE, coaUrl: COA_DATABASE, productUrl: product('tirzepatide') },
  { productSlug: 'tirzepatide', mg: 30, priceCents: 18990, imageUrl: TIRZ_IMAGE, coaUrl: upload('2026/09/T30_G2-T_30mg.pdf'), productUrl: product('tirzepatide') },
  { productSlug: 'tirzepatide', mg: 10, count: 10, priceCents: 49900, imageUrl: TIRZ_IMAGE, coaUrl: COA_DATABASE, productUrl: product('tirzepatide') },
  { productSlug: 'tirzepatide', mg: 15, count: 10, priceCents: 74900, imageUrl: TIRZ_IMAGE, coaUrl: upload('2026/09/T30_G2-T_30mg.pdf'), productUrl: product('tirzepatide') },
  { productSlug: 'tirzepatide', mg: 20, count: 10, priceCents: 99900, imageUrl: TIRZ_IMAGE, coaUrl: upload('2026/09/T30_G2-T_30mg.pdf'), productUrl: product('tirzepatide') },
  { productSlug: 'tirzepatide', mg: 30, count: 10, priceCents: 139900, imageUrl: TIRZ_IMAGE, coaUrl: upload('2026/09/T30_G2-T_30mg.pdf'), productUrl: product('tirzepatide') },
  { productSlug: 'semaglutide', mg: 5, priceCents: 5490, imageUrl: SEMA_IMAGE, coaUrl: upload('2026/09/SM5_G1-S_5mg.pdf'), productUrl: product('semaglutide') },
  { productSlug: 'semaglutide', mg: 10, priceCents: 7490, imageUrl: SEMA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('semaglutide') },
  { productSlug: 'semaglutide', mg: 15, priceCents: 9490, imageUrl: SEMA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('semaglutide') },
  { productSlug: 'semaglutide', mg: 20, priceCents: 10990, imageUrl: SEMA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('semaglutide') },
  { productSlug: 'semaglutide', mg: 5, count: 10, priceCents: 44900, imageUrl: SEMA_IMAGE, coaUrl: upload('2026/09/SM5_G1-S_5mg.pdf'), productUrl: product('semaglutide') },
  { productSlug: 'semaglutide', mg: 10, count: 10, priceCents: 59900, imageUrl: SEMA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('semaglutide') },
  { productSlug: 'semaglutide', mg: 15, count: 10, priceCents: 74900, imageUrl: SEMA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('semaglutide') },
  { productSlug: 'semaglutide', mg: 20, count: 10, priceCents: 89900, imageUrl: SEMA_IMAGE, coaUrl: COA_DATABASE, productUrl: product('semaglutide') },
  { productSlug: 'cagrilintide', mg: 10, priceCents: 7490, imageUrl: upload('2026/09/glp4-ca.png'), coaUrl: COA_DATABASE, productUrl: product('cagrilintide') },
  { productSlug: 'ipamorelin', mg: 5, priceCents: 4990, imageUrl: upload('2026/07/Ipamorelin-2.png'), coaUrl: upload('2026/09/IP5_Ipamorelin_5mg.pdf'), productUrl: product('ipamorelin') },
  { productSlug: 'tesamorelin', mg: 10, priceCents: 8990, imageUrl: upload('2026/09/tesmamorelin.png'), coaUrl: upload('2026/09/TSM10_Tesamorelin_10mg.pdf'), productUrl: product('tesamorelin') },
  { productSlug: 'nad', mg: 10, priceCents: 8990, imageUrl: upload('2026/09/nad.png'), coaUrl: COA_DATABASE, productUrl: product('nad') },
  { productSlug: 'mots-c', mg: 10, priceCents: 6490, imageUrl: upload('2026/09/mots-c.png'), coaUrl: upload('2026/09/MS10_MotsC_10mg.pdf'), productUrl: product('mots-c') },
  { productSlug: 'semax', mg: 30, priceCents: 8990, imageUrl: upload('2026/09/semax.png'), coaUrl: upload('2026/09/XA30_Semax_30mg.pdf'), productUrl: product('semax') },
  { productSlug: 'selank', mg: 5, priceCents: 4490, imageUrl: upload('2026/09/selank.png'), coaUrl: upload('2026/09/SK5_Selank_5mg.pdf'), productUrl: product('selank') },
  { productSlug: 'pt-141', mg: 10, priceCents: 5490, imageUrl: upload('2026/09/pt141.png'), coaUrl: upload('2026/09/P41_PT-141_10mg.pdf'), productUrl: product('pt-141-bremelanotide') },
  { productSlug: 'cagrisema', mg: 10, priceCents: 8990, imageUrl: upload('2026/07/GLP5-CS.png'), coaUrl: upload('2026/07/C-Amylin_G1-S-5_5.pdf'), productUrl: product('cagri-sema') },
  { productSlug: 'melanotan-2', mg: 10, priceCents: 5490, imageUrl: upload('2026/09/melanotan-ii.png'), coaUrl: upload('2026/09/ML10_Melanotan2_10mg.pdf'), productUrl: product('melanotan-ii') },
  { productSlug: 'glow', mg: 70, priceCents: 11990, imageUrl: upload('2026/07/GLOW.png'), coaUrl: upload('2026/09/BBG70_GLOW_70mg.pdf'), productUrl: product('glow-ghk-cu-bpc-157-tb-500-blend') },
  { productSlug: 'ipamorelin-cjc-1295-no-dac', mg: 10, priceCents: 7490, imageUrl: upload('2026/07/CJC-NO-DAC.png'), coaUrl: upload('2026/09/CP10_CJC-IPA_5-5mg.pdf'), productUrl: product('cjc-1295-no-dac-ipamorelin-blend') },
];

runSeed({ supplierSlug: 'glp1-research-lab', listings });
