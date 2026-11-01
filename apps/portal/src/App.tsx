import { useEffect, useRef } from 'react';
import { SkipToContent } from '@carbon/react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { BrandMark } from './components/BrandMark';
import { OrganizationPage } from './pages/OrganizationPage';
import { EventPage } from './pages/EventPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      document.getElementById('main')?.focus();
      previousPath.current = pathname;
    }
  }, [pathname]);

  return (
    <>
      <SkipToContent href="#main">Ugrás a tartalomra</SkipToContent>
      <header className="site-header">
        <Link className="site-brand" to="/" aria-label="Civil Portál – kezdőlap">
          <BrandMark />
          <span>Civil Portál</span>
        </Link>
        <span className="header-caption">Helyi közösségek, nyitott lehetőségek</span>
      </header>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/o/:slug" element={<OrganizationPage />} />
          <Route path="/e/:slug" element={<EventPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span>Civil Portál · Helyet adunk a kapcsolódásnak.</span>
        <span>A bemutatott szervezetek és események kitalált példák.</span>
      </footer>
    </>
  );
}
