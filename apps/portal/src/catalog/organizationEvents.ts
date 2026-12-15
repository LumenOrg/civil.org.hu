import { hungarianDateKey } from '../domain/event';
import type { Event } from '../domain/event';

export type OrganizationEventListing = Pick<Event, 'id' | 'slug' | 'name' | 'start' | 'organizerId' | 'coHostIds'>;
export type OrganizationEvent = { event: OrganizationEventListing; role: 'host' | 'co-host' };

export function organizationEvents(organizationId: string, events: OrganizationEventListing[], now: Date | string): { upcoming: OrganizationEvent[]; past: OrganizationEvent[] } {
  const selected = new Map<string, OrganizationEvent>();
  for (const event of events) {
    const role = event.organizerId === organizationId ? 'host' : event.coHostIds?.includes(organizationId) ? 'co-host' : null;
    if (!role) continue;
    const previous = selected.get(event.id);
    if (!previous || (previous.role === 'co-host' && role === 'host')) selected.set(event.id, { event, role });
  }
  const today = typeof now === 'string' ? now : hungarianDateKey(now);
  const matching = [...selected.values()];
  return {
    upcoming: matching.filter(({ event }) => hungarianDateKey(new Date(event.start)) >= today).sort((a, b) => a.event.start.localeCompare(b.event.start)),
    past: matching.filter(({ event }) => hungarianDateKey(new Date(event.start)) < today).sort((a, b) => b.event.start.localeCompare(a.event.start)),
  };
}
