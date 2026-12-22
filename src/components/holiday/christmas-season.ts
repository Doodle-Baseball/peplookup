/**
 * The Christmas decorations show from 1 December to 6 January (Epiphany), by
 * the visitor's own calendar, and switch themselves off afterwards, so they
 * never need removing by hand.
 */
export function isChristmasSeason(date: Date): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 11) return true;
  return month === 0 && day <= 6;
}
