import { expect, test } from '@playwright/test';
import { fixtureReferenceIso } from '../src/catalog/events';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date(fixtureReferenceIso) });
});

test('home submits by button and Enter; results refine without moving focus', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.results-section')).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Téma' }).fill('kertbarát');
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page).toHaveURL(/\/search\?topic=kertbar%C3%A1t$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Keresési találatok' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kertbarát');
  await expect(page.locator('.results-section').getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  const topic = page.getByRole('combobox', { name: 'Téma' });
  await topic.fill('nincs ilyen');
  await expect(topic).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toBeVisible();
  await page.getByRole('button', { name: 'Téma törlése' }).click();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('');
  await expect(page.locator('.results-section').getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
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
  const initialHistoryLength = await page.evaluate(() => history.length);
  const type = page.getByRole('combobox', { name: 'Mit keresel?' });
  await type.selectOption('events');
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Hely' }).fill('Szeged');
  await page.getByRole('option', { name: 'Szeged' }).click();
  await expect(page).toHaveURL(/place=hu-cs-szeged/);
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toBeVisible();
  await expect(type).toHaveValue('events');
  expect(await page.evaluate(() => history.length)).toBe(initialHistoryLength);
});

test('invalid typed place blocks home navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Hely' }).fill('Nincs ilyen hely');
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page.getByText('Válassz helyet a listából.')).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test('search page is noindex, exposes profile links, and has a no-JavaScript browse fallback', async ({ page, browser, request }) => {
  const response = await request.get('/search?topic=kert');
  expect(await response.text()).toContain('noindex, nofollow');
  await page.goto('/search?topic=kert');
  await expect(page.locator('.results-section').getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toHaveAttribute('href', '/o/kisteleki-kertbarat-kor');
  const noJsContext = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJsContext.newPage();
  await noJsPage.goto('/search?topic=kert');
  await expect(noJsPage.getByRole('link', { name: 'Böngészd az összes bemutató profilt keresés nélkül' })).toHaveAttribute('href', '/#browse-heading');
  await noJsContext.close();
});
