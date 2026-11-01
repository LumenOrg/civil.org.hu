import { expect, test } from '@playwright/test';

test('sentence search preserves choices and finds organizations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Keress a közösségek között' })).toBeVisible();
  await expect(page.getByText('A közelemben', { exact: true })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Téma' }).fill('kertbarát');
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Baksi Egészség Kör' })).toHaveCount(0);
  await expect(page.getByText('Fizetett kiemelés nincs.', { exact: false })).toBeVisible();

  await page.getByRole('combobox', { name: 'Hely' }).fill('Kistelek');
  await page.getByRole('option', { name: 'Kistelek' }).click();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kertbarát');
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();

  await page.getByRole('combobox', { name: 'Téma' }).fill('');
  await page.getByRole('combobox', { name: 'Hely' }).fill('Budapest, XI.');
  await page.getByRole('option', { name: 'Budapest, XI. kerület' }).click();
  await expect(page.getByRole('link', { name: 'Híd Akadálymentes Közösség' })).toBeVisible();
});

test('topic suggestion and unsupported location text have clear behavior', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Téma' }).fill('Környezet');
  await page.getByRole('option', { name: 'Környezet és természet' }).click();
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Baksi Egészség Kör' })).toHaveCount(0);

  await page.getByRole('combobox', { name: 'Hely' }).fill('Nincs ilyen hely');
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page.getByText('Válassz helyet a listából.')).toBeVisible();
});

test('search shows no matches separately from catalog failure', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Téma' }).fill('teljesen ismeretlen');
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toBeVisible();
  await expect(page.getByText('Próbálj másik témát')).toBeVisible();
});

test('clearing a free-text topic updates the visible ComboBox and results', async ({ page }) => {
  await page.goto('/');
  const topic = page.getByRole('combobox', { name: 'Téma' });
  await topic.fill('teljesen ismeretlen');
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toBeVisible();
  await page.getByRole('button', { name: 'Téma törlése' }).click();
  await expect(topic).toHaveValue('');
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
});

test('empty organization catalog has its own state', async ({ page }) => {
  await page.route('**/src/catalog/organizations.ts*', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/javascript', body: 'export const organizations = [];' });
  });
  await page.route('**/src/catalog/events.ts*', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/javascript', body: 'export const events = [];' });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Még nincsenek szervezetek' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toHaveCount(0);
});

test('catalog loading failure offers retry and preserves search criteria', async ({ page }) => {
  await page.route('**/src/catalog/organizations.ts*', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Nem sikerült betölteni az eredményeket' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Téma' }).fill('kertbarát');
  await expect(page.getByRole('button', { name: 'Újrapróbálom' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Újrapróbálom' })).toHaveCSS('background-color', 'rgb(23, 107, 77)');
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kertbarát');
  await page.unroute('**/src/catalog/organizations.ts*');
  await page.getByRole('button', { name: 'Újrapróbálom' }).click();
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
});
