import { hungarianDateKey } from '../domain/event';
import type { Event } from '../domain/event';
import type { Catalog } from './loadCatalog';
import type { HomeContent, NewsItem } from './homeContent';

function validNews(item: NewsItem): boolean {
  if (!item.id.trim() || !item.title.trim() || !item.source.trim() || !item.summary.trim()) return false;
  if (item.kind !== 'news' && item.kind !== 'grant') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.publishedAt)) return false;
  const date = new Date(`${item.publishedAt}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === item.publishedAt;
}

function uniqueReferences<T extends { id: string }>(ids: string[], items: T[]): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const seen = new Set<string>();
  return ids.flatMap((id) => {
    if (seen.has(id)) return [];
    seen.add(id);
    const item = byId.get(id);
    return item ? [item] : [];
  });
}

export function selectHomeContent(catalog: Catalog, content: HomeContent, now: Date | string) {
  const newsIds = new Set<string>();
  return {
    organizations: uniqueReferences(content.organizationIds, catalog.organizations).slice(0, 3),
    events: selectFeaturedEvents(selectFeaturedEventCandidates(catalog.events, content.eventIds), now),
    news: content.news.filter((item) => {
      if (!validNews(item) || newsIds.has(item.id)) return false;
      newsIds.add(item.id);
      return true;
    }).slice(0, 3),
  };
}

export function selectFeaturedEventCandidates(events: Event[], eventIds: string[]): Event[] {
  return uniqueReferences(eventIds, events);
}

export function selectFeaturedEvents<T extends Pick<Event, 'start'>>(events: T[], now: Date | string): T[] {
  const today = typeof now === 'string' ? now : hungarianDateKey(now);
  return events.filter((event) => hungarianDateKey(new Date(event.start)) >= today)
    .sort((a, b) => a.start.localeCompare(b.start)).slice(0, 3);
}
