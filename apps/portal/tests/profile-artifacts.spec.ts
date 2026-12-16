import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';
import { organizations } from '../src/catalog/organizations';
import { events } from '../src/catalog/events';

type Entry = { file: string; imports?: string[] };

test('production profile graphs and serialized props retain their public boundaries', async ({ request }) => {
  const worker = process.env.PORTAL_PREVIEW === 'worker';
  const root = worker ? '.cloudflare/output/v1/workers/default/assets' : '.next';
  const routes = [
    { path: '/', native: '/', worker: 'pages/index.tsx' },
    { path: '/o/kisteleki-kertbarat-kor', native: '/o/[slug]', worker: 'pages/o/[slug].tsx' },
    { path: '/e/kozossegi-kertnap', native: '/e/[slug]', worker: 'pages/e/[slug].tsx' },
    { path: '/search', native: '/search', worker: 'pages/search.tsx' },
  ];
  const nativeManifest = worker ? null : JSON.parse(await readFile(`${root}/build-manifest.json`, 'utf8')) as { pages: Record<string, string[]> };
  const viteManifest = worker ? JSON.parse(await readFile(`${root}/.vite/manifest.json`, 'utf8')) as Record<string, Entry> : null;
  for (const route of routes) {
    const files = new Set<string>();
    if (viteManifest) {
      const visited = new Set<string>();
      const visit = (key: string) => {
        if (visited.has(key)) return;
        visited.add(key);
        const entry = viteManifest[key];
        if (!entry) throw new Error(`Missing manifest entry ${key}`);
        if (entry.file.endsWith('.js')) files.add(entry.file);
        for (const imported of entry.imports ?? []) visit(imported);
      };
      visit('pages/_app.tsx');
      visit(route.worker);
    } else if (nativeManifest) {
      for (const file of [...nativeManifest.pages['/_app'], ...nativeManifest.pages[route.native]]) {
        if (file.endsWith('.js')) files.add(file);
      }
    }
    const chunks = await Promise.all([...files].map((file) => readFile(`${root}/${file}`)));
    const graph = Buffer.concat(chunks).toString('utf8');
    if (route.path.startsWith('/o/') || route.path.startsWith('/e/')) {
      for (const catalog of [organizations, events]) {
        expect(catalog.every(({ id }) => graph.includes(id)), `complete catalog in ${route.path} client graph`).toBe(false);
      }
    }
    const response = await request.get(route.path);
    expect(response.status()).toBe(200);
    const serialized = (await response.text()).match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
    if (!serialized) throw new Error(`Missing page props for ${route.path}`);
    const props = JSON.parse(serialized).props.pageProps;
    if (route.path.startsWith('/o/') || route.path.startsWith('/e/')) {
      const text = JSON.stringify(props);
      for (const catalog of [organizations, events]) expect(catalog.every(({ id }) => text.includes(id))).toBe(false);
    }
    console.log(JSON.stringify({ runtime: worker ? 'worker' : 'native', path: route.path, raw: chunks.reduce((sum, chunk) => sum + chunk.length, 0), gzip: chunks.reduce((sum, chunk) => sum + gzipSync(chunk).length, 0), props: Buffer.byteLength(JSON.stringify(props)) }));
  }
});
