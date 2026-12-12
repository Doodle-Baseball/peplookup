import { couponAdjustedPrice, effectivePrice, hasDiscount } from '@/lib/price';
import type { Cents, Currency } from '@/lib/money';
import type { Offer } from '@/lib/schema';
import { toListing } from '@/lib/supplier-facts';
import { compoundOrderIndex } from '@/config/compound-order';
import { NON_PEPTIDE_SLUGS } from '@/lib/dataset-export';

/**
 * One compound in "{Name} vs other suppliers": the supplier's single vial of
 * one size against other suppliers' single vials of exactly that size. Same
 * compound, same mg, same currency, so the vial prices compare directly.
 */
export interface SupplierMarketRow {
  productSlug: string;
  productName: string;
  /** "10mg", or "10mg × 2" for a multipack. */
  sizeLabel: string;
  /** Micrograms in the vial, so size sorts by amount rather than by label. */
  vialMcg: number;
  /**
   * The supplier's cheapest in-stock vial (or pack) of this size: its sale price
   * when it has one, otherwise its price after the supplier's coupon.
   */
  price: Cents;
  currency: Currency;
  /**
   * Mean of each other supplier's cheapest in-stock single vial of the same size,
   * times the pack's vial count, cents at full precision.
   */
  othersAveragePrice: number;
  /** Other suppliers selling this exact vial, the average's sample size. */
  othersCount: number;
}

/**
 * One vial, priced in mg: a multipack, a capsule bottle or a spray is a
 * different purchase and would not compare like for like.
 */
function isSingleMgVial(offer: Offer): boolean {
  return isMgVial(offer) && offer.vialCount === 1;
}

/** In-stock vials priced in mg, single or packed. */
function isMgVial(offer: Offer): boolean {
  return offer.inStock && offer.form === 'vial' && !NON_PEPTIDE_SLUGS.has(offer.productSlug);
}

/**
 * What the supplier's own listing costs at checkout. Same rule as the catalogue
 * cards: a coupon steps in only when there's no recorded sale price, since a
 * scraped price is a fact and a coupon is a rule.
 */
function priceAfterCoupon(offer: Offer, couponPercentOff: number | null): Cents {
  const listing = toListing(offer);
  const observedPrice = effectivePrice(listing);
  if (couponPercentOff === null || hasDiscount(listing)) return observedPrice;
  return couponAdjustedPrice(observedPrice, couponPercentOff);
}

/** Each supplier's cheapest price among the given listings. */
function cheapestPerSupplier(
  offers: readonly Offer[],
  priceOf: (offer: Offer) => Cents = (offer) => effectivePrice(toListing(offer)),
): Map<string, Cents> {
  const cheapest = new Map<string, Cents>();
  for (const offer of offers) {
    const price = priceOf(offer);
    const current = cheapest.get(offer.supplierSlug);
    if (current === undefined || price < current) cheapest.set(offer.supplierSlug, price);
  }
  return cheapest;
}

/**
 * The fairest row among the supplier's vials of one compound: the size the most
 * other suppliers also sell as a single vial, smaller vial on a tie. A pack is
 * set against that many single vials, so its price compares like for like.
 */
function bestRow(
  supplierSlug: string,
  productName: string,
  ownVials: readonly Offer[],
  otherSingleVials: readonly Offer[],
  couponPercentOff: number | null,
): SupplierMarketRow | null {
  let best: SupplierMarketRow | null = null;
  for (const variant of new Set(ownVials.map((offer) => `${offer.vialSize}|${offer.vialCount}|${offer.currency}`))) {
    const ownOfSize = ownVials.filter((offer) => `${offer.vialSize}|${offer.vialCount}|${offer.currency}` === variant);
    const { productSlug, vialSize, vialCount, currency } = ownOfSize[0]!;
    const others = cheapestPerSupplier(
      otherSingleVials.filter((offer) => offer.vialSize === vialSize && offer.currency === currency),
    );
    if (others.size === 0) continue;
    const othersAverageVialPrice = [...others.values()].reduce((total, price) => total + price, 0) / others.size;
    const candidate: SupplierMarketRow = {
      productSlug,
      productName,
      sizeLabel: vialCount > 1 ? `${vialSize / 1000}mg × ${vialCount}` : `${vialSize / 1000}mg`,
      vialMcg: vialSize,
      price: cheapestPerSupplier(ownOfSize, (offer) => priceAfterCoupon(offer, couponPercentOff)).get(supplierSlug)!,
      currency,
      othersAveragePrice: othersAverageVialPrice * vialCount,
      othersCount: others.size,
    };
    const isBetter =
      best === null ||
      candidate.othersCount > best.othersCount ||
      (candidate.othersCount === best.othersCount && candidate.vialMcg < best.vialMcg);
    if (isBetter) best = candidate;
  }
  return best;
}

/**
 * For each compound the supplier sells as an in-stock vial, the vial size the
 * most other active suppliers also sell (the fairest comparison), priced against
 * those suppliers' single vials of exactly that size. A compound the supplier
 * sells as a single vial is compared on its single vials; one it sells only in
 * packs is compared pack against that many single vials. A size no other
 * supplier sells is never compared against a different size; a compound with
 * no matching vial anywhere else is left out. Ordered most-wanted first.
 */
export function supplierMarketRows({
  supplierSlug,
  marketOffers,
  activeSupplierSlugs,
  productNames,
  couponPercentOff = null,
}: {
  supplierSlug: string;
  marketOffers: readonly Offer[];
  activeSupplierSlugs: ReadonlySet<string>;
  productNames: ReadonlyMap<string, string>;
  /** The supplier's own coupon, applied to its prices only; the market average stays before coupons. */
  couponPercentOff?: number | null;
}): SupplierMarketRow[] {
  const inMarket = marketOffers.filter(
    (offer) =>
      isMgVial(offer) &&
      productNames.has(offer.productSlug) &&
      (offer.supplierSlug === supplierSlug || activeSupplierSlugs.has(offer.supplierSlug)),
  );
  const own = inMarket.filter((offer) => offer.supplierSlug === supplierSlug);
  const otherSingleVials = inMarket.filter((offer) => offer.supplierSlug !== supplierSlug && isSingleMgVial(offer));

  const rows: SupplierMarketRow[] = [];
  for (const productSlug of new Set(own.map((offer) => offer.productSlug))) {
    const productName = productNames.get(productSlug)!;
    const ownVials = own.filter((offer) => offer.productSlug === productSlug);
    const others = otherSingleVials.filter((offer) => offer.productSlug === productSlug);
    const singles = ownVials.filter(isSingleMgVial);
    const packs = ownVials.filter((offer) => !isSingleMgVial(offer));
    // Packs stand in only when no single vial of this compound finds a match.
    const row =
      bestRow(supplierSlug, productName, singles, others, couponPercentOff) ??
      bestRow(supplierSlug, productName, packs, others, couponPercentOff);
    if (row) rows.push(row);
  }

  return rows.sort(
    (a, b) => compoundOrderIndex(a.productSlug) - compoundOrderIndex(b.productSlug) || a.productName.localeCompare(b.productName),
  );
}
