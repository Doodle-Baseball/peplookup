'use client';

import { Fragment, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CloseIcon,
  GlobeIcon,
  SearchIcon,
  SlidersIcon,
  WalletIcon,
} from '@/components/icons/icons';
import { IDLE_CLASS, ITEM_CLASS, pageSlots } from '@/components/ui/pagination';
import {
  matchesEstablished,
  matchesRating,
  shipsToCountry,
  type FilterOption,
  type PaymentCategory,
} from '@/lib/supplier-directory-filters';
import { CountryFlag, hasCountryFlag } from '@/components/ui/country-flag';
import { PaymentIcon } from '@/components/ui/payment-icon';
import { Star3DIcon } from '@/components/ui/star-3d-icon';
import { DirectoryFilterSelect } from './directory-filter-select';
import { useSupplierDirectory } from './supplier-directory-state';
import { matchesSearch } from '@/lib/search-match';

/** Cards past this index share the last delay, so a full page never waits long to appear. */
const MAX_STAGGERED_CARDS = 8;

export interface SupplierDirectoryEntry {
  slug: string;
  name: string;
  /** The supplier's card, rendered on the server. */
  card: ReactNode;
  /** Verified ship-to destinations, see supplier-directory-filters. */
  shipsTo: readonly string[];
  paymentCategories: readonly PaymentCategory[];
  /** The "Est." year on the card. */
  foundedYear: number | null;
  /** The star rating on the card. */
  rating: number | null;
}

/**
 * The directory's result grid: filters the server-rendered cards by the
 * shared search and filter panel and pages through them in the browser, so
 * none of the search, filters or page number goes into the URL.
 */
