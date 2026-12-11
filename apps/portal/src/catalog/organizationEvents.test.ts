import { describe, expect, it } from 'vitest';
import { createEvents } from './events';
import { organizationEvents } from './organizationEvents';

describe('organization event roles', () => {
  const eventById = (id: string) => {
    const event = createEvents(new Date('2026-11-01T10:00:00+01:00')).find((item) => item.id === id);
    if (!event) throw new Error(`Missing event fixture: ${id}`);
    return event;
  };

  it('includes organizer and co-host, excludes contributor-only, and gives host precedence', () => {
    const shared = { ...eventById('event-kertnap'), coHostIds: ['org-tanulas', 'org-kertbaratok'] };
    const result = organizationEvents('org-tanulas', [shared, shared, eventById('event-alkoto')], new Date('2026-11-01T10:00:00+01:00'));
    expect(result.upcoming.map(({ event, role }) => [event.id, role])).toEqual([['event-kertnap', 'co-host']]);
    expect(organizationEvents('org-kertbaratok', [shared], new Date('2026-11-01T10:00:00+01:00')).upcoming[0].role).toBe('host');
  });
  it('moves yesterday to past at the Hungarian day boundary', () => {
    const event = { ...createEvents(new Date())[0], start: '2026-11-01T17:00:00+01:00' };
    expect(organizationEvents(event.organizerId, [event], new Date('2026-11-01T23:59:00+01:00')).upcoming).toHaveLength(1);
    expect(organizationEvents(event.organizerId, [event], new Date('2026-11-02T00:01:00+01:00')).past).toHaveLength(1);
  });
  it('sorts future dates ascending and past dates descending', () => {
    const kertnap = eventById('event-kertnap');
    const tavasz = eventById('event-tavasz');
    const selected = organizationEvents('org-kertbaratok', [kertnap, tavasz, { ...kertnap, id: 'later', start: '2026-12-15T17:00:00+01:00' }, { ...tavasz, id: 'older', start: '2026-08-01T17:00:00+02:00' }], new Date('2026-11-01T10:00:00+01:00'));
    expect(selected.upcoming.map(({ event }) => event.id)).toEqual(['event-kertnap', 'later']);
    expect(selected.past.map(({ event }) => event.id)).toEqual(['event-tavasz', 'older']);
  });
});
