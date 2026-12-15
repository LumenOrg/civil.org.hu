import type { GetStaticProps } from 'next';
import Head from 'next/head';
import { HomeSearch } from '../src/components/HomeSearch';
import { OrganizationResultCard } from '../src/components/OrganizationResultCard';
import { FeaturedEventSection } from '../src/components/FeaturedEventSection';
import { staticCatalog } from '../src/catalog/staticCatalog';
import { homeContent } from '../src/catalog/homeContent';
import { selectHomeContent } from '../src/catalog/selectHomeContent';
import { hungarianDateKey } from '../src/domain/event';
import { EVENT_TIME_ZONE } from '../src/domain/timeZone';

interface Props { referenceDay: string }

export const getStaticProps: GetStaticProps<Props> = async () => ({
  props: { referenceDay: hungarianDateKey(new Date()) },
});

export default function HomePage({ referenceDay }: Props) {
  const featured = selectHomeContent(staticCatalog, homeContent, referenceDay);
  const newsDate = new Intl.DateTimeFormat('hu-HU', { dateStyle: 'long', timeZone: EVENT_TIME_ZONE });
  return (
    <>
      <Head>
        <title>Közösségi kezdőlap – Civil Portál</title>
        <meta name="description" content="Fedezz fel kitalált civil szervezeteket és eseményeket a Civil Portál bemutatójában." />
      </Head>
      <div className="page-shell">
        <section className="hero">
          <p className="eyebrow">Civil szervezetek egy helyen</p>
          <h1>Találj helyi közösségeket</h1>
          <p className="hero-intro">Ismerj meg kezdeményezéseket és embereket, akik közösséget építenek a közeledben.</p>
        </section>
        <HomeSearch />
        <section className="hub-section" aria-labelledby="featured-organizations-heading">
          <div className="section-heading"><div><p className="eyebrow">Közösségek</p><h2 id="featured-organizations-heading">Kiemelt szervezetek</h2></div></div>
          {featured.organizations.length
            ? <div className="static-grid">{featured.organizations.map((org) => <OrganizationResultCard key={org.id} organization={org} />)}</div>
            : <div className="state-box"><h3>Most nincs kiemelt szervezet</h3><p>A keresővel továbbra is böngészhetsz a szervezetek között.</p></div>}
        </section>
        <section className="hub-section" aria-labelledby="featured-events-heading">
          <div className="section-heading"><div><p className="eyebrow">Programok</p><h2 id="featured-events-heading">Közelgő kiemelt események</h2></div></div>
          <FeaturedEventSection referenceDay={referenceDay} />
        </section>
        <section className="hub-section" aria-labelledby="news-heading">
          <div className="section-heading"><div><p className="eyebrow">Hírek és lehetőségek</p><h2 id="news-heading">Civil hírek és pályázatok</h2></div></div>
          {featured.news.length
            ? <div className="static-grid">{featured.news.map((item) => (
                <article className="result-card news-card" key={item.title}>
                  <span className="card-type">{item.kind === 'grant' ? 'Pályázati hír' : 'Civil hír'} · Kitalált példa</span>
                  <h3>{item.title}</h3><p>{item.summary}</p>
                  <p className="card-meta">Forrás: {item.source} · <time dateTime={item.publishedAt}>{newsDate.format(new Date(`${item.publishedAt}T12:00:00Z`))}</time></p>
                </article>
              ))}</div>
            : <div className="state-box"><h3>Most nincs hír vagy pályázati bejegyzés</h3></div>}
        </section>
        <section className="hub-section public-browse" id="browse-heading" aria-labelledby="browse-heading-title">
          <div className="section-heading"><div><p className="eyebrow">Bemutató katalógus</p><h2 id="browse-heading-title">Minden bemutató profil</h2></div></div>
          <ul>
            {staticCatalog.organizations.map((org) => <li key={org.id}><a href={`/o/${org.slug}`}>{org.name}</a></li>)}
            {staticCatalog.events.map((event) => <li key={event.id}><a href={`/e/${event.slug}`}>{event.name}</a></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
