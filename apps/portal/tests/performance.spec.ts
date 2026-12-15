import { expect, test } from '@playwright/test';
import { organizations } from '../src/catalog/organizations';
import { createEvents, fixtureReferenceIso } from '../src/catalog/events';
import { filterEvents, filterOrganizations } from '../src/search/filterCatalog';

test('local search timing with 100 organizations and 100 events', () => {
  const now = new Date(fixtureReferenceIso);
  const organizationSample = Array.from({ length: 100 }, (_, index) => ({
    ...organizations[index % organizations.length],
    id: `timing-org-${index}`,
    slug: `timing-org-${index}`,
  }));
  const futureEvents = createEvents(now).filter((event) => new Date(event.start) >= now);
  const eventSample = Array.from({ length: 100 }, (_, index) => ({
    ...futureEvents[index % futureEvents.length],
    id: `timing-event-${index}`,
    slug: `timing-event-${index}`,
  }));
  const criteria = { topic: 'közösség', locationId: null };
  const measure = (run: () => number) => {
    const times: number[] = [];
    for (let index = 0; index < 50; index += 1) {
      const start = performance.now();
      expect(run()).toBeGreaterThan(0);
      times.push(performance.now() - start);
    }
    times.sort((left, right) => left - right);
    return { medianMs: times[24], p95Ms: times[47] };
  };

  const organizationTiming = measure(() => filterOrganizations(organizationSample, criteria).length);
  const eventTiming = measure(() => filterEvents(eventSample, criteria, now).length);
  console.log(`Local in-process filter timing, 100 records/type, 50 runs each: organizations median ${organizationTiming.medianMs.toFixed(2)} ms, p95 ${organizationTiming.p95Ms.toFixed(2)} ms; events median ${eventTiming.medianMs.toFixed(2)} ms, p95 ${eventTiming.p95Ms.toFixed(2)} ms`);
});

test('complete browser search interaction and raw profile HTML are local-only evidence', async ({ page, request }) => {
  const profile = await request.get('/o/kisteleki-kertbarat-kor');
  const html = await profile.text();
  expect(html).toContain('Közös kertek és természetközeli programok');
  expect(html).not.toContain('client="load"');
  await page.goto('/search');
  const start = Date.now();
  await page.getByRole('combobox', { name: 'Téma' }).fill('kertbarát');
  await expect(page.locator('.results-section').getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  const elapsed = Date.now() - start;
  expect(elapsed).toBeLessThan(3000);
  console.log(`Local complete browser search interaction: ${elapsed} ms`);
});
