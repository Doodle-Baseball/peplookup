'use client';

import { createContext, useCallback, useContext, useMemo, useState, type FormEvent, type ReactNode } from 'react';

interface SupplierDirectoryState {
  query: string;
  /** Sets the search and goes back to the first page of results. */
  setQuery: (query: string) => void;
  page: number;
  setPage: (page: number) => void;
  /** Destination the visitor wants shipping to; empty means any. */
  country: string;
  setCountry: (country: string) => void;
  /** Payment categories the visitor can use; a supplier taking any one of them matches. Empty means any. */
  payments: readonly string[];
  setPayments: (payments: readonly string[]) => void;
  /** Minimum years in business, or "new"; empty means any. */
  established: string;
  setEstablished: (established: string) => void;
  /** Minimum star rating; empty means any. */
  rating: string;
  setRating: (rating: string) => void;
}

const SupplierDirectoryContext = createContext<SupplierDirectoryState | null>(null);

/**
 * The /supplier search text, page number and filters, shared by the search
 * box, the popular-supplier chips and the results below. Kept in state rather
 * than the URL so searching, paging and filtering leave the address bar alone;
 * an old `?q=` or `?page=` link still opens on the view it points to.
 */
export function SupplierDirectoryProvider({
  initialQuery,
  initialPage,
  children,
}: {
  initialQuery: string;
  initialPage: number;
  children: ReactNode;
}) {
  const [query, setQueryState] = useState(initialQuery);
  const [page, setPage] = useState(initialPage);
  const [country, setCountryState] = useState('');
  const [payments, setPaymentsState] = useState<readonly string[]>([]);
  const [established, setEstablishedState] = useState('');
  const [rating, setRatingState] = useState('');
  const setQuery = useCallback((next: string) => {
    setQueryState(next);
    setPage(1);
  }, []);
  const setCountry = useCallback((next: string) => {
    setCountryState(next);
    setPage(1);
  }, []);
  const setPayments = useCallback((next: readonly string[]) => {
    setPaymentsState(next);
    setPage(1);
  }, []);
  const setEstablished = useCallback((next: string) => {
    setEstablishedState(next);
    setPage(1);
  }, []);
  const setRating = useCallback((next: string) => {
    setRatingState(next);
    setPage(1);
  }, []);
  const value = useMemo(
    () => ({
      query,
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
    }),
    [query, setQuery, page, country, setCountry, payments, setPayments, established, setEstablished, rating, setRating],
  );
  return <SupplierDirectoryContext.Provider value={value}>{children}</SupplierDirectoryContext.Provider>;
}

export function useSupplierDirectory(): SupplierDirectoryState {
  const state = useContext(SupplierDirectoryContext);
  if (!state) throw new Error('useSupplierDirectory must be used inside SupplierDirectoryProvider.');
  return state;
}

/** The directory's search form: results already update as you type, so submitting only keeps the page where it is. */
export function SupplierDirectorySearchForm({ children }: { children: ReactNode }) {
  return (
    <form role="search" onSubmit={(event: FormEvent) => event.preventDefault()}>
      {children}
    </form>
  );
}
