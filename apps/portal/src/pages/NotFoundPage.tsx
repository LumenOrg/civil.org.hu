import { Link } from 'react-router';
import { useEffect } from 'react';
import { Tile } from '@carbon/react';

export function NotFoundPage() {
  useEffect(() => { document.title = 'Oldal nem található – Civil Portál'; }, []);
  return <Tile className="page-shell profile-page state-box"><h1>Ez az oldal nem található</h1><p>A keresett oldal nem érhető el.</p><Link to="/search">Vissza a kereséshez</Link></Tile>;
}
