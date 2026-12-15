import { expect, test, type APIRequestContext } from '@playwright/test';

const authorization = { Authorization: 'Bearer local-playwright-isr-probe' };
type Counts = { loads: number; renders: number };

async function counts(request: APIRequestContext, entityId: string): Promise<Counts> {
  const response = await request.get(`/api/__isr-probe?entityId=${entityId}`, { headers: authorization });
  expect(response.status()).toBe(200);
  return response.json();
}

async function change(request: APIRequestContext, entityId: string, value: Record<string, number | boolean>): Promise<void> {
  const response = await request.put(`/api/__isr-probe?entityId=${entityId}`, { headers: authorization, data: value });
  expect(response.status()).toBe(200);
}

async function reset(request: APIRequestContext, entityId: string): Promise<void> {
  expect((await request.post(`/api/__isr-probe?entityId=${entityId}`, { headers: authorization })).status()).toBe(200);
}

function pageData(html: string) {
  const serialized = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
  if (!serialized) throw new Error('Missing Pages Router navigation data');
  return JSON.parse(serialized);
}

const afterInterval = () => new Promise((resolve) => setTimeout(resolve, 2_200));

test('stale content survives a failed regeneration, then recovers; parallel cold and expired requests remain correct', async ({ request }) => {
  test.setTimeout(70_000);
  const path = '/o/angyalfoldi-kulturter';
  const key = 'org-kulturter';
  await reset(request, key);
  const first = await request.get(path);
  expect(first.status()).toBe(200);
  const firstHtml = await first.text();
  expect(firstHtml).toContain('Angyalföldi Kultúrtér');
  expect(await counts(request, key)).toEqual({ loads: 1, renders: 1 });

  await change(request, key, { revision: 2, fail: true });
  const stillFresh = await request.get(path);
  expect(stillFresh.status()).toBe(200);
  expect(await stillFresh.text()).toBe(firstHtml);
  expect(await counts(request, key)).toEqual({ loads: 1, renders: 1 });

  await afterInterval();
  const stale = await request.get(path);
  expect(stale.status()).toBe(200);
  expect(await stale.text()).toBe(firstHtml);
  await expect.poll(() => counts(request, key), { timeout: 15_000 }).toMatchObject({ loads: 2, renders: 1 });

  await change(request, key, { fail: false });
  await expect.poll(async () => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    return (await response.text()).includes('Angyalföldi Kultúrtér · V2');
  }, { timeout: 20_000, intervals: [300, 500, 700] }).toBe(true);
  const recovered = await request.get(path);
  const recoveredHtml = await recovered.text();
  expect(recoveredHtml).toContain('Angyalföldi Kultúrtér · V2');
  const navigation = await request.get(`/_next/data/${pageData(recoveredHtml).buildId}/o/angyalfoldi-kulturter.json`);
  expect(navigation.status()).toBe(200);
  expect((await navigation.json()).pageProps.organization.name).toBe('Angyalföldi Kultúrtér · V2');
  const recoveredCounts = await counts(request, key);
  expect(recoveredCounts.loads).toBeGreaterThanOrEqual(3);
  expect(recoveredCounts.renders).toBeGreaterThanOrEqual(2);

  const concurrentKey = 'org-egeszseg';
  const concurrentPath = '/o/baksi-egeszseg-kor';
  await reset(request, concurrentKey);
  await change(request, concurrentKey, { delayMs: 300 });
  const cold = await Promise.all(Array.from({ length: 8 }, () => request.get(concurrentPath)));
  expect(cold.map((response) => response.status())).toEqual(Array(8).fill(200));
  const coldBodies = await Promise.all(cold.map((response) => response.text()));
  expect(new Set(coldBodies).size).toBe(1);
  const coldCounts = await counts(request, concurrentKey);
  expect(coldCounts.loads).toBeGreaterThanOrEqual(1);
  expect(coldCounts.renders).toBeGreaterThanOrEqual(1);
  const fresh = await request.get(concurrentPath);
  expect(fresh.status()).toBe(200);
  expect(await counts(request, concurrentKey)).toEqual(coldCounts);

  await change(request, concurrentKey, { revision: 2 });
  await afterInterval();
  const expired = await Promise.all(Array.from({ length: 8 }, () => request.get(concurrentPath)));
  expect(expired.map((response) => response.status())).toEqual(Array(8).fill(200));
  const expiredBodies = await Promise.all(expired.map((response) => response.text()));
  expect(expiredBodies.every((body) => body.includes('Baksi Egészség Kör'))).toBe(true);
  await expect.poll(async () => (await (await request.get(concurrentPath)).text()).includes('Baksi Egészség Kör · V2'), { timeout: 20_000 }).toBe(true);
  const expiredCounts = await counts(request, concurrentKey);
  expect(expiredCounts.loads).toBeGreaterThan(coldCounts.loads);
  expect(expiredCounts.renders).toBeGreaterThan(coldCounts.renders);
  console.log('ISR freshness/failure/concurrency counts', { recoveredCounts, coldCounts, expiredCounts });
});

