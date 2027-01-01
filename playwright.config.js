import { defineConfig, devices } from '@playwright/test';

// 默认用系统里的 Chrome（GitHub Actions 自带）。没有 Chrome 时用 CHROMIUM_PATH 指定浏览器。
const browser = process.env.CHROMIUM_PATH
  ? { launchOptions: { executablePath: process.env.CHROMIUM_PATH } }
  : { channel: 'chrome' };

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  // 资源紧张的本地浏览器可逐个运行。CI 保持默认并发，测试和超时不变。
  workers: !process.env.CI && process.env.GUIDE_TEST_SERIAL === '1' ? 1 : undefined,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4173', ...browser },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
