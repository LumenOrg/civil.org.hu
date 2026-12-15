import { expect, test, type APIRequestContext } from '@playwright/test';
import { fixtureReferenceIso } from '../src/catalog/events';

const slug = 'kozossegi-kertnap';
const path = `/e/${slug}`;
const probe = `/api/__isr-probe?entityId=${slug}`;
const authorization = { Authorization: 'Bearer local-playwright-isr-probe' };

async function counts(request: APIRequestContext): Promise<{ loads: number; renders: number }> {
  const response = await request.get(probe, { headers: authorization });
  expect(response.status()).toBe(200);
  return response.json();
}

test('event ISR generates on demand and reuses HTML and navigation data', async ({ request, page }) => {
  expect((await request.get(probe)).status()).toBe(404);
  expect((await request.post(probe, { headers: authorization })).status()).toBe(200);

  const cold = await request.get(path);
  expect(cold.status()).toBe(200);
  const html = await cold.text();
  expect(html).toContain('Közösségi kertnap');
  expect(html).toMatch(/<title\b[^>]*>Közösségi kertnap – Civil Portál<\/title>/);
  expect(html).toContain('og:description');
  expect(html).toContain('noindex, nofollow');
  expect(await counts(request)).toEqual({ loads: 1, renders: 1 });

  const fresh = await request.get(path);
  expect(fresh.status()).toBe(200);
  expect(await fresh.text()).toBe(html);
  expect(await counts(request)).toEqual({ loads: 1, renders: 1 });

  const serializedData = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
  if (!serializedData) throw new Error('Expected Pages Router navigation data');
  const nextData = JSON.parse(serializedData);
  const navigation = await request.get(`/_next/data/${nextData.buildId}/e/${slug}.json`);
  expect(navigation.status()).toBe(200);
  const navigationData = await navigation.json();
  expect(navigationData.pageProps.event.name).toBe('Közösségi kertnap');
  expect(navigationData.pageProps.event.start).toBe(nextData.props.pageProps.event.start);
  expect(navigationData.pageProps.referenceDay).toBe(nextData.props.pageProps.referenceDay);
  expect(await counts(request)).toEqual({ loads: 1, renders: 1 });

  const pageErrors: Error[] = [];
  await page.clock.install({ time: new Date(fixtureReferenceIso) });
  page.on('pageerror', (error) => pageErrors.push(error));
  await page.goto('/');
  await page.getByRole('link', { name: 'Közösségi kertnap' }).first().click();
  await expect(page).toHaveURL(path);
  await expect(page.getByRole('heading', { level: 1, name: 'Közösségi kertnap' })).toBeVisible();
  expect(pageErrors).toEqual([]);

  const missing = await request.get('/e/nincs-ilyen-esemeny');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('Az oldal nem található');
});
