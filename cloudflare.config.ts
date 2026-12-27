import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'haiphong-guide',
    main: './worker/index.mjs',
    compatibilityDate: '2026-12-27',
    assets: {
      directory: './dist',
      binding: 'ASSETS',
      notFoundHandling: 'single-page-application',
      htmlHandling: 'auto-trailing-slash',
    },
    routes: [
      {
        pattern: 'haiphong.alanzhu.dev',
        customDomain: true,
      },
    ],
    observability: {
      enabled: true,
      headSamplingRate: 1,
      logs: {
        enabled: true,
        persist: true,
        invocationLogs: true,
      },
      traces: {
        enabled: true,
        persist: true,
        headSamplingRate: 0.1,
      },
    },
  },
});
