import Head from 'next/head';
import { SearchExperience } from '../src/components/SearchExperience';

export default function SearchPage() {
  return (
    <>
      <Head>
        <title>Keresési találatok – Civil Portál</title>
        <meta name="description" content="Keress szervezeteket és eseményeket a Civil Portál kitalált bemutató adatai között." />
      </Head>
      <div className="page-shell search-page">
        <header className="page-intro"><p className="eyebrow">Felfedezés</p><h1>Keresési találatok</h1><p>Keress szervezeteket és eseményeket, majd pontosítsd a találatokat.</p></header>
        <SearchExperience />
        <p className="search-fallback"><a href="/#browse-heading">Böngészd az összes bemutató profilt keresés nélkül</a></p>
      </div>
    </>
  );
}
