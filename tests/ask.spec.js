import { test, expect } from '@playwright/test';
import { labels } from '../src/client/ask/labels.js';
import { UI } from '../src/data/i18n.js';
import { pathFor } from '../src/render/context.js';
import { guide, answers } from '../worker/ask/guide.mjs';

async function open(page) {
  // 直达详情时 URL 先变化，页头稍后才根据宽度切换成桌面导航。
  await page.waitForLoadState('domcontentloaded');
  const mobile = page.viewportSize().width < 960;
  const menu = page.locator('#menu-toggle');
  await expect(menu).toBeVisible({ visible: mobile });
  if (mobile) await menu.click();
  else await expect(page.locator('#primary-nav')).toBeVisible();
  await page.locator('#ask-open').click();
  const dialog = page.locator('#ask-dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

async function mock(page, send) {
  await page.route('**/api/ask', route => {
    const request = route.request();
    if (request.method() === 'GET') return route.fulfill({ json: { ready: true } });
    return send(route, request.postDataJSON());
  });
}

for (const [lang, text] of Object.entries(labels)) {
  test(lang + '：问答按需加载，显示资料原文和本语言店铺，关闭清空对话', async ({ page, baseURL }) => {
    const requests = [];
    const matches = [{ id: 'bidv-bach-dang', fields: ['unionpay'] }];
    const reply = { matches, answers: answers(guide(lang), matches) };
    page.on('request', request => {
      if (/\/assets\/ask-[^/]+|\/api\/ask|openai\.com/.test(request.url())) requests.push(request.url());
    });
    await mock(page, (route, data) => {
      expect(data).toEqual({ question: text.hint, history: [], lang });
      const req = route.request();
      expect(req.headers().authorization).toBeUndefined();
      expect(req.headers().origin).toBe(baseURL);
      expect(req.headers().referer).toBeUndefined();
      return route.fulfill({ json: reply });
    });
    await page.goto(pathFor(lang));
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    expect(requests).toEqual([]);
    const panel = await open(page);
    await expect(panel.locator('#ask-privacy')).toHaveText(text.privacy);
    await expect(panel.getByRole('button', { name: text.send })).toBeDisabled();
    const input = panel.locator('textarea');
    await input.fill(text.hint);
    await panel.locator('[type=submit]').click();
    await expect(panel.getByRole('log')).toContainText(reply.answers[0].lines[0]);
    const href = pathFor(lang, matches[0].id);
    await expect(panel.locator('.ask-card')).toHaveAttribute('href', href);
    expect(requests.every(url => new URL(url).origin === baseURL)).toBe(true);
    expect(requests.filter(url => url.endsWith('/api/ask'))).toHaveLength(2);
    expect(await panel.evaluate(d => d.scrollWidth <= d.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await open(page);
    await expect(panel.getByRole('log')).toBeEmpty();
    await expect(input).toHaveValue('');
    await input.fill(text.hint);
    await panel.locator('[type=submit]').click();
    await panel.locator('.ask-card').click();
    await expect(page).toHaveURL(href);
    await open(page);
    await expect(panel.getByRole('log')).toBeEmpty();
    await panel.locator('header button').click();
    await expect(panel).toHaveCount(0);
  });
}

// 浏览器在路由拦截之后才加上 Fetch Metadata。让实际提交到达隔离的本地 Worker。
test('浏览器为问答请求添加同源标识，只发往本地预览且不携带来源页面', async ({ page, baseURL }) => {
  expect(new URL(baseURL).hostname).toBe('127.0.0.1');
  await page.route('**/api/ask', route => route.fulfill({ json: { ready: true } }), { times: 1 });
  await page.goto('/?category=dining');
  const dialog = await open(page);
  const next = page.waitForResponse(r => r.url() === baseURL + '/api/ask' && r.request().method() === 'POST');
  await dialog.locator('textarea').fill('营业时间');
  await expect(dialog.locator('[type=submit]')).toBeEnabled();
  await page.unroute('**/api/ask');
  await dialog.locator('[type=submit]').click();
  const res = await next;
  await res.finished();
  const headers = await res.request().allHeaders();
  expect(headers['sec-fetch-site']).toBe('same-origin');
  expect(headers.origin).toBe(baseURL);
  expect(headers.referer).toBeUndefined();
  expect(headers.authorization).toBeUndefined();
  expect(await res.json()).toEqual({ error: 'preview' });
});

test('问题长度按 Unicode 字符计算，前文限四轮，未知答案提供三条不附问题的外链', async ({ page }) => {
  const bodies = [];
  await mock(page, (route, data) => {
    bodies.push(data);
    return route.fulfill({ json: { answers: [], matches: [] } });
  });
  await page.goto('/');
  const panel = await open(page);
  const input = panel.locator('textarea');
  const send = panel.locator('[type=submit]');
  await input.fill('    ');
  await expect(send).toBeDisabled();
  await input.fill('🍜'.repeat(301));
  await expect(send).toBeDisabled();
  await expect(panel.locator('#ask-length')).toHaveText('301 / 300');
  await expect(panel.getByRole('status')).toHaveText(labels['zh-CN'].invalid);
  const questions = ['🍜'.repeat(300), '<b>可用资料</b>', '第二家呢', '还有吗', '营业时间', '附近呢'];
  for (const question of questions) {
    await input.fill(question);
    await send.click();
    await expect(input).toHaveValue('');
    await expect(panel.locator('.ask-question').last()).toHaveText(question);
  }
  expect(bodies).toHaveLength(6);
  expect(bodies[5].history).toEqual(questions.slice(1, 5).map(question => ({ question, matches: [] })));
  await expect(panel.locator('b')).toHaveCount(0);
  await expect(panel.getByRole('log')).toContainText(labels['zh-CN'].noInfo);
  const links = panel.locator('article').last().locator('a');
  expect(await links.evaluateAll(nodes => nodes.map(a => a.href))).toEqual([
    'https://www.google.com/', 'https://chatgpt.com/', 'https://gemini.google.com/',
  ]);
  expect(await links.evaluateAll(nodes => nodes.every(a => a.rel === 'noreferrer'))).toBe(true);
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => [localStorage, sessionStorage].some(s => JSON.stringify(s).includes('可用资料')))).toBe(false);
});

test('额满、余额、地区、超时等异常说明原因并保留输入，目录仍可用', async ({ page }) => {
  let code;
  await mock(page, route => route.fulfill({ status: 503, json: { error: code } }));
  await page.goto('/');
  for (code of ['limit', 'balance', 'busy', 'paused', 'timeout', 'upstream', 'unavailable', 'session', 'region']) {
    const panel = await open(page);
    const draft = '周末营业吗';
    await panel.locator('textarea').fill(draft);
    await panel.locator('[type=submit]').click();
    await expect(panel.getByRole('status')).toHaveText(labels['zh-CN'][code]);
    await expect(panel.locator('textarea')).toHaveValue(draft);
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
  }
  await page.locator('#directory [data-open-place]').first().click();
  await expect(page.locator('#place-dialog')).toBeVisible();
});

test('预览不发问题，掉线不打开问答也不请求 API', async ({ page, context }) => {
  const calls = [];
  page.on('request', request => {
    if (request.url().includes('/api/ask')) calls.push(request.method());
  });
  await page.goto('/');
  const panel = await open(page);
  await expect(panel.getByRole('status')).toHaveText(labels['zh-CN'].preview);
  await panel.locator('textarea').fill('测试');
  await expect(panel.locator('[type=submit]')).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await context.setOffline(true);
  await expect(page.locator('#offline-banner')).toBeVisible();
  if (await page.locator('#menu-toggle').isVisible()) await page.locator('#menu-toggle').click();
  await page.locator('#ask-open').click();
  await expect(page.locator('#offline-alert')).toContainText(UI['zh-CN'].offlineLimits);
  expect(calls).toEqual(['GET']);
});
