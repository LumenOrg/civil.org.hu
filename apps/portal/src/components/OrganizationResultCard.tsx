import { Tag, Tile } from '@carbon/react';
import type { Organization } from '../domain/organization';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';

export function OrganizationResultCard({ organization }: { organization: Pick<Organization, 'slug' | 'name' | 'summary' | 'activityAreaIds' | 'locationId'> }) {
  const location = locations.find((item) => item.id === organization.locationId);
  return (
    <Tile className="result-card" role="article">
      <span className="card-type">Szervezet</span>
      <h3><a href={`/o/${organization.slug}`}>{organization.name}</a></h3>
      <p>{organization.summary}</p>
      <ul className="topic-list" aria-label="Tevékenységi területek">
        {organization.activityAreaIds.map((id) => <Tag as="li" type="green" size="sm" key={id}>{topics.find((topic) => topic.id === id)?.label}</Tag>)}
      </ul>
      <p className="card-meta">{location?.label}</p>
    </Tile>
  );
}
