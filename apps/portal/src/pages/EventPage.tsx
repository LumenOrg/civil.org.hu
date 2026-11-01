import { Link, useParams } from 'react-router';
import { useCatalog } from '../catalog/useCatalog';
import { formatEventDate } from '../domain/event';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';
import { NotFoundPage } from './NotFoundPage';

export function EventPage() {
  const { slug } = useParams();
  const { status, catalog, retry } = useCatalog();
  if (status === 'loading') return <div className="page-shell profile-page" role="status">Profil betöltése…</div>;
  if (status === 'error') return <div className="page-shell profile-page state-box" role="alert"><h1>Nem sikerült betölteni az eseményt</h1><button type="button" onClick={retry}>Újrapróbálom</button></div>;
  const event = catalog.events.find((item) => item.slug === slug);
  if (!event) return <NotFoundPage />;
  const location = locations.find((item) => item.id === event.locationId);
  const organizer = catalog.organizations.find((item) => item.id === event.organizerId);
  const contributors = catalog.organizations.filter((item) => event.contributorIds?.includes(item.id));
  return <div className="page-shell profile-page">
    <Link className="back-link" to="/">← Vissza a kereséshez</Link>
    <header className="profile-header"><p className="eyebrow">Esemény · {location?.label ?? 'Online'}</p><h1>{event.name}</h1><p>{formatEventDate(event.start)}</p></header>
    <div className="profile-grid"><div>
      {event.description && <section className="profile-section"><h2>Az eseményről</h2><p>{event.description}</p></section>}
      <section className="profile-section"><h2>Témák</h2><ul className="topic-list">{event.topicIds.map((id) => <li key={id}>{topics.find((topic) => topic.id === id)?.label}</li>)}</ul></section>
    </div><aside>
      <section className="profile-section"><h2>Mikor és hol?</h2><p>{formatEventDate(event.start)}</p><p>{location?.label ?? 'Online esemény'}</p></section>
      {organizer && <section className="profile-section"><h2>Szervező</h2><p><Link to={`/o/${organizer.slug}`}>{organizer.name}</Link></p></section>}
      {contributors.length > 0 && <section className="profile-section"><h2>Közreműködők</h2><ul>{contributors.map((item) => <li key={item.id}><Link to={`/o/${item.slug}`}>{item.name}</Link></li>)}</ul></section>}
    </aside></div>
  </div>;
}
