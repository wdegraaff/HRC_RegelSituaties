const DUTCH_DATE_FORMATTER = new Intl.DateTimeFormat('nl-NL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const DUTCH_TIME_FORMATTER = new Intl.DateTimeFormat('nl-NL', {
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDutchDate(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  return DUTCH_DATE_FORMATTER.format(d);
}

export function formatDutchTime(date: Date): string {
  return DUTCH_TIME_FORMATTER.format(date);
}
