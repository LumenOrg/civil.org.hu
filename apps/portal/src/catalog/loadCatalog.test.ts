import { describe, expect, it } from 'vitest';
import { validateCatalog } from './loadCatalog';
import { organizations } from './organizations';
import { createEvents } from './events';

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
