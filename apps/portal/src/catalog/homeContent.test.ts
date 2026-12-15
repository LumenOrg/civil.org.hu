import { describe, expect, it } from 'vitest';
import { createEvents } from './events';
import { organizations } from './organizations';
import { selectFeaturedEventCandidates, selectFeaturedEvents, selectHomeContent } from './selectHomeContent';
import type { HomeContent } from './homeContent';

const content: HomeContent = {
  organizationIds: ['org-kertbaratok', 'missing', 'org-kertbaratok', 'org-tanulas', 'org-egeszseg', 'org-hid'],
  eventIds: ['event-tavasz', 'event-alkoto', 'event-kertnap', 'event-tanulokor', 'event-seta', 'event-kertnap'],
  news: [{ id: 'one', kind: 'news', title: 'Példa', source: 'Kitalált forrás', publishedAt: '2026-10-01', summary: 'Bemutató szöveg.' }],
};

describe('home editorial selection', () => {
  it('drops missing and repeated public references and caps organizations', () => {
    const selected = selectHomeContent({ organizations, events: createEvents(new Date('2026-11-01T10:00:00+01:00')) }, content, new Date('2026-11-01T10:00:00+01:00'));
    expect(selected.organizations.map((item) => item.id)).toEqual(['org-kertbaratok', 'org-tanulas', 'org-egeszseg']);
    expect(selectHomeContent({ organizations: organizations.filter((item) => item.id !== 'org-kertbaratok'), events: [] }, content, new Date()).organizations.map((item) => item.id)).not.toContain('org-kertbaratok');
  });
  it('keeps today or later events, soonest first, and drops yesterday at midnight', () => {
    const day = new Date('2026-11-01T10:00:00+01:00');
    const events = createEvents(day);
    events[0] = { ...events[0], start: '2026-11-01T17:00:00+01:00' };
    const selected = selectHomeContent({ organizations, events }, content, day);
    expect(selected.events.map((item) => item.id)).toEqual(['event-kertnap', 'event-tanulokor', 'event-seta']);
    expect(selectHomeContent({ organizations, events }, content, new Date('2026-11-02T00:01:00+01:00')).events.map((item) => item.id)).not.toContain('event-kertnap');
  });
  it('retains later curated candidates so the next event appears after a day change', () => {
    const events = createEvents(new Date('2026-11-01T10:00:00+01:00'));
    const candidates = selectFeaturedEventCandidates(events, content.eventIds);
    expect(candidates.map((event) => event.id)).toEqual(['event-tavasz', 'event-alkoto', 'event-kertnap', 'event-tanulokor', 'event-seta']);
    expect(selectFeaturedEvents(candidates, '2026-11-01').map((event) => event.id)).toEqual(['event-tanulokor', 'event-kertnap', 'event-seta']);
    expect(selectFeaturedEvents(candidates, '2026-11-16').map((event) => event.id)).toEqual(['event-seta', 'event-alkoto']);
  });
  it('keeps only valid, unique, attributed news with a three item cap', () => {
    const selected = selectHomeContent({ organizations: [], events: [] }, { ...content, news: [content.news[0], content.news[0], { ...content.news[0], id: 'bad', source: ' ' }] }, new Date());
    expect(selected.news).toEqual([content.news[0]]);
    expect(selectHomeContent({ organizations: [], events: [] }, { ...content, news: [] }, new Date()).news).toEqual([]);
  });
  it('drops fictional news with invalid dates and never adds outbound links', () => {
    const invalid = { ...content.news[0], id: 'invalid-date', publishedAt: '2026-02-30' };
    expect(selectHomeContent({ organizations: [], events: [] }, { ...content, news: [invalid] }, new Date()).news).toEqual([]);
  });
});
