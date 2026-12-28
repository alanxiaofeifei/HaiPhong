import { bindings, defineConfig, triggers } from 'cf/config';
import * as entrypoint from './worker/index.mjs' with { type: 'cf-worker' };

// 静态文件目录不在这里设置：它就是 Vite 的构建结果（含 public/）。
export default defineConfig(({ isPreview }) => ({
  worker: {
    name: 'haiphong-guide',
    entrypoint,
    compatibilityDate: '2026-12-27',
    ...(!isPreview && { placement: { region: 'aws:ap-southeast-1' } }),
    // 每个 PR 的预览网址是 <分支名>.haiphong.alanzhu.dev。
    // 不用 workers.dev 做预览：那种网址会带上账号名，而 PR 是公开的。
    domains: [{ hostname: 'haiphong.alanzhu.dev', production: true, previews: true }],
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
      runWorkerFirst: ['/api/*', '/admin', '/admin/*'],
    },
    env: {
      ASSETS: bindings.assets(),
      // 预览是公开的。只给正式构建声明数据库和运行时密钥。
      ...(!isPreview && {
        DB: bindings.d1({ name: 'haiphong-guide-db' }),
        TURNSTILE_SITE_KEY: bindings.secret(),
        TURNSTILE_SECRET: bindings.secret(),
        RATE_LIMIT_SECRET: bindings.secret(),
        ACCESS_TEAM_DOMAIN: bindings.secret(),
        ACCESS_AUD: bindings.secret(),
        FEEDBACK_READ_TOKEN: bindings.secret(),
        OPENAI_API_KEY: bindings.secret(),
      }),
    },
    // 越南时间 00:00 清理前一天的限流记录。
    triggers: isPreview ? [] : [triggers.scheduled({ schedule: '0 17 * * *' })],
    observability: {
      enabled: true,
      headSamplingRate: 1,
      issues: { enabled: false },
      logs: {
        enabled: true,
        persist: true,
        // 逐次请求日志可能包含 CF-Connecting-IP。保留错误日志和性能追踪。
        invocationLogs: false,
      },
      traces: {
        enabled: true,
        persist: true,
        headSamplingRate: 0.1,
      },
    },
  },
}));
