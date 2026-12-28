import { expect, test } from '@playwright/test';
import { UI } from '../src/data/i18n.js';

const entry = /\/assets\/index-[\w-]+\.(css|js)$/;
const manifest = '/guide-entry.json';
const failure = (kind) => ({ status: 404, body: '', contentType: kind === 'css' ? 'text/css' : 'text/javascript' });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
});

for (const [kind, path] of [['css', '/?anchor=haophuc&q=gym#directory'], ['js', '/vi/p/gym-anh-tu-cs2/']]) {
  test(`主 ${kind} 首次请求 404 后恢复，保留当前页面与筛选`, async ({ page }) => {
    let failed = 0;
    const requests = [];
    page.on('request', (r) => { if (r.isNavigationRequest()) requests.push(r.url()); });
    await page.route(entry, (route) => {
      if (!failed && route.request().url().endsWith('.' + kind)) {
        failed++;
        return route.fulfill(failure(kind));
      }
      return route.continue();
    });
    const check = page.waitForRequest(manifest);
    await page.goto(path);
    const probe = await check;
    expect(probe.headers().referer).toBeUndefined();
    await expect.poll(() => requests.length, { timeout: 12000 }).toBe(2);
    await expect(page.locator('#entry-notice')).toBeHidden();
    await expect(page.locator('#site-header')).toHaveCSS('position', 'sticky');
    await expect(page.locator('#theme-toggle svg')).toBeVisible();
    await expect(page).toHaveURL(path);
    expect(requests[0]).toBe(requests[1]);
    expect(failed).toBe(1);
    await page.locator('#plan-open').click();
    await expect(page.locator('#plan-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    if (kind === 'css') {
      await expect(page.locator('#directory-search')).toHaveValue('gym');
      await expect(page.locator('[data-anchor="haophuc"]')).toHaveAttribute('aria-pressed', 'true');
      await page.locator('#picker-roll-btn').click();
      await expect(page.locator('#picker-result-slot a[data-open-place]')).toBeVisible();
    } else {
      await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
      await expect(page.locator('#dialog-title')).toContainText('Gym Anh Tú');
    }
  });
}

test('持续缺文件时不循环刷新。可手动恢复，两种失败也只启动一次检查', async ({ page }) => {
  let broken = true;
  let loads = 0;
  let probes = 0;
  page.on('request', (r) => {
    if (r.isNavigationRequest()) loads++;
    if (r.url().endsWith(manifest)) probes++;
  });
  await page.route(entry, (route) => {
    const req = route.request();
    if (!broken || req.resourceType() === 'fetch') return route.continue();
    return route.fulfill(failure(req.url().split('.').at(-1)));
  });
  await page.goto('/en/');
  await expect.poll(() => loads, { timeout: 10000 }).toBe(2);
  await expect(page.locator('#entry-notice')).toBeVisible();
  await expect(page.locator('#entry-notice')).toContainText(UI.en.entryFailed);
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('navigation')[0].type)).toBe('reload');
  expect(await page.evaluate(() => Number(sessionStorage.getItem('hp-guide-entry-reload')))).toBeGreaterThan(0);
  broken = false;
  await page.locator('#entry-notice button').press('Enter');
  await expect(page.locator('#theme-toggle svg')).toBeVisible();
  await expect(page.locator('#entry-notice')).toBeHidden();
  expect(loads).toBe(3);
  expect(probes).toBe(1);
});

test('失败后已经输入的内容原样保留，不因检查完成而跳页', async ({ page }) => {
  let navigations = 0;
  page.on('request', (r) => { if (r.isNavigationRequest()) navigations++; });
  await page.route(entry, (r) => r.request().resourceType() === 'script'
    ? r.fulfill(failure('js')) : r.continue());
  let release;
  const pending = new Promise((resolve) => { release = resolve; });
  await page.route(manifest, async (route) => { await pending; await route.continue(); });
  const check = page.waitForRequest(manifest);
  await page.goto('/zh-tw/');
  await check;
  await expect(page.locator('#entry-notice')).toContainText(UI['zh-TW'].entryFailed);
  await page.locator('#directory-search').fill('我剛輸入的文字');
  const finish = page.waitForEvent('requestfinished', (r) => entry.test(r.url()) && r.resourceType() === 'fetch');
  release();
  await finish;
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#directory-search')).toHaveValue('我剛輸入的文字');
  expect(navigations).toBe(1);
});

test('正常打开和非入口资源失败不探测版本，离线页面不会自动刷新', async ({ page, context }) => {
  const requests = [];
  page.on('request', (r) => { if (r.url().endsWith(manifest)) requests.push(r.url()); });
  await page.route(/\/images\/hero_.*\.webp$/, (r) => r.abort());
  await page.goto('/');
  await expect(page.locator('#theme-toggle svg')).toBeVisible();
  await expect(page.locator('#entry-notice')).toBeHidden();
  const menu = page.locator('#menu-toggle');
  if (await menu.isVisible()) await menu.click();
  await page.locator('#offline-open').click();
  await page.locator('#offline-save').click();
  await expect(page.locator('#offline-status')).toContainText('MB', { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#offline-banner')).toBeVisible();
  await page.locator('script[type=module][src]').first().evaluate((script) => script.dispatchEvent(new Event('error')));
  await expect(page.locator('#entry-notice')).toBeHidden();
  expect(requests).toEqual([]);
});

test('发布清单持续不可用时最多尝试三次，保留手动入口', async ({ page }) => {
  let loads = 0;
  let probes = 0;
  const extra = [];
  page.on('request', (r) => {
    if (r.isNavigationRequest()) loads++;
    if (r.resourceType() === 'fetch' && entry.test(r.url())) extra.push(r.url());
  });
  await page.route(entry, (route) => route.request().url().endsWith('.js')
    ? route.fulfill(failure('js')) : route.continue());
  await page.route(manifest, (route) => {
    probes++;
    if (probes === 1) return route.fulfill({ status: 404, body: '' });
    if (probes === 2) return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>Unavailable</p>' });
    return route.fulfill({ json: { css: '/assets/index-abc.css', js: '/unrelated.js' } });
  });
  // 让三个真实的请求按实际间隔发出，再快进两分钟，确认没有第四次。
  // 浏览器可能取消读取 404 的响应体，因此记录收到的响应头。
  const statuses = [];
  page.on('response', (r) => { if (r.url().endsWith(manifest)) statuses.push(r.status()); });
  await page.clock.install();
  await page.goto('/vi/');
  await expect(page.locator('#entry-notice')).toContainText(UI.vi.entryFailed);
  await expect.poll(() => statuses, { timeout: 23000 }).toEqual([404, 200, 200]);
  expect(probes).toBe(3);
  await page.clock.fastForward(125000);
  expect(probes).toBe(3);
  expect(extra).toEqual([]);
  expect(loads).toBe(1);
  await expect(page.locator('#entry-notice button')).toBeVisible();
});
