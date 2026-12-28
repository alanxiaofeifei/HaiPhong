import { test, expect } from '@playwright/test';
import { UI } from '../src/data/i18n.js';
import { labels } from '../src/client/feedback/labels.js';
import { pathFor } from '../src/render/context.js';

const widget = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const id = 'jollibee-bach-dang';

async function open(page) {
  if (await page.locator('#menu-toggle').isVisible()) await page.locator('#menu-toggle').click();
  await page.locator('#feedback-open').click();
  const panel = page.locator('#feedback-dialog');
  await expect(panel).toBeVisible();
  return panel;
}

async function mockWidget(page) {
  await page.route('**/api/feedback/config', route => route.fulfill({ json: { sitekey: 'test' } }));
  await page.route(widget, route => route.fulfill({
    contentType: 'application/javascript',
    body: `window.turnstile = {
      render(node, settings) {
        window.widgetSettings = settings;
        node.textContent = '✓';
        settings.callback(crypto.randomUUID());
        return 'test';
      },
      remove() {}
    }`,
  }));
}

for (const lang of Object.keys(UI)) {
  test(lang + ' 打开表单才请求配置，预览不取验证码，窄屏可以完整试填', async ({ page }) => {
    const requests = [];
    page.on('request', r => {
      if (r.url().includes('/api/feedback') || r.url().includes('/turnstile/') || /\/form-.*\.js/.test(r.url())) {
        requests.push(r.url());
      }
    });
    await page.goto(pathFor(lang));
    await page.evaluate(() => document.fonts.ready);
    expect(requests).toEqual([]);
    for (const width of [960, 1200, 1280, 320]) {
      await page.setViewportSize({ width, height: 680 });
      // resize 先于 ResizeObserver。等当前宽度的入口显示，再量菜单完成切换后的实际宽度。
      await expect(page.locator(width < 960 ? '#menu-toggle' : '#feedback-open')).toBeVisible();
      const header = await page.locator('#site-header').evaluate(node => [node.scrollWidth, node.clientWidth]);
      expect(header[1], lang + ' ' + width).toBe(width);
      expect(header[0], lang + ' ' + width).toBeLessThanOrEqual(header[1]);
    }
    const panel = await open(page);
    await expect(panel.getByRole('status')).toHaveText(labels[lang].preview);
    await expect(panel.locator('#feedback-privacy')).toHaveText(labels[lang].privacy);
    await expect(panel.locator('[name=kind] option')).toHaveCount(4);
    await panel.locator('[name=kind]').selectOption('correction');
    await panel.locator('[name=placeId]').selectOption(id);
    await panel.locator('textarea').fill('🎉'.repeat(500));
    await expect(panel.locator('small')).toHaveText('500 / 500');
    await expect(panel.locator('[type=submit]')).toBeDisabled();
    expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    expect(requests.some(url => url.endsWith('/api/feedback/config'))).toBe(true);
    expect(requests.some(url => url.includes('/turnstile/'))).toBe(false);
  });
}

