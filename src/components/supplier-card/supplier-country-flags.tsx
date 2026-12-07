import { CountryFlag, hasCountryFlag } from '@/components/ui/country-flag';

/** Past this many flags the rest collapse into a "+n" counter, so the row stays one line. */
const VISIBLE_FLAGS = 4;

/**
 * Flags for the countries a supplier sells to, from its verified ship-to list.
 * A supplier with no ship-to country on record falls back to the one country
 * it is based in, labelled as such so the two are never confused.
 */
export function SupplierCountryFlags({
  country,
  supplyCountries,
}: {
  country: string | null;
  supplyCountries: readonly string[];
}) {
  const shipsTo = [...new Set(supplyCountries)].filter(hasCountryFlag);
  const countries = shipsTo.length > 0 ? shipsTo : country && hasCountryFlag(country) ? [country] : [];
  if (countries.length === 0) return null;

  const description = shipsTo.length > 0 ? `Ships to ${countries.join(', ')}` : `Based in ${countries[0]}`;
  const hiddenCount = countries.length - VISIBLE_FLAGS;
  return (
    <span title={description} className="inline-flex items-center gap-1.5">
      {countries.slice(0, VISIBLE_FLAGS).map((name) => (
        <CountryFlag key={name} country={name} />
      ))}
      {hiddenCount > 0 ? (
        <span aria-hidden="true" className="text-xs font-semibold text-muted">
          +{hiddenCount}
        </span>
      ) : null}
      <span className="sr-only">{description}</span>
    </span>
  );
}
