import { Link } from 'react-router';
import type { Event } from '../domain/event';
import { formatEventDate } from '../domain/event';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';
import type { Organization } from '../domain/organization';

export function EventResultCard({ event, organizations }: { event: Event; organizations: Organization[] }) {
  const organizer = organizations.find((item) => item.id === event.organizerId);
  const location = locations.find((item) => item.id === event.locationId);
  return <article className="result-card">
    <span className="card-type">Esemény</span>
    <h3><Link to={`/e/${event.slug}`}>{event.name}</Link></h3>
    <p>{formatEventDate(event.start)}</p>
    <ul className="topic-list" aria-label="Témák">{event.topicIds.map((id) => <li key={id}>{topics.find((topic) => topic.id === id)?.label}</li>)}</ul>
    <p className="card-meta">{location?.label ?? 'Online'} · {organizer?.name}</p>
  </article>;
}
