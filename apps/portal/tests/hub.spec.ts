import { expect, test } from '@playwright/test';

test('hub orders useful sections, links profiles, and keeps search results off home', async ({ page }) => {
  await page.goto('/');
  const headings = await page.getByRole('heading', { level: 2 }).allTextContents();
  expect(headings.slice(0, 4)).toEqual([
    'Keress a közösségek között', 'Kiemelt szervezetek',
    'Közelgő kiemelt események', 'Civil hírek és pályázatok',
  ]);
  await expect(page.locator('.results-section')).toHaveCount(0);
  await expect(page.getByText('Kitalált példa', { exact: false }).first()).toBeVisible();
  const news = page.locator('.news-card').first();
  await expect(news).toContainText('Forrás: Civil Portál');
  await expect(news.locator('a')).toHaveCount(0);
  await page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' }).click();
  await expect(page).toHaveURL(/\/o\/kisteleki-kertbarat-kor$/);
  await page.goto('/');
  await page.getByRole('link', { name: 'Közösségi kertnap' }).click();
  await expect(page).toHaveURL(/\/e\/kozossegi-kertnap$/);
});

test('empty public catalog has truthful sections while search remains', async ({ page }) => {
  await page.route('**/src/catalog/organizations.ts*', async (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: 'export const organizations = [];' }));
  await page.route('**/src/catalog/events.ts*', async (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: 'export const events = [];' }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Most nincs kiemelt szervezet' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Most nincs közelgő kiemelt esemény' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Találatok megtekintése' })).toBeVisible();
});

test('expired featured event and absent editorial news have honest empty states', async ({ page }) => {
  await page.route('**/src/catalog/events.ts*', async (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: `export const events = [{ id: 'event-kertnap', slug: 'kozossegi-kertnap', name: 'Közösségi kertnap', topicIds: ['community'], start: '2020-01-01T17:00:00+01:00', locationId: 'hu-cs-kistelek', online: false, organizerId: 'org-kertbaratok' }];` }));
  await page.route('**/src/catalog/homeContent.ts*', async (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: `export const homeContent = { organizationIds: ['org-kertbaratok'], eventIds: ['event-kertnap'], news: [] };` }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Most nincs közelgő kiemelt esemény' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Most nincs hír vagy pályázati bejegyzés' })).toBeVisible();
});

test('failed public catalog offers retry rather than an empty claim', async ({ page }) => {
  await page.route('**/src/catalog/organizations.ts*', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Nem sikerült betölteni a szervezeteket' })).toBeVisible();
  await page.unrouteAll();
  await page.getByRole('button', { name: 'Szervezetek betöltése újra' }).click();
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
});
