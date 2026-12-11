import { describe, expect, it } from 'vitest';
import { validateCatalog } from './loadCatalog';
import { organizations } from './organizations';
import { createEvents, events, fixtureReferenceIso } from './events';

describe('co-host references', () => {
  const event = createEvents(new Date())[0];
  it('accepts a distinct known co-host', () => {
    expect(() => validateCatalog({ organizations, events: [{ ...event, coHostIds: ['org-tanulas'] }] })).not.toThrow();
  });
  it('rejects unknown, repeated, and organizer co-host IDs', () => {
    for (const coHostIds of [['missing'], ['org-tanulas', 'org-tanulas'], [event.organizerId]]) {
      expect(() => validateCatalog({ organizations, events: [{ ...event, coHostIds }] })).toThrow();
    }
  });
});

describe('static catalog boundary', () => {
  it('uses one fixture seed for the imported browser catalog', () => {
    expect(events.map((event) => event.start)).toEqual(createEvents(new Date(fixtureReferenceIso)).map((event) => event.start));
  });
  it('rejects invalid references before a static route can use them', () => {
    const valid = { organizations, events: createEvents(new Date('2026-11-01T00:00:00Z')) };
    expect(() => validateCatalog(valid)).not.toThrow();
    expect(() => validateCatalog({ ...valid, events: [{ ...valid.events[0], organizerId: 'missing' }] })).toThrow();
  });
});

describe('event date modes', () => {
  const catalog = { organizations, events: createEvents(new Date(fixtureReferenceIso)) };
  const validateEvent = (overrides: { start?: string; end?: string; allDay?: boolean }) => {
    const event = { ...catalog.events[0], ...overrides };
    return validateCatalog({ ...catalog, events: [event] });
  };

  it('accepts timed events with an explicit end and all-day events with an inclusive date range', () => {
    expect(() => validateEvent({
      start: '2026-12-20T10:00:00+01:00',
      end: '2026-12-20T11:00:00+01:00',
    })).not.toThrow();
    expect(() => validateEvent({
      allDay: true,
      start: '2026-12-20',
      end: '2026-12-21',
    })).not.toThrow();
    expect(() => validateEvent({
      allDay: true,
      start: '2026-12-20',
    })).not.toThrow();
  });

  it('rejects invalid date-only values and reversed all-day ranges', () => {
    for (const [start, end] of [['2026-02-30', undefined], ['2026-12-21', '2026-12-20']]) {
      expect(() => validateEvent({ allDay: true, start, end })).toThrow();
    }
  });

  it('requires explicit-offset timestamps for timed events and an end after the start', () => {
    for (const [start, end] of [
      ['2026-12-20', undefined],
      ['2026-12-20T10:00:00Z', '2026-12-20T10:00:00Z'],
      ['2026-12-20T10:00:00Z', '2026-12-20T09:00:00Z'],
    ]) {
      expect(() => validateEvent({ start, end })).toThrow();
    }
  });
});
