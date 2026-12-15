import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "portal",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-10",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      VINEXT_KV_CACHE: bindings.kv(),
      ...(process.env.ISR_PROBE_TOKEN ? { ISR_PROBE_TOKEN: bindings.text(process.env.ISR_PROBE_TOKEN) } : {}),
    },
  }),
});
