import { locations } from '../catalog/locations';

export type SearchCriteria = {
  type: 'organizations' | 'events';
  topic: string;
  place: string;
};

const knownPlaces = new Set(locations.map(({ id }) => id));

export function parseSearchCriteria(query: string): { criteria: SearchCriteria; corrected: boolean } {
  const params = new URLSearchParams(query);
  const rawType = params.get('type');
  const rawPlace = params.get('place');
  const type = rawType === 'events' ? 'events' : 'organizations';
  const place = rawPlace === 'near' || (rawPlace && knownPlaces.has(rawPlace)) ? rawPlace : 'anywhere';
  return {
    criteria: { type, topic: (params.get('topic') ?? '').trim(), place },
    corrected: (rawType !== null && rawType !== 'events' && rawType !== 'organizations')
      || (rawPlace !== null && rawPlace !== 'anywhere' && rawPlace !== 'near' && !knownPlaces.has(rawPlace)),
  };
}

export function serializeSearchCriteria(criteria: SearchCriteria): string {
  const params = new URLSearchParams();
  if (criteria.type !== 'organizations') params.set('type', criteria.type);
  if (criteria.topic.trim()) params.set('topic', criteria.topic.trim());
  if (criteria.place !== 'anywhere') params.set('place', criteria.place);
  return params.toString();
}
