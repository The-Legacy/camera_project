const MONTH_FORMATTER = new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' });

export function formatMonth(yyyymm: string): string {
  const [year, month] = yyyymm.split('-').map(Number);
  if (!year || !month) return yyyymm;
  return MONTH_FORMATTER.format(new Date(year, month - 1, 1));
}

export function formatRatingLabel(rating: number): string {
  return rating === 0 ? 'Unrated' : '★'.repeat(rating);
}
