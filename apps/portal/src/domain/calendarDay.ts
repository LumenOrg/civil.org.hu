const formatters = new Map<string, Intl.DateTimeFormat>();

export function calendarDayKey(date: Date, timeZone: string): string {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    });
    formatters.set(timeZone, formatter);
  }
  const parts = formatter.formatToParts(date);
  const value = (type: 'year' | 'month' | 'day') => parts.find((part) => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export function millisecondsUntilNextCalendarDay(now: Date, timeZone: string): number {
  const today = calendarDayKey(now, timeZone);
  const start = now.getTime();
  let low = start;
  let high = start + 27 * 60 * 60 * 1000;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (calendarDayKey(new Date(middle), timeZone) === today) low = middle + 1;
    else high = middle;
  }
  return low - start;
}
