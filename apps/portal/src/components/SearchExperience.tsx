'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button, InlineLoading, InlineNotification, Tile } from '@carbon/react';
import { SearchSentence } from './SearchSentence';
import { SearchResults } from './SearchResults';
import { useCatalog } from '../catalog/useCatalog';
import { useCalendarDay } from '../hooks/useCalendarDay';
import { EVENT_TIME_ZONE } from '../domain/timeZone';
import { useNearPosition } from '../hooks/useNearPosition';
import { filterEvents, filterOrganizations } from '../search/filterCatalog';
import { parseSearchCriteria, serializeSearchCriteria, type SearchCriteria } from '../search/criteria';

export function SearchExperience({ referenceDay }: { referenceDay: string }) {
  // Static HTML cannot know the query string. Render an honest pending state until hydration.
  const [state, setState] = useState<ReturnType<typeof parseSearchCriteria> | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const { status, catalog, retry } = useCatalog();
  const day = useCalendarDay(referenceDay, EVENT_TIME_ZONE);
  const near = useNearPosition();

  useEffect(() => {
    const sync = () => {
      setState(parseSearchCriteria(window.location.search));
      setResetKey((value) => value + 1);
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const criteria = state?.criteria;
  function update(changes: Partial<SearchCriteria>) {
    if (!criteria) return;
    const next = { ...criteria, ...changes };
    const query = serializeSearchCriteria(next);
    window.history.replaceState(null, '', `/search${query ? `?${query}` : ''}`);
    setState({ criteria: next, corrected: false });
  }
  function choosePlace(place: string) {
    if (place !== 'near') near.clear();
    update({ place });
  }
  const nearUnresolved = criteria?.place === 'near' && !near.position;
  const locationId = criteria?.place === 'near' || criteria?.place === 'anywhere' ? null : criteria?.place ?? null;
  const nearPosition = criteria?.place === 'near' ? near.position ?? undefined : undefined;
  const results = useMemo(() => criteria && status === 'ready' && !nearUnresolved
    ? filterOrganizations(catalog.organizations, { topic: criteria.topic, locationId, nearPosition }) : [],
  [criteria, status, catalog, nearUnresolved, locationId, nearPosition]);
  const events = useMemo(() => criteria && status === 'ready' && !nearUnresolved
    ? filterEvents(catalog.events, { topic: criteria.topic, locationId, nearPosition }, day) : [],
  [criteria, status, catalog, nearUnresolved, locationId, nearPosition, day]);
  const hasUpcomingEvents = status === 'ready' && filterEvents(catalog.events, { topic: '', locationId: null }, day).length > 0;

  if (!criteria) return <div role="status" aria-live="polite"><InlineLoading description="Keresés előkészítése…" status="active" /><p>A keresési találatokhoz JavaScript szükséges. Az összes bemutató profil a lentebbi hivatkozással böngészhető.</p></div>;
  return <>
    <SearchSentence contentType={criteria.type} topic={criteria.topic} locationChoice={criteria.place}
      topicResetKey={resetKey} locationResetKey={resetKey}
      onContentTypeChange={(type) => update({ type })}
      onTopicChange={(topic) => { if (topic !== criteria.topic) update({ topic }); }}
      onLocationChange={choosePlace}
      onSearch={() => document.getElementById('results-heading')?.focus()}
      eventEnabled nearEnabled />
    {state?.corrected && <InlineNotification kind="info" lowContrast hideCloseButton title="A keresési cím egyik beállítását javítottuk" subtitle="Ismeretlen típus vagy hely helyett az alapbeállítást használjuk." />}
    {(near.status === 'denied' || near.status === 'unavailable') && <InlineNotification kind="warning" role="alert" lowContrast hideCloseButton title="A helymeghatározás nem érhető el" subtitle="Válassz egy helyet a listából vagy keress bárhol." />}
    {near.status === 'pending' && <InlineLoading description="Helyzet meghatározása…" status="active" />}
    {nearUnresolved && near.status !== 'pending'
      ? <Tile className="state-box near-choice" role="status"><h2>Helyzet szükséges a közeli találatokhoz</h2><p>Engedélyezd a helyzeted használatát, vagy válassz egy helyet a keresőben.</p><Button onClick={() => near.request(() => update({ place: 'anywhere' }))}>A helyzetem használata</Button></Tile>
      : near.status !== 'pending' && <>
        <SearchResults status={status} catalog={catalog} results={results} events={events} contentType={criteria.type} hasUpcomingEvents={hasUpcomingEvents} retry={retry}
          clearTopic={() => { setResetKey((value) => value + 1); update({ topic: '' }); }} />
        {criteria.place === 'near' && near.position && <p className="near-note">Körülbelül 25 km-en belüli helyek. A távolságot a települések és kerületek közelítő középpontjától számoljuk.</p>}
      </>}
  </>;
}
