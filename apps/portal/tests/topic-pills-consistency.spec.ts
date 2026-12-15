import { expect, test, type Locator } from '@playwright/test';
import { fixtureReferenceIso } from '../src/catalog/events';

async function pillPresentation(list: Locator) {
  return list.locator(':scope > li').evaluateAll((items) => items.map((item) => {
    const style = getComputedStyle(item);
    return {
      label: item.textContent?.trim(),
      className: item.className,
      height: item.getBoundingClientRect().height,
      backgroundColor: style.backgroundColor,
      borderRadius: style.borderRadius,
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      padding: style.padding,
    };
  }));
}

const examples = [
  { type: 'events', label: 'Online tanulókör', heading: 'Témák', path: '/e/online-tanulokor' },
  { type: 'organizations', label: 'Nyitott Tanulás Műhely', heading: 'Tevékenységi területek', path: '/o/nyitott-tanulas-muhely' },
];

for (const width of [1280, 320]) {
  for (const { type, label, heading, path } of examples) {
    test(`${label} keeps the same descriptive pills on card and profile at ${width} CSS pixels`, async ({ page }) => {
      await page.clock.install({ time: new Date(fixtureReferenceIso) });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/search?type=${type}`);

      const card = page.locator('.result-card').filter({ has: page.getByRole('link', { name: label, exact: true }) });
      const cardList = card.locator('ul.topic-list');
      await expect(cardList.locator(':scope > li')).toHaveCount(2);
      const cardPills = await pillPresentation(cardList);

      await page.goto(path);
      const section = page.locator('.profile-section').filter({
        has: page.getByRole('heading', { level: 2, name: heading }),
      });
      const profileList = section.locator('ul.topic-list');
      const profileItems = profileList.locator(':scope > li');
      await expect(profileItems).toHaveCount(2);
      await expect(profileList.locator('a, button, [role="button"], [tabindex]')).toHaveCount(0);
      expect(await pillPresentation(profileList)).toEqual(cardPills);
    });
  }
}

test('ordinary profile lists keep their indentation and spacing', async ({ page }) => {
  await page.clock.install({ time: new Date(fixtureReferenceIso) });
  await page.goto('/o/kisteleki-kertbarat-kor');

  const contact = page.locator('.profile-section').filter({
    has: page.getByRole('heading', { level: 2, name: 'Elérhetőségek' }),
  });
  const contactList = contact.locator('ul:not(.topic-list)');
  const contactPadding = await contactList.evaluate((list) => Number.parseFloat(getComputedStyle(list).paddingLeft));
  expect(contactPadding).toBeGreaterThan(0);
  await expect(contactList.locator(':scope > li a')).toHaveCount(1);

  const events = page.locator('.profile-section').filter({
    has: page.getByRole('heading', { level: 2, name: 'Közelgő események' }),
  });
  const eventList = events.locator('ul.profile-event-list');
  await expect(eventList.locator(':scope > li')).toHaveCount(2);
  const spacing = await eventList.evaluate((list) => {
    const first = list.children[0];
    const second = list.children[1];
    return {
      indent: Number.parseFloat(getComputedStyle(list).paddingLeft),
      marginTop: Number.parseFloat(getComputedStyle(second).marginTop),
      lineHeight: getComputedStyle(first).lineHeight,
    };
  });
  expect(spacing.indent).toBeGreaterThan(0);
  expect(spacing.marginTop).toBeGreaterThan(0);
  expect(Number.parseFloat(spacing.lineHeight)).toBeGreaterThan(0);
});
