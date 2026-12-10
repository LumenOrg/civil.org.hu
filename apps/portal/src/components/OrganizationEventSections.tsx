'use client';

import { formatEventDate } from '../domain/event';
import { organizationEvents } from '../catalog/organizationEvents';
import { staticCatalog } from '../catalog/staticCatalog';
import { useHungarianDay } from '../hooks/useHungarianDay';

export function OrganizationEventSections({ organizationId }: { organizationId: string }) {
  const now = useHungarianDay();
  const sections = organizationEvents(organizationId, staticCatalog.events, now);

  return (
    <>
      {sections.upcoming.length > 0 && (
        <section className="profile-section" data-upcoming-section aria-labelledby="upcoming-events-heading">
          <h2 id="upcoming-events-heading">Közelgő események</h2>
          <ul className="profile-event-list">
            {sections.upcoming.map(({ event, role }) => (
              <li key={event.id} data-start={event.start}>
                <a href={`/e/${event.slug}`}>{event.name}</a>
                <span>{formatEventDate(event.start)} · {role === 'host' ? 'Rendező' : 'Társszervező'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {sections.past.length > 0 && (
        <section className="profile-section" data-past-section aria-labelledby="past-events-heading">
          <h2 id="past-events-heading">Korábbi események</h2>
          <ul className="profile-event-list">
            {sections.past.map(({ event, role }) => (
              <li key={event.id} data-start={event.start}>
                <a href={`/e/${event.slug}`}>{event.name}</a>
                <span>{formatEventDate(event.start)} · {role === 'host' ? 'Rendező' : 'Társszervező'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {sections.upcoming.length === 0 && sections.past.length === 0 && (
        <section className="profile-section">
          <p>Ehhez a szervezethez még nincs közzétett esemény.</p>
        </section>
      )}
    </>
  );
}
