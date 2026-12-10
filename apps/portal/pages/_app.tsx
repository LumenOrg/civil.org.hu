import type { AppProps } from 'next/app';
import Head from 'next/head';
import { BrandMark } from '../src/components/BrandMark';
import '../src/styles/theme.scss';
import '../src/styles/tokens.css';
import '../src/styles/app.css';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <a className="cds--skip-to-content" href="#main">Ugrás a tartalomra</a>
      <header className="site-header">
        <a className="site-brand" href="/" aria-label="Civil Portál – kezdőlap">
          <BrandMark />
          <span>Civil Portál</span>
        </a>
        <span className="header-caption">Helyi közösségek, nyitott lehetőségek</span>
      </header>
      <main id="main" tabIndex={-1}><Component {...pageProps} /></main>
      <footer className="site-footer">
        <span>Civil Portál · Helyet adunk a kapcsolódásnak.</span>
        <span>A bemutatott szervezetek és események kitalált példák.</span>
      </footer>
    </>
  );
}
