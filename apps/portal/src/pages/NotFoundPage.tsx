import { Link } from 'react-router';

export function NotFoundPage() {
  return <div className="page-shell profile-page state-box"><h1>Ez az oldal nem található</h1><p>A keresett oldal nem érhető el.</p><Link to="/">Vissza a kereséshez</Link></div>;
}
