import { Link, useParams } from 'react-router';
import { useEffect } from 'react';
import { Button, Column, Grid, InlineLoading, Tag, Tile } from '@carbon/react';
import { useCatalog } from '../catalog/useCatalog';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';
import { NotFoundPage } from './NotFoundPage';
import { formatEventDate } from '../domain/event';
import { useHungarianDay } from '../hooks/useHungarianDay';
import { organizationEvents } from '../catalog/organizationEvents';

export function OrganizationPage() {
  const { slug } = useParams();
  const { status, catalog, retry } = useCatalog();
  const now = useHungarianDay();
  const orgName = status === 'ready' ? catalog.organizations.find((item) => item.slug === slug)?.name : undefined;
  useEffect(() => {
    document.title = `${orgName ?? (status === 'error' ? 'Profilhiba' : status === 'ready' ? 'Oldal nem található' : 'Szervezet betöltése')} – Civil Portál`;
  }, [orgName, status]);
  if (status === 'loading') return <div className="page-shell profile-page"><InlineLoading description="Profil betöltése…" status="active" /></div>;
  if (status === 'error') return <Tile className="page-shell profile-page state-box" role="alert"><h1>Nem sikerült betölteni a profilt</h1><Button onClick={retry}>Újrapróbálom</Button></Tile>;
  const org = catalog.organizations.find((item) => item.slug === slug);
  if (!org) return <NotFoundPage />;
  const location = locations.find((item) => item.id === org.locationId);
  const { upcoming, past } = organizationEvents(org.id, catalog.events, now);
  return <div className="page-shell profile-page">
    <Link className="back-link" to="/search">← Vissza a kereséshez</Link>
    <header className="profile-header">
      <p className="eyebrow">Civil szervezet · {location?.label}</p>
      <h1>{org.name}</h1>
      <p>{org.summary}</p>
    </header>
    <Grid fullWidth withRowGap className="profile-grid">
      <Column sm={4} md={5} lg={10} xlg={10} max={10}>
        {org.mission && <section className="profile-section"><h2>Küldetésünk</h2><p>{org.mission}</p></section>}
        <section className="profile-section"><h2>Tevékenységi területek</h2><ul className="topic-list">{org.activityAreaIds.map((id) => <Tag as="li" type="green" size="sm" key={id}>{topics.find((topic) => topic.id === id)?.label}</Tag>)}</ul></section>
        {upcoming.length > 0 && <section className="profile-section"><h2>Közelgő események</h2><ul>{upcoming.map(({ event, role }) => <li key={event.id}><Link to={`/e/${event.slug}`}>{event.name}</Link> · {formatEventDate(event.start)} · {role === 'host' ? 'Szervező' : 'Társszervező'}</li>)}</ul></section>}
        {past.length > 0 && <section className="profile-section"><h2>Korábbi események</h2><ul>{past.map(({ event, role }) => <li key={event.id}><Link to={`/e/${event.slug}`}>{event.name}</Link> · {formatEventDate(event.start)} · {role === 'host' ? 'Szervező' : 'Társszervező'}</li>)}</ul></section>}
        {!upcoming.length && !past.length && <p>Ehhez a szervezethez még nincs közzétett esemény.</p>}
      </Column>
      <Column as="aside" sm={4} md={3} lg={6} xlg={6} max={6}>
        <section className="profile-section"><h2>Hol találod?</h2><p>{location?.label}</p></section>
        <section className="profile-section"><h2>Elérhetőségek</h2><ul>{org.contact.map(({ type, value }) => <li key={value}>{type === 'email' ? <a href={`mailto:${value}`}>{value}</a> : type === 'phone' ? <a href={`tel:${value}`}>{value}</a> : <a href={value} rel="noopener noreferrer">Honlap</a>}</li>)}</ul></section>
      </Column>
    </Grid>
  </div>;
}
