import { expect, test } from '@playwright/test';
import { createEvents } from '../src/catalog/events';

test('every seeded event profile opens directly in a fresh session', async ({ browser }) => {
  for (const event of createEvents(new Date())) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:4173/e/${event.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: event.name })).toBeVisible();
    await context.close();
  }
});

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-01T10:00:00+01:00') });
});

test('events use the sentence criteria and open shareable profiles', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Téma' }).fill('kert');
  await page.getByRole('combobox', { name: 'Hely' }).fill('Kistelek');
  await page.getByRole('option', { name: 'Kistelek' }).click();
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('organizations');
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kert');
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await page.getByRole('link', { name: 'Közösségi kertnap' }).click();
  await expect(page).toHaveURL(/\/e\/kozossegi-kertnap$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Közösségi kertnap' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await page.goto('/e/kozossegi-kertnap');
  await expect(page.getByRole('heading', { level: 1, name: 'Közösségi kertnap' })).toBeVisible();
});

test('past event is absent from default results but directly accessible and archived', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await expect(page.getByRole('link', { name: 'Tavaszi közösségi nap' })).toHaveCount(0);
  await page.goto('/e/tavaszi-kozossegi-nap');
  await expect(page.getByRole('heading', { level: 1, name: 'Tavaszi közösségi nap' })).toBeVisible();
  await page.goto('/o/kisteleki-kertbarat-kor');
  await expect(page.getByRole('heading', { name: 'Korábbi események' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tavaszi közösségi nap' })).toBeVisible();
  await page.goto('/e/nincs-ilyen-esemeny');
  await expect(page.getByRole('heading', { name: 'Ez az oldal nem található' })).toBeVisible();
});

test('online-only event appears only under Anywhere', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await expect(page.getByRole('link', { name: 'Online tanulókör' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Hely' }).fill('Kistelek');
  await page.getByRole('option', { name: 'Kistelek' }).click();
  await expect(page.getByRole('link', { name: 'Online tanulókör' })).toHaveCount(0);
});

test('empty event catalog and no matches are distinct', async ({ page }) => {
  await page.route('**/src/catalog/events.ts*', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/javascript', body: 'export const events = [];' });
  });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await expect(page.getByRole('heading', { name: 'Még nincsenek események' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toHaveCount(0);
});

test('event search reports no matches separately from load failure', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await page.getByRole('combobox', { name: 'Téma' }).fill('nincs ilyen esemény');
  await expect(page.getByRole('heading', { name: 'Nincs találat' })).toBeVisible();
});

test('event catalog load failure offers retry', async ({ page }) => {
  await page.route('**/src/catalog/events.ts*', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Nem sikerült betölteni az eredményeket' })).toBeVisible();
  await page.unroute('**/src/catalog/events.ts*');
  await page.getByRole('button', { name: 'Újrapróbálom' }).click();
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
});

test('Near me falls back to a listed location when permission is denied', async ({ page, context }) => {
  await context.clearPermissions();
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Hely' }).fill('A közelemben');
  await page.getByRole('option', { name: 'A közelemben' }).click();
  await expect(page.getByText('Válassz egy helyet a listából vagy keress bárhol.')).toBeVisible();
  await page.getByRole('combobox', { name: 'Hely' }).fill('Kistelek');
  await page.getByRole('option', { name: 'Kistelek' }).click();
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
});

test('Near me uses granted position for organizations and events', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 46.472, longitude: 19.979 });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Hely' }).fill('A közelemben');
  await page.getByRole('option', { name: 'A közelemben' }).click();
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Híd Akadálymentes Közösség' })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
  await expect(page.getByText('Körülbelül 25 km-en belüli helyek')).toBeVisible();
});

test('late geolocation denial preserves a location selected while permission was pending', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_success: PositionCallback, failure: PositionErrorCallback) => {
          (window as Window & { denyLocation?: () => void }).denyLocation = () => failure({ code: 1, message: 'Denied', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError);
        },
      },
    });
  });
  await page.goto('/');
  const location = page.getByRole('combobox', { name: 'Hely' });
  await location.fill('A közelemben');
  await page.getByRole('option', { name: 'A közelemben' }).click();
  await expect(page.getByText('Helyzet meghatározása…')).toBeVisible();
  await location.fill('Kistelek');
  await page.getByRole('option', { name: 'Kistelek' }).click();
  await expect(location).toHaveValue('Kistelek');
  await page.evaluate(() => (window as Window & { denyLocation?: () => void }).denyLocation?.());
  await expect(location).toHaveValue('Kistelek');
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  await expect(page.getByText('A helymeghatározás nem érhető el')).toHaveCount(0);
});

test('late geolocation denial preserves Anywhere selected while permission was pending', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_success: PositionCallback, failure: PositionErrorCallback) => {
          (window as Window & { denyLocation?: () => void }).denyLocation = () => failure({ code: 1, message: 'Denied', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError);
        },
      },
    });
  });
  await page.goto('/');
  const location = page.getByRole('combobox', { name: 'Hely' });
  await location.fill('A közelemben');
  await page.getByRole('option', { name: 'A közelemben' }).click();
  await expect(page.getByText('Helyzet meghatározása…')).toBeVisible();
  await location.fill('Bárhol');
  await page.getByRole('option', { name: 'Bárhol' }).click();
  await expect(location).toHaveValue('Bárhol');
  await page.evaluate(() => (window as Window & { denyLocation?: () => void }).denyLocation?.());
  await expect(location).toHaveValue('Bárhol');
  await expect(page.getByRole('status').filter({ hasText: '6 találat' })).toBeVisible();
});

test('an event from yesterday disappears when the Hungarian date changes without reload', async ({ page }) => {
  await page.clock.pauseAt(new Date('2026-11-01T23:59:59+01:00'));
  await page.route('**/src/catalog/events.ts*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: `export const events = [{ id: 'event-midnight', slug: 'ejszakai-esemeny', name: 'Éjszakai esemény', topicIds: ['community'], start: '2026-11-01T17:00:00+01:00', locationId: 'hu-cs-kistelek', online: false, organizerId: 'org-kertbaratok' }];`,
    });
  });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await expect(page.getByRole('link', { name: 'Éjszakai esemény' })).toBeVisible();
  await page.clock.runFor(2000);
  await expect(page.getByRole('link', { name: 'Éjszakai esemény' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Nincs közelgő esemény' })).toBeVisible();
});
