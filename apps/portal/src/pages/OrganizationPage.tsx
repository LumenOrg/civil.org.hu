import { Link, useParams } from 'react-router';
import { useCatalog } from '../catalog/useCatalog';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';
import { NotFoundPage } from './NotFoundPage';
import { formatEventDate, hungarianDateKey } from '../domain/event';

export function OrganizationPage() {
  const { slug } = useParams();
  const { status, catalog, retry } = useCatalog();
  if (status === 'loading') return <div className="page-shell profile-page" role="status">Profil betöltése…</div>;
  if (status === 'error') return <div className="page-shell profile-page state-box" role="alert"><h1>Nem sikerült betölteni a profilt</h1><button type="button" onClick={retry}>Újrapróbálom</button></div>;
  const org = catalog.organizations.find((item) => item.slug === slug);
  if (!org) return <NotFoundPage />;
  const location = locations.find((item) => item.id === org.locationId);
  const today = hungarianDateKey(new Date());
  const pastEvents = catalog.events.filter((event) => event.organizerId === org.id && hungarianDateKey(new Date(event.start)) < today)
    .sort((left, right) => right.start.localeCompare(left.start));
  return <div className="page-shell profile-page">
    <Link className="back-link" to="/">← Vissza a kereséshez</Link>
    <header className="profile-header">
      <p className="eyebrow">Civil szervezet · {location?.label}</p>
      <h1>{org.name}</h1>
      <p>{org.summary}</p>
    </header>
    <div className="profile-grid">
      <div>
        {org.mission && <section className="profile-section"><h2>Küldetésünk</h2><p>{org.mission}</p></section>}
        <section className="profile-section"><h2>Tevékenységi területek</h2><ul className="topic-list">{org.activityAreaIds.map((id) => <li key={id}>{topics.find((topic) => topic.id === id)?.label}</li>)}</ul></section>
        {pastEvents.length > 0 && <section className="profile-section"><h2>Korábbi események</h2><ul>{pastEvents.map((event) => <li key={event.id}><Link to={`/e/${event.slug}`}>{event.name}</Link> · {formatEventDate(event.start)}</li>)}</ul></section>}
      </div>
      <aside>
        <section className="profile-section"><h2>Hol találod?</h2><p>{location?.label}</p></section>
        <section className="profile-section"><h2>Elérhetőségek</h2><ul>{org.contact.map(({ type, value }) => <li key={value}>{type === 'email' ? <a href={`mailto:${value}`}>{value}</a> : type === 'phone' ? <a href={`tel:${value}`}>{value}</a> : <a href={value} rel="noopener noreferrer">Honlap</a>}</li>)}</ul></section>
      </aside>
    </div>
  </div>;
}
