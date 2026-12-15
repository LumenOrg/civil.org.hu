import type { Organization } from '../../src/domain/organization';
import type { Event } from '../../src/domain/event';
import { staticCatalog } from '../../src/catalog/staticCatalog';

export interface Scenario {
  revision: number;
  available: boolean;
  fail: boolean;
  delayMs: number;
}

declare global {
  var __civilIsrScenarios: Record<string, Scenario> | undefined;
}

const initial = (): Scenario => ({ revision: 1, available: false, fail: false, delayMs: 0 });
export const scenario = (key: string): Scenario => globalThis.__civilIsrScenarios?.[key] ?? initial();

export function updateScenario(key: string, change: Partial<Scenario>): Scenario {
  const next = { ...scenario(key), ...change };
  (globalThis.__civilIsrScenarios ??= {})[key] = next;
  return next;
}

export async function readScenario(key: string): Promise<void> {
  const current = scenario(key);
  if (current.delayMs) await new Promise((resolve) => setTimeout(resolve, current.delayMs));
  if (current.fail) throw new Error(`Test-only ISR regeneration failure: ${key}`);
}

const revisedName = (name: string, key: string): string => {
  const revision = scenario(key).revision;
  return revision === 1 ? name : `${name} · V${revision}`;
};

export function reviseOrganization(item: Organization): Organization {
  return { ...item, name: revisedName(item.name, item.id) };
}

export function reviseEvent(item: Event): Event {
  return { ...item, name: revisedName(item.name, item.slug) };
}

export function reviseEvents(items: Event[]): Event[] {
  return items.map(reviseEvent);
}

export function reviseCatalog(catalog: { organizations: Organization[]; events: Event[] }) {
  return { organizations: catalog.organizations.map(reviseOrganization), events: reviseEvents(catalog.events) };
}

export function resolveOrganization(item: Organization | undefined, slug: string): Organization | undefined {
  if (item) return reviseOrganization(item);
  if (slug !== 'isr-new-organization' || !scenario(slug).available) return undefined;
  const template = staticCatalog.organizations.find((organization) => organization.id === 'org-kulturter');
  if (!template) throw new Error('Missing fixture template');
  return { ...template, id: slug, slug, name: revisedName('Új tesztszervezet', slug) };
}
