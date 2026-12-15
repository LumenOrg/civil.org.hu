import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const specs = args.filter((arg) => arg.endsWith('.spec.ts'));
if (specs.length !== 1 && !args.includes('--list')) {
  throw new Error('Run one ISR spec per build to keep its cache lifecycle isolated.');
}
const fixture = resolve(root, 'tests/fixtures/isr-probe-api.ts');
const staged = resolve(root, 'pages/api/__isr-probe.ts');
if (existsSync(staged)) throw new Error(`Refusing to overwrite ${staged}`);

const temporaryFreshness = [
  ['pages/o/[slug].tsx', 'revalidate: 3600 };', "revalidate: process.env.ISR_PROBE_TOKEN && organization.id === 'org-kulturter' ? 2 : 3600 };"],
  ['pages/e/[slug].tsx', 'revalidate: 900 };', 'revalidate: process.env.ISR_PROBE_TOKEN ? 2 : 900 };'],
  ['pages/index.tsx', 'revalidate: 900 };', 'revalidate: process.env.ISR_PROBE_TOKEN ? 2 : 900 };'],
  ['cloudflare.config.ts', 'VINEXT_KV_CACHE: bindings.kv(),', "VINEXT_KV_CACHE: bindings.kv(),\n      ISR_PROBE_TOKEN: bindings.text('local-playwright-isr-probe'),"],
];
const originals = new Map();
try {
  copyFileSync(fixture, staged);
  for (const [file, original, replacement] of temporaryFreshness) {
    const path = resolve(root, file);
    const source = readFileSync(path, 'utf8');
    if (!source.includes(original)) throw new Error(`Expected production freshness in ${file}`);
    originals.set(path, source);
    writeFileSync(path, source.replace(original, replacement));
  }
  const child = spawn(resolve(root, 'node_modules/.bin/playwright'), ['test', ...args], {
    cwd: root, env: { ...process.env, PORTAL_ISR_TEST: '1' }, stdio: 'inherit',
  });
  const status = await new Promise((resolveStatus, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => resolveStatus({ code, signal }));
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
  });
  if (status.signal) process.exitCode = 1;
  else process.exitCode = status.code ?? 1;
} finally {
  for (const [path, source] of originals) writeFileSync(path, source);
  rmSync(staged);
}
