import { expect, test } from '@playwright/test';
import { organizations } from '../src/catalog/organizations';

test('every seeded organization profile opens directly in a fresh session', async ({ browser }) => {
  for (const organization of organizations) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:4173/o/${organization.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: organization.name })).toBeVisible();
    await context.close();
  }
});

test('anonymous visitor can browse and directly open an organization profile', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Találj helyi közösségeket' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' }).click();
  await expect(page).toHaveURL(/\/o\/kisteleki-kertbarat-kor$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Elérhetőségek' })).toBeVisible();

  await page.goto('/o/kisteleki-kertbarat-kor');
  await expect(page.getByRole('heading', { level: 1, name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
});

test('missing optional mission and unknown paths have clear outcomes', async ({ page }) => {
  await page.goto('/o/baksi-egeszseg-kor');
  await expect(page.getByRole('heading', { level: 1, name: 'Baksi Egészség Kör' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Küldetésünk' })).toHaveCount(0);

  await page.goto('/o/nincs-ilyen-szervezet');
  await expect(page.getByRole('heading', { name: 'Ez az oldal nem található' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Vissza a kereséshez' })).toBeVisible();
});
