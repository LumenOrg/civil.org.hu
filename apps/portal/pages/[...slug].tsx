import type { GetServerSideProps } from 'next';
import Head from 'next/head';

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.statusCode = 404;
  return { props: {} };
};

export default function CatchAllNotFound() {
  return (
    <>
      <Head><title>Az oldal nem található – Civil Portál</title></Head>
      <div className="page-shell">
        <section className="state-box">
          <p className="eyebrow">404</p>
          <h1>Az oldal nem található</h1>
          <p>Lehet, hogy az elérési cím hibás vagy ilyen útvonal nem létezik.</p>
          <a className="back-link" href="/">Vissza a Civil Portál kezdőlapjára</a>
        </section>
      </div>
    </>
  );
}
