import type { Organization } from '../domain/organization';
import { hungarianDateKey, type Event } from '../domain/event';
import { locations } from '../catalog/locations';
import { distanceKm, type Position } from './distance';
import { topics } from '../catalog/topics';
import { normalize } from './normalize';

export interface OrganizationCriteria {
  topic: string;
  locationId: string | null;
  nearPosition?: Position;
}

const collator = new Intl.Collator('hu', { sensitivity: 'base' });

export function filterOrganizations(organizations: Organization[], criteria: OrganizationCriteria): Organization[] {
  const query = normalize(criteria.topic);
  const exactTopic = topics.find((topic) => normalize(topic.label) === query);
  return organizations.filter((organization) => {
    if (criteria.locationId && organization.locationId !== criteria.locationId) return false;
    if (criteria.nearPosition) {
      const location = locations.find((item) => item.id === organization.locationId);
      if (!location || distanceKm(criteria.nearPosition, location) > 25) return false;
    }
    if (!query) return true;
    if (exactTopic) return organization.activityAreaIds.includes(exactTopic.id);
    const searchable = [
      organization.name,
      organization.summary,
      organization.mission ?? '',
      ...organization.activityAreaIds.map((id) => topics.find((topic) => topic.id === id)?.label ?? ''),
    ];
    return searchable.some((text) => normalize(text).includes(query));
  }).sort((left, right) => {
    const leftExact = query && normalize(left.name) === query ? 1 : 0;
    const rightExact = query && normalize(right.name) === query ? 1 : 0;
    if (leftExact !== rightExact) return rightExact - leftExact;
    return collator.compare(left.name, right.name) || left.id.localeCompare(right.id);
  });
}

export function filterEvents(events: Event[], criteria: OrganizationCriteria, now: Date | string): Event[] {
  const query = normalize(criteria.topic);
  const exactTopic = topics.find((topic) => normalize(topic.label) === query);
  const today = typeof now === 'string' ? now : hungarianDateKey(now);
  return events.filter((event) => {
    if (hungarianDateKey(new Date(event.start)) < today) return false;
    if (criteria.locationId && event.locationId !== criteria.locationId) return false;
    if (criteria.nearPosition) {
      const location = locations.find((item) => item.id === event.locationId);
      if (!location || distanceKm(criteria.nearPosition, location) > 25) return false;
    }
    if (!query) return true;
    if (exactTopic) return event.topicIds.includes(exactTopic.id);
    return [event.name, ...event.topicIds.map((id) => topics.find((topic) => topic.id === id)?.label ?? '')]
      .some((text) => normalize(text).includes(query));
  }).sort((left, right) => {
    const leftExact = query && normalize(left.name) === query ? 1 : 0;
    const rightExact = query && normalize(right.name) === query ? 1 : 0;
    if (leftExact !== rightExact) return rightExact - leftExact;
    return collator.compare(left.name, right.name) || left.id.localeCompare(right.id);
  });
}
