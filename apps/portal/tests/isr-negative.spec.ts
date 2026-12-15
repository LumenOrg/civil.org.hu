import { expect, test } from '@playwright/test';

const path = '/o/isr-new-organization';
const key = 'isr-new-organization';
const probe = `/api/__isr-probe?entityId=${key}`;
const authorization = { Authorization: 'Bearer local-playwright-isr-probe' };

test('a same-version negative entry is reused, then retries after eligibility and converges to 200', async ({ request }) => {
  test.setTimeout(45_000);
  expect((await request.post(probe, { headers: authorization })).status()).toBe(200);
  const first = await request.get(path);
  expect(first.status()).toBe(404);
  expect(await first.text()).toContain('Az oldal nem található');
  expect(await (await request.get(probe, { headers: authorization })).json()).toEqual({ loads: 1, renders: 0 });

  const repeat = await request.get(path);
  expect(repeat.status()).toBe(404);
  expect(await (await request.get(probe, { headers: authorization })).json()).toEqual({ loads: 1, renders: 0 });

  const publishedAt = Date.now();
  expect((await request.put(probe, { headers: authorization, data: { available: true } })).status()).toBe(200);
  const stillNegative = await request.get(path);
  expect(stillNegative.status()).toBe(404);
  expect(await (await request.get(probe, { headers: authorization })).json()).toEqual({ loads: 1, renders: 0 });

  await new Promise((resolve) => setTimeout(resolve, 2_200));
  const eligible = await request.get(path);
  expect([200, 404]).toContain(eligible.status());
  await expect.poll(async () => (await request.get(path)).status(), { timeout: 20_000, intervals: [300, 500, 700] }).toBe(200);
  const visibleAt = Date.now();
  const response = await request.get(path);
  const html = await response.text();
  expect(response.status()).toBe(200);
  expect(html).toContain('Új tesztszervezet');
  const nextData = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
  if (!nextData) throw new Error('Missing Pages Router navigation data');
  const buildId = JSON.parse(nextData).buildId;
  const navigation = await request.get(`/_next/data/${buildId}/o/isr-new-organization.json`);
  expect(navigation.status()).toBe(200);
  expect((await navigation.json()).pageProps.organization.name).toBe('Új tesztszervezet');
  const counts = await (await request.get(probe, { headers: authorization })).json();
  expect(counts.loads).toBeGreaterThanOrEqual(2);
  expect(counts.renders).toBeGreaterThanOrEqual(1);
  console.log('ISR negative-entry result', { observedStaleMs: visibleAt - publishedAt, counts });
});
