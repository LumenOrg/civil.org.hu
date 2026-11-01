import { useEffect, useRef, useState } from 'react';
import { Button, Column, Grid, InlineLoading, InlineNotification, Tile } from '@carbon/react';
import { useNavigate } from 'react-router';
import { SearchSentence } from '../components/SearchSentence';
import { serializeSearchCriteria, type SearchCriteria } from '../search/criteria';
import { carryNearPosition } from '../search/transientNear';
import type { Position } from '../search/distance';
import { useCatalog } from '../catalog/useCatalog';
import { homeContent } from '../catalog/homeContent';
import { selectHomeContent } from '../catalog/selectHomeContent';
import { useHungarianDay } from '../hooks/useHungarianDay';
import { OrganizationResultCard } from '../components/OrganizationResultCard';
import { EventResultCard } from '../components/EventResultCard';

export function HomePage() {
  const navigate = useNavigate();
  const { status, catalog, retry } = useCatalog();
  const now = useHungarianDay();
  const featured = selectHomeContent(status === 'ready' ? catalog : { organizations: [], events: [] }, homeContent, now);
  const [criteria, setCriteria] = useState<SearchCriteria>({ type: 'organizations', topic: '', place: 'anywhere' });
  const [locationResetKey, setLocationResetKey] = useState(0);
  const [position, setPosition] = useState<Position | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'pending' | 'denied' | 'unavailable'>('idle');
  const requestId = useRef(0);
  useEffect(() => { document.title = 'Civil Portál – Közösségi kezdőlap'; }, []);

  function choosePlace(place: string) {
    const id = ++requestId.current;
    setCriteria((current) => ({ ...current, place }));
    if (place !== 'near') { setGeoStatus('idle'); setPosition(null); return; }
    if (position) return;
    if (!navigator.geolocation) {
      setGeoStatus('unavailable');
      setCriteria((current) => ({ ...current, place: 'anywhere' }));
      setLocationResetKey((value) => value + 1);
      return;
    }
    setGeoStatus('pending');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (id !== requestId.current) return;
      setPosition({ latitude: coords.latitude, longitude: coords.longitude });
      setGeoStatus('idle');
    }, () => {
      if (id !== requestId.current) return;
      setGeoStatus('denied');
      setCriteria((current) => ({ ...current, place: 'anywhere' }));
      setLocationResetKey((value) => value + 1);
    }, { timeout: 10000 });
  }

  function submit() {
    if (criteria.place === 'near' && !position) return;
    navigate({ pathname: '/search', search: serializeSearchCriteria(criteria) }, { state: carryNearPosition(position) });
  }

  return <div className="page-shell">
    <section className="hero">
      <p className="eyebrow">Civil szervezetek egy helyen</p>
      <h1>Találj helyi közösségeket</h1>
      <p className="hero-intro">Ismerj meg kezdeményezéseket és embereket, akik közösséget építenek a közeledben.</p>
    </section>
    <SearchSentence contentType={criteria.type} topic={criteria.topic} locationChoice={criteria.place} locationResetKey={locationResetKey}
      onContentTypeChange={(type) => setCriteria((current) => ({ ...current, type }))}
      onTopicChange={(topic) => setCriteria((current) => ({ ...current, topic }))}
      onLocationChange={choosePlace} onSearch={submit} eventEnabled nearEnabled />
    {criteria.place === 'near' && position && <p className="near-note">Körülbelül 25 km-en belüli helyek. A távolságot a települések és kerületek közelítő középpontjától számoljuk.</p>}
    {(geoStatus === 'denied' || geoStatus === 'unavailable') && <InlineNotification kind="warning" role="alert" hideCloseButton lowContrast title="A helymeghatározás nem érhető el" subtitle="Válassz egy helyet a listából vagy keress bárhol." />}
    {geoStatus === 'pending' && <InlineLoading description="Helyzet meghatározása…" status="active" />}
    <section className="hub-section" aria-labelledby="featured-organizations-heading">
      <div className="section-heading"><div><p className="eyebrow">Közösségek</p><h2 id="featured-organizations-heading">Kiemelt szervezetek</h2></div></div>
      {status === 'loading' && <InlineLoading description="Szervezetek betöltése…" status="active" />}
      {status === 'error' && <Tile className="state-box" role="alert"><h3>Nem sikerült betölteni a szervezeteket</h3><Button onClick={retry}>Szervezetek betöltése újra</Button></Tile>}
      {status === 'ready' && (featured.organizations.length ? <Grid fullWidth withRowGap className="result-grid">{featured.organizations.map((org) => <Column key={org.id} sm={4} md={4} lg={5} xlg={5} max={5}><OrganizationResultCard organization={org} /></Column>)}</Grid>
        : <Tile className="state-box"><h3>Most nincs kiemelt szervezet</h3><p>A keresővel továbbra is böngészhetsz a szervezetek között.</p></Tile>)}
    </section>
    <section className="hub-section" aria-labelledby="featured-events-heading">
      <div className="section-heading"><div><p className="eyebrow">Programok</p><h2 id="featured-events-heading">Közelgő kiemelt események</h2></div></div>
      {status === 'loading' && <InlineLoading description="Események betöltése…" status="active" />}
      {status === 'error' && <Tile className="state-box" role="alert"><h3>Nem sikerült betölteni az eseményeket</h3><Button onClick={retry}>Események betöltése újra</Button></Tile>}
      {status === 'ready' && (featured.events.length ? <Grid fullWidth withRowGap className="result-grid">{featured.events.map((event) => <Column key={event.id} sm={4} md={4} lg={5} xlg={5} max={5}><EventResultCard event={event} organizations={catalog.organizations} /></Column>)}</Grid>
        : <Tile className="state-box"><h3>Most nincs közelgő kiemelt esemény</h3><p>Nézz vissza később, vagy keress az események között.</p></Tile>)}
    </section>
    <section className="hub-section" aria-labelledby="news-heading">
      <div className="section-heading"><div><p className="eyebrow">Hírek és lehetőségek</p><h2 id="news-heading">Civil hírek és pályázatok</h2></div></div>
      {featured.news.length ? <Grid fullWidth withRowGap className="result-grid">{featured.news.map((item) => <Column key={item.id} sm={4} md={4} lg={5} xlg={5} max={5}><Tile className="result-card news-card" role="article"><span className="card-type">{item.kind === 'grant' ? 'Pályázati hír' : 'Civil hír'} · Kitalált példa</span><h3>{item.title}</h3><p>{item.summary}</p><p className="card-meta">Forrás: {item.source} · <time dateTime={item.publishedAt}>{new Intl.DateTimeFormat('hu-HU', { dateStyle: 'long', timeZone: 'Europe/Budapest' }).format(new Date(`${item.publishedAt}T12:00:00Z`))}</time></p></Tile></Column>)}</Grid>
        : <Tile className="state-box"><h3>Most nincs hír vagy pályázati bejegyzés</h3></Tile>}
    </section>
  </div>;
}
