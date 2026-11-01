import { useMemo, useState } from 'react';
import { useCatalog } from '../catalog/useCatalog';
import { SearchSentence } from '../components/SearchSentence';
import { SearchResults } from '../components/SearchResults';
import { filterEvents, filterOrganizations } from '../search/filterCatalog';
import type { Position } from '../search/distance';

export function HomePage() {
  const { status, catalog, retry } = useCatalog();
  const [topic, setTopic] = useState('');
  const [locationChoice, setLocationChoice] = useState('anywhere');
  const [contentType, setContentType] = useState<'organizations' | 'events'>('organizations');
  const [position, setPosition] = useState<Position | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'pending' | 'denied' | 'unavailable'>('idle');
  const nearPosition = locationChoice === 'near' && position ? position : undefined;
  const locationId = locationChoice === 'anywhere' || locationChoice === 'near' ? null : locationChoice;
  const results = useMemo(() => status === 'ready'
    ? filterOrganizations(catalog.organizations, { topic, locationId, nearPosition })
    : [], [status, catalog, topic, locationId, nearPosition]);
  const events = useMemo(() => status === 'ready'
    ? filterEvents(catalog.events, { topic, locationId, nearPosition }, new Date())
    : [], [status, catalog, topic, locationId, nearPosition]);
  const hasUpcomingEvents = status === 'ready'
    && filterEvents(catalog.events, { topic: '', locationId: null }, new Date()).length > 0;

  function chooseLocation(value: string) {
    setLocationChoice(value);
    if (value !== 'near') return;
    if (position) return;
    if (geoStatus === 'denied' || geoStatus === 'unavailable') {
      setLocationChoice('anywhere');
      return;
    }
    if (!navigator.geolocation) {
      setGeoStatus('unavailable');
      setLocationChoice('anywhere');
      return;
    }
    setGeoStatus('pending');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setPosition({ latitude: coords.latitude, longitude: coords.longitude }); setGeoStatus('idle'); },
      () => { setGeoStatus('denied'); setLocationChoice('anywhere'); },
      { timeout: 10000 },
    );
  }
  return <div className="page-shell">
    <section className="hero">
      <p className="eyebrow">Civil szervezetek egy helyen</p>
      <h1>Találj helyi közösségeket</h1>
      <p className="hero-intro">Ismerj meg kezdeményezéseket és embereket, akik közösséget építenek a közeledben.</p>
    </section>
    <SearchSentence contentType={contentType} topic={topic} locationChoice={locationChoice}
      onContentTypeChange={setContentType} onTopicChange={setTopic} onLocationChange={chooseLocation}
      onSearch={() => document.getElementById('results-heading')?.focus()} eventEnabled nearEnabled />
    {(geoStatus === 'denied' || geoStatus === 'unavailable') && <p className="state-box" role="alert">A helymeghatározás nem érhető el. Válassz egy helyet a listából vagy keress bárhol.</p>}
    {locationChoice === 'near' && position && <p className="near-note">Körülbelül 25 km-en belüli helyek. A távolságot a települések és kerületek közelítő középpontjától számoljuk.</p>}
    {geoStatus === 'pending' && <p role="status">Helyzet meghatározása…</p>}
    <SearchResults status={geoStatus === 'pending' ? 'loading' : status} catalog={geoStatus === 'pending' ? null : catalog} results={geoStatus === 'pending' ? [] : results} events={geoStatus === 'pending' ? [] : events} contentType={contentType}
      hasUpcomingEvents={hasUpcomingEvents} retry={retry} clearTopic={() => setTopic('')} />
  </div>;
}
