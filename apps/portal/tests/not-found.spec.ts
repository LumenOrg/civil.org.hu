import { expect, test } from '@playwright/test';

const missingPaths = [
  '/nincs-ilyen-utvonal',
  '/nincs-ilyen-utvonal/alat',
  '/o/nincs-ilyen-szervezet',
  '/e/nincs-ilyen-esemeny',
];

test('unknown routes and entity slugs return the shared 404 page on direct requests', async ({ browser, request }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  for (const path of missingPaths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(new URL(response.url()).pathname, path).toBe(path);
    const html = await response.text();
    expect(html, path).toMatch(/<title\b[^>]*>Az oldal nem található – Civil Portál<\/title>/);
    expect(html, path).toContain('noindex, nofollow');
    expect(html, path).toContain('Az oldal nem található');

    const navigation = await page.goto(path);
    expect(navigation?.status(), path).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Az oldal nem található' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Vissza a Civil Portál kezdőlapjára' })).toHaveAttribute('href', '/');
  }

  await page.getByRole('link', { name: 'Vissza a Civil Portál kezdőlapjára' }).click();
  await expect(page).toHaveURL('/');
  await context.close();
});
