import { Tag, Tile } from '@carbon/react';
import type { Event } from '../domain/event';
import { formatEventDate } from '../domain/event';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';

export function EventResultCard({ event, organizerName }: { event: Pick<Event, 'slug' | 'name' | 'start' | 'topicIds' | 'locationId'>; organizerName?: string }) {
  const location = locations.find((item) => item.id === event.locationId);
  return <Tile className="result-card" role="article" data-start={event.start}>
    <span className="card-type">Esemény</span>
    <h3><a href={`/e/${event.slug}`}>{event.name}</a></h3>
    <p>{formatEventDate(event.start)}</p>
    <ul className="topic-list" aria-label="Témák">{event.topicIds.map((id) => <Tag as="li" type="green" size="sm" key={id}>{topics.find((topic) => topic.id === id)?.label}</Tag>)}</ul>
    <p className="card-meta">{location?.label ?? 'Online'} · {organizerName}</p>
  </Tile>;
}
