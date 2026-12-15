'use client';

import { EventResultCard } from './EventResultCard';
import { selectFeaturedEvents } from '../catalog/selectHomeContent';
import type { Event } from '../domain/event';
import { useCalendarDay } from '../hooks/useCalendarDay';
import { EVENT_TIME_ZONE } from '../domain/timeZone';

export function FeaturedEventSection({ events, organizerNames, referenceDay }: { events: Pick<Event, 'id' | 'slug' | 'name' | 'start' | 'topicIds' | 'locationId' | 'organizerId'>[]; organizerNames: Record<string, string>; referenceDay: string }) {
  const day = useCalendarDay(referenceDay, EVENT_TIME_ZONE);
  const featuredEvents = selectFeaturedEvents(events, day);
  return (
    <div data-mode="featured">
      {featuredEvents.length
        ? <div className="static-grid">{featuredEvents.map((event) => <EventResultCard key={event.id} event={event} organizerName={organizerNames[event.organizerId]} />)}</div>
        : <div className="state-box"><h3>Most nincs közelgő kiemelt esemény</h3><p>A szervezetek profilján korábbi és későbbi eseményeket is találsz.</p></div>}
    </div>
  );
}
