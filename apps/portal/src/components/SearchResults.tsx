import { Button, Column, Grid, InlineLoading, Tile } from '@carbon/react';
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
    {status === 'loading' && <div role="status" aria-live="polite"><InlineLoading description="Találatok betöltése…" status="active" /></div>}
    {status === 'error' && <Tile className="state-box" role="alert"><h3>Nem sikerült betölteni az eredményeket</h3><p>Próbáld újra. A keresési beállításaid megmaradnak.</p><Button onClick={retry}>Találatok betöltése újra</Button></Tile>}
    {status === 'ready' && selectedCollectionLength === 0 && <Tile className="state-box" role="status"><h3>{isEvents ? 'Még nincsenek események' : 'Még nincsenek szervezetek'}</h3><p>Most még nincs mit böngészni. Nézz vissza később.</p></Tile>}
    {status === 'ready' && isEvents && selectedCollectionLength && !hasUpcomingEvents && <Tile className="state-box" role="status"><h3>Nincs közelgő esemény</h3><p>Korábbi eseményeket a szervezetek profilján találsz.</p></Tile>}
    {status === 'ready' && selectedCollectionLength && (isEvents ? hasUpcomingEvents : true) && resultCount === 0 && <Tile className="state-box" role="status"><h3>Nincs találat</h3><p>Próbálj másik témát vagy helyet.</p><Button kind="tertiary" onClick={clearTopic}>Téma törlése</Button></Tile>}
    {status === 'ready' && catalog && resultCount > 0 && <>
      <Grid fullWidth withRowGap className="result-grid">{isEvents ? events.map((event) => <Column key={event.id} sm={4} md={4} lg={5} xlg={5} max={5}><EventResultCard event={event} organizerName={catalog.organizations.find((item) => item.id === event.organizerId)?.name} /></Column>) : results.map((organization) => <Column key={organization.id} sm={4} md={4} lg={5} xlg={5} max={5}><OrganizationResultCard organization={organization} /></Column>)}</Grid>
      <p className="disclosure">A pontos névegyezés kerül előre, utána a találatok név szerinti sorrendben jelennek meg. Fizetett kiemelés nincs.</p>
    </>}
  </section>;
}
