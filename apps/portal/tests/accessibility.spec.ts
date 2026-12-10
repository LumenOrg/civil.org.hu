import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('skip link, brand, and native navigation work with a keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Civil Portál – kezdőlap' })).toBeVisible();
  await expect(page.locator('.site-brand svg')).toHaveAttribute('aria-hidden', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ugrás a tartalomra' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Keresési találatok' })).toBeVisible();
  await expect(page).toHaveTitle('Keresési találatok – Civil Portál');
  const topic = page.getByRole('combobox', { name: 'Téma' });
  await topic.fill('kertbarát');
  await expect(topic).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: '1 találat' })).toBeVisible();
  await page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
});

test('shared search card and hub fit 320 CSS pixels with visible focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const path of ['/', '/search', '/o/kisteleki-kertbarat-kor', '/e/kozossegi-kertnap', '/nincs-ilyen']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), path).toBe(true);
  }
  await page.goto('/search');
  const button = page.getByRole('button', { name: 'Találatok megtekintése' });
  await button.focus();
  await expect(button).toHaveCSS('outline-style', 'solid');
});

test('hub, search, and profiles pass automated accessibility audit', async ({ page }) => {
  for (const path of ['/', '/search', '/o/kisteleki-kertbarat-kor', '/e/kozossegi-kertnap', '/nincs-ilyen']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations, path).toEqual([]);
  }
});
