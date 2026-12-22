// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ChristmasEffects } from '@/components/holiday/christmas-effects';
import { isChristmasSeason } from '@/components/holiday/christmas-season';

describe('isChristmasSeason', () => {
  it.each([
    ['1 December', new Date(2026, 11, 1)],
    ['Christmas Day', new Date(2026, 11, 25)],
    ['New Year’s Eve', new Date(2026, 11, 31)],
    ['6 January', new Date(2027, 0, 6, 23, 59)],
  ])('is on for %s', (_label, date) => {
    expect(isChristmasSeason(date)).toBe(true);
  });

  it.each([
    ['30 November', new Date(2026, 10, 30, 23, 59)],
    ['7 January', new Date(2027, 0, 7)],
    ['midsummer', new Date(2027, 6, 1)],
  ])('is off for %s', (_label, date) => {
    expect(isChristmasSeason(date)).toBe(false);
  });
});

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: reduce && query.includes('reduce'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

function snowCanvas() {
  return document.querySelector('canvas');
}

describe('ChristmasEffects', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 22));
    // jsdom has no canvas drawing; the snow then mounts but draws nothing.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('starts the snow on its own, with no button to press', () => {
    mockReducedMotion(false);
    render(<ChristmasEffects />);
    expect(snowCanvas()).not.toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows no falling snow to visitors who prefer reduced motion, but keeps the tree', () => {
    mockReducedMotion(true);
    const { container } = render(<ChristmasEffects />);
    expect(snowCanvas()).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('renders nothing outside the season', () => {
    mockReducedMotion(false);
    vi.setSystemTime(new Date(2027, 2, 1));
    const { container } = render(<ChristmasEffects />);
    expect(container).toBeEmptyDOMElement();
  });
});
