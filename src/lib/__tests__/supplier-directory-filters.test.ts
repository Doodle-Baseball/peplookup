import { describe, expect, it } from 'vitest';
import {
  EUROPEAN_UNION,
  INTERNATIONAL_OPTION,
  SHIPS_INTERNATIONALLY,
  WORLDWIDE,
  WORLDWIDE_OPTION,
  NEW_THIS_YEAR_OPTION,
  countryOptions,
  establishedOptions,
  matchesEstablished,
  matchesRating,
  paymentCategories,
  paymentOptions,
  ratingOptions,
  shipsToCountry,
} from '../supplier-directory-filters';

describe('shipsToCountry', () => {
  it('matches a listed country and nothing else', () => {
    expect(shipsToCountry(['United States'], 'United States')).toBe(true);
    expect(shipsToCountry(['United States'], 'Canada')).toBe(false);
    expect(shipsToCountry(['United States'], INTERNATIONAL_OPTION)).toBe(false);
  });

  it('lets a worldwide shipper match every option', () => {
    expect(shipsToCountry([WORLDWIDE], 'Australia')).toBe(true);
    expect(shipsToCountry([WORLDWIDE], INTERNATIONAL_OPTION)).toBe(true);
    expect(shipsToCountry([WORLDWIDE], WORLDWIDE_OPTION)).toBe(true);
  });

  it('keeps the Worldwide option to suppliers whose policy says worldwide', () => {
    expect(shipsToCountry(['United States', SHIPS_INTERNATIONALLY], WORLDWIDE_OPTION)).toBe(false);
    expect(shipsToCountry(['United States', 'Canada'], WORLDWIDE_OPTION)).toBe(false);
  });

  it('keeps an unnamed "ships internationally" out of specific countries', () => {
    const shipsTo = ['United States', SHIPS_INTERNATIONALLY];
    expect(shipsToCountry(shipsTo, INTERNATIONAL_OPTION)).toBe(true);
    expect(shipsToCountry(shipsTo, 'Canada')).toBe(false);
  });

  it('matches EU members through the European Union entry, but not non-members', () => {
    expect(shipsToCountry([EUROPEAN_UNION], 'Germany')).toBe(true);
    expect(shipsToCountry([EUROPEAN_UNION], EUROPEAN_UNION)).toBe(true);
    expect(shipsToCountry([EUROPEAN_UNION], 'United Kingdom')).toBe(false);
  });

  it('matches nothing for a supplier with no verified countries', () => {
    expect(shipsToCountry([], 'United States')).toBe(false);
  });
});

describe('countryOptions', () => {
  it('offers only US, UK, Canada and Worldwide, counting worldwide shippers everywhere', () => {
    const options = countryOptions([
      ['United States'],
      ['Canada', 'United States'],
      [WORLDWIDE],
      ['Australia', 'United Kingdom'],
    ]);
    expect(options).toEqual([
      { value: 'United States', label: 'United States', count: 3 },
      { value: 'United Kingdom', label: 'United Kingdom', count: 2 },
      { value: 'Canada', label: 'Canada', count: 2 },
      { value: WORLDWIDE_OPTION, label: 'Worldwide', count: 1 },
    ]);
  });

  it('leaves out the worldwide option when nobody ships worldwide', () => {
    expect(countryOptions([['United States'], []])).toEqual([
      { value: 'United States', label: 'United States', count: 1 },
    ]);
  });
});

describe('paymentCategories', () => {
  it('groups card brands and wording variants into one card category', () => {
    expect(paymentCategories(['Visa card', 'Amex'])).toEqual(['card']);
    expect(paymentCategories(['Debit & Credit Cards'])).toEqual(['card']);
    expect(paymentCategories(['Major credit/debit cards'])).toEqual(['card']);
  });

  it('recognises wallets, P2P apps and crypto spellings', () => {
    expect(paymentCategories(['Apple Payc', 'CashApp', 'USDC (Ethereum)', 'Tether (USDT).'])).toEqual([
      'apple-pay',
      'crypto',
      'cash-app',
    ]);
  });

  it('treats ACH, wires and e-debit as bank transfer, not card', () => {
    expect(paymentCategories(['GreenPay eDebit'])).toEqual(['bank-transfer']);
    expect(paymentCategories(['Link Money ACH', 'Same-Day ACH.', 'ACH/Wire Transfer'])).toEqual(['bank-transfer']);
  });

  it('keeps Interac and pay-later apart from cards', () => {
    expect(paymentCategories(['Interac e-Transfer'])).toEqual(['interac']);
    expect(paymentCategories(['Klarna', 'Afterpay.'])).toEqual(['pay-later']);
  });

  it('returns nothing for vague or empty lists', () => {
    expect(paymentCategories(['Digital Wallets'])).toEqual([]);
    expect(paymentCategories([])).toEqual([]);
  });
});

describe('paymentOptions', () => {
  it('lists only categories somebody offers, in the fixed order', () => {
    expect(paymentOptions([['zelle', 'card', 'bank-transfer'], ['card', 'crypto']])).toEqual([
      { value: 'card', label: 'Credit / debit card', count: 2 },
      { value: 'crypto', label: 'Crypto', count: 1 },
      { value: 'bank-transfer', label: 'ACH / bank transfer', count: 1 },
      { value: 'zelle', label: 'Zelle', count: 1 },
    ]);
  });
});

describe('matchesEstablished', () => {
  it('counts whole calendar years from the founding year', () => {
    expect(matchesEstablished(2024, '2', 2026)).toBe(true);
    expect(matchesEstablished(2025, '2', 2026)).toBe(false);
    expect(matchesEstablished(2021, '5', 2026)).toBe(true);
  });

  it('matches "new" only for this year', () => {
    expect(matchesEstablished(2026, NEW_THIS_YEAR_OPTION, 2026)).toBe(true);
    expect(matchesEstablished(2025, NEW_THIS_YEAR_OPTION, 2026)).toBe(false);
  });

  it('never matches a supplier with no founding year', () => {
    expect(matchesEstablished(null, '1', 2026)).toBe(false);
    expect(matchesEstablished(null, NEW_THIS_YEAR_OPTION, 2026)).toBe(false);
  });
});

describe('establishedOptions', () => {
  it('lists this year first, then older thresholds, with cumulative counts', () => {
    expect(establishedOptions([2019, 2024, 2026, null], 2026)).toEqual([
      { value: NEW_THIS_YEAR_OPTION, label: 'New this year', hint: 'Est. 2026', count: 1 },
      { value: '1', label: '1+ year', hint: 'Est. 2025', count: 2 },
      { value: '2', label: '2+ years', hint: 'Est. 2024', count: 2 },
      { value: '3', label: '3+ years', hint: 'Est. 2023', count: 1 },
      { value: '5', label: '5+ years', hint: 'Est. 2021', count: 1 },
    ]);
  });
});

describe('rating filters', () => {
  it('treats the threshold as inclusive and skips unrated suppliers', () => {
    expect(matchesRating(4, '4')).toBe(true);
    expect(matchesRating(3.9, '4')).toBe(false);
    expect(matchesRating(null, '3')).toBe(false);
  });

  it('offers only thresholds someone meets', () => {
    expect(ratingOptions([4.8, 4.2, 3.6, null])).toEqual([
      { value: '4.5', label: '4.5+ stars', count: 1 },
      { value: '4', label: '4.0+ stars', count: 2 },
      { value: '3.5', label: '3.5+ stars', count: 3 },
      { value: '3', label: '3.0+ stars', count: 3 },
    ]);
  });
});
