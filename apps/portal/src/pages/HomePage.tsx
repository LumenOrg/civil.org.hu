import { useEffect, useMemo, useRef, useState } from 'react';
import { InlineLoading, InlineNotification } from '@carbon/react';
import { useCatalog } from '../catalog/useCatalog';
import { SearchSentence } from '../components/SearchSentence';
import { SearchResults } from '../components/SearchResults';
import { filterEvents, filterOrganizations } from '../search/filterCatalog';
import type { Position } from '../search/distance';
import { millisecondsUntilNextHungarianDay } from '../domain/event';

export function HomePage() {
  const { status, catalog, retry } = useCatalog();
  const [topic, setTopic] = useState('');
  const [topicResetKey, setTopicResetKey] = useState(0);
  const [locationChoice, setLocationChoice] = useState('anywhere');
  const [locationResetKey, setLocationResetKey] = useState(0);
  const [contentType, setContentType] = useState<'organizations' | 'events'>('organizations');
  const [position, setPosition] = useState<Position | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'pending' | 'denied' | 'unavailable'>('idle');
  const geoRequestId = useRef(0);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { document.title = 'Civil Portál – Közösségek keresése'; }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => setNow(new Date()), millisecondsUntilNextHungarianDay(now));
    return () => window.clearTimeout(timer);
  }, [now]);
  const nearPosition = locationChoice === 'near' && position ? position : undefined;
  const locationId = locationChoice === 'anywhere' || locationChoice === 'near' ? null : locationChoice;
  const results = useMemo(() => status === 'ready'
    ? filterOrganizations(catalog.organizations, { topic, locationId, nearPosition })
    : [], [status, catalog, topic, locationId, nearPosition]);
  const events = useMemo(() => status === 'ready'
    ? filterEvents(catalog.events, { topic, locationId, nearPosition }, now)
    : [], [status, catalog, topic, locationId, nearPosition, now]);
  const hasUpcomingEvents = status === 'ready'
    && filterEvents(catalog.events, { topic: '', locationId: null }, now).length > 0;

  function chooseLocation(value: string) {
    const requestId = ++geoRequestId.current;
    setLocationChoice(value);
    if (value !== 'near') { setGeoStatus('idle'); return; }
    if (position) return;
    if (geoStatus === 'denied' || geoStatus === 'unavailable') {
      setLocationChoice('anywhere');
      setLocationResetKey((value) => value + 1);
      return;
    }
    if (!navigator.geolocation) {
      setGeoStatus('unavailable');
      setLocationChoice('anywhere');
      setLocationResetKey((value) => value + 1);
      return;
    }
    setGeoStatus('pending');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (requestId !== geoRequestId.current) return;
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
        setGeoStatus('idle');
      },
      () => {
        if (requestId !== geoRequestId.current) return;
        setGeoStatus('denied');
        setLocationChoice('anywhere');
        setLocationResetKey((value) => value + 1);
      },
      { timeout: 10000 },
    );
  }
  return <div className="page-shell">
    <section className="hero">
      <p className="eyebrow">Civil szervezetek egy helyen</p>
      <h1>Találj helyi közösségeket</h1>
      <p className="hero-intro">Ismerj meg kezdeményezéseket és embereket, akik közösséget építenek a közeledben.</p>
    </section>
    <SearchSentence contentType={contentType} topicResetKey={topicResetKey} locationResetKey={locationResetKey} locationChoice={locationChoice}
      onContentTypeChange={setContentType} onTopicChange={setTopic} onLocationChange={chooseLocation}
      onSearch={() => document.getElementById('results-heading')?.focus()} eventEnabled nearEnabled />
    {(geoStatus === 'denied' || geoStatus === 'unavailable') && <InlineNotification kind="warning" role="alert" hideCloseButton lowContrast title="A helymeghatározás nem érhető el" subtitle="Válassz egy helyet a listából vagy keress bárhol." />}
    {locationChoice === 'near' && position && <p className="near-note">Körülbelül 25 km-en belüli helyek. A távolságot a települések és kerületek közelítő középpontjától számoljuk.</p>}
    {geoStatus === 'pending' && <InlineLoading description="Helyzet meghatározása…" status="active" />}
    <SearchResults status={geoStatus === 'pending' ? 'loading' : status} catalog={geoStatus === 'pending' ? null : catalog} results={geoStatus === 'pending' ? [] : results} events={geoStatus === 'pending' ? [] : events} contentType={contentType}
      hasUpcomingEvents={hasUpcomingEvents} retry={retry} clearTopic={() => { setTopic(''); setTopicResetKey((value) => value + 1); }} />
  </div>;
}
