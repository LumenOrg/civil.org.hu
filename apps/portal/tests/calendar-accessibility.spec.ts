import { expect, test, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { fixtureReferenceIso } from '../src/catalog/events';

async function expectFitsViewport(locator: Locator, minimumHeight = 0) {
  await expect.poll(async () => {
    const box = await locator.boundingBox();
    return Boolean(box && box.x >= 0 && box.x + box.width <= 320 && box.height >= minimumHeight);
  }).toBe(true);
}

test('calendar export works by keyboard with Hungarian labels and fits at 320 pixels', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T12:00:00.000Z') });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/e/kozossegi-kertnap');

  const control = page.locator('add-to-calendar-button');
  const trigger = control.getByRole('button', { name: 'Hozzáadás a naptárhoz' });
  await expect(trigger).toBeVisible();
  await expectFitsViewport(trigger, 44);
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

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const apple = page.getByRole('menuitem', { name: 'Apple' });
  const google = page.getByRole('menuitem', { name: 'Google' });
  const iCalendar = page.getByRole('menuitem', { name: 'iCal fájl' });
  await expect(apple).toBeVisible();
  await expect(google).toBeVisible();
  await expect(iCalendar).toBeVisible();
  await expectFitsViewport(dialog);
  for (const option of [apple, google, iCalendar]) {
    await expectFitsViewport(option, 44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();

  let iCalendarFocused = false;
  for (let attempt = 0; attempt < 20 && !iCalendarFocused; attempt += 1) {
    iCalendarFocused = await iCalendar.evaluate((element) => element.matches(':focus'));
    if (!iCalendarFocused) await page.keyboard.press('Tab');
  }
  expect(iCalendarFocused).toBe(true);

  const downloadPromise = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  await downloadPromise;
  // The calendar control closes its modal on a timer after starting the download.
  await page.clock.runFor(100);
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();

  const finalAudit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(finalAudit.violations).toEqual([]);
});

test('calendar focus restoration works when eligibility changes after hydration', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-26T12:00:00.000Z') });
  await page.goto('/e/kozossegi-kertnap');
  const control = page.locator('add-to-calendar-button');
  await expect(control).toHaveCount(0);

  await page.clock.setFixedTime(new Date(fixtureReferenceIso));
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
  const trigger = control.getByRole('button', { name: 'Hozzáadás a naptárhoz' });
  await expect(trigger).toBeVisible();
  await trigger.focus();
  await page.keyboard.press('Enter');
  const iCalendar = page.getByRole('menuitem', { name: 'iCal fájl' });
  await expect(iCalendar).toBeVisible();
  await iCalendar.focus();
  const downloadPromise = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  await downloadPromise;
  await page.clock.runFor(100);
  await expect(trigger).toBeFocused();
});
