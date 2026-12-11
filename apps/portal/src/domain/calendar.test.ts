import { describe, expect, it } from 'vitest';
import { events } from '../catalog/events';
import { createCalendarEntry } from './calendar';

describe('createCalendarEntry for timed events', () => {
  it('uses Budapest-local dates and times and includes available details', () => {
    const event = {
      ...events[0],
      start: '2026-12-20T17:00:00.000Z',
      end: '2026-12-20T18:00:00.000Z',
    };

    expect(createCalendarEntry(event, {
      location: 'Kistelek',
      organizer: 'Kisteleki Kertbarát Kör',
    })).toEqual({
      name: event.name,
      startDate: '2026-12-20',
      startTime: '18:00',
      endDate: '2026-12-20',
      endTime: '19:00',
      timeZone: 'Europe/Budapest',
      location: 'Kistelek',
      description: 'Közös ültetés és beszélgetés a helyi kertekben.[br]Szervező: Kisteleki Kertbarát Kör',
    });
  });

  it('uses a one-hour duration and converts an end that crosses Budapest midnight', () => {
    const event = {
      ...events[0],
      start: '2026-12-20T22:30:00.000Z',
      end: undefined,
    };

    expect(createCalendarEntry(event)).toMatchObject({
      startDate: '2026-12-20',
      startTime: '23:30',
      endDate: '2026-12-21',
      endTime: '00:30',
      timeZone: 'Europe/Budapest',
    });
  });

  it('records online status in the description without inventing a physical location', () => {
    const onlineEvent = events.find((item) => item.slug === 'online-tanulokor');
    if (!onlineEvent) throw new Error('Expected the online event fixture');
    const event = {
      ...onlineEvent,
      start: '2026-12-20T17:00:00.000Z',
    };

    const entry = createCalendarEntry(event, { organizer: 'Nyitott Tanulás Műhely' });
    expect(entry).toMatchObject({
      description: 'Közös beszélgetés a digitális tanulásról.[br]Szervező: Nyitott Tanulás Műhely[br]Online esemény',
    });
    expect(entry).not.toHaveProperty('location');
  });

  it('omits unavailable optional details', () => {
    const event = {
      ...events[0],
      description: undefined,
      start: '2026-12-20T17:00:00.000Z',
    };

    expect(createCalendarEntry(event)).toEqual({
      name: event.name,
      startDate: '2026-12-20',
      startTime: '18:00',
      endDate: '2026-12-20',
      endTime: '19:00',
      timeZone: 'Europe/Budapest',
    });
  });

  it('rejects invalid starts or ends instead of producing calendar data', () => {
    expect(createCalendarEntry({ ...events[0], start: '2026-12-20' })).toBeNull();
    expect(createCalendarEntry({
      ...events[0],
      start: '2026-12-20T17:00:00.000Z',
      end: '2026-12-20T17:00:00.000Z',
    })).toBeNull();
  });
});
