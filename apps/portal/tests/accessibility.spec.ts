import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('skip link moves keyboard focus to main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ugrás a tartalomra' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('sentence controls and result updates are usable from the keyboard', async ({ page }) => {
  await page.goto('/');
  const location = page.getByRole('combobox', { name: 'Hely' });
  await location.focus();
  await location.fill('Baks');
  await location.press('ArrowDown');
  await location.press('Enter');
  await expect(location).toHaveValue('Baks');
  await expect(page.getByRole('status').filter({ hasText: '1 találat' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Téma' }).fill('nincs ilyen');
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toBeVisible();
});

test('homepage and profiles have no automated WCAG accessibility violations', async ({ page }) => {
  for (const path of ['/', '/o/kisteleki-kertbarat-kor', '/e/kozossegi-kertnap']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
  }
});

test('search and profile content fit a 320 CSS-pixel viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const path of ['/', '/o/kisteleki-kertbarat-kor', '/e/kozossegi-kertnap']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow, `${path} must not scroll horizontally`).toBe(false);
  }
});
