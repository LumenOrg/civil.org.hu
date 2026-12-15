import { expect, test } from '@playwright/test';
import { fixtureReferenceIso } from '../src/catalog/events';

test('search shell is query independent and keeps client-side search', async ({ request, page }) => {
  const first = await request.get('/search?type=events');
  const equivalent = await request.get('/search?type=organizations&topic=kert');
  expect(first.status()).toBe(200);
  expect(equivalent.status()).toBe(200);
  expect(await equivalent.text()).toBe(await first.text());
  if (process.env.PORTAL_PREVIEW === 'worker') {
    expect(['MISS', 'HIT']).toContain(first.headers()['x-vinext-cache']);
    expect(equivalent.headers()['x-vinext-cache']).toBe('HIT');
  }
  await page.clock.install({ time: new Date(fixtureReferenceIso) });
  await page.goto('/search?type=events&topic=kert');
  await expect(page.getByRole('combobox', { name: 'Mit keresel?' })).toHaveValue('events');
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
});

test('native 404 and versioned static asset use their established paths', async ({ request }) => {
  for (const path of ['/404', '/nincs-ilyen-utvonal', '/nincs-ilyen-utvonal/alat']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.text(), path).toContain('Az oldal nem található');
  }

  const home = await request.get('/');
  expect(home.status()).toBe(200);
  const assetPath = (await home.text()).match(/(?:src|href)="(\/_next\/static\/[^\"]+)"/)?.[1];
  if (!assetPath) throw new Error('Expected a versioned Next static asset in the home HTML');
  const asset = await request.get(assetPath);
  expect(asset.status()).toBe(200);
  expect((await asset.body()).byteLength).toBeGreaterThan(0);
});
