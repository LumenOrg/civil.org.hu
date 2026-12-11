import type { Organization } from '../domain/organization';
import { isValidEventEnd, isValidEventStart, type Event } from '../domain/event';
import { locations } from './locations';
import { topics } from './topics';

export interface Catalog {
  organizations: Organization[];
  events: Event[];
}

function validContact(type: string, value: string): boolean {
  if (type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if (type === 'phone') return /^\+?[\d\s()-]{6,}$/.test(value);
  if (type === 'website') {
    try { return new URL(value).protocol === 'https:'; } catch { return false; }
  }
  return false;
}

export function validateCatalog(catalog: Catalog): Catalog {
  const topicIds = new Set(topics.map((topic) => topic.id));
  const locationIds = new Set(locations.map((location) => location.id));
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const org of catalog.organizations) {
    if (!org.id || ids.has(org.id)) throw new Error('Duplicate or missing organization ID');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(org.slug) || slugs.has(org.slug)) throw new Error('Invalid organization slug');
    if (!org.name.trim() || !org.summary.trim()) throw new Error('Missing organization text');
    if (org.activityAreaIds.length === 0 || org.activityAreaIds.some((id) => !topicIds.has(id))) throw new Error('Invalid organization activity area');
    if (!locationIds.has(org.locationId)) throw new Error('Invalid organization location');
    if (org.contact.length === 0 || org.contact.some(({ type, value }) => !validContact(type, value))) throw new Error('Invalid organization contact');
    ids.add(org.id);
    slugs.add(org.slug);
  }
  const eventIds = new Set<string>();
  const eventSlugs = new Set<string>();
  for (const event of catalog.events) {
    if (!event.id || eventIds.has(event.id)) throw new Error('Duplicate or missing event ID');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(event.slug) || eventSlugs.has(event.slug)) throw new Error('Invalid event slug');
    if (!event.name.trim() || !isValidEventStart(event)) throw new Error('Invalid event name or date');
    if (!isValidEventEnd(event)) throw new Error('Invalid event end date');
    if (event.topicIds.length === 0 || event.topicIds.some((id) => !topicIds.has(id))) throw new Error('Invalid event topic');
    if (event.locationId && !locationIds.has(event.locationId)) throw new Error('Invalid event location');
    if (!event.online && !event.locationId) throw new Error('Physical event needs a location');
    if (!ids.has(event.organizerId) || event.contributorIds?.some((id) => !ids.has(id))
      || event.coHostIds?.some((id) => !ids.has(id) || id === event.organizerId)
      || (event.coHostIds && new Set(event.coHostIds).size !== event.coHostIds.length)) throw new Error('Invalid event organization reference');
    eventIds.add(event.id);
    eventSlugs.add(event.slug);
  }
  return catalog;
}

export async function loadCatalog(): Promise<Catalog> {
  const [{ organizations }, { events }] = await Promise.all([import('./organizations'), import('./events')]);
  return validateCatalog({ organizations, events });
}