export function SupplierDirectoryResults({
  entries,
  perPage,
  countryOptions,
  paymentOptions,
  establishedOptions,
  ratingOptions,
  currentYear,
}: {
  /** Every listed supplier, already in directory order. */
  entries: readonly SupplierDirectoryEntry[];
  perPage: number;
  countryOptions: readonly FilterOption[];
  paymentOptions: readonly FilterOption[];
  establishedOptions: readonly FilterOption[];
  ratingOptions: readonly FilterOption[];
  /** The server's year when it built the options, so card ages and option labels agree. */
  currentYear: number;
}) {
  const {
    query: rawQuery,
    setQuery,
    page,
    setPage,
    country,
    setCountry,
    payments,
    setPayments,
    established,
    setEstablished,
    rating,
    setRating,
  } = useSupplierDirectory();
  const gridTopRef = useRef<HTMLDivElement>(null);
  const query = rawQuery.trim();
  const needle = query.toLowerCase();
  const activeFilterCount = [country, payments.length > 0, established, rating].filter(Boolean).length;
  const hasFilters = activeFilterCount > 0;
  const filtered = entries.filter(
    (entry) =>
      matchesSearch(entry.name, needle) &&
      (!country || shipsToCountry(entry.shipsTo, country)) &&
      (payments.length === 0 || entry.paymentCategories.some((category) => payments.includes(category))) &&
      (!established || matchesEstablished(entry.foundedYear, established, currentYear)) &&
      (!rating || matchesRating(entry.rating, rating)),
  );
  const clearFilters = () => {
    setCountry('');
    setPayments([]);
    setEstablished('');
    setRating('');
  };
  const filterFields = [
    {
      key: 'country',
      options: countryOptions,
      field: (
        <DirectoryFilterSelect
          label="Ships to"
          anyLabel="Any country"
          icon={<GlobeIcon className="h-4 w-4" />}
          optionIcon={(value) =>
            hasCountryFlag(value) ? (
              <CountryFlag country={value} />
            ) : (
              <GlobeIcon className="h-4 w-4 text-muted" />
            )
          }
          options={countryOptions}
          value={country}
          onChange={setCountry}
        />
      ),
    },
    {
      key: 'payment',
      options: paymentOptions,
      field: (
        <DirectoryFilterSelect
          multiple
          label="Payment method"
          anyLabel="All payment methods"
          icon={<WalletIcon className="h-4 w-4" />}
          optionIcon={(value) => (
            <PaymentIcon
              method={paymentOptions.find((option) => option.value === value)?.label ?? value}
              className="h-5 w-5 rounded-md"
            />
          )}
          options={paymentOptions}
          value={payments}
          onChange={setPayments}
        />
      ),
    },
    {
      key: 'established',
      options: establishedOptions,
      field: (
        <DirectoryFilterSelect
          label="Established"
          anyLabel="All ages"
          icon={<CalendarIcon className="h-4 w-4" />}
          options={establishedOptions}
          value={established}
          onChange={setEstablished}
        />
      ),
    },
    {
      key: 'rating',
      options: ratingOptions,
      field: (
        <DirectoryFilterSelect
          label="Rating"
          anyLabel="Any rating"
          icon={<Star3DIcon className="h-4 w-4" />}
          optionIcon={() => <Star3DIcon className="h-4 w-4 text-rating" />}
          options={ratingOptions}
          value={rating}
          onChange={setRating}
        />
      ),
    },
  ].filter((entry) => entry.options.length > 0);

  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const firstIndex = (currentPage - 1) * perPage;
  const pageEntries = filtered.slice(firstIndex, firstIndex + perPage);

  const goTo = (next: number) => {
    setPage(next);
    // A visitor who scrolled down to the page buttons is brought back to the top of the new page.
    const gridTop = gridTopRef.current;
    if (gridTop && gridTop.getBoundingClientRect().top < 0) gridTop.scrollIntoView({ block: 'start' });
  };

  return (
    <div ref={gridTopRef} className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="eyebrow">{query ? 'Search results' : hasFilters ? 'Filtered suppliers' : 'All suppliers'}</p>
          <h2 className="mt-2 text-2xl font-black text-content sm:text-3xl">
            {filtered.length} <span className="text-accent">{filtered.length === 1 ? 'supplier' : 'suppliers'}</span>
            {query ? <span className="font-medium text-muted"> for &ldquo;{query}&rdquo;</span> : null}
          </h2>
          {pageCount > 1 ? (
            <p className="mt-1 text-sm text-muted">
              Showing {firstIndex + 1}–{firstIndex + pageEntries.length} of {filtered.length}
            </p>
          ) : null}
        </div>
        {query ? <ClearButton onClick={() => setQuery('')}>Clear search</ClearButton> : null}
      </div>

      {filterFields.length > 0 ? (
        <div className="filter-panel-3d filter-panel-enter relative mb-8 rounded-card border border-line p-4 sm:p-5">
          {/* No z-index on this panel: the search box's suggestions hang over it and must
              paint above it, while its own open lists still clear the cards below. */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="inline-flex items-center gap-2 text-sm font-black text-content">
              <SlidersIcon className="h-4 w-4 text-accent" />
              Filter suppliers
              {hasFilters ? (
                <span className="rounded-pill bg-accent px-2 py-0.5 text-xs font-black text-surface-raised">
                  {activeFilterCount}
                </span>
              ) : null}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-pill px-2 py-1 text-sm font-bold text-accent-strong transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <CloseIcon className="h-3.5 w-3.5" />
                Clear all
              </button>
            ) : null}
          </div>
          <div
            className={cn(
              'grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2',
              filterFields.length >= 4 && 'xl:grid-cols-4',
              filterFields.length === 3 && 'lg:grid-cols-3',
            )}
          >
            {filterFields.map((entry) => (
              <Fragment key={entry.key}>{entry.field}</Fragment>
            ))}
          </div>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="animate-fade-up rounded-panel border border-dashed border-line bg-surface-raised px-6 py-14 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-pill bg-accent-tint text-accent-strong">
            <SearchIcon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-base font-bold text-content">
            {query ? `No suppliers match "${query}".` : hasFilters ? 'No suppliers match these filters.' : 'No suppliers listed yet.'}
          </p>
          {query ? <p className="mt-1 text-sm text-muted">Try a shorter name, or clear the search to see everyone.</p> : null}
          {!query && hasFilters ? (
            <p className="mt-1 text-sm text-muted">Try loosening a filter, or clear them to see everyone.</p>
          ) : null}
        </div>
      ) : (
        <>
          <ul key={`${needle}-${country}-${payments.join(',')}-${established}-${rating}-${currentPage}`} className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {pageEntries.map((entry, index) => (
              <li
                key={entry.slug}
                className="animate-fade-up"
                style={{ animationDelay: `${Math.min(index, MAX_STAGGERED_CARDS) * 60}ms` }}
              >
                {entry.card}
              </li>
            ))}
          </ul>

          {pageCount > 1 ? (
            <nav aria-label="Supplier directory pages" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
              <StepButton disabled={currentPage === 1} label="Previous page" onClick={() => goTo(currentPage - 1)}>
                <ArrowLeftIcon className="h-4 w-4" />
              </StepButton>
              {pageSlots(currentPage, pageCount).map((slot, index) =>
                slot === 'gap' ? (
                  <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-sm text-faint">
                    …
                  </span>
                ) : (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => goTo(slot)}
                    aria-current={slot === currentPage ? 'page' : undefined}
                    className={cn(ITEM_CLASS, slot === currentPage ? 'bg-brand text-surface' : IDLE_CLASS)}
                  >
                    {slot}
                  </button>
                ),
              )}
              <StepButton disabled={currentPage === pageCount} label="Next page" onClick={() => goTo(currentPage + 1)}>
                <ArrowRightIcon className="h-4 w-4" />
              </StepButton>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}

function ClearButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface-raised px-3.5 py-2 text-sm font-semibold text-content transition-colors hover:border-accent hover:text-accent-strong"
    >
      <CloseIcon className="h-3.5 w-3.5" />
      {children}
    </button>
  );
}

function StepButton({
  disabled,
  label,
  onClick,
  children,
}: {
  disabled: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  if (disabled) {
    return (
      <span aria-hidden="true" className={cn(ITEM_CLASS, 'border border-line text-faint opacity-50')}>
        {children}
      </span>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-label={label} className={cn(ITEM_CLASS, IDLE_CLASS)}>
      {children}
    </button>
  );
}
