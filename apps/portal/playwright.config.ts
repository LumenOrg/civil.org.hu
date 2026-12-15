import { defineConfig } from '@playwright/test';

const workerPreview = process.env.PORTAL_PREVIEW === 'worker';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: {
    command: workerPreview
      ? 'pnpm build:vinext && pnpm exec vite preview --host 127.0.0.1 --port 4173'
      : 'pnpm exec next build --webpack && pnpm exec next start --hostname 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    env: { ISR_PROBE_TOKEN: 'local-playwright-isr-probe' },
  },
});
