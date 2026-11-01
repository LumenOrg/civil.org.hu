export interface NewsItem {
  id: string;
  kind: 'news' | 'grant';
  title: string;
  source: string;
  publishedAt: string;
  summary: string;
}

export interface HomeContent {
  organizationIds: string[];
  eventIds: string[];
  news: NewsItem[];
}

// Fictional editorial examples. Replace these only with reviewed public content.
export const homeContent: HomeContent = {
  organizationIds: ['org-kertbaratok', 'org-tanulas', 'org-hid'],
  eventIds: ['event-kertnap', 'event-tanulokor', 'event-seta'],
  news: [
    {
      id: 'example-community-news', kind: 'news',
      title: 'Példa: közösségi kezdeményezések a környéken',
      source: 'Civil Portál – kitalált bemutató', publishedAt: '2026-10-20',
      summary: 'Ez a bemutató hír azt mutatja meg, hogyan jelenhetnek meg később ellenőrzött civil hírek a portálon.',
    },
    {
      id: 'example-grant-news', kind: 'grant',
      title: 'Példa: civil pályázati figyelő',
      source: 'Civil Portál – kitalált bemutató', publishedAt: '2026-10-18',
      summary: 'Ez a kitalált példa a támogatási hírek helyét jelzi. Nem valódi, nyitott pályázat.',
    },
  ],
};
