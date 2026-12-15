import type { GetStaticProps } from 'next';
import Head from 'next/head';
import { SearchExperience } from '../src/components/SearchExperience';
import { hungarianDateKey } from '../src/domain/event';

interface Props { referenceDay: string }

export const getStaticProps: GetStaticProps<Props> = async () => ({
  props: { referenceDay: hungarianDateKey(new Date()) },
});

export default function SearchPage({ referenceDay }: Props) {
  return (
    <>
      <Head>
        <title>Keresési találatok – Civil Portál</title>
        <meta name="description" content="Keress szervezeteket és eseményeket a Civil Portál kitalált bemutató adatai között." />
      </Head>
      <div className="page-shell search-page">
        <header className="page-intro"><p className="eyebrow">Felfedezés</p><h1>Keresési találatok</h1><p>Keress szervezeteket és eseményeket, majd pontosítsd a találatokat.</p></header>
        <SearchExperience referenceDay={referenceDay} />
        <p className="search-fallback"><a href="/#browse-heading">Böngészd az összes bemutató profilt keresés nélkül</a></p>
      </div>
    </>
  );
}
