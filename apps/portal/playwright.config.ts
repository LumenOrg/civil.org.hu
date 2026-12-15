import { defineConfig } from '@playwright/test';

const workerPreview = process.env.PORTAL_PREVIEW === 'worker';
const isrRun = process.env.PORTAL_ISR_TEST === '1';

export default defineConfig({
  testDir: './tests',
  testMatch: isrRun ? '**/isr-*.spec.ts' : '**/*.spec.ts',
  testIgnore: isrRun ? [] : ['**/isr-*.spec.ts'],
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: {
    command: workerPreview
      ? './node_modules/.bin/vite build && ./node_modules/.bin/vite preview --host 127.0.0.1 --port 4173'
      : './node_modules/.bin/next build --webpack && ./node_modules/.bin/next start --hostname 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    env: isrRun ? { ISR_PROBE_TOKEN: 'local-playwright-isr-probe' } : {},
  },
});
