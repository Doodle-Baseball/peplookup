/**
 * Text as the site's search boxes compare it: lower case, accents dropped, and
 * every space and punctuation mark removed. People type names the way they
 * remember them, so "aminoclub", "amino-club" and "Amino Club" must all find
 * Amino Club, and "bpc157" must find BPC-157.
 */
export function searchKey(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

/**
 * Whether `text` contains the typed query, ignoring case, spacing and
 * punctuation. An empty query matches everything. Anything a plain
 * case-insensitive "contains" matched still matches.
 */
export function matchesSearch(text: string, query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return true;
  const key = searchKey(trimmed);
  // A query of symbols alone ("+") has no letters to compare, so it is matched as typed.
  if (!key) return text.toLowerCase().includes(trimmed.toLowerCase());
  return searchKey(text).includes(key);
}
