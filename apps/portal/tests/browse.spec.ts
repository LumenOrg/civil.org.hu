import { expect, test } from '@playwright/test';
import { organizations } from '../src/catalog/organizations';

test('every organization profile is direct HTML and works without JavaScript', async ({ browser, request }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const organization of organizations) {
    const path = `/o/${organization.slug}`;
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html).toContain(organization.name);
    expect(html).toContain(organization.summary);
    expect(html).toContain(`${organization.name} – Civil Portál</title>`);
    expect(html).toContain('noindex, nofollow');
    expect(html).toContain('og:description');
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: organization.name })).toBeVisible();
  }
  await context.close();
});

test('unknown organization and path return 404 with recovery', async ({ request }) => {
  for (const path of ['/o/nincs-ilyen-szervezet', '/nincs-ilyen-utvonal']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.text()).toContain('Vissza a Civil Portál kezdőlapjára');
  }
});

test('organization archive keeps hosted and co-hosted links once', async ({ page }) => {
  await page.goto('/o/kisteleki-kertbarat-kor');
  await expect(page.getByRole('heading', { name: 'Korábbi események' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tavaszi közösségi nap' })).toHaveCount(1);
  await page.goto('/o/nyitott-tanulas-muhely');
  await expect(page.getByText('Társszervező', { exact: false })).toBeVisible();
  await page.goto('/o/angyalfoldi-kulturter');
  await expect(page.getByText('Ehhez a szervezethez még nincs közzétett esemény.')).toBeVisible();
});

test('home browse links open profiles with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('.public-browse').getByRole('link', { name: 'Baksi Egészség Kör' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Baksi Egészség Kör' })).toBeVisible();
  await page.goto('/');
  await page.locator('.public-browse').getByRole('link', { name: 'Tavaszi közösségi nap' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tavaszi közösségi nap' })).toBeVisible();
  await context.close();
});
