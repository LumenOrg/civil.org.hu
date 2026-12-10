'use client';

import { EventResultCard } from './EventResultCard';
import { staticCatalog } from '../catalog/staticCatalog';
import { homeContent } from '../catalog/homeContent';
import { selectHomeContent } from '../catalog/selectHomeContent';
import { useHungarianDay } from '../hooks/useHungarianDay';

export function FeaturedEventSection() {
  const now = useHungarianDay();
  const featured = selectHomeContent(staticCatalog, homeContent, now);
  return (
    <div data-mode="featured">
      {featured.events.length
        ? <div className="static-grid">{featured.events.map((event) => <EventResultCard key={event.id} event={event} organizations={staticCatalog.organizations} />)}</div>
        : <div className="state-box"><h3>Most nincs közelgő kiemelt esemény</h3><p>A szervezetek profilján korábbi és későbbi eseményeket is találsz.</p></div>}
    </div>
  );
}
