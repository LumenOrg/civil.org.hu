import { expect, test, type Locator } from '@playwright/test';

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Expected a visible topic pill or heading');
  return box;
}

const profiles = [
  { path: '/e/online-tanulokor', heading: 'Témák' },
  { path: '/o/nyitott-tanulas-muhely', heading: 'Tevékenységi területek' },
];

for (const width of [1280, 320]) {
  for (const { path, heading } of profiles) {
    test(`${path} aligns topic pills at ${width} CSS pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);

      const section = page.locator('.profile-section').filter({
        has: page.getByRole('heading', { level: 2, name: heading }),
      });
      const list = section.locator('.topic-list');
      const pills = list.locator(':scope > li');
      await expect(pills).toHaveCount(2);

      const headingBox = await bounds(section.getByRole('heading', { name: heading }));
      const listBox = await bounds(list);
      const first = await bounds(pills.nth(0));
      const second = await bounds(pills.nth(1));
      expect(Math.abs(first.x - headingBox.x)).toBeLessThanOrEqual(1);
      expect(first.x).toBeGreaterThanOrEqual(listBox.x - 1);
      expect(first.x + first.width).toBeLessThanOrEqual(listBox.x + listBox.width + 1);
      expect(second.x + second.width).toBeLessThanOrEqual(listBox.x + listBox.width + 1);

      if (width === 1280) {
        expect(Math.abs(first.y - second.y)).toBeLessThanOrEqual(1);
        expect(Math.abs(first.height - second.height)).toBeLessThanOrEqual(1);
      } else {
        const rowGap = await list.evaluate((element) => Number.parseFloat(getComputedStyle(element).rowGap));
        expect(second.y).toBeGreaterThan(first.y + first.height);
        expect(Math.abs(second.y - (first.y + first.height) - rowGap)).toBeLessThanOrEqual(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      }
    });
  }
}

test('a single activity pill starts at its section content edge', async ({ page }) => {
  await page.goto('/o/angyalfoldi-kulturter');
  const section = page.locator('.profile-section').filter({
    has: page.getByRole('heading', { level: 2, name: 'Tevékenységi területek' }),
  });
  const heading = await bounds(section.getByRole('heading', { name: 'Tevékenységi területek' }));
  const pill = await bounds(section.locator('.topic-list > li'));
  expect(Math.abs(pill.x - heading.x)).toBeLessThanOrEqual(1);
});