test('dependent routes converge in HTML and navigation JSON while an unrelated entry stays unchanged', async ({ request }) => {
  test.setTimeout(70_000);
  const eventPath = '/e/kozossegi-kertnap';
  const organizationPath = '/o/kisteleki-kertbarat-kor';
  const unrelatedPath = '/o/szegedi-muhelyhaz';
  for (const key of ['kozossegi-kertnap', 'org-kertbaratok', 'org-muhelyhaz', 'home']) await reset(request, key);
  const initialEvent = await request.get(eventPath);
  const initialOrganization = await request.get(organizationPath);
  const initialHome = await request.get('/');
  const initialUnrelated = await request.get(unrelatedPath);
  for (const response of [initialEvent, initialOrganization, initialHome, initialUnrelated]) expect(response.status()).toBe(200);
  const unrelatedHtml = await initialUnrelated.text();
  const unrelatedCounts = await counts(request, 'org-muhelyhaz');

  await change(request, 'kozossegi-kertnap', { revision: 2 });
  await change(request, 'org-kertbaratok', { revision: 2 });
  const unchanged = await request.get(unrelatedPath);
  expect(await unchanged.text()).toBe(unrelatedHtml);
  expect(await counts(request, 'org-muhelyhaz')).toEqual(unrelatedCounts);
  await afterInterval();

  const cases = [
    { path: eventPath, jsonPath: '/e/kozossegi-kertnap.json', expected: 'Közösségi kertnap · V2', related: 'Kisteleki Kertbarát Kör · V2' },
    { path: organizationPath, jsonPath: '/o/kisteleki-kertbarat-kor.json', expected: 'Kisteleki Kertbarát Kör · V2', related: 'Közösségi kertnap · V2' },
    { path: '/', jsonPath: '/index.json', expected: 'Kisteleki Kertbarát Kör · V2', related: 'Közösségi kertnap · V2' },
  ];
  for (const item of cases) {
    const previous = await request.get(item.path);
    const buildId = pageData(await previous.text()).buildId;
    const jsonUrl = `/_next/data/${buildId}${item.jsonPath}`;
    await expect.poll(async () => {
      const json = await request.get(jsonUrl);
      expect(json.status()).toBe(200);
      return JSON.stringify(await json.json()).includes(item.expected);
    }, { timeout: 20_000 }).toBe(true);
    const html = await request.get(item.path);
    expect(html.status()).toBe(200);
    const body = await html.text();
    expect(body).toContain(item.expected);
    expect(body).toContain(item.related);
    const navigation = await request.get(jsonUrl);
    expect(navigation.status()).toBe(200);
    const props = JSON.stringify((await navigation.json()).pageProps);
    expect(props).toContain(item.expected);
    expect(props).toContain(item.related);
  }
  console.log('ISR dependent-route counts', {
    event: await counts(request, 'kozossegi-kertnap'),
    organization: await counts(request, 'org-kertbaratok'),
    home: await counts(request, 'home'),
    unrelated: await counts(request, 'org-muhelyhaz'),
  });
});
