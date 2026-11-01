import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, InlineLoading, InlineNotification, Tile } from '@carbon/react';
import { useLocation, useNavigate, useNavigationType } from 'react-router';
import { useCatalog } from '../catalog/useCatalog';
import { SearchSentence } from '../components/SearchSentence';
import { SearchResults } from '../components/SearchResults';
import { useHungarianDay } from '../hooks/useHungarianDay';
import { filterEvents, filterOrganizations } from '../search/filterCatalog';
import { parseSearchCriteria, serializeSearchCriteria, type SearchCriteria } from '../search/criteria';
import { restoredNearPosition, carryNearPosition } from '../search/transientNear';
import type { Position } from '../search/distance';

export function SearchPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { criteria, corrected } = parseSearchCriteria(location.search);
  const { status, catalog, retry } = useCatalog();
  const now = useHungarianDay();
  const [position, setPosition] = useState<Position | null>(() => restoredNearPosition(location.state));
  const [geoStatus, setGeoStatus] = useState<'idle' | 'pending' | 'denied' | 'unavailable'>('idle');
  const requestId = useRef(0);
  const [resetKey, setResetKey] = useState(0);
  const [clearRequested, setClearRequested] = useState(false);

  useEffect(() => { document.title = 'Keresési találatok – Civil Portál'; }, []);
  useEffect(() => {
    if (navigationType === 'POP') setResetKey((value) => value + 1);
  }, [location.key, navigationType]);
  useEffect(() => {
    if (clearRequested && !criteria.topic) {
      setResetKey((value) => value + 1);
      setClearRequested(false);
    }
  }, [clearRequested, criteria.topic]);

  function update(changes: Partial<SearchCriteria>, state: object | undefined = carryNearPosition(position)) {
    const next = { ...criteria, ...changes };
    navigate({ pathname: '/search', search: serializeSearchCriteria(next) }, { replace: true, state });
  }

  function requestPosition() {
    const id = ++requestId.current;
    if (!navigator.geolocation) {
      setGeoStatus('unavailable');
      setPosition(null);
      setResetKey((value) => value + 1);
      update({ place: 'anywhere' }, undefined);
      return;
    }
    setGeoStatus('pending');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (id !== requestId.current) return;
      const next = { latitude: coords.latitude, longitude: coords.longitude };
      setPosition(next);
      setGeoStatus('idle');
      navigate({ pathname: '/search', search: serializeSearchCriteria({ ...criteria, place: 'near' }) }, { replace: true, state: carryNearPosition(next) });
    }, () => {
      if (id !== requestId.current) return;
      setPosition(null);
      setGeoStatus('denied');
      setResetKey((value) => value + 1);
      update({ place: 'anywhere' }, undefined);
    }, { timeout: 10000 });
  }

  function choosePlace(place: string) {
    ++requestId.current;
    setGeoStatus('idle');
    if (place === 'near') {
      update({ place: 'near' }, undefined);
      if (!position) requestPosition();
    } else {
      setPosition(null);
      update({ place }, undefined);
    }
  }

  const nearUnresolved = criteria.place === 'near' && !position;
  const locationId = criteria.place === 'near' || criteria.place === 'anywhere' ? null : criteria.place;
  const nearPosition = criteria.place === 'near' ? position ?? undefined : undefined;
  const results = useMemo(() => status === 'ready' && !nearUnresolved
    ? filterOrganizations(catalog.organizations, { topic: criteria.topic, locationId, nearPosition }) : [],
  [status, catalog, criteria.topic, locationId, nearPosition, nearUnresolved]);
  const events = useMemo(() => status === 'ready' && !nearUnresolved
    ? filterEvents(catalog.events, { topic: criteria.topic, locationId, nearPosition }, now) : [],
  [status, catalog, criteria.topic, locationId, nearPosition, nearUnresolved, now]);
  const hasUpcomingEvents = status === 'ready' && filterEvents(catalog.events, { topic: '', locationId: null }, now).length > 0;

  return <div className="page-shell search-page">
    <header className="page-intro"><p className="eyebrow">Felfedezés</p><h1>Keresési találatok</h1><p>Keress szervezeteket és eseményeket, majd pontosítsd a találatokat.</p></header>
    <SearchSentence contentType={criteria.type} topic={criteria.topic} locationChoice={criteria.place} topicResetKey={resetKey} locationResetKey={resetKey}
      onContentTypeChange={(type) => update({ type })} onTopicChange={(topic) => { if (topic !== criteria.topic) update({ topic }); }} onLocationChange={choosePlace}
      onSearch={() => document.getElementById('results-heading')?.focus()} eventEnabled nearEnabled />
    {corrected && <InlineNotification kind="info" lowContrast hideCloseButton title="A keresési cím egyik beállítását javítottuk" subtitle="Ismeretlen típus vagy hely helyett az alapbeállítást használjuk." />}
    {(geoStatus === 'denied' || geoStatus === 'unavailable') && <InlineNotification kind="warning" role="alert" lowContrast hideCloseButton title="A helymeghatározás nem érhető el" subtitle="Válassz egy helyet a listából vagy keress bárhol." />}
    {geoStatus === 'pending' && <InlineLoading description="Helyzet meghatározása…" status="active" />}
    {nearUnresolved && geoStatus !== 'pending' ? <Tile className="state-box near-choice" role="status"><h2>Helyzet szükséges a közeli találatokhoz</h2><p>Engedélyezd a helyzeted használatát, vagy válassz egy helyet a keresőben.</p><Button onClick={requestPosition}>A helyzetem használata</Button></Tile>
      : geoStatus !== 'pending' && <><SearchResults status={status} catalog={catalog} results={results} events={events} contentType={criteria.type} hasUpcomingEvents={hasUpcomingEvents} retry={retry} clearTopic={() => { setClearRequested(true); update({ topic: '' }); }} />
        {criteria.place === 'near' && position && <p className="near-note">Körülbelül 25 km-en belüli helyek. A távolságot a települések és kerületek közelítő középpontjától számoljuk.</p>}</>}
  </div>;
}
