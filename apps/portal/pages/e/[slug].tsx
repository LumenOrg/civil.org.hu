import type { GetStaticPaths, GetStaticProps } from 'next';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { Tag } from '@carbon/react';
import { staticCatalog } from '../../src/catalog/staticCatalog';
import { locations } from '../../src/catalog/locations';
import { topics } from '../../src/catalog/topics';
import { formatEventSchedule } from '../../src/domain/event';
import type { Event } from '../../src/domain/event';
import type { CalendarEvent } from '../../src/domain/calendar';
import type { Organization } from '../../src/domain/organization';
import { hungarianDateKey } from '../../src/domain/event';
import { recordPageWork } from '../../src/testing/isrProbe';

const CalendarExport = dynamic(() => import('../../src/components/CalendarExport'), { ssr: false });

type PublicOrganizationLink = Pick<Organization, 'id' | 'slug' | 'name'>;

interface Props {
  event: CalendarEvent & Pick<Event, 'slug'>;
  organizer: PublicOrganizationLink | null;
  coHosts: PublicOrganizationLink[];
  contributors: PublicOrganizationLink[];
  locationLabel: string | null;
  topicLabels: { id: string; label: string }[];
  referenceDay: string;
}

export const getStaticPaths: GetStaticPaths = async () => ({ paths: [], fallback: 'blocking' });

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slugParam = typeof params?.slug === 'string' ? params.slug : '';
  const event = staticCatalog.events.find((item) => item.slug === slugParam);
  if (!event) return { notFound: true, revalidate: 60 };
  recordPageWork(event.slug, 'loads');
  const toLink = ({ id, slug, name }: Organization): PublicOrganizationLink => ({ id, slug, name });
  const organizer = staticCatalog.organizations.find((item) => item.id === event.organizerId);
  const { slug, name, description, start, end, allDay, online } = event;
  return { props: {
    event: {
      slug, name, start, online,
      ...(description !== undefined ? { description } : {}),
      ...(end !== undefined ? { end } : {}),
      ...(allDay !== undefined ? { allDay } : {}),
    },
    organizer: organizer ? toLink(organizer) : null,
    coHosts: staticCatalog.organizations.filter((item) => event.coHostIds?.includes(item.id)).map(toLink),
    contributors: staticCatalog.organizations.filter((item) => event.contributorIds?.includes(item.id)).map(toLink),
    locationLabel: locations.find((item) => item.id === event.locationId)?.label ?? null,
    topicLabels: event.topicIds.map((id) => ({ id, label: topics.find((topic) => topic.id === id)?.label ?? '' })),
    referenceDay: hungarianDateKey(new Date()),
  }, revalidate: 900 };
};

export default function EventPage({ event, organizer, coHosts, contributors, locationLabel, topicLabels, referenceDay }: Props) {
  recordPageWork(event.slug, 'renders');
  const eventSchedule = formatEventSchedule(event);
  const description = event.description ?? `${event.name} – ${eventSchedule}. ${locationLabel ?? 'Online esemény'}.`;
  return (
    <>
      <Head>
        <title>{`${event.name} – Civil Portál`}</title>
        <meta name="description" content={description} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={`${event.name} – Civil Portál`} />
        <meta property="og:description" content={description} />
      </Head>
      <div className="page-shell profile-page">
        <a className="back-link" href="/search">← Vissza a kereséshez</a>
        <header className="profile-header"><p className="eyebrow">Esemény · {locationLabel ?? 'Online'}</p><h1>{event.name}</h1><p>{eventSchedule}</p></header>
        <div className="profile-grid-static">
          <div>
            {event.description && <section className="profile-section"><h2>Az eseményről</h2><p>{event.description}</p></section>}
            <section className="profile-section"><h2>Témák</h2><ul className="topic-list">{topicLabels.map(({ id, label }) => <Tag as="li" type="green" size="sm" key={id}>{label}</Tag>)}</ul></section>
          </div>
          <aside>
            <section className="profile-section"><h2>Mikor és hol?</h2><p>{eventSchedule}</p><p>{locationLabel ?? 'Online esemény'}</p></section>
            {organizer && <section className="profile-section"><h2>Szervező</h2><p><a href={`/o/${organizer.slug}`}>{organizer.name}</a></p></section>}
            {coHosts.length > 0 && <section className="profile-section"><h2>Társszervezők</h2><ul>{coHosts.map((item) => <li key={item.id}><a href={`/o/${item.slug}`}>{item.name}</a></li>)}</ul></section>}
            {contributors.length > 0 && <section className="profile-section"><h2>Közreműködők</h2><ul>{contributors.map((item) => <li key={item.id}><a href={`/o/${item.slug}`}>{item.name}</a></li>)}</ul></section>}
            <CalendarExport event={event} location={locationLabel ?? undefined} organizer={organizer?.name} referenceDay={referenceDay} />
          </aside>
        </div>
      </div>
    </>
  );
}
