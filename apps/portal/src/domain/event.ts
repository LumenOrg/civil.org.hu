import { calendarDayKey, millisecondsUntilNextCalendarDay } from './calendarDay';
import { EVENT_TIME_ZONE } from './timeZone';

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

export function hungarianDateKey(date: Date): string {
  return calendarDayKey(date, EVENT_TIME_ZONE);
}

export function eventCalendarDateKey(event: Pick<Event, 'allDay' | 'start'>): string | null {
  if (!isValidEventStart(event)) return null;
  return event.allDay ? event.start : hungarianDateKey(new Date(event.start));
}

export function isEventCalendarEligible(event: Pick<Event, 'allDay' | 'start'>, now: Date | string): boolean {
  const eventDate = eventCalendarDateKey(event);
  return eventDate !== null && eventDate >= (typeof now === 'string' ? now : hungarianDateKey(now));
}

export function millisecondsUntilNextHungarianDay(now: Date): number {
  return millisecondsUntilNextCalendarDay(now, EVENT_TIME_ZONE);
}

export function formatEventDate(start: string): string {
  if (isValidCalendarDate(start)) {
    return new Intl.DateTimeFormat('hu-HU', {
      timeZone: 'UTC', dateStyle: 'long',
    }).format(new Date(`${start}T00:00:00.000Z`));
  }
  return new Intl.DateTimeFormat('hu-HU', {
    timeZone: EVENT_TIME_ZONE, dateStyle: 'long', timeStyle: 'short',
  }).format(new Date(start));
}

export function formatEventSchedule(event: Pick<Event, 'allDay' | 'end' | 'start'>): string {
  const start = formatEventDate(event.start);
  if (!event.allDay || !event.end || event.end === event.start) return start;
  return `${start} – ${formatEventDate(event.end)}`;
}
