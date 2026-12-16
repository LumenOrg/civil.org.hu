import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const specs = args.filter((arg) => arg.endsWith('.spec.ts'));
if (specs.length !== 1 && !args.includes('--list')) {
  throw new Error('Run one ISR spec per build to keep its cache lifecycle isolated.');
}

const isolated = mkdtempSync(join(tmpdir(), 'civil-portal-isr-'));
function replace(file, original, replacement) {
  const path = resolve(isolated, file);
  const source = readFileSync(path, 'utf8');
  if (!source.includes(original)) throw new Error(`Expected fixture insertion point in ${file}`);
  writeFileSync(path, source.replace(original, replacement));
}

try {
  for (const directory of ['pages', 'public', 'scripts', 'src', 'tests']) {
    cpSync(resolve(root, directory), resolve(isolated, directory), { recursive: true });
  }
  for (const file of ['package.json', 'next-env.d.ts', 'tsconfig.json', 'vite.config.ts', 'cloudflare.config.ts', 'playwright.config.ts']) {
    cpSync(resolve(root, file), resolve(isolated, file));
  }
  symlinkSync(resolve(root, 'node_modules'), resolve(isolated, 'node_modules'), 'dir');
  cpSync(resolve(isolated, 'tests/fixtures/isr-probe-api.ts'), resolve(isolated, 'pages/api/__isr-probe.ts'));
  replace('pages/api/__isr-probe.ts', "from './isr-scenario'", "from '../../tests/fixtures/isr-scenario'");

  const organizationInterval = process.env.PORTAL_ISR_VERSION_TEST === '1' ? 3600 : 2;
  replace('pages/o/[slug].tsx', 'revalidate: 3600 };', `revalidate: process.env.ISR_PROBE_TOKEN ? ${organizationInterval} : 3600 };`);
  replace('pages/e/[slug].tsx', 'revalidate: 900 };', 'revalidate: process.env.ISR_PROBE_TOKEN ? 2 : 900 };');
  replace('pages/index.tsx', 'revalidate: 900 };', 'revalidate: process.env.ISR_PROBE_TOKEN ? 2 : 900 };');
  for (const page of ['pages/o/[slug].tsx', 'pages/e/[slug].tsx']) {
    replace(page, 'revalidate: 60 }', 'revalidate: process.env.ISR_PROBE_TOKEN ? 2 : 60 }');
  }
  replace('cloudflare.config.ts', 'VINEXT_KV_CACHE: bindings.kv(),', "VINEXT_KV_CACHE: bindings.kv(),\n      ISR_PROBE_TOKEN: bindings.text('local-playwright-isr-probe'),");

  replace('pages/o/[slug].tsx', "import { recordPageWork } from '../../src/testing/isrProbe';", "import { recordPageWork } from '../../src/testing/isrProbe';\nimport { readScenario, resolveOrganization, reviseEvents } from '../../tests/fixtures/isr-scenario';");
  replace('pages/o/[slug].tsx', "const organization = staticCatalog.organizations.find((item) => item.slug === slug);", "const original = staticCatalog.organizations.find((item) => item.slug === slug);\n  recordPageWork(original?.id ?? slug, 'loads');\n  await readScenario(original?.id ?? slug);\n  const organization = resolveOrganization(original, slug);");
  replace('pages/o/[slug].tsx', "  recordPageWork(organization.id, 'loads');\n", '');
  replace('pages/o/[slug].tsx', 'organizationEvents(organization.id, staticCatalog.events, referenceDay)', 'organizationEvents(organization.id, reviseEvents(staticCatalog.events), referenceDay)');

  replace('pages/e/[slug].tsx', "import { recordPageWork } from '../../src/testing/isrProbe';", "import { recordPageWork } from '../../src/testing/isrProbe';\nimport { readScenario, reviseEvent, reviseOrganization } from '../../tests/fixtures/isr-scenario';");
  replace('pages/e/[slug].tsx', "const event = staticCatalog.events.find((item) => item.slug === slugParam);", "const original = staticCatalog.events.find((item) => item.slug === slugParam);\n  recordPageWork(slugParam, 'loads');\n  await readScenario(slugParam);\n  const event = original && reviseEvent(original);");
  replace('pages/e/[slug].tsx', "  recordPageWork(event.slug, 'loads');\n", '');
  replace('pages/e/[slug].tsx', 'organizer ? toLink(organizer) : null', 'organizer ? toLink(reviseOrganization(organizer)) : null');
  replace('pages/e/[slug].tsx', 'event.coHostIds?.includes(item.id)).map(toLink)', 'event.coHostIds?.includes(item.id)).map((item) => toLink(reviseOrganization(item)))');
  replace('pages/e/[slug].tsx', 'event.contributorIds?.includes(item.id)).map(toLink)', 'event.contributorIds?.includes(item.id)).map((item) => toLink(reviseOrganization(item)))');

  replace('pages/index.tsx', "import { recordPageWork } from '../src/testing/isrProbe';", "import { recordPageWork } from '../src/testing/isrProbe';\nimport { readScenario, reviseCatalog } from '../tests/fixtures/isr-scenario';");
  replace('pages/index.tsx', "recordPageWork('home', 'loads');", "recordPageWork('home', 'loads');\n  await readScenario('home');\n  const catalog = reviseCatalog(staticCatalog);");
  replace('pages/index.tsx', 'selectHomeContent(staticCatalog, homeContent, referenceDay)', 'selectHomeContent(catalog, homeContent, referenceDay)');
  replace('pages/index.tsx', 'selectFeaturedEventCandidates(staticCatalog.events, homeContent.eventIds)', 'selectFeaturedEventCandidates(catalog.events, homeContent.eventIds)');
  replace('pages/index.tsx', 'staticCatalog.organizations.map(', 'catalog.organizations.map(');
  replace('pages/index.tsx', 'staticCatalog.events.map(', 'catalog.events.map(');
  replace('pages/index.tsx', 'staticCatalog.organizations.find(', 'catalog.organizations.find(');

  const child = spawn(resolve(root, 'node_modules/.bin/playwright'), ['test', ...args], {
    cwd: isolated, env: { ...process.env, PORTAL_ISR_TEST: '1' }, stdio: 'inherit',
  });
  const status = await new Promise((resolveStatus, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => resolveStatus({ code, signal }));
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
  });
  process.exitCode = status.signal ? 1 : status.code ?? 1;
} finally {
  rmSync(isolated, { recursive: true, force: true });
}
