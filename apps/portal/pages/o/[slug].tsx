import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import { Tag } from '@carbon/react';
import { staticCatalog } from '../../src/catalog/staticCatalog';
import { locations } from '../../src/catalog/locations';
import { topics } from '../../src/catalog/topics';
import { OrganizationEventSections } from '../../src/components/OrganizationEventSections';
import type { Organization } from '../../src/domain/organization';
import { hungarianDateKey } from '../../src/domain/event';

interface Props { organization: Organization; referenceDay: string }

export const getServerSideProps: GetServerSideProps<Props> = async ({ params }) => {
  const organization = staticCatalog.organizations.find((item) => item.slug === params?.slug);
  if (!organization) return { notFound: true };
  return { props: { organization, referenceDay: hungarianDateKey(new Date()) } };
};

export default function OrganizationPage({ organization, referenceDay }: Props) {
  const location = locations.find((item) => item.id === organization.locationId);
  return (
    <>
      <Head>
        <title>{organization.name} – Civil Portál</title>
        <meta name="description" content={organization.summary} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={`${organization.name} – Civil Portál`} />
        <meta property="og:description" content={organization.summary} />
      </Head>
      <div className="page-shell profile-page">
        <a className="back-link" href="/search">← Vissza a kereséshez</a>
        <header className="profile-header"><p className="eyebrow">Civil szervezet · {location?.label}</p><h1>{organization.name}</h1><p>{organization.summary}</p></header>
        <div className="profile-grid-static">
          <div>
            {organization.mission && <section className="profile-section"><h2>Küldetésünk</h2><p>{organization.mission}</p></section>}
            <section className="profile-section"><h2>Tevékenységi területek</h2><ul className="topic-list">{organization.activityAreaIds.map((id) => <Tag as="li" type="green" size="sm" key={id}>{topics.find((topic) => topic.id === id)?.label}</Tag>)}</ul></section>
            <OrganizationEventSections organizationId={organization.id} referenceDay={referenceDay} />
          </div>
          <aside>
            <section className="profile-section"><h2>Hol találod?</h2><p>{location?.label}</p></section>
            <section className="profile-section"><h2>Elérhetőségek</h2><ul>{organization.contact.map(({ type, value }) => <li key={`${type}-${value}`}>{type === 'email' ? <a href={`mailto:${value}`}>{value}</a> : type === 'phone' ? <a href={`tel:${value}`}>{value}</a> : <a href={value} target="_blank" rel="noopener noreferrer">{organization.name} honlapja</a>}</li>)}</ul></section>
          </aside>
        </div>
      </div>
    </>
  );
}
