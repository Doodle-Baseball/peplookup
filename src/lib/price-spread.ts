import type { Offer, Supplier } from '@/lib/schema';
import { toListing } from '@/lib/listing';
import { pricePerMg } from '@/lib/price';

/**
 * How a compound's cost per mg spreads across suppliers, for the homepage
 * explainer ("71 suppliers, typical price $4.76 per mg"). Each supplier counts
 * once, at its cheapest in-stock listing, so a vendor with twenty SKUs doesn't
 * outweigh one with two. All values are cents per mg at full precision.
 */
export interface PriceSpread {
  supplierCount: number;
  /** The middle supplier's cheapest price: the "typical price". */
  medianPerMg: number;
  /** The price the cheapest 10% of suppliers are at or below. */
  lowDecilePerMg: number;
  /** The price the most expensive 10% of suppliers are at or above. */
  highDecilePerMg: number;
}

/**
 * Linear interpolation between the closest ranks, the same as Postgres's
 * percentile_cont, so the figures match a query run against the database.
 */
export function percentile(sortedAscending: readonly number[], fraction: number): number {
  if (sortedAscending.length === 0) throw new RangeError('percentile of an empty list');
  const position = fraction * (sortedAscending.length - 1);
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  const lowerValue = sortedAscending[lower]!;
  const upperValue = sortedAscending[upper]!;
  return lowerValue + (upperValue - lowerValue) * (position - lower);
}

/**
 * Spreads for every compound with at least one priced, in-stock USD listing
 * from a supplier still in the directory. Other currencies are left out
 * rather than mixed in unconverted.
 */
export function priceSpreadsByProduct(
  offers: readonly Offer[],
  suppliers: readonly Pick<Supplier, 'slug'>[],
): Map<string, PriceSpread> {
  const listedSlugs = new Set(suppliers.map((supplier) => supplier.slug));
  const cheapestBySupplier = new Map<string, Map<string, number>>();

  for (const offer of offers) {
    if (!offer.inStock || offer.currency !== 'USD' || !listedSlugs.has(offer.supplierSlug)) continue;
    const perMg = pricePerMg(toListing(offer));
    if (perMg === null) continue;
    const bySupplier = cheapestBySupplier.get(offer.productSlug) ?? new Map<string, number>();
    const current = bySupplier.get(offer.supplierSlug);
    if (current === undefined || perMg < current) bySupplier.set(offer.supplierSlug, perMg);
    cheapestBySupplier.set(offer.productSlug, bySupplier);
  }

  const spreads = new Map<string, PriceSpread>();
  for (const [productSlug, bySupplier] of cheapestBySupplier) {
    const sorted = [...bySupplier.values()].sort((a, b) => a - b);
    spreads.set(productSlug, {
      supplierCount: sorted.length,
      medianPerMg: percentile(sorted, 0.5),
      lowDecilePerMg: percentile(sorted, 0.1),
      highDecilePerMg: percentile(sorted, 0.9),
    });
  }
  return spreads;
}
