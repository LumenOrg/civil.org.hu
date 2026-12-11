import { describe, expect, it } from 'vitest';
import { events } from '../catalog/events';
import { hungarianDateKey, isEventCalendarEligible } from './event';

describe('Hungarian calendar eligibility', () => {
  it('uses the Budapest date around the UTC date boundary', () => {
    expect(hungarianDateKey(new Date('2026-12-10T23:30:00.000Z'))).toBe('2026-12-11');
  });

  it('keeps a timed event eligible for its whole local date', () => {
    const event = { ...events[0], start: '2026-12-10T10:00:00+01:00' };
    expect(isEventCalendarEligible(event, new Date('2026-12-10T22:00:00.000Z'))).toBe(true);
    expect(isEventCalendarEligible(event, new Date('2026-12-11T00:00:00.000Z'))).toBe(false);
  });

  it('distinguishes past, today, and future all-day event dates', () => {
    const event = { ...events[0], allDay: true, start: '2026-12-10' };
    expect(isEventCalendarEligible(event, new Date('2026-12-09T12:00:00.000Z'))).toBe(true);
    expect(isEventCalendarEligible(event, new Date('2026-12-10T12:00:00.000Z'))).toBe(true);
    expect(isEventCalendarEligible(event, new Date('2026-12-11T12:00:00.000Z'))).toBe(false);
  });

  it('omits invalid event dates from eligibility', () => {
    expect(isEventCalendarEligible(
      { ...events[0], start: 'not-a-date' },
      new Date('2026-12-10T12:00:00.000Z'),
    )).toBe(false);
  });
});
