import { test, expect } from '@playwright/test';
import { adminPage } from '../worker/admin-page.mjs';
import { readFile } from 'node:fs/promises';

test('预览后台与只读接口不公开，未登录时也不提供后台脚本', async ({ request }) => {
  for (const path of ['/admin', '/admin/', '/admin/client.js', '/admin/api/feedback', '/admin/api/week',
    '/api/feedback/pending']) {
    const r = await request.get(path, { maxRedirects: 0 });
    expect(r.status(), path).toBe(401);
    expect(r.headers()['cache-control']).toContain('no-store');
  }
  const config = await request.get('/api/feedback/config');
  expect(config.status()).toBe(503);
  expect(await config.json()).toEqual({ error: 'preview' });
});

test('管理员看到纯文字，确认后才能删除，复制只取打码数据', async ({ page, context, baseURL }) => {
  const text = '<b>只是文字</b><script>window.rendered=true</script>';
  const sample = { id: 1, kind: 'suggestion', content: text, nickname: '<i>访客</i>', created_at: Date.now() };
  const methods = [];
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL });
  await page.route('**/admin/**', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.pathname === '/admin/') {
      const response = adminPage(url.searchParams.get('lang'));
      return route.fulfill({ headers: Object.fromEntries(response.headers), body: await response.text() });
    }
    if (url.pathname === '/admin/client.js') return route.fulfill({
      contentType: 'text/javascript', body: await readFile(new URL('../public/admin/client.js', import.meta.url)),
    });
    if (url.pathname === '/admin/api/feedback') return route.fulfill({ json: { items: [sample], next: null } });
    if (url.pathname === '/admin/api/week') return route.fulfill({
      json: { items: [{ kind: 'correction', content: '更正 […]' }], next: null },
    });
    if (url.pathname !== '/admin/api/feedback/1' || req.headers().origin !== baseURL) return route.abort();
    methods.push(req.method());
    return route.fulfill({ json: {} });
  });
  for (const lang of ['en', 'vi', 'zh-TW', 'zh-CN']) {
    await page.goto('/admin/?lang=' + lang);
    await expect(page.locator('article p')).toHaveText(text);
    await expect(page.locator('article')).toContainText(sample.nickname);
    await expect(page.locator('article b, article script, article i')).toHaveCount(0);
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth && !window.rendered)).toBe(true);
  }
  await page.getByRole('button', { name: '复制本周留言' }).click();
  await expect(page.getByRole('status')).toHaveText('已复制');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('纠错 · 更正 […]');
  await page.getByText('标记已处理').click();
  await expect(page.getByText('已处理', { exact: true })).toBeVisible();
  page.once('dialog', dialog => dialog.dismiss());
  await page.getByText('删除').click();
  await expect(page.locator('article')).toHaveCount(1);
  page.once('dialog', dialog => dialog.accept());
  await page.getByText('删除').click();
  await expect(page.locator('article')).toHaveCount(0);
  expect(methods).toEqual(['PATCH', 'DELETE']);
});
