import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('calendar export works by keyboard with Hungarian labels and fits at 320 pixels', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T12:00:00.000Z') });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/e/kozossegi-kertnap');

  const control = page.locator('add-to-calendar-button');
  const trigger = control.getByRole('button', { name: 'Hozzáadás a naptárhoz' });
  await expect(trigger).toBeVisible();
  const triggerIcon = control.locator('.atcb-icon-trigger');
  const triggerIconBox = await triggerIcon.boundingBox();
  expect(triggerIconBox?.width).toBeLessThan(40);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  const initialAudit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(initialAudit.violations).toEqual([]);

  let triggerFocused = false;
  for (let attempt = 0; attempt < 20 && !triggerFocused; attempt += 1) {
    await page.keyboard.press('Tab');
    triggerFocused = await trigger.evaluate((element) => element.matches(':focus'));
  }
  expect(triggerFocused).toBe(true);
  const focusOutline = await trigger.evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(['auto', 'solid']).toContain(focusOutline);
  await page.keyboard.press('Enter');

  const google = page.getByRole('menuitem', { name: 'Google' });
  const iCalendar = page.getByRole('menuitem', { name: 'iCal fájl' });
  await expect(google).toBeVisible();
  await expect(iCalendar).toBeVisible();
  const appleIconBox = await page.locator('.atcb-icon-apple').first().boundingBox();
  expect(appleIconBox?.width).toBeLessThan(40);
  const modalBox = await page.locator('.atcb-list.atcb-modal').boundingBox();
  expect(modalBox?.width).toBeLessThanOrEqual(320);

  let iCalendarFocused = false;
  for (let attempt = 0; attempt < 20 && !iCalendarFocused; attempt += 1) {
    iCalendarFocused = await iCalendar.evaluate((element) => element.matches(':focus'));
    if (!iCalendarFocused) await page.keyboard.press('Tab');
  }
  expect(iCalendarFocused).toBe(true);

  const downloadPromise = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  await downloadPromise;
  await expect(trigger).toBeFocused();

  const finalAudit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(finalAudit.violations).toEqual([]);
});
