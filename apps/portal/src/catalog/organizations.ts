import type { Organization } from '../domain/organization';

export const organizations: Organization[] = [
  {
    id: 'org-kertbaratok', slug: 'kisteleki-kertbarat-kor', name: 'Kisteleki Kertbarát Kör',
    summary: 'Közös kertek és természetközeli programok Kisteleken.',
    mission: 'Találkozási lehetőséget adunk azoknak, akik szívesen tanulnak és dolgoznak együtt a helyi zöldterületekért.',
    activityAreaIds: ['environment', 'community'], locationId: 'hu-cs-kistelek',
    contact: [{ type: 'email', value: 'kertbaratok@example.org' }],
  },
  {
    id: 'org-tanulas', slug: 'nyitott-tanulas-muhely', name: 'Nyitott Tanulás Műhely',
    summary: 'Játékos tanulási alkalmak gyerekeknek és családoknak.',
    mission: 'A közös felfedezésen keresztül tesszük elérhetőbbé a digitális és mindennapi készségeket.',
    activityAreaIds: ['education', 'accessibility'], locationId: 'hu-cs-kistelek',
    contact: [{ type: 'website', value: 'https://example.org/nyitott-tanulas' }],
  },
  {
    id: 'org-egeszseg', slug: 'baksi-egeszseg-kor', name: 'Baksi Egészség Kör',
    summary: 'Beszélgetések és közös mozgás a mindennapi jóllétért.',
    activityAreaIds: ['health', 'community'], locationId: 'hu-cs-baks',
    contact: [{ type: 'email', value: 'baks@example.org' }],
  },
  {
    id: 'org-muhelyhaz', slug: 'szegedi-muhelyhaz', name: 'Szegedi Műhelyház',
    summary: 'Nyitott alkotóműhely és kulturális találkozóhely.',
    mission: 'Helyet és eszközöket adunk a közös alkotáshoz.',
    activityAreaIds: ['culture', 'community'], locationId: 'hu-cs-szeged',
    contact: [{ type: 'website', value: 'https://example.org/muhelyhaz' }],
  },
  {
    id: 'org-hid', slug: 'hid-akadalymentes-kozosseg', name: 'Híd Akadálymentes Közösség',
    summary: 'Közös programok és gyakorlati ötletek egy hozzáférhetőbb városért.',
    mission: 'Olyan közösségi alkalmakat szervezünk, ahol mindenki részt vehet.',
    activityAreaIds: ['accessibility', 'community'], locationId: 'hu-bp-11',
    contact: [{ type: 'email', value: 'hid@example.org' }],
  },
  {
    id: 'org-kulturter', slug: 'angyalfoldi-kulturter', name: 'Angyalföldi Kultúrtér',
    summary: 'Helyi művészeti és közösségi kezdeményezések találkozóhelye.',
    activityAreaIds: ['culture'], locationId: 'hu-bp-13',
    contact: [{ type: 'website', value: 'https://example.org/kulturter' }],
  },
];
