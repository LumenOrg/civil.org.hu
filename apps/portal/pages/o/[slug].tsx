import type { GetStaticPaths, GetStaticProps } from 'next';
import Head from 'next/head';
import { Tag } from '@carbon/react';
import { staticCatalog } from '../../src/catalog/staticCatalog';
import { locations } from '../../src/catalog/locations';
import { topics } from '../../src/catalog/topics';
import { OrganizationEventSections } from '../../src/components/OrganizationEventSections';
import type { Organization } from '../../src/domain/organization';
import { hungarianDateKey } from '../../src/domain/event';
import { organizationEvents, type OrganizationEventListing } from '../../src/catalog/organizationEvents';
import { recordOrganizationWork } from '../../src/testing/isrProbe';

interface Props {
  organization: Pick<Organization, 'id' | 'name' | 'summary' | 'mission' | 'contact'>;
  events: OrganizationEventListing[];
  locationLabel: string;
  topicLabels: { id: string; label: string }[];
  referenceDay: string;
}

export const getStaticPaths: GetStaticPaths = async () => ({ paths: [], fallback: 'blocking' });

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const organization = staticCatalog.organizations.find((item) => item.slug === slug);
  if (!organization) return { notFound: true, revalidate: 60 };
  recordOrganizationWork(organization.id, 'loads');
  const referenceDay = hungarianDateKey(new Date());
  const sections = organizationEvents(organization.id, staticCatalog.events, referenceDay);
  const events = [...sections.upcoming, ...sections.past].map(({ event }) => ({
    id: event.id, slug: event.slug, name: event.name, start: event.start,
    organizerId: event.organizerId, coHostIds: event.coHostIds ?? [],
  }));
  const { id, name, summary, mission, contact } = organization;
  return { props: {
    organization: { id, name, summary, contact, ...(mission !== undefined ? { mission } : {}) },
    events, referenceDay,
    locationLabel: locations.find((item) => item.id === organization.locationId)?.label ?? '',
    topicLabels: organization.activityAreaIds.map((id) => ({ id, label: topics.find((topic) => topic.id === id)?.label ?? '' })),
  }, revalidate: process.env.ISR_PROBE_TOKEN ? 2 : 3600 };
};

export default function OrganizationPage({ organization, events, locationLabel, topicLabels, referenceDay }: Props) {
  recordOrganizationWork(organization.id, 'renders');
  return (
    <>
      <Head>
        <title>{`${organization.name} – Civil Portál`}</title>
        <meta name="description" content={organization.summary} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={`${organization.name} – Civil Portál`} />
        <meta property="og:description" content={organization.summary} />
      </Head>
      <div className="page-shell profile-page">
        <a className="back-link" href="/search">← Vissza a kereséshez</a>
        <header className="profile-header"><p className="eyebrow">Civil szervezet · {locationLabel}</p><h1>{organization.name}</h1><p>{organization.summary}</p></header>
        <div className="profile-grid-static">
          <div>
            {organization.mission && <section className="profile-section"><h2>Küldetésünk</h2><p>{organization.mission}</p></section>}
            <section className="profile-section"><h2>Tevékenységi területek</h2><ul className="topic-list">{topicLabels.map(({ id, label }) => <Tag as="li" type="green" size="sm" key={id}>{label}</Tag>)}</ul></section>
            <OrganizationEventSections organizationId={organization.id} events={events} referenceDay={referenceDay} />
          </div>
          <aside>
            <section className="profile-section"><h2>Hol találod?</h2><p>{locationLabel}</p></section>
            <section className="profile-section"><h2>Elérhetőségek</h2><ul>{organization.contact.map(({ type, value }) => <li key={`${type}-${value}`}>{type === 'email' ? <a href={`mailto:${value}`}>{value}</a> : type === 'phone' ? <a href={`tel:${value}`}>{value}</a> : <a href={value} target="_blank" rel="noopener noreferrer">{organization.name} honlapja</a>}</li>)}</ul></section>
          </aside>
        </div>
      </div>
    </>
  );
}
