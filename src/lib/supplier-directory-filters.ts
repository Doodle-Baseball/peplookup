/**
 * Country and payment-method filters for the /supplier directory.
 *
 * Countries come from a supplier's `supplyCountries`, checked against each
 * supplier's own shipping policy. Besides real country names that list may hold
 * three markers, because many policies don't name every country:
 *  - WORLDWIDE: the policy says it ships worldwide, so it matches every country
 *    and the "Worldwide" option.
 *  - SHIPS_INTERNATIONALLY: it ships abroad but names no countries, so it only
 *    matches the "ships internationally" option, never a specific country.
 *  - EUROPEAN_UNION: matches the EU option and each EU member listed on its own.
 *
 * Payment options are grouped from the free-text `paymentMethods` already shown
 * on each supplier card ("Visa card", "Amex", "Cash App"...), so a filter never
 * claims a method the card doesn't list. The established and rating filters
 * read the same "Est." year and star rating the card shows.
 */

export const WORLDWIDE = 'Worldwide';
export const SHIPS_INTERNATIONALLY = 'Ships internationally';
export const EUROPEAN_UNION = 'European Union';

/** The country dropdown's value for "ships outside its home country, destinations not all named". */
export const INTERNATIONAL_OPTION = 'international';
/** The country dropdown's value for "the policy says it ships worldwide". */
export const WORLDWIDE_OPTION = 'worldwide';

const EU_MEMBERS: ReadonlySet<string> = new Set([
  'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czech Republic', 'Denmark', 'Estonia', 'Finland',
  'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta',
  'Netherlands', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden',
]);

const MARKERS: ReadonlySet<string> = new Set([WORLDWIDE, SHIPS_INTERNATIONALLY]);

export function shipsToCountry(shipsTo: readonly string[], selected: string): boolean {
  if (shipsTo.includes(WORLDWIDE)) return true;
  if (selected === WORLDWIDE_OPTION) return false;
  if (selected === INTERNATIONAL_OPTION) return shipsTo.includes(SHIPS_INTERNATIONALLY);
  if (shipsTo.includes(selected)) return true;
  return EU_MEMBERS.has(selected) && shipsTo.includes(EUROPEAN_UNION);
}

/** The destinations the country dropdown offers, in this order, ahead of "Worldwide". */
const LEADING_COUNTRIES: readonly string[] = ['United States', 'United Kingdom', 'Canada'];

export interface FilterOption {
  value: string;
  label: string;
  /** A short muted note beside the label in the open list, e.g. "Est. 2025". */
  hint?: string;
  count: number;
}

/**
 * The country dropdown offers only the main destinations (US, UK, Canada) and
 * "Worldwide"; other countries stay in the data but get no option of their own.
 * Options that would match nobody are left out.
 */
export function countryOptions(shipsToLists: readonly (readonly string[])[]): FilterOption[] {
  const named = new Set<string>();
  for (const list of shipsToLists) for (const country of list) if (!MARKERS.has(country)) named.add(country);

  const leading = LEADING_COUNTRIES.filter((country) => named.has(country));

  const withCount = (value: string, label: string): FilterOption => ({
    value,
    label,
    count: shipsToLists.filter((list) => shipsToCountry(list, value)).length,
  });
  return [...leading.map((country) => withCount(country, country)), withCount(WORLDWIDE_OPTION, 'Worldwide')].filter(
    (option) => option.count > 0,
  );
}

export type PaymentCategory =
  | 'card'
  | 'apple-pay'
  | 'google-pay'
  | 'paypal'
  | 'zelle'
  | 'venmo'
  | 'cash-app'
  | 'crypto'
  | 'bank-transfer'
  | 'interac'
  | 'pay-later';

