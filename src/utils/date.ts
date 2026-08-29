const DATE_FORMATTER = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const DATE_FORMATTER_WITH_YEAR = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function formatDate(iso: string | null, withYear = false): string {
  if (!iso) return 'Unknown date';
  // Plain "YYYY-MM-DD" strings (trip dates) have no time zone of their own — parsing them
  // as UTC and then formatting in the local zone can shift the displayed day by one.
  // Appending a local-midnight time avoids that shift. Full ISO timestamps (photo EXIF
  // dates) already carry real time/zone info, so they're parsed as-is.
  const date = DATE_ONLY_RE.test(iso) ? new Date(`${iso}T00:00:00`) : new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return (withYear ? DATE_FORMATTER_WITH_YEAR : DATE_FORMATTER).format(date);
}

export function formatDateRange(startIso: string | null, endIso: string | null): string {
  if (!startIso && !endIso) return 'Dates not set';
  if (startIso && endIso && startIso !== endIso) return `${formatDate(startIso)} – ${formatDate(endIso)}`;
  return formatDate(startIso ?? endIso);
}
