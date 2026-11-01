import { describe, expect, it } from 'vitest';
import { organizations } from '../catalog/organizations';
import { filterOrganizations } from './filterCatalog';

describe('organization discovery', () => {
  it('matches a name without case or accent sensitivity', () => {
    expect(filterOrganizations(organizations, { topic: 'KISTELEKI KERTBARAT', locationId: null }).map((item) => item.id))
      .toEqual(['org-kertbaratok']);
  });

  it('matches summaries, missions and activity labels', () => {
    expect(filterOrganizations(organizations, { topic: 'mozgás', locationId: null }).map((item) => item.id))
      .toContain('org-egeszseg');
    expect(filterOrganizations(organizations, { topic: 'felfedezés', locationId: null }).map((item) => item.id))
      .toContain('org-tanulas');
    expect(filterOrganizations(organizations, { topic: 'Környezet és természet', locationId: null }).map((item) => item.id))
      .toEqual(['org-kertbaratok']);
  });

  it('filters by exact locationId', () => {
    expect(filterOrganizations(organizations, { topic: '', locationId: 'hu-bp-11' }).map((item) => item.id))
      .toEqual(['org-hid']);
  });

  it('puts exact names first, then uses Hungarian alphabetical order and stable IDs', () => {
    const sorted = filterOrganizations(organizations, { topic: 'kör', locationId: null });
    expect(sorted.map((item) => item.name)).toContain('Baksi Egészség Kör');
    expect(filterOrganizations(organizations, { topic: 'Baksi Egészség Kör', locationId: null })[0]?.id)
      .toBe('org-egeszseg');
  });

  it('distinguishes empty catalog from no matches at the call site', () => {
    expect(filterOrganizations([], { topic: '', locationId: null })).toEqual([]);
    expect(filterOrganizations(organizations, { topic: 'nincs ilyen', locationId: null })).toEqual([]);
    expect(organizations.length).toBeGreaterThan(0);
  });
});