/** Dropdown order and labels. Each pattern is tested against one stored method at a time. */
const PAYMENT_CATEGORIES: readonly { value: PaymentCategory; label: string; pattern: RegExp }[] = [
  {
    value: 'card',
    label: 'Credit / debit card',
    pattern: /\b(visa|master\s*card|amex|american express|discover|diners|jcb|maestro|credit|debit|cards?)\b/i,
  },
  { value: 'apple-pay', label: 'Apple Pay', pattern: /apple\s*pay/i },
  { value: 'google-pay', label: 'Google Pay', pattern: /google\s*pay/i },
  { value: 'paypal', label: 'PayPal', pattern: /paypal/i },
  { value: 'crypto', label: 'Crypto', pattern: /crypto|bitcoin|\bbtc\b|ethereum|\busdt\b|\busdc\b|tether|plisio/i },
  {
    value: 'bank-transfer',
    label: 'ACH / bank transfer',
    pattern: /\bach\b|wire|bank|e-?check|edebit|plaid|link money/i,
  },
  { value: 'zelle', label: 'Zelle', pattern: /zelle/i },
  { value: 'venmo', label: 'Venmo', pattern: /venmo/i },
  { value: 'cash-app', label: 'Cash App', pattern: /cash\s*app/i },
  { value: 'interac', label: 'Interac', pattern: /interac/i },
  { value: 'pay-later', label: 'Buy now, pay later', pattern: /klarna|afterpay|affirm/i },
];

export function paymentCategories(methods: readonly string[]): PaymentCategory[] {
  return PAYMENT_CATEGORIES.filter(({ pattern }) => methods.some((method) => pattern.test(method))).map(
    ({ value }) => value,
  );
}

/** Categories at least one supplier offers, in a fixed order, with how many suppliers offer each. */
export function paymentOptions(categoryLists: readonly (readonly PaymentCategory[])[]): FilterOption[] {
  return PAYMENT_CATEGORIES.map(({ value, label }) => ({
    value,
    label,
    count: categoryLists.filter((list) => list.includes(value)).length,
  })).filter((option) => option.count > 0);
}

/** The established dropdown's value for "founded this calendar year". */
export const NEW_THIS_YEAR_OPTION = 'new';

/** "At least N years" thresholds, newest first so the list reads from this year back. */
const YEARS_IN_BUSINESS = [1, 2, 3, 5, 10] as const;

/**
 * Age is counted in calendar years from the "Est." year on the card, so
 * "2+ years" in 2026 means established in 2024 or earlier.
 */
export function matchesEstablished(foundedYear: number | null, selected: string, currentYear: number): boolean {
  if (foundedYear === null) return false;
  if (selected === NEW_THIS_YEAR_OPTION) return foundedYear === currentYear;
  const minimumYears = Number(selected);
  if (!Number.isInteger(minimumYears)) return false;
  return currentYear - foundedYear >= minimumYears;
}

export function establishedOptions(foundedYears: readonly (number | null)[], currentYear: number): FilterOption[] {
  const withCount = (value: string, label: string, hint: string): FilterOption => ({
    value,
    label,
    hint,
    count: foundedYears.filter((year) => matchesEstablished(year, value, currentYear)).length,
  });
  const newThisYear = withCount(NEW_THIS_YEAR_OPTION, 'New this year', `Est. ${currentYear}`);
  const options = YEARS_IN_BUSINESS.map((years) =>
    withCount(String(years), `${years}+ ${years === 1 ? 'year' : 'years'}`, `Est. ${currentYear - years}`),
  );
  return [newThisYear, ...options].filter((option) => option.count > 0);
}

/** Minimum star ratings offered, highest first. */
const MINIMUM_RATINGS = [4.5, 4, 3.5, 3] as const;

export function matchesRating(rating: number | null, selected: string): boolean {
  if (rating === null) return false;
  const minimum = Number(selected);
  if (!Number.isFinite(minimum)) return false;
  return rating >= minimum;
}

export function ratingOptions(ratings: readonly (number | null)[]): FilterOption[] {
  return MINIMUM_RATINGS.map((minimum) => ({
    value: String(minimum),
    label: `${minimum.toFixed(1)}+ stars`,
    count: ratings.filter((rating) => matchesRating(rating, String(minimum))).length,
  })).filter((option) => option.count > 0);
}
