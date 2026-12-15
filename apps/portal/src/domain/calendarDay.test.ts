import { describe, expect, it } from 'vitest';
import { calendarDayKey, millisecondsUntilNextCalendarDay } from './calendarDay';

describe('timezone calendar days', () => {
  it('uses the requested timezone at its midnight', () => {
    expect(calendarDayKey(new Date('2026-12-10T23:30:00Z'), 'Europe/Budapest')).toBe('2026-12-11');
    expect(calendarDayKey(new Date('2026-12-10T23:30:00Z'), 'America/New_York')).toBe('2026-12-10');
    expect(millisecondsUntilNextCalendarDay(new Date('2026-12-10T22:59:59Z'), 'Europe/Budapest')).toBe(1000);
  });

  it('finds the next Budapest midnight across both daylight saving changes', () => {
    expect(millisecondsUntilNextCalendarDay(new Date('2026-03-28T23:00:00Z'), 'Europe/Budapest'))
      .toBe(23 * 60 * 60 * 1000);
    expect(millisecondsUntilNextCalendarDay(new Date('2026-10-24T22:00:00Z'), 'Europe/Budapest'))
      .toBe(25 * 60 * 60 * 1000);
    expect(calendarDayKey(new Date('2026-03-29T22:00:00Z'), 'Europe/Budapest')).toBe('2026-03-30');
    expect(calendarDayKey(new Date('2026-10-25T23:00:00Z'), 'Europe/Budapest')).toBe('2026-10-26');
  });
});
