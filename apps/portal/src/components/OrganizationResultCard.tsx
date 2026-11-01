import { Link } from 'react-router';
import type { Organization } from '../domain/organization';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';

export function OrganizationResultCard({ organization }: { organization: Organization }) {
  const location = locations.find((item) => item.id === organization.locationId);
  return (
    <article className="result-card">
      <span className="card-type">Szervezet</span>
      <h3><Link to={`/o/${organization.slug}`}>{organization.name}</Link></h3>
      <p>{organization.summary}</p>
      <ul className="topic-list" aria-label="Tevékenységi területek">
        {organization.activityAreaIds.map((id) => <li key={id}>{topics.find((topic) => topic.id === id)?.label}</li>)}
      </ul>
      <p className="card-meta">{location?.label}</p>
    </article>
  );
}
