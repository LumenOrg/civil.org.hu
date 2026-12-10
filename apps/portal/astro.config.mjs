import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// A single timestamp is embedded in both prerendered pages and client fixture imports.
process.env.PUBLIC_FIXTURE_REFERENCE_ISO = new Date().toISOString();

export default defineConfig({
  output: 'static',
  integrations: [react()],
  vite: {
    css: {
      preprocessorOptions: {
        scss: { quietDeps: true, silenceDeprecations: ['if-function'] },
      },
    },
  },
});
