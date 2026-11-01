import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('skip link moves keyboard focus to main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ugrás a tartalomra' })).toBeFocused();
  const skipBounds = await page.getByRole('link', { name: 'Ugrás a tartalomra' }).boundingBox();
  if (!skipBounds) throw new Error('The focused skip link has no visible bounds');
  expect(skipBounds.y + skipBounds.height).toBeGreaterThan(0);
  expect(skipBounds.x + skipBounds.width).toBeGreaterThan(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('sentence keeps a logical reading order and wraps with every criterion', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 46.472, longitude: 19.979 });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  const sentence = page.locator('.search-sentence');
  await expect(sentence).toContainText('Keress');
  await expect(sentence).toContainText('ebben a témában:');
  await expect(sentence).toContainText(', ezen a helyen:');
  const orderedText = await sentence.locator(':scope > .sentence-word').allTextContents();
  expect(orderedText).toEqual(['Keress', 'ebben a témában:', ', ezen a helyen:', '.']);
  const topic = page.getByRole('combobox', { name: 'Téma' });
  await expect(topic).toHaveAttribute('placeholder', 'bármilyen téma');
  await topic.fill('Környezet');
  await page.getByRole('option', { name: 'Környezet és természet' }).click();
  await expect(topic).toHaveValue('Környezet és természet');
  await topic.fill('egyedi téma');
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  const location = page.getByRole('combobox', { name: 'Hely' });
  await location.fill('Kistelek');
  await page.getByRole('option', { name: 'Kistelek' }).click();
  await expect(topic).toHaveValue('egyedi téma');
  await expect(location).toHaveValue('Kistelek');
  await location.fill('A közelemben');
  await page.getByRole('option', { name: 'A közelemben' }).click();
  await expect(location).toHaveValue('A közelemben');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('route changes announce context through title and main focus', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Civil Portál – Közösségek keresése');
  await page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' }).click();
  await expect(page.locator('#main')).toBeFocused();
  await expect(page).toHaveTitle('Kisteleki Kertbarát Kör – Civil Portál');
  await page.getByRole('link', { name: 'Tavaszi közösségi nap' }).click();
  await expect(page.locator('#main')).toBeFocused();
  await expect(page).toHaveTitle('Tavaszi közösségi nap – Civil Portál');
  await page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' }).click();
  await expect(page.locator('#main')).toBeFocused();
  await page.getByRole('link', { name: 'Vissza a kereséshez' }).click();
  await expect(page.locator('#main')).toBeFocused();
  await expect(page).toHaveTitle('Civil Portál – Közösségek keresése');
  for (const [path, title] of [
    ['/o/kisteleki-kertbarat-kor', 'Kisteleki Kertbarát Kör – Civil Portál'],
    ['/e/kozossegi-kertnap', 'Közösségi kertnap – Civil Portál'],
    ['/nincs-ilyen', 'Oldal nem található – Civil Portál'],
    ['/o/nincs-ilyen', 'Oldal nem található – Civil Portál'],
  ]) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
  }
  await page.getByRole('link', { name: 'Vissza a kereséshez' }).click();
  await expect(page.locator('#main')).toBeFocused();
});

test('primary search button uses the Carbon green theme and visible focus', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Találatok megtekintése' });
  await expect(button).toHaveCSS('background-color', 'rgb(23, 107, 77)');
  await expect(button).toHaveCSS('color', 'rgb(255, 255, 255)');
  const contrast = await button.evaluate((element) => {
    const channels = (color: string) => color.match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number) ?? [];
    const luminance = (color: string) => {
      const [red, green, blue] = channels(color).map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return red * 0.2126 + green * 0.7152 + blue * 0.0722;
    };
    const style = getComputedStyle(element);
    const foreground = luminance(style.color);
    const background = luminance(style.backgroundColor);
    return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
  await button.hover();
  await expect(button).toHaveCSS('background-color', 'rgb(16, 88, 63)');
  await button.focus();
  await expect(button).toHaveCSS('outline-style', 'solid');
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
