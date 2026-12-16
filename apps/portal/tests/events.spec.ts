import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { events, fixtureReferenceIso } from '../src/catalog/events';
import { millisecondsUntilNextHungarianDay } from '../src/domain/event';

test('every event profile is direct HTML, including past events', async ({ page, request }) => {
  for (const event of events) {
    const path = `/e/${event.slug}`;
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html).toContain(event.name);
    expect(html).toContain(`${event.name} – Civil Portál</title>`);
    expect(html).toContain('og:title');
    expect(html).toContain('noindex, nofollow');
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: event.name })).toBeVisible();
  }
});

test('static featured and client search use identical fixture event dates', async ({ page }) => {
  await page.clock.install({ time: new Date(fixtureReferenceIso) });
  await page.goto('/');
  const featuredStart = await page.locator('.hub-section .result-card[data-start]').filter({ has: page.getByRole('link', { name: 'Online tanulókör' }) }).getAttribute('data-start');
  await page.goto('/search?type=events');
  const resultStart = await page.locator('.results-section .result-card[data-start]').filter({ has: page.getByRole('link', { name: 'Online tanulókör' }) }).getAttribute('data-start');
  expect(resultStart).toBe(featuredStart);
});

test('organizer, co-hosts, and contributors are distinct', async ({ page, request }) => {
  await page.goto('/e/kozossegi-kertnap');
  await expect(page.getByRole('heading', { name: 'Társszervezők' })).toBeVisible();
  await page.goto('/e/szegedi-alkoto-delutan');
  await expect(page.getByRole('heading', { name: 'Közreműködők' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Társszervezők' })).toHaveCount(0);
  expect((await request.get('/e/nincs-ilyen-esemeny')).status()).toBe(404);
});

test('future timed event exposes calendar choices and a valid iCalendar download', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T12:00:00.000Z') });
  await page.goto('/e/kozossegi-kertnap');

  const control = page.locator('add-to-calendar-button');
  await expect(control).toBeVisible();
  await expect(control).toHaveAttribute('name', 'Közösségi kertnap');
  await expect(control).toHaveAttribute('start-date', '2026-12-24');
  await expect(control).toHaveAttribute('start-time', '18:00');
  await expect(control).toHaveAttribute('end-time', '19:00');
  await expect(control).toHaveAttribute('time-zone', 'Europe/Budapest');
  await expect(control).toHaveAttribute('location', 'Kistelek');

  await control.getByRole('button', { name: 'Hozzáadás a naptárhoz' }).click();
  await expect(page.getByRole('menuitem', { name: 'Google' })).toBeVisible();
  const iCalendar = page.getByRole('menuitem', { name: 'iCal fájl' });
  await expect(iCalendar).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await iCalendar.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.ics$/);
  const filePath = await download.path();
  if (!filePath) throw new Error('Expected the iCalendar download to produce a file');
  const calendarFile = await readFile(filePath, 'utf8');
  const unfoldedCalendarFile = calendarFile.replace(/\r?\n[ \t]/g, '');
  expect(unfoldedCalendarFile).toContain('SUMMARY:Közösségi kertnap');
  expect(unfoldedCalendarFile).toContain('TZID=Europe/Budapest');
  expect(unfoldedCalendarFile).toContain('DTSTART;TZID=Europe/Budapest:20261224T180000');
  expect(unfoldedCalendarFile).toContain('Kistelek');
  expect(unfoldedCalendarFile).toContain('Szervező: Kisteleki Kertbarát Kör');
});

test('event search changes at the Hungarian midnight while open', async ({ page }) => {
  const start = new Date(events[0].start);
  const midnight = start.getTime() + millisecondsUntilNextHungarianDay(start);
  await page.clock.pauseAt(new Date(midnight - 1000));
  await page.goto('/search?type=events');
  await expect(page.locator('.results-section').getByRole('link', { name: events[0].name })).toBeVisible();
  await page.clock.runFor(2000);
  await expect(page.locator('.results-section').getByRole('link', { name: events[0].name })).toHaveCount(0);
  await page.goto(`/e/${events[0].slug}`);
  await expect(page.getByRole('heading', { level: 1, name: events[0].name })).toBeVisible();
});

test('featured and organization event sections reclassify at Hungarian midnight', async ({ page }) => {
  const start = new Date(events[0].start);
  const midnight = start.getTime() + millisecondsUntilNextHungarianDay(start);
  await page.clock.pauseAt(new Date(midnight - 1000));
  await page.goto('/');
  const featured = page.locator('[data-mode="featured"] .result-card').filter({ has: page.getByRole('link', { name: events[0].name }) });
  await expect(featured).toBeVisible();
  await page.clock.runFor(2000);
  await expect(featured).toBeHidden();
  await page.goto('/o/kisteleki-kertbarat-kor');
  await expect(page.locator('[data-past-section]').getByRole('link', { name: events[0].name })).toBeVisible();
  await expect(page.locator('[data-upcoming-section]').getByRole('link', { name: events[0].name })).toHaveCount(0);
});

test('organization events move from upcoming to past on the open page', async ({ page }) => {
  const start = new Date(events[0].start);
  const midnight = start.getTime() + millisecondsUntilNextHungarianDay(start);
  await page.clock.pauseAt(new Date(midnight - 1000));
  await page.goto('/o/kisteleki-kertbarat-kor');
  await expect(page.locator('[data-upcoming-section]').getByRole('link', { name: events[0].name })).toBeVisible();
  await page.clock.runFor(2000);
  await expect(page.locator('[data-past-section]').getByRole('link', { name: events[0].name })).toBeVisible();
  await expect(page.locator('[data-upcoming-section]').getByRole('link', { name: events[0].name })).toHaveCount(0);
});

test('cached prior-day HTML hydrates and reconciles featured and organization events after restoration', async ({ page, request, browser }) => {
  const paths = ['/', '/o/kisteleki-kertbarat-kor'];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const snapshots = new Map<string, string>();
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const data = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
    if (!data) throw new Error('Expected serialized page snapshot');
    const day = JSON.parse(data).props.pageProps.referenceDay as string;
    expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    snapshots.set(path, html);
  }
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJs.newPage();
  await noJsPage.route('**/*', async (route) => {
    const snapshot = snapshots.get(new URL(route.request().url()).pathname);
    if (route.request().isNavigationRequest() && snapshot) await route.fulfill({ status: 200, contentType: 'text/html', body: snapshot });
    else await route.continue();
  });
  for (const path of paths) {
    await noJsPage.goto(path);
    await expect(noJsPage.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(noJsPage.getByRole('link', { name: 'Közösségi kertnap' }).first()).toBeAttached();
  }
  await noJs.close();
  await page.route('**/*', async (route) => {
    const snapshot = snapshots.get(new URL(route.request().url()).pathname);
    if (route.request().isNavigationRequest() && snapshot) await route.fulfill({ status: 200, contentType: 'text/html', body: snapshot });
    else await route.continue();
  });
  await page.clock.install({ time: new Date('2027-12-31T12:00:00Z') });
  for (const path of paths) {
    const serialized = snapshots.get(path)?.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
    if (!serialized) throw new Error('Expected serialized page snapshot');
    expect(JSON.parse(serialized).props.pageProps.referenceDay < '2027-12-31').toBe(true);
    await page.goto(path);
    if (path === '/') await expect(page.locator('[data-mode="featured"]').getByRole('link', { name: 'Közösségi kertnap' })).toHaveCount(0);
    else await expect(page.locator('[data-past-section]').getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
    await page.clock.setFixedTime(new Date(fixtureReferenceIso));
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    if (path === '/') await expect(page.locator('[data-mode="featured"]').getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
    else await expect(page.locator('[data-upcoming-section]').getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
    await page.clock.setFixedTime(new Date('2027-12-31T12:00:00Z'));
  }
  expect(errors).toEqual([]);
});

test('nearby choice on home defers permission; results use memory only', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 46.472, longitude: 19.979 });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Hely' }).fill('A közelemben');
  await page.getByRole('option', { name: 'A közelemben' }).click();
  await page.getByRole('button', { name: 'Találatok megtekintése' }).click();
  await expect(page).toHaveURL(/\/search\?place=near$/);
  await expect(page.getByRole('button', { name: 'A helyzetem használata' })).toBeVisible();
  await page.getByRole('button', { name: 'A helyzetem használata' }).click();
  await expect(page.locator('.results-section').getByRole('link', { name: 'Kisteleki Kertbarát Kör' })).toBeVisible();
  const browserState = await page.evaluate(() => ({ url: location.href, local: JSON.stringify(localStorage), session: JSON.stringify(sessionStorage), cookies: document.cookie }));
  expect(JSON.stringify(browserState)).not.toMatch(/46\.472|19\.979|latitude|longitude/);
  for (const path of ['/', '/search?place=near', '/o/kisteleki-kertbarat-kor', '/e/kozossegi-kertnap']) {
    const headers = { Cookie: 'v4_private_marker=personal-sentinel' };
    const response = await context.request.get(path, { headers });
    const html = await response.text();
    expect(html).not.toMatch(/46\.472|19\.979|"latitude"|"longitude"|personal-sentinel/);
    const serialized = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
    if (!serialized) throw new Error('Expected Pages Router data');
    const data = JSON.parse(serialized);
    const jsonPath = path === '/' ? '/index.json' : `${path.split('?')[0]}.json`;
    const navigation = await context.request.get(`/_next/data/${data.buildId}${jsonPath}`, { headers });
    expect(navigation.status()).toBe(200);
    expect(await navigation.text()).not.toMatch(/46\.472|19\.979|"latitude"|"longitude"|personal-sentinel/);
  }
  await page.reload();
  await expect(page.getByRole('button', { name: 'A helyzetem használata' })).toBeVisible();
});

test('denied nearby permission preserves other criteria and offers manual place', async ({ page, context }) => {
  await page.clock.install({ time: new Date(fixtureReferenceIso) });
  await context.clearPermissions();
  await page.goto('/search?type=events&topic=kert&place=near');
  await page.getByRole('button', { name: 'A helyzetem használata' }).click();
  await expect(page.getByText('A helymeghatározás nem érhető el')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Téma' })).toHaveValue('kert');
  await expect(page.getByRole('combobox', { name: 'Mit keresel?' })).toHaveValue('events');
  await page.getByRole('combobox', { name: 'Hely' }).fill('Kistelek');
  await page.getByRole('option', { name: 'Kistelek' }).click();
  await expect(page.locator('.results-section').getByRole('link', { name: 'Közösségi kertnap' })).toBeVisible();
});
