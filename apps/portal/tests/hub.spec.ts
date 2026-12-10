import { expect, test } from '@playwright/test';
import { organizations } from '../src/catalog/organizations';
import { events } from '../src/catalog/events';
import { selectHomeContent } from '../src/catalog/selectHomeContent';

test('hub keeps section order, attributed examples, complete browse links, and noindex', async ({ page, request }) => {
  const response = await request.get('/');
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('noindex, nofollow');
  for (const item of organizations) expect(html).toContain(`/o/${item.slug}`);
  for (const item of events) expect(html).toContain(`/e/${item.slug}`);
  await page.goto('/');
  expect((await page.getByRole('heading', { level: 2 }).allTextContents()).slice(0, 5)).toEqual([
    'Keress a közösségek között', 'Kiemelt szervezetek', 'Közelgő kiemelt események',
    'Civil hírek és pályázatok', 'Minden bemutató profil',
  ]);
  await expect(page.locator('.results-section')).toHaveCount(0);
  await expect(page.locator('.news-card').first()).toContainText('Kitalált példa');
  await expect(page.locator('.news-card').first()).toContainText('Forrás: Civil Portál');
  await expect(page.locator('.news-card a')).toHaveCount(0);
  await expect(page.locator('.static-grid .result-card a[href^="/o/"]').first()).toBeVisible();
});

test('empty curated sections resolve honestly in the pure selection boundary', () => {
  expect(selectHomeContent({ organizations: [], events: [] }, { organizationIds: ['missing'], eventIds: ['missing'], news: [] }, new Date()))
    .toEqual({ organizations: [], events: [], news: [] });
});
