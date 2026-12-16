import { expect, test, type APIRequestContext } from '@playwright/test';

const probe = '/api/__isr-probe?entityId=home';
const authorization = { Authorization: 'Bearer local-playwright-isr-probe' };

async function counts(request: APIRequestContext): Promise<{ loads: number; renders: number }> {
  const response = await request.get(probe, { headers: authorization });
  expect(response.status()).toBe(200);
  return response.json();
}

test('homepage preserves hub content across cold, fresh, and regenerated responses', async ({ request }) => {
  expect((await request.post(probe, { headers: authorization })).status()).toBe(200);
  const cold = await request.get('/');
  expect(cold.status()).toBe(200);
  const html = await cold.text();
  expect(html).toContain('Kiemelt szervezetek');
  expect(html).toContain('Közelgő kiemelt események');
  expect(html).toContain('Civil hírek és pályázatok');
  expect(html).toContain('Minden bemutató profil');
  expect(html).toContain('noindex, nofollow');
  const initialCounts = await counts(request);
  expect(initialCounts.loads).toBe(initialCounts.renders);

  await expect.poll(async () => {
    await request.get('/');
    return counts(request);
  }, { timeout: 15_000, intervals: [2_100, 300, 500] }).toEqual({ loads: initialCounts.loads + 1, renders: initialCounts.renders + 1 });
  const fresh = await request.get('/');
  expect(fresh.status()).toBe(200);
  // Next.js adds this internal flag when regenerating its build-seeded page.
  const normalizeFrameworkData = (value: string) => value.replace(',"isExperimentalCompile":false', '');
  expect(normalizeFrameworkData(await fresh.text())).toBe(normalizeFrameworkData(html));
  expect(await counts(request)).toEqual({ loads: initialCounts.loads + 1, renders: initialCounts.renders + 1 });
});
