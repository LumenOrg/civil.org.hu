import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SearchResults } from './SearchResults';
import type { Catalog } from '../catalog/loadCatalog';

const empty: Catalog = { organizations: [], events: [] };
const base = { results: [], events: [], contentType: 'organizations' as const, hasUpcomingEvents: false, retry: () => {}, clearTopic: () => {} };

describe('search result states', () => {
  it('distinguishes empty data from retrieval failure', () => {
    const emptyHtml = renderToStaticMarkup(createElement(SearchResults, { ...base, status: 'ready', catalog: empty }));
    const errorHtml = renderToStaticMarkup(createElement(SearchResults, { ...base, status: 'error', catalog: null }));
    expect(emptyHtml).toContain('Még nincsenek szervezetek');
    expect(errorHtml).toContain('Nem sikerült betölteni az eredményeket');
    expect(errorHtml).toContain('Találatok betöltése újra');
  });

  it('gives a useful no-match action for a nonempty catalog', () => {
    const html = renderToStaticMarkup(createElement(SearchResults, { ...base, status: 'ready', catalog: { organizations: [{
      id: 'example', slug: 'example', name: 'Példa', summary: 'Bemutató', activityAreaIds: ['community'], locationId: 'hu-cs-kistelek', contact: [{ type: 'email', value: 'example@example.org' }],
    }], events: [] } }));
    expect(html).toContain('Nincs találat');
    expect(html).toContain('Téma törlése');
  });
});
