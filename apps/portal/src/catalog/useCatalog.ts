import { useCallback, useEffect, useState } from 'react';
import { loadCatalog, type Catalog } from './loadCatalog';

type CatalogState =
  | { status: 'loading'; catalog: null }
  | { status: 'ready'; catalog: Catalog }
  | { status: 'error'; catalog: null };

export function useCatalog() {
  const [state, setState] = useState<CatalogState>({ status: 'loading', catalog: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    loadCatalog().then(
      (catalog) => { if (active) setState({ status: 'ready', catalog }); },
      () => { if (active) setState({ status: 'error', catalog: null }); },
    );
    return () => { active = false; };
  }, [attempt]);
  const retry = useCallback(() => {
    setState({ status: 'loading', catalog: null });
    setAttempt((value) => value + 1);
  }, []);
  return { ...state, retry };
}
