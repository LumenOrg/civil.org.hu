import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('all-day event download preserves its inclusive date range without clock times', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T12:00:00.000Z') });
  await page.goto('/e/kozossegi-kert-fesztival');

  const control = page.locator('add-to-calendar-button');
  await expect(control).toBeVisible();
  const displayedSchedule = page.locator('.profile-header p').last();
  await expect(displayedSchedule).toContainText('–');
  await expect(displayedSchedule).not.toContainText(/\d{1,2}:\d{2}/);
  await expect(control).toHaveAttribute('start-date', '2026-12-20');
  await expect(control).toHaveAttribute('end-date', '2026-12-21');
  await expect(control).not.toHaveAttribute('start-time');
  await expect(control).not.toHaveAttribute('end-time');
  await expect(control).not.toHaveAttribute('time-zone');

  await control.getByRole('button', { name: 'Hozzáadás a naptárhoz' }).click();
  const iCalendar = page.getByRole('menuitem', { name: 'iCal fájl' });
  const downloadPromise = page.waitForEvent('download');
  await iCalendar.click();
  const download = await downloadPromise;
  const filePath = await download.path();
  if (!filePath) throw new Error('Expected the iCalendar download to produce a file');
  const calendarFile = (await readFile(filePath, 'utf8')).replace(/\r?\n[ \t]/g, '');

  expect(calendarFile).toContain('DTSTART;VALUE=DATE:20261220');
  expect(calendarFile).toContain('DTEND;VALUE=DATE:20261222');
  expect(calendarFile).not.toMatch(/DT(?:START|END)[^:\r\n]*:\d{8}T\d{6}/);
});