test('店铺纠错自动带上 ID，验证失败和数据库错误保留输入，收到回执后才清空', async ({ page }) => {
  await mockWidget(page);
  const posted = [];
  await page.route('**/api/feedback', route => {
    posted.push(route.request().postDataJSON());
    if (posted.length === 1) return route.fulfill({ status: 400, json: { error: 'challenge' } });
    if (posted.length === 2) return route.fulfill({ status: 503, json: { error: 'unavailable' } });
    return route.fulfill({ status: 201, json: { sent: true } });
  });
  await page.goto('/p/' + id + '/');
  await page.locator('[data-feedback="' + id + '"]').click();
  const panel = page.locator('#feedback-dialog');
  const content = panel.locator('textarea');
  const notice = panel.getByRole('status');
  const send = panel.locator('[type=submit]');
  const nickname = panel.locator('input[name=nickname]');
  const text = labels['zh-CN'];
  await expect(panel.locator('[name=kind]')).toHaveValue('correction');
  await expect(panel.locator('[name=placeId]')).toHaveValue(id);
  await expect(panel).toContainText('只有管理员能看到，请不要填电话和房号');
  await send.click();
  await expect(notice).toHaveText(text.empty);
  await content.fill('越'.repeat(501));
  await send.click();
  await expect(notice).toHaveText(text.tooLong);
  await content.fill('请复核营业时间');
  await nickname.fill('访客');
  expect(posted).toHaveLength(0);
  for (const error of ['challenge', 'unavailable']) {
    await send.click();
    await expect(notice).toHaveText(text[error]);
    await expect(content).toHaveValue('请复核营业时间');
    await expect(nickname).toHaveValue('访客');
    await expect(send).toBeDisabled();
    await panel.getByRole('button', { name: text.retry, exact: true }).click();
    await expect(send).toBeEnabled();
  }
  await send.click();
  await expect(notice).toHaveText(text.sent);
  await expect(content).toHaveValue('');
  await expect(nickname).toHaveValue('');
  expect(new Set(posted.map(data => data.token)).size).toBe(3);
  expect(posted[0]).toEqual({ kind: 'correction', content: '请复核营业时间', nickname: '访客',
    placeId: id, token: expect.any(String) });
  expect(await page.evaluate(() => window.widgetSettings.action)).toBe('feedback');
});

test('重复、限流和断网均有提示，关闭重开仍保留本页草稿，重试不会上传本地数据', async ({ page }) => {
  await mockWidget(page);
  const text = labels.en;
  let count = 0;
  await page.route('**/api/feedback', route => {
    const data = route.request().postDataJSON();
    expect(data.placeId).toBe('');
    count++;
    if (count === 1) return route.abort();
    if (count === 2) return route.fulfill({ status: 409, json: { error: 'duplicate' } });
    return route.fulfill({ status: 429, json: { error: 'limit' } });
  });
  await page.goto('/en/');
  const panel = await open(page);
  const status = panel.getByRole('status');
  const message = 'Please check weekend opening hours';
  await panel.locator('textarea').fill(message);
  await expect(panel.locator('[type=submit]')).toBeEnabled();
  await page.evaluate(() => window.widgetSettings['expired-callback']());
  await expect(status).toHaveText(text.challenge);
  await panel.getByRole('button', { name: text.retry, exact: true }).click();
  for (const code of ['unavailable', 'duplicate', 'limit']) {
    await panel.locator('[type=submit]').click();
    await expect(status).toHaveText(text[code]);
    await expect(panel.locator('textarea')).toHaveValue(message);
    await page.keyboard.press('Escape');
    await open(page);
    await expect(panel.locator('textarea')).toHaveValue(message);
  }
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(message);
  expect(count).toBe(3);
});

test('从目录里的店铺纠错后，可以关掉表单继续查看店铺', async ({ page }) => {
  await page.goto('/vi/');
  const link = page.locator('#directory [data-open-place]').first();
  await link.click();
  const place = page.locator('#place-dialog');
  const button = place.locator('[data-feedback]');
  await expect(button).toBeVisible();
  const placeId = await button.getAttribute('data-feedback');
  await button.click();
  const panel = page.locator('#feedback-dialog');
  await expect(panel.locator('[name=placeId]')).toHaveValue(placeId);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(place).toBeVisible();
  await expect(button).toBeFocused();
});

test('断网时直接说明留言需要联网，不请求表单和验证服务', async ({ page, context }) => {
  const requests = [];
  page.on('request', r => {
    if (/\/form-.*\.js|\/api\/feedback|\/turnstile\//.test(r.url())) requests.push(r.url());
  });
  await page.goto('/p/' + id + '/');
  await context.setOffline(true);
  await expect(page.locator('#offline-banner')).toBeVisible();
  await page.locator('[data-feedback="' + id + '"]').click();
  await expect(page.locator('#offline-alert')).toContainText(UI['zh-CN'].offlineLimits);
  expect(requests).toEqual([]);
});
