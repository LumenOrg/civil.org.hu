import { describe, expect, it } from 'vitest';
import { createEvents } from '../catalog/events';
import { filterEvents } from './filterCatalog';

const now = new Date('2026-11-01T10:00:00+01:00');
const events = createEvents(now);

describe('event discovery', () => {
  it('shows today and future events but excludes past events from results', () => {
    const results = filterEvents(events, { topic: '', locationId: null }, now);
    expect(results.some((event) => event.slug === 'tavaszi-kozossegi-nap')).toBe(false);
    expect(results.length).toBeGreaterThan(0);
  });

  it('filters by topic and exact location and keeps online-only events under Anywhere', () => {
    const results = filterEvents(events, { topic: 'kert', locationId: 'hu-cs-kistelek' }, now);
    expect(results.map((event) => event.slug)).toContain('kozossegi-kertnap');
    expect(results.every((event) => event.locationId === 'hu-cs-kistelek')).toBe(true);
    expect(filterEvents(events, { topic: '', locationId: 'hu-cs-kistelek' }, now).some((event) => event.slug === 'online-tanulokor')).toBe(false);
    expect(filterEvents(events, { topic: '', locationId: null }, now).some((event) => event.slug === 'online-tanulokor')).toBe(true);
  });

  it('limits nearby results to locations with representative points in range', () => {
    const results = filterEvents(events, { topic: '', locationId: null, nearPosition: { latitude: 46.472, longitude: 19.979 } }, now);
    expect(results.every((event) => event.locationId !== undefined)).toBe(true);
    expect(results.some((event) => event.locationId === 'hu-bp-11')).toBe(false);
  });

  it('returns an empty array for an empty event collection', () => {
    expect(filterEvents([], { topic: '', locationId: null }, now)).toEqual([]);
  });
});
