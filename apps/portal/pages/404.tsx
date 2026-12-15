import Head from 'next/head';

export default function NotFound() {
  return (
    <>
      <Head><title>Az oldal nem található – Civil Portál</title></Head>
      <div className="page-shell">
        <section className="state-box">
          <p className="eyebrow">404</p>
          <h1>Az oldal nem található</h1>
          <p>Lehet, hogy az elérési cím hibás, az oldal nem létezik, vagy a bemutató profil már nem elérhető.</p>
          <a className="back-link" href="/">Vissza a Civil Portál kezdőlapjára</a>
        </section>
      </div>
    </>
  );
}
