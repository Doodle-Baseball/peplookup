import { describe, expect, it } from 'vitest';
import type { Offer } from '@/lib/schema';
import { percentile, priceSpreadsByProduct } from '../price-spread';

function offer(overrides: Partial<Offer>): Offer {
  return {
    supplierSlug: 'alpha',
    productSlug: 'bpc-157',
    form: 'vial',
    vialSize: 10_000,
    vialCount: 1,
    listPrice: 5000,
    salePrice: null,
    currency: 'USD',
    inStock: true,
    productUrl: 'https://example.com/bpc-157',
    imageUrl: null,
    labReport: null,
    scrapedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('percentile', () => {
  it('interpolates between ranks like Postgres percentile_cont', () => {
    expect(percentile([100, 200, 300, 400, 500], 0.5)).toBe(300);
    expect(percentile([100, 200, 300, 400], 0.5)).toBe(250);
    expect(percentile([100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100], 0.1)).toBe(200);
    expect(percentile([100, 200], 0.1)).toBe(110);
  });

  it('returns the only value of a one-item list', () => {
    expect(percentile([420], 0.9)).toBe(420);
  });

  it('refuses an empty list rather than inventing a value', () => {
    expect(() => percentile([], 0.5)).toThrow(RangeError);
  });
});

describe('priceSpreadsByProduct', () => {
  const suppliers = [{ slug: 'alpha' }, { slug: 'beta' }, { slug: 'gamma' }];

  it('counts each supplier once, at its cheapest in-stock price per mg', () => {
    const spreads = priceSpreadsByProduct(
      [
        offer({ supplierSlug: 'alpha', listPrice: 5000 }),
        offer({ supplierSlug: 'alpha', vialSize: 20_000, listPrice: 6000 }),
        offer({ supplierSlug: 'beta', listPrice: 4000 }),
        offer({ supplierSlug: 'gamma', listPrice: 7000 }),
      ],
      suppliers,
    );
    expect(spreads.get('bpc-157')).toMatchObject({ supplierCount: 3, medianPerMg: 400 });
  });

  it('divides multipacks by every vial and prefers the sale price', () => {
    const spreads = priceSpreadsByProduct(
      [offer({ vialCount: 10, listPrice: 50_000, salePrice: 40_000 })],
      suppliers,
    );
    expect(spreads.get('bpc-157')?.medianPerMg).toBe(400);
  });

  it('leaves out stock-outs, other currencies and suppliers no longer listed', () => {
    const spreads = priceSpreadsByProduct(
      [
        offer({ supplierSlug: 'alpha', inStock: false, listPrice: 100 }),
        offer({ supplierSlug: 'beta', currency: 'EUR', listPrice: 100 }),
        offer({ supplierSlug: 'delisted', listPrice: 100 }),
        offer({ supplierSlug: 'gamma', listPrice: 7000 }),
      ],
      suppliers,
    );
    expect(spreads.get('bpc-157')).toEqual({
      supplierCount: 1,
      medianPerMg: 700,
      lowDecilePerMg: 700,
      highDecilePerMg: 700,
    });
  });

  it('has no entry for a compound with nothing priced in stock', () => {
    const spreads = priceSpreadsByProduct([offer({ inStock: false })], suppliers);
    expect(spreads.has('bpc-157')).toBe(false);
  });
});
