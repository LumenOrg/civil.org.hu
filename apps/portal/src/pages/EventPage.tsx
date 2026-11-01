import { Link, useParams } from 'react-router';
import { useEffect } from 'react';
import { Button, Column, Grid, InlineLoading, Tag, Tile } from '@carbon/react';
import { useCatalog } from '../catalog/useCatalog';
import { formatEventDate } from '../domain/event';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';
import { NotFoundPage } from './NotFoundPage';

export function EventPage() {
  const { slug } = useParams();
  const { status, catalog, retry } = useCatalog();
  const eventName = status === 'ready' ? catalog.events.find((item) => item.slug === slug)?.name : undefined;
  useEffect(() => {
    document.title = `${eventName ?? (status === 'error' ? 'Profilhiba' : status === 'ready' ? 'Oldal nem található' : 'Esemény betöltése')} – Civil Portál`;
  }, [eventName, status]);
  if (status === 'loading') return <div className="page-shell profile-page"><InlineLoading description="Profil betöltése…" status="active" /></div>;
  if (status === 'error') return <Tile className="page-shell profile-page state-box" role="alert"><h1>Nem sikerült betölteni az eseményt</h1><Button onClick={retry}>Újrapróbálom</Button></Tile>;
  const event = catalog.events.find((item) => item.slug === slug);
  if (!event) return <NotFoundPage />;
  const location = locations.find((item) => item.id === event.locationId);
  const organizer = catalog.organizations.find((item) => item.id === event.organizerId);
  const coHosts = catalog.organizations.filter((item) => event.coHostIds?.includes(item.id));
  const contributors = catalog.organizations.filter((item) => event.contributorIds?.includes(item.id));
  return <div className="page-shell profile-page">
    <Link className="back-link" to="/search">← Vissza a kereséshez</Link>
    <header className="profile-header"><p className="eyebrow">Esemény · {location?.label ?? 'Online'}</p><h1>{event.name}</h1><p>{formatEventDate(event.start)}</p></header>
    <Grid fullWidth withRowGap className="profile-grid"><Column sm={4} md={5} lg={10} xlg={10} max={10}>
      {event.description && <section className="profile-section"><h2>Az eseményről</h2><p>{event.description}</p></section>}
      <section className="profile-section"><h2>Témák</h2><ul className="topic-list">{event.topicIds.map((id) => <Tag as="li" type="green" size="sm" key={id}>{topics.find((topic) => topic.id === id)?.label}</Tag>)}</ul></section>
    </Column><Column as="aside" sm={4} md={3} lg={6} xlg={6} max={6}>
      <section className="profile-section"><h2>Mikor és hol?</h2><p>{formatEventDate(event.start)}</p><p>{location?.label ?? 'Online esemény'}</p></section>
      {organizer && <section className="profile-section"><h2>Szervező</h2><p><Link to={`/o/${organizer.slug}`}>{organizer.name}</Link></p></section>}
      {coHosts.length > 0 && <section className="profile-section"><h2>Társszervezők</h2><ul>{coHosts.map((item) => <li key={item.id}><Link to={`/o/${item.slug}`}>{item.name}</Link></li>)}</ul></section>}
      {contributors.length > 0 && <section className="profile-section"><h2>Közreműködők</h2><ul>{contributors.map((item) => <li key={item.id}><Link to={`/o/${item.slug}`}>{item.name}</Link></li>)}</ul></section>}
    </Column></Grid>
  </div>;
}
