import Link from 'next/link';
import { ArrowRightIcon } from '@/components/icons/icons';
import { moreThanFloor, type CatalogueStats } from '@/lib/catalogue-stats';
import type { PriceSpread } from '@/lib/price-spread';
import { cn } from '@/lib/cn';

/** Same panel as the FAQ section it sits above. */
const PANEL_CLASS = 'rounded-panel border border-line bg-surface-raised shadow-card';

/** Internal links, anchor text kept to the "[Compound] Price Comparison" pattern this section targets. */
const POPULAR_COMPARISONS: readonly string[] = ['bpc-157', 'tb-500', 'retatrutide', 'tirzepatide', 'semaglutide'];

/** The two compounds the "gap between suppliers" paragraph quotes. */
const DECILE_EXAMPLE_SLUG = 'bpc-157';
const RANGE_EXAMPLE_SLUG = 'tirzepatide';

/** Below this many suppliers "the cheapest 10%" is a single vendor, not a spread worth quoting. */
const MIN_SUPPLIERS_FOR_SPREAD = 10;

const number = new Intl.NumberFormat('en-US');
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Rounded only here, for display; the spread is computed at full precision. */
function dollarsPerMg(centsPerMg: number): string {
  return usd.format(centsPerMg / 100);
}

function quotableSpread(spreads: ReadonlyMap<string, PriceSpread>, slug: string): PriceSpread | null {
  const spread = spreads.get(slug);
  return spread && spread.supplierCount >= MIN_SUPPLIERS_FOR_SPREAD ? spread : null;
}

function listingsPhrase(listingCount: number): string {
  const floor = moreThanFloor(listingCount);
  return floor === null
    ? `${number.format(listingCount)} listings`
    : `more than ${number.format(floor)} listings`;
}

/**
 * "Peptide Price Comparison, Explained": supporting copy between the
 * homepage compound grid and the FAQs. A Server Component so the text is in
 * the initial HTML. Counts and prices come from the live catalogue, never
 * hardcoded; a sentence whose figures aren't available is left out.
 */
export function PricingComparisonExplainer({
  stats,
  products,
  priceSpreads,
  className,
}: {
  stats: CatalogueStats;
  /** The catalogue, used to link only compounds that actually have a page. */
  products: readonly { slug: string; name: string }[];
  /** Per-compound cost per mg across suppliers, from priceSpreadsByProduct. */
  priceSpreads: ReadonlyMap<string, PriceSpread>;
  className?: string;
}) {
  const nameBySlug = new Map(products.map((product) => [product.slug, product.name]));
  const popular = POPULAR_COMPARISONS.flatMap((slug) => {
    const name = nameBySlug.get(slug);
    return name ? [{ slug, name, spread: priceSpreads.get(slug) ?? null }] : [];
  });
  const decileName = nameBySlug.get(DECILE_EXAMPLE_SLUG);
  const decileSpread = quotableSpread(priceSpreads, DECILE_EXAMPLE_SLUG);
  const rangeName = nameBySlug.get(RANGE_EXAMPLE_SLUG);
  const rangeSpread = quotableSpread(priceSpreads, RANGE_EXAMPLE_SLUG);
  const hasDecileExample = decileName !== undefined && decileSpread !== null;
  const hasRangeExample = rangeName !== undefined && rangeSpread !== null;

  return (
    <section
      id="pricing-comparison-explained"
      aria-labelledby="pricing-comparison-explained-heading"
      className={cn(PANEL_CLASS, 'scroll-mt-24 p-5 sm:p-8', className)}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-10">
        <div>
          <p className="eyebrow">Explainer</p>
          <h2
            id="pricing-comparison-explained-heading"
            className="mt-3 text-3xl font-black leading-tight text-content break-words sm:text-4xl lg:text-5xl"
          >
            Peptide Price Comparison, <span className="italic text-accent">Explained</span>
          </h2>
        </div>

        <div className="space-y-4 text-sm leading-7 text-muted sm:text-base lg:col-span-2">
          <p>
            A peptide price comparison is only useful if the prices are comparable. Suppliers sell different
            vial sizes, pack sizes and forms, so PepLookup converts every listing to cost per milligram before
            comparing it. That turns a list of prices into a real comparison.
          </p>
          <p>
            PepLookup tracks{' '}
            <strong className="font-bold text-content">{number.format(stats.supplierCount)} research suppliers</strong>,{' '}
            <strong className="font-bold text-content">{listingsPhrase(stats.listingCount)}</strong> and{' '}
            <strong className="font-bold text-content">{number.format(stats.compoundCount)} compounds</strong>. Each
            comparison shows when the price was last checked, whether the supplier publishes a lab report (COA),
            and any active coupon code.
          </p>
          <p>
            {hasDecileExample || hasRangeExample ? (
              <>
                The gap between suppliers is bigger than most buyers expect.
                {hasDecileExample ? (
                  <>
                    {' '}
                    For {decileName}, the cheapest 10% of suppliers charge about{' '}
                    {dollarsPerMg(decileSpread.lowDecilePerMg)} per mg, while the most expensive 10% charge{' '}
                    {dollarsPerMg(decileSpread.highDecilePerMg)} or more.
                  </>
                ) : null}
                {hasRangeExample ? (
                  <>
                    {' '}
                    For {rangeName}, the range runs from about {dollarsPerMg(rangeSpread.lowDecilePerMg)} to{' '}
                    {dollarsPerMg(rangeSpread.highDecilePerMg)} per mg.
                  </>
                ) : null}{' '}
              </>
            ) : null}
            To compare peptide prices, sort by cost per mg, not the listed price. A cheaper small vial often
            costs more per milligram than a larger one. To check a single listing, use the{' '}
            <Link href="/price-checker" className="font-bold text-brand hover:underline">
              peptide price checker
            </Link>{' '}
            or the{' '}
            <Link href="/tools/price-per-mg" className="font-bold text-brand hover:underline">
              price per mg calculator
            </Link>
            .
          </p>
        </div>
      </div>

      {popular.length > 0 ? (
        <div className="mt-8 border-t border-line pt-6 sm:mt-10 sm:pt-8">
          <h3 className="text-lg font-black text-content sm:text-xl">
            Popular Peptide Price <span className="text-accent">Comparisons</span>
          </h3>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map(({ slug, name, spread }) => (
              <li
                key={slug}
                // The link's ::after stretches over the card, so the whole card is
                // clickable while the anchor text stays just "[Compound] Price Comparison".
                className="group relative flex h-full min-w-0 items-center justify-between gap-3 rounded-card border border-line bg-surface p-4 transition-all duration-150 focus-within:border-accent/40 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-surface-raised hover:shadow-card"
              >
                <span className="min-w-0">
                  <Link
                    href={`/product/${slug}`}
                    className="block font-bold text-content outline-none transition-colors after:absolute after:inset-0 after:rounded-card group-hover:text-accent-strong focus-visible:after:ring-2 focus-visible:after:ring-accent"
                  >
                    {name} Price Comparison
                  </Link>
                  <span className="mt-0.5 block text-sm text-muted">
                    {spread
                      ? `${number.format(spread.supplierCount)} supplier${spread.supplierCount === 1 ? '' : 's'}, typical price ${dollarsPerMg(spread.medianPerMg)} per mg`
                      : 'per-mg prices across suppliers'}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-line bg-surface-raised text-content transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-surface"
                >
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
