import { expect, test } from '@playwright/test';
import { createEvents } from '../src/catalog/events';

test('every seeded event profile opens directly', async ({ page }) => {
  for (const event of createEvents(new Date())) {
    await page.goto(`/e/${event.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: event.name })).toBeVisible();
  }
});

test('event search and hosted/co-hosted profile relationships', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Mit keresel?' }).selectOption('events');
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page).toHaveURL(/\/search\?type=events$/);
  await expect(page.getByRole('link', { name: 'Tavaszi közösségi nap' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Közösségi kertnap' }).click();
  await expect(page.getByRole('heading', { name: 'Társszervezők' })).toBeVisible();
  await page.getByRole('link', { name: 'Nyitott Tanulás Műhely' }).click();
  await expect(page.getByRole('heading', { name: 'Közelgő események' })).toBeVisible();
  await expect(page.getByText('Társszervező', { exact: false })).toBeVisible();
  await page.goto('/o/kisteleki-kertbarat-kor');
  await expect(page.getByRole('heading', { name: 'Korábbi események' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tavaszi közösségi nap' })).toBeVisible();
  await page.goto('/o/angyalfoldi-kulturter');
  await expect(page.getByText('Ehhez a szervezethez még nincs közzétett esemény.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Korábbi események' })).toHaveCount(0);
});

test('contributors remain distinct from co-hosts', async ({ page }) => {
  await page.goto('/e/szegedi-alkoto-delutan');
  await expect(page.getByRole('heading', { name: 'Közreműködők' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Társszervezők' })).toHaveCount(0);
});

test('nearby direct visit requires explicit location and never exposes coordinates', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 46.472, longitude: 19.979 });
  await page.goto('/search?type=events&topic=kert&place=near');
  await expect(page.getByRole('button', { name: 'A helyzetem használata' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Események' })).toHaveCount(0);
  await page.getByRole('button', { name: 'A helyzetem használata' }).click();
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
  await expect(page).toHaveURL(/place=near/);
  expect(page.url()).not.toMatch(/46\.472|19\.979|latitude|longitude/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'A helyzetem használata' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toHaveCount(0);
});

test('home carries granted nearby position only during the active journey', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 46.472, longitude: 19.979 });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Hely' }).fill('A közelemben');
  await page.getByRole('option', { name: 'A közelemben' }).click();
  await expect(page.getByText('Körülbelül 25 km-en belüli helyek', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page).toHaveURL(/\/search\?place=near$/);
  await expect(page.getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  expect(page.url()).not.toMatch(/46\.472|19\.979|latitude|longitude/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'A helyzetem használata' })).toBeVisible();
});

test('denied nearby permission preserves topic and offers manual place', async ({ page, context }) => {
  await context.clearPermissions();
  await page.goto('/search?type=events&topic=kert&place=near');
  await page.getByRole('button', { name: 'A helyzetem használata' }).click();
  await expect(page.getByText('A helymeghatározás nem érhető el')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kert');
  await expect(page.getByRole('combobox', { name: 'Mit keresel?' })).toHaveValue('events');
  await page.getByRole('combobox', { name: 'Hely' }).fill('Kistelek');
  await page.getByRole('option', { name: 'Kistelek' }).click();
  await expect(page.getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
});

test('yesterday disappears at Hungarian midnight while search remains open', async ({ page }) => {
  await page.clock.pauseAt(new Date('2026-11-01T23:59:59+01:00'));
  await page.route('**/src/catalog/events.ts*', async (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: `export const events = [{ id: 'event-midnight', slug: 'ejszakai-esemeny', name: 'Éjszakai esemény', topicIds: ['community'], start: '2026-11-01T17:00:00+01:00', locationId: 'hu-cs-kistelek', online: false, organizerId: 'org-kertbaratok' }];` }));
  await page.goto('/search?type=events');
  await expect(page.getByRole('link', { name: 'Éjszakai esemény' })).toBeVisible();
  await page.clock.runFor(2000);
  await expect(page.getByRole('link', { name: 'Éjszakai esemény' })).toHaveCount(0);
});
