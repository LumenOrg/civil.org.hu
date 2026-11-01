import { expect, test } from '@playwright/test';
import { organizations } from '../src/catalog/organizations';

test('every seeded organization profile opens directly', async ({ page }) => {
  for (const organization of organizations) {
    await page.goto(`/o/${organization.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: organization.name })).toBeVisible();
  }
});

test('anonymous browsing is independent of featured selection', async ({ page }) => {
  await page.goto('/search');
  await expect(page.getByRole('link', { name: 'Baksi Egészség Kör' })).toBeVisible();
  await page.getByRole('link', { name: 'Baksi Egészség Kör' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Baksi Egészség Kör' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Küldetésünk' })).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/search$/);
  await page.goto('/o/nincs-ilyen-szervezet');
  await expect(page.getByRole('heading', { name: 'Ez az oldal nem található' })).toBeVisible();
});
