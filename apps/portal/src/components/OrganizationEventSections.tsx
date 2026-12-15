'use client';

import { formatEventDate } from '../domain/event';
import { organizationEvents, type OrganizationEventListing } from '../catalog/organizationEvents';
import { useCalendarDay } from '../hooks/useCalendarDay';
import { EVENT_TIME_ZONE } from '../domain/timeZone';

export function OrganizationEventSections({ organizationId, events, referenceDay }: { organizationId: string; events: OrganizationEventListing[]; referenceDay: string }) {
  const day = useCalendarDay(referenceDay, EVENT_TIME_ZONE);
  const sections = organizationEvents(organizationId, events, day);

  return (
    <>
      {sections.upcoming.length > 0 && (
        <section className="profile-section" data-upcoming-section aria-labelledby="upcoming-events-heading">
          <h2 id="upcoming-events-heading">Közelgő események</h2>
          <ul className="profile-event-list">
            {sections.upcoming.map(({ event, role }) => (
              <li key={event.id}>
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
              <li key={event.id}>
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
