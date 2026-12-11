import { describe, expect, it } from 'vitest';
import { events } from '../catalog/events';
import { createCalendarEntry } from './calendar';

describe('createCalendarEntry for all-day events', () => {
  it('maps a single date without clock times or time zone', () => {
    const event = {
      ...events[0],
      allDay: true,
      start: '2026-12-20',
      end: undefined,
    };

    const entry = createCalendarEntry(event, { location: 'Kistelek' });
    expect(entry).toMatchObject({
      name: event.name,
      startDate: '2026-12-20',
      endDate: '2026-12-20',
      location: 'Kistelek',
    });
    expect(entry).not.toHaveProperty('startTime');
    expect(entry).not.toHaveProperty('endTime');
    expect(entry).not.toHaveProperty('timeZone');
  });

  it('preserves the inclusive last date of a multi-day range', () => {
    const event = {
      ...events[0],
      allDay: true,
      start: '2026-12-20',
      end: '2026-12-21',
    };

    expect(createCalendarEntry(event)).toMatchObject({
      startDate: '2026-12-20',
      endDate: '2026-12-21',
    });
  });

  it('rejects malformed or reversed all-day ranges', () => {
    expect(createCalendarEntry({ ...events[0], allDay: true, start: '2026-02-30' })).toBeNull();
    expect(createCalendarEntry({
      ...events[0],
      allDay: true,
      start: '2026-12-21',
      end: '2026-12-20',
    })).toBeNull();
  });
});
