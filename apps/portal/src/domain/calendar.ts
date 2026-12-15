import type { Event } from './event';
import { isValidEventEnd, isValidEventStart } from './event';
import { EVENT_TIME_ZONE } from './timeZone';

export interface CalendarEntry {
  name: string;
  startDate: string;
  startTime?: string;
  endDate?: string;
  endTime?: string;
  timeZone?: string;
  location?: string;
  description?: string;
}

interface CalendarEntryDetails {
  location?: string;
  organizer?: string;
}

export type CalendarEvent = Pick<Event, 'name' | 'description' | 'start' | 'end' | 'allDay' | 'online'>;

const eventTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: EVENT_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function localDateAndTime(instant: string): { date: string; time: string } {
  const parts = eventTimeFormatter.formatToParts(new Date(instant));
  const value = (type: 'year' | 'month' | 'day' | 'hour' | 'minute') => {
    const part = parts.find((item) => item.type === type)?.value;
    if (!part) throw new Error(`Missing ${type} in formatted event date`);
    return part;
  };
  return {
    date: `${value('year')}-${value('month')}-${value('day')}`,
    time: `${value('hour')}:${value('minute')}`,
  };
}

function eventDescription(event: CalendarEvent, organizer?: string): string | undefined {
  const details = [
    event.description,
    organizer ? `Szervező: ${organizer}` : undefined,
    event.online ? 'Online esemény' : undefined,
  ].filter((detail): detail is string => Boolean(detail));
  return details.length ? details.join('[br]') : undefined;
}

export function createCalendarEntry(event: CalendarEvent, details: CalendarEntryDetails = {}): CalendarEntry | null {
  if (!isValidEventStart(event) || !isValidEventEnd(event)) return null;
  const description = eventDescription(event, details.organizer);
  const location = event.online ? undefined : details.location;

  if (event.allDay) {
    return {
      name: event.name,
      startDate: event.start,
      endDate: event.end ?? event.start,
      ...(location ? { location } : {}),
      ...(description ? { description } : {}),
    };
  }

  const start = localDateAndTime(event.start);
  const endInstant = event.end ?? new Date(Date.parse(event.start) + 60 * 60 * 1000).toISOString();
  const end = localDateAndTime(endInstant);

  return {
    name: event.name,
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    timeZone: EVENT_TIME_ZONE,
    ...(location ? { location } : {}),
    ...(description ? { description } : {}),
  };
}
