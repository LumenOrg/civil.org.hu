import { expect, test } from '@playwright/test';

test('calendar export is hidden for past events and shown for future events', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T12:00:00.000Z') });
  await page.goto('/e/tavaszi-kozossegi-nap');
  await expect(page.locator('add-to-calendar-button')).toHaveCount(0);

  await page.goto('/e/kozossegi-kertnap');
  await expect(page.locator('add-to-calendar-button')).toBeVisible();
});

test('calendar export remains available after a timed event starts today', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-24T20:00:00.000Z') });
  await page.goto('/e/kozossegi-kertnap');
  await expect(page.locator('add-to-calendar-button')).toBeVisible();
});

test('calendar export disappears at Hungarian midnight without a reload', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-20T22:59:30.000Z') });
  await page.goto('/e/kozossegi-kert-fesztival');
  const control = page.locator('add-to-calendar-button');
  await expect(control).toBeVisible();

  await page.clock.fastForward(30_100);
  await expect(control).toHaveCount(0);
});
