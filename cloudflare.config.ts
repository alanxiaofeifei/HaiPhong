import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from './worker/index.mjs' with { type: 'cf-worker' };

// 静态文件目录不在这里设置：它就是 Vite 的构建结果（含 public/）。
export default defineConfig({
  worker: {
    name: 'haiphong-guide',
    entrypoint,
    compatibilityDate: '2026-12-27',
    domains: ['haiphong.alanzhu.dev'],
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: 'single-page-application',
    },
    env: {
      ASSETS: bindings.assets(),
    },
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
