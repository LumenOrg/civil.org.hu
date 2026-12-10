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
