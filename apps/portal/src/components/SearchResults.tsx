import { Button } from '@carbon/react';
import type { Catalog } from '../catalog/loadCatalog';
import { OrganizationResultCard } from './OrganizationResultCard';
import type { Organization } from '../domain/organization';
import type { Event } from '../domain/event';
import { EventResultCard } from './EventResultCard';

interface ResultsProps {
  status: 'loading' | 'error' | 'ready';
  catalog: Catalog | null;
  results: Organization[];
  events: Event[];
  contentType: 'organizations' | 'events';
  hasUpcomingEvents: boolean;
  retry: () => void;
  clearTopic: () => void;
}

export function SearchResults({ status, catalog, results, events, contentType, hasUpcomingEvents, retry, clearTopic }: ResultsProps) {
  const isEvents = contentType === 'events';
  const selectedCollectionLength = isEvents ? catalog?.events.length : catalog?.organizations.length;
  const resultCount = isEvents ? events.length : results.length;
  return <section className="results-section" aria-labelledby="results-heading">
    <div className="section-heading"><div><p className="eyebrow">Felfedezés</p><h2 id="results-heading" tabIndex={-1}>{isEvents ? 'Események' : 'Szervezetek'}</h2></div>{status === 'ready' && <span className="result-count" role="status" aria-live="polite">{resultCount} találat</span>}</div>
    {status === 'loading' && <p role="status">Találatok betöltése…</p>}
    {status === 'error' && <div className="state-box" role="alert"><h3>Nem sikerült betölteni az eredményeket</h3><p>Próbáld újra. A keresési beállításaid megmaradnak.</p><Button onClick={retry}>Újrapróbálom</Button></div>}
    {status === 'ready' && selectedCollectionLength === 0 && <div className="state-box" role="status"><h3>{isEvents ? 'Még nincsenek események' : 'Még nincsenek szervezetek'}</h3><p>Most még nincs mit böngészni. Nézz vissza később.</p></div>}
    {status === 'ready' && isEvents && selectedCollectionLength && !hasUpcomingEvents && <div className="state-box" role="status"><h3>Nincs közelgő esemény</h3><p>Korábbi eseményeket a szervezetek profilján találsz.</p></div>}
    {status === 'ready' && selectedCollectionLength && (isEvents ? hasUpcomingEvents : true) && resultCount === 0 && <div className="state-box" role="status"><h3>Nincs találat</h3><p>Próbálj másik témát vagy helyet.</p><Button kind="tertiary" onClick={clearTopic}>Téma törlése</Button></div>}
    {status === 'ready' && catalog && resultCount > 0 && <>
      <div className="result-grid">{isEvents ? events.map((event) => <EventResultCard key={event.id} event={event} organizations={catalog.organizations} />) : results.map((organization) => <OrganizationResultCard key={organization.id} organization={organization} />)}</div>
      <p className="disclosure">A pontos névegyezés kerül előre, utána a találatok név szerinti sorrendben jelennek meg. Fizetett kiemelés nincs.</p>
    </>}
  </section>;
}
