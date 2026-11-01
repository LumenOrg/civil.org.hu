import { expect, test } from '@playwright/test';

test('home submits by button and Enter; results refine without moving focus', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.results-section')).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Téma' }).fill('kertbarát');
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page).toHaveURL(/\/search\?topic=kertbar%C3%A1t$/);
  await expect(page.locator('#main')).toBeFocused();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kertbarát');
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  const topic = page.getByRole('combobox', { name: 'Téma' });
  await topic.fill('nincs ilyen');
  await expect(topic).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toBeVisible();
  await page.getByRole('button', { name: 'Téma törlése' }).click();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('');
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Téma' }).fill('kertbarát');
  await page.getByRole('combobox', { name: 'Téma' }).press('Enter');
  await expect(page).toHaveURL(/\/search\?topic=kertbar%C3%A1t$/);
});

test('direct query, refresh, correction and Back keep visible criteria aligned', async ({ page }) => {
  await page.goto('/search?type=events&topic=kert&place=hu-cs-kistelek');
  await expect(page.getByRole('combobox', { name: 'Mit keresel?' })).toHaveValue('events');
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kert');
  await expect(page.getByRole('combobox', { name: 'Hely' })).toHaveValue('Kistelek');
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kert');
  await page.goto('/search?type=invalid&place=unknown&topic=%20kert%20');
  await expect(page.getByText('A keresési cím egyik beállítását javítottuk')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Mit keresel?' })).toHaveValue('organizations');
  await expect(page.getByRole('combobox', { name: 'Hely' })).toHaveValue('Bárhol');
  await page.goBack();
  await expect(page.getByRole('combobox', { name: 'Mit keresel?' })).toHaveValue('events');
});

test('results page changes type and place live without another submit', async ({ page }) => {
  await page.goto('/search?topic=kert');
  const type = page.getByRole('combobox', { name: 'Mit keresel?' });
  await type.selectOption('events');
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Hely' }).fill('Szeged');
  await page.getByRole('option', { name: 'Szeged' }).click();
  await expect(page).toHaveURL(/place=hu-cs-szeged/);
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toBeVisible();
  await expect(type).toHaveValue('events');
});

test('invalid typed place blocks home navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Hely' }).fill('Nincs ilyen hely');
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page.getByText('Válassz helyet a listából.')).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test('empty and failure states preserve search criteria', async ({ page }) => {
  await page.route('**/src/catalog/organizations.ts*', async (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: 'export const organizations = [];' }));
  await page.route('**/src/catalog/events.ts*', async (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: 'export const events = [];' }));
  await page.goto('/search?topic=kert');
  await expect(page.getByRole('heading', { name: 'Még nincsenek szervezetek' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kert');
  await page.unrouteAll();
  await page.route('**/src/catalog/organizations.ts*', (route) => route.abort());
  await page.goto('/search?topic=kert');
  await expect(page.getByRole('heading', { name: 'Nem sikerült betölteni az eredményeket' })).toBeVisible();
  await page.unrouteAll();
  await page.getByRole('button', { name: 'Találatok betöltése újra' }).click();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kert');
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
});
