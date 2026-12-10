import type { Event } from '../domain/event';

// Fictional dates move with the local demo so at least one upcoming example stays visible.
function startInDays(days: number, referenceDate: Date): string {
  const date = new Date(referenceDate.getTime() + days * 86_400_000);
  date.setUTCHours(17, 0, 0, 0);
  return date.toISOString();
}

export function createEvents(referenceDate: Date): Event[] {
  const start = (days: number) => startInDays(days, referenceDate);
  return [
    {
      id: 'event-kertnap', slug: 'kozossegi-kertnap', name: 'Közösségi kertnap',
      description: 'Közös ültetés és beszélgetés a helyi kertekben.',
      topicIds: ['environment', 'community'], start: start(14),
      locationId: 'hu-cs-kistelek', online: false, organizerId: 'org-kertbaratok',
      coHostIds: ['org-tanulas'],
    },
    {
      id: 'event-tanulokor', slug: 'online-tanulokor', name: 'Online tanulókör',
      description: 'Közös beszélgetés a digitális tanulásról.',
      topicIds: ['education', 'accessibility'], start: start(10),
      online: true, organizerId: 'org-tanulas',
    },
    {
      id: 'event-alkoto', slug: 'szegedi-alkoto-delutan', name: 'Szegedi alkotódélután',
      topicIds: ['culture', 'community'], start: start(24),
      locationId: 'hu-cs-szeged', online: false, organizerId: 'org-muhelyhaz',
      contributorIds: ['org-tanulas'],
    },
    {
      id: 'event-seta', slug: 'budai-kozossegi-seta', name: 'Budai közösségi séta',
      topicIds: ['community', 'accessibility'], start: start(18),
      locationId: 'hu-bp-11', online: false, organizerId: 'org-hid',
    },
    {
      id: 'event-egeszseg', slug: 'baksi-egeszseg-talalkozo', name: 'Baksi egészségtalálkozó',
      topicIds: ['health'], start: start(21),
      locationId: 'hu-cs-baks', online: false, organizerId: 'org-egeszseg',
    },
    {
      id: 'event-tavasz', slug: 'tavaszi-kozossegi-nap', name: 'Tavaszi közösségi nap',
      description: 'Korábbi közösségi alkalom a kertben.',
      topicIds: ['environment', 'community'], start: start(-50),
      locationId: 'hu-cs-kistelek', online: false, organizerId: 'org-kertbaratok',
      coHostIds: ['org-hid'],
    },
  ];
}

// Astro sets this once per build so static HTML and the browser import share a date seed.
export const fixtureReferenceIso = import.meta.env?.PUBLIC_FIXTURE_REFERENCE_ISO ?? new Date().toISOString();
export const events: Event[] = createEvents(new Date(fixtureReferenceIso));
