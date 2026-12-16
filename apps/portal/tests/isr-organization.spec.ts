import { expect, test, type APIRequestContext } from '@playwright/test';
import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import { fixtureReferenceIso } from '../src/catalog/events';

const slug = 'angyalfoldi-kulturter';
const path = `/o/${slug}`;
const probe = '/api/__isr-probe?entityId=org-kulturter';
const authorization = { Authorization: 'Bearer local-playwright-isr-probe' };

const retainedPath = '/o/kisteleki-kertbarat-kor';
const retainedProbe = '/api/__isr-probe?entityId=org-kertbaratok';

function buildId(html: string): string {
  const data = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
  if (!data) throw new Error('Expected Pages Router build ID');
  return JSON.parse(data).buildId;
}

async function startSecondPreview(request: APIRequestContext, port: number): Promise<ChildProcess> {
  const child = spawn('./node_modules/.bin/vite', ['preview', '--host', '127.0.0.1', '--port', String(port)], {
    cwd: process.cwd(), env: { ...process.env, ISR_PROBE_TOKEN: 'local-playwright-isr-probe' }, stdio: 'ignore',
  });
  await expect.poll(async () => {
    if (child.exitCode !== null) throw new Error(`Preview exited: ${child.exitCode}`);
    try { return (await request.get(`http://127.0.0.1:${port}/search`)).status(); }
    catch { return 0; }
  }, { timeout: 20_000, intervals: [300] }).toBe(200);
  return child;
}

async function stopPreview(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null) return;
  child.kill('SIGTERM');
  await new Promise<void>((resolve) => child.once('exit', () => resolve()));
}

async function counts(request: APIRequestContext): Promise<{ loads: number; renders: number }> {
  const response = await request.get(probe, { headers: authorization });
  expect(response.status()).toBe(200);
  return response.json();
}

test('organization ISR generates once, reuses, regenerates, and serves navigation data', async ({ request, page }) => {
  expect((await request.get(probe)).status()).toBe(404);
  expect((await request.post(probe, { headers: authorization })).status()).toBe(200);

  const cold = await request.get(path);
  expect(cold.status()).toBe(200);
  const html = await cold.text();
  expect(html).toContain('Angyalföldi Kultúrtér');
  expect(html).toMatch(/<title\b[^>]*>Angyalföldi Kultúrtér – Civil Portál<\/title>/);
  expect(html).toContain('og:description');
  expect(html).toContain('noindex, nofollow');
  expect(await counts(request)).toEqual({ loads: 1, renders: 1 });

  const fresh = await request.get(path);
  expect(fresh.status()).toBe(200);
  expect(await fresh.text()).toBe(html);
  expect(await counts(request)).toEqual({ loads: 1, renders: 1 });

  const serializedData = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
  if (!serializedData) throw new Error('Expected Pages Router navigation data');
  const nextData = JSON.parse(serializedData);
  const navigation = await request.get(`/_next/data/${nextData.buildId}/o/${slug}.json`);
  expect(navigation.status()).toBe(200);
  const navigationData = await navigation.json();
  expect(navigationData.pageProps.organization.name).toBe('Angyalföldi Kultúrtér');
  expect(navigationData.pageProps.referenceDay).toBe(nextData.props.pageProps.referenceDay);
  expect(await counts(request)).toEqual({ loads: 1, renders: 1 });

  await expect.poll(async () => {
    await request.get(path);
    return counts(request);
  }, { timeout: 15_000, intervals: [2_100, 300, 500] }).toEqual({ loads: 2, renders: 2 });
  const regenerated = await request.get(path);
  expect(regenerated.status()).toBe(200);
  expect(await regenerated.text()).toContain('Angyalföldi Kultúrtér');
  expect(await counts(request)).toEqual({ loads: 2, renders: 2 });

  const pageErrors: Error[] = [];
  await page.clock.install({ time: new Date(fixtureReferenceIso) });
  page.on('pageerror', (error) => pageErrors.push(error));
  await page.goto('/');
  await page.getByRole('link', { name: 'Angyalföldi Kultúrtér' }).click();
  await expect(page).toHaveURL(path);
  await expect(page.getByRole('heading', { level: 1, name: 'Angyalföldi Kultúrtér' })).toBeVisible();
  expect(pageErrors).toEqual([]);

  const missing = await request.get('/o/nincs-ilyen-szervezet');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('Az oldal nem található');
});

test('organization KV survives a replacement preview and isolates a new build', async ({ request }) => {
  test.skip(process.env.PORTAL_PREVIEW !== 'worker' || process.env.PORTAL_ISR_VERSION_TEST !== '1', 'Run separately with a retained local Worker KV state');
  test.setTimeout(120_000);

  expect((await request.post(retainedProbe, { headers: authorization })).status()).toBe(200);
  const original = await request.get(retainedPath);
  expect(original.status()).toBe(200);
  const originalHtml = await original.text();
  expect(originalHtml).toContain('Kisteleki Kertbarát Kör');
  const originalBuildId = buildId(originalHtml);
  expect(await (await request.get(retainedProbe, { headers: authorization })).json()).toEqual({ loads: 1, renders: 1 });

  const replacement = await startSecondPreview(request, 4174);
  try {
    const reused = await request.get(`http://127.0.0.1:4174${retainedPath}`);
    expect(reused.status()).toBe(200);
    expect(reused.headers()['x-vinext-cache']).toBe('HIT');
    const reusedHtml = await reused.text();
    expect(reusedHtml).toBe(originalHtml);
    expect(buildId(reusedHtml)).toBe(originalBuildId);
    expect(await (await request.get(`http://127.0.0.1:4174${retainedProbe}`, { headers: authorization })).json())
      .toEqual({ loads: 0, renders: 0 });
  } finally { await stopPreview(replacement); }

  const restarted = await startSecondPreview(request, 4174);
  try {
    const persisted = await request.get(`http://127.0.0.1:4174${retainedPath}`);
    expect(persisted.status()).toBe(200);
    expect(persisted.headers()['x-vinext-cache']).toBe('HIT');
    const persistedHtml = await persisted.text();
    expect(persistedHtml).toBe(originalHtml);
    expect(buildId(persistedHtml)).toBe(originalBuildId);
    expect(await (await request.get(`http://127.0.0.1:4174${retainedProbe}`, { headers: authorization })).json())
      .toEqual({ loads: 0, renders: 0 });
  } finally { await stopPreview(restarted); }

  execFileSync('./node_modules/.bin/vite', ['build'], {
    cwd: process.cwd(), env: { ...process.env, ISR_PROBE_TOKEN: 'local-playwright-isr-probe' }, timeout: 90_000, stdio: 'pipe',
  });
  const nextBuild = await startSecondPreview(request, 4175);
  try {
    const isolated = await request.get(`http://127.0.0.1:4175${retainedPath}`);
    expect(isolated.status()).toBe(200);
    const isolatedHtml = await isolated.text();
    expect(isolatedHtml).toContain('Kisteleki Kertbarát Kör');
    expect(buildId(isolatedHtml)).not.toBe(originalBuildId);
    expect(await (await request.get(`http://127.0.0.1:4175${retainedProbe}`, { headers: authorization })).json())
      .toEqual({ loads: 1, renders: 1 });
  } finally { await stopPreview(nextBuild); }
});
