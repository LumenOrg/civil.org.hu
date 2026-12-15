'use client';

import { EventResultCard } from './EventResultCard';
import { staticCatalog } from '../catalog/staticCatalog';
import { homeContent } from '../catalog/homeContent';
import { selectHomeContent } from '../catalog/selectHomeContent';
import { useCalendarDay } from '../hooks/useCalendarDay';
import { EVENT_TIME_ZONE } from '../domain/timeZone';

export function FeaturedEventSection({ referenceDay }: { referenceDay: string }) {
  const day = useCalendarDay(referenceDay, EVENT_TIME_ZONE);
  const featured = selectHomeContent(staticCatalog, homeContent, day);
  return (
    <div data-mode="featured">
      {featured.events.length
        ? <div className="static-grid">{featured.events.map((event) => <EventResultCard key={event.id} event={event} organizations={staticCatalog.organizations} />)}</div>
        : <div className="state-box"><h3>Most nincs közelgő kiemelt esemény</h3><p>A szervezetek profilján korábbi és későbbi eseményeket is találsz.</p></div>}
    </div>
  );
}
