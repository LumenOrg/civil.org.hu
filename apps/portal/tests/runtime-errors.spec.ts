import { expect, test } from '@playwright/test';
import { fixtureReferenceIso } from '../src/catalog/events';

test('public journeys hydrate without browser exceptions or console errors', async ({ page }) => {
  await page.clock.install({ time: new Date(fixtureReferenceIso) });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`page: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Találj helyi közösségeket' })).toBeVisible();
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Keresési találatok' })).toBeVisible();
  await page.goto('/o/kisteleki-kertbarat-kor');
  await expect(page.getByRole('heading', { level: 1, name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await page.goto('/e/kozossegi-kertnap');
  await expect(page.getByRole('heading', { level: 1, name: 'Közösségi kertnap' })).toBeVisible();
  await page.locator('add-to-calendar-button').getByRole('button', { name: 'Hozzáadás a naptárhoz' }).click();
  await expect(page.getByRole('menuitem', { name: 'Google' })).toBeVisible();

  expect(errors).toEqual([]);
});
