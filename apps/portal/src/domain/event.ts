export interface Event {
  id: string;
  slug: string;
  name: string;
  description?: string;
  topicIds: string[];
  start: string;
  end?: string;
  allDay?: boolean;
  locationId?: string;
  online: boolean;
  organizerId: string;
  coHostIds?: string[];
  contributorIds?: string[];
}

export function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidTimedEventDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
    && isValidCalendarDate(value.slice(0, 10))
    && Number.isFinite(Date.parse(value));
}

export function isValidEventStart(event: Pick<Event, 'allDay' | 'start'>): boolean {
  return event.allDay === true
    ? isValidCalendarDate(event.start)
    : isValidTimedEventDate(event.start);
}

export function isValidEventEnd(event: Pick<Event, 'allDay' | 'end' | 'start'>): boolean {
  if (event.end === undefined) return true;
  if (event.allDay === true) {
    return isValidCalendarDate(event.end) && event.end >= event.start;
  }
  return isValidTimedEventDate(event.end) && Date.parse(event.end) > Date.parse(event.start);
}

const hungarianDateParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function hungarianDateKey(date: Date): string {
  const parts = hungarianDateParts.formatToParts(date);
  const value = (type: 'year' | 'month' | 'day') => parts.find((part) => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export function eventCalendarDateKey(event: Pick<Event, 'allDay' | 'start'>): string | null {
  if (!isValidEventStart(event)) return null;
  return event.allDay ? event.start : hungarianDateKey(new Date(event.start));
}

export function isEventCalendarEligible(event: Pick<Event, 'allDay' | 'start'>, now: Date): boolean {
  const eventDate = eventCalendarDateKey(event);
  return eventDate !== null && eventDate >= hungarianDateKey(now);
}

export function millisecondsUntilNextHungarianDay(now: Date): number {
  const today = hungarianDateKey(now);
  const start = now.getTime();
  let low = start;
  let high = start + 27 * 60 * 60 * 1000;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (hungarianDateKey(new Date(middle)) === today) low = middle + 1;
    else high = middle;
  }
  return low - start;
}

export function formatEventDate(start: string): string {
  if (isValidCalendarDate(start)) {
    return new Intl.DateTimeFormat('hu-HU', {
      timeZone: 'UTC', dateStyle: 'long',
    }).format(new Date(`${start}T00:00:00.000Z`));
  }
  return new Intl.DateTimeFormat('hu-HU', {
    timeZone: 'Europe/Budapest', dateStyle: 'long', timeStyle: 'short',
  }).format(new Date(start));
}

export function formatEventSchedule(event: Pick<Event, 'allDay' | 'end' | 'start'>): string {
  const start = formatEventDate(event.start);
  if (!event.allDay || !event.end || event.end === event.start) return start;
  return `${start} – ${formatEventDate(event.end)}`;
}
