import { expect, test, type APIRequestContext } from '@playwright/test';

const slug = 'angyalfoldi-kulturter';
const path = `/o/${slug}`;
const probe = '/api/__isr-probe?organizationId=org-kulturter';
const authorization = { Authorization: 'Bearer local-playwright-isr-probe' };

async function counts(request: APIRequestContext): Promise<{ loads: number; renders: number }> {
  const response = await request.get(probe, { headers: authorization });
  expect(response.status()).toBe(200);
  return response.json();
}

test('organization ISR generates once, reuses, regenerates, and serves navigation data', async ({ request, page }) => {
  expect((await request.get(probe)).status()).toBe(404);
  expect((await request.post(probe, { headers: authorization })).status()).toBe(200);

  const cold = await request.get(path);
  expect(cold.status()).toBe(200);
  const html = await cold.text();
  expect(html).toContain('Angyalföldi Kultúrtér');
  expect(html).toMatch(/<title\b[^>]*>Angyalföldi Kultúrtér – Civil Portál<\/title>/);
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
  const navigation = await request.get(`/_next/data/${nextData.buildId}/o/${slug}.json`);
  expect(navigation.status()).toBe(200);
  const navigationData = await navigation.json();
  expect(navigationData.pageProps.organization.name).toBe('Angyalföldi Kultúrtér');
  expect(navigationData.pageProps.referenceDay).toBe(nextData.props.pageProps.referenceDay);
  expect(await counts(request)).toEqual({ loads: 1, renders: 1 });

  await expect.poll(async () => {
    await request.get(path);
    return counts(request);
  }, { timeout: 15_000, intervals: [2_100, 300, 500] }).toEqual({ loads: 2, renders: 2 });
  const regenerated = await request.get(path);
  expect(regenerated.status()).toBe(200);
  expect(await regenerated.text()).toContain('Angyalföldi Kultúrtér');
  expect(await counts(request)).toEqual({ loads: 2, renders: 2 });

  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));
  await page.goto('/');
  await page.getByRole('link', { name: 'Angyalföldi Kultúrtér' }).click();
  await expect(page).toHaveURL(path);
  await expect(page.getByRole('heading', { level: 1, name: 'Angyalföldi Kultúrtér' })).toBeVisible();
  expect(pageErrors).toEqual([]);

  const missing = await request.get('/o/nincs-ilyen-szervezet');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('Az oldal nem található');
});
