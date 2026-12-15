import type { GetServerSideProps } from 'next';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { Tag } from '@carbon/react';
import { staticCatalog } from '../../src/catalog/staticCatalog';
import { locations } from '../../src/catalog/locations';
import { topics } from '../../src/catalog/topics';
import { formatEventSchedule } from '../../src/domain/event';
import type { Event } from '../../src/domain/event';
import { hungarianDateKey } from '../../src/domain/event';

const CalendarExport = dynamic(() => import('../../src/components/CalendarExport'), { ssr: false });

interface Props { event: Event | null; referenceDay: string }

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, res }) => {
  const referenceDay = hungarianDateKey(new Date());
  const event = staticCatalog.events.find((item) => item.slug === params?.slug);
  if (!event) {
    res.statusCode = 404;
    return { props: { event: null, referenceDay } };
  }
  return { props: { event, referenceDay } };
};

export default function EventPage({ event, referenceDay }: Props) {
  if (!event) return (
    <div className="page-shell">
      <section className="state-box">
        <p className="eyebrow">404</p>
        <h1>Az oldal nem található</h1>
        <p>Lehet, hogy az elérési cím hibás vagy a bemutató profil már nem elérhető.</p>
        <a className="back-link" href="/">Vissza a Civil Portál kezdőlapjára</a>
      </section>
    </div>
  );
  const location = locations.find((item) => item.id === event.locationId);
  const organizer = staticCatalog.organizations.find((item) => item.id === event.organizerId);
  const coHosts = staticCatalog.organizations.filter((item) => event.coHostIds?.includes(item.id));
  const contributors = staticCatalog.organizations.filter((item) => event.contributorIds?.includes(item.id));
  const eventSchedule = formatEventSchedule(event);
  const description = event.description ?? `${event.name} – ${eventSchedule}. ${location?.label ?? 'Online esemény'}.`;
  return (
    <>
      <Head>
        <title>{event.name} – Civil Portál</title>
        <meta name="description" content={description} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={`${event.name} – Civil Portál`} />
        <meta property="og:description" content={description} />
      </Head>
      <div className="page-shell profile-page">
        <a className="back-link" href="/search">← Vissza a kereséshez</a>
        <header className="profile-header"><p className="eyebrow">Esemény · {location?.label ?? 'Online'}</p><h1>{event.name}</h1><p>{eventSchedule}</p></header>
        <div className="profile-grid-static">
          <div>
            {event.description && <section className="profile-section"><h2>Az eseményről</h2><p>{event.description}</p></section>}
            <section className="profile-section"><h2>Témák</h2><ul className="topic-list">{event.topicIds.map((id) => <Tag as="li" type="green" size="sm" key={id}>{topics.find((topic) => topic.id === id)?.label}</Tag>)}</ul></section>
          </div>
          <aside>
            <section className="profile-section"><h2>Mikor és hol?</h2><p>{eventSchedule}</p><p>{location?.label ?? 'Online esemény'}</p></section>
            {organizer && <section className="profile-section"><h2>Szervező</h2><p><a href={`/o/${organizer.slug}`}>{organizer.name}</a></p></section>}
            {coHosts.length > 0 && <section className="profile-section"><h2>Társszervezők</h2><ul>{coHosts.map((item) => <li key={item.id}><a href={`/o/${item.slug}`}>{item.name}</a></li>)}</ul></section>}
            {contributors.length > 0 && <section className="profile-section"><h2>Közreműködők</h2><ul>{contributors.map((item) => <li key={item.id}><a href={`/o/${item.slug}`}>{item.name}</a></li>)}</ul></section>}
            <CalendarExport event={event} location={location?.label} organizer={organizer?.name} referenceDay={referenceDay} />
          </aside>
        </div>
      </div>
    </>
  );
}
