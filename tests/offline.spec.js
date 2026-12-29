import { expect, test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { UI } from '../src/data/i18n.js';
import { packageUrl } from '../src/lib/offline.js';
import { pathFor } from '../src/render/context.js';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (route) => route.fulfill({ status: 204 }));
});

async function panel(page) {
  const menu = page.locator('#menu-toggle');
  if (await menu.isVisible()) await menu.press('Enter');
  await page.locator('#offline-open').press('Enter');
  await expect(page.locator('#offline-dialog')).toBeVisible();
  await expect(page.locator('#offline-status')).not.toBeEmpty();
}

async function save(page, whileSaving) {
  const save = page.locator('#offline-save');
  await expect(save).toBeEnabled();
  await save.press('Enter');
  if (whileSaving) await whileSaving();
  // 更新时旧版容量会一直显示。必须等本次写入结束，再核对容量和操作按钮。
  await expect(page.locator('#offline-dialog:has(progress[hidden]) #offline-status'))
    .toContainText('MB', { timeout: 15000 });
  await expect(save).toBeEnabled();
  await expect(page.locator('#offline-feedback')).toBeEmpty();
  await page.keyboard.press('Escape');
}

async function packs(page) {
  return page.evaluate(async () => (await caches.keys()).filter((id) => id.startsWith('hp-guide-pack-')));
}

async function offline(page, path) {
  const response = await page.goto(path);
  expect(response.status()).toBe(200);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('data-saved-at', /^\d+$/);
  await expect(page.locator('#offline-banner')).toBeVisible();
}

for (const lang of ['zh-CN', 'zh-TW', 'vi', 'en']) {
  test(`${lang} 需主动保存，断网可开未访问店铺、分享筛选和本机计划`, async ({ page, context }) => {
    const home = pathFor(lang);
    const id = 'gym-anh-tu-cs2';
    const requests = [];
    page.on('request', (r) => {
      const url = new URL(r.url());
      requests.push(url.hostname === 'tile.openstreetmap.org' ? url.href : url.pathname);
    });
    await page.goto(home);
    await panel(page);
    await expect(page.locator('#offline-status')).toHaveText(UI[lang].offlineEmpty);
    expect(requests.filter((p) => /\/offline\/|\/p\/|guide-sw\.js/.test(p))).toEqual([]);
    expect(await packs(page)).toEqual([]);
    await save(page);
    expect(requests.filter((p) => p.includes('/offline/') || p.includes('/p/'))).toEqual([packageUrl(lang)]);
    expect(await packs(page)).toHaveLength(1);
    await context.setOffline(true);
    await offline(page, pathFor(lang, id));
    await page.locator('.dialog-hero-media img').evaluate((image) => image.decode());
    await page.locator('.dialog-hero-media').click();
    await expect(page.locator('#offline-alert')).toContainText(UI[lang].offlineLimits);
    await page.keyboard.press('Escape');
    await page.locator('[data-toggle-fav]').click();
    await page.locator('.dialog-footer [data-plan]').click();
    await expect(page.locator('[data-stop]')).toHaveCount(1);
    await page.locator('#plan-title').fill('OnlyOnDevice_594');
    await page.keyboard.press('Escape');

    await offline(page, home + '?anchor=haophuc&q=gym&saved=1');
    await expect(page.locator('#directory-search')).toHaveValue('gym');
    await expect(page.locator('[data-anchor="haophuc"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-place-card]')).toHaveCount(1);
    await expect(page.locator('#offline-map')).toBeVisible();
    await expect(page.locator('.map-shell')).toBeHidden();
    await page.locator('[data-anchor="vsip"]').click();
    await page.locator('#directory-search').fill('anh');
    await page.locator('[data-place-card] .card-footer [data-open-place]').click();
    await expect(page.locator('#place-dialog')).toBeVisible();
    await page.locator('.dialog-footer a[href^="https://"]').click();
    await expect(page.locator('#offline-alert')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL((url) => url.pathname === home && url.searchParams.get('anchor') === 'vsip');
    await page.locator('#plan-open').click();
    await expect(page.locator('#plan-title')).toHaveValue('OnlyOnDevice_594');
    await expect(page.locator('[data-stop]')).toHaveAttribute('data-stop', id);
    await page.keyboard.press('Escape');
    await offline(page, home + '?anchor=ngocphuong');
    await page.locator('[data-nearby="ngocphuong"] [data-open-place="18-coffee"]').click();
    await expect(page.locator('#place-dialog[open]')).toContainText('06:00–23:00');
    await expect(page.locator('#place-dialog [data-distance]')).toContainText('4');
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(home + '?anchor=ngocphuong');
    await offline(page, pathFor(lang, 'hao-phuc-restaurant') + '?anchor=haophuc');
    await expect(page.locator('[data-distance]')).toContainText(UI[lang].onSite);
    const absent = await page.goto(lang === 'en' ? '/' : '/en/');
    expect(absent.status()).toBe(503);
    await expect(page.locator('main')).toContainText(UI[lang].offlineMissing);
    await page.locator('main a').click();
    await expect(page.locator('#offline-banner')).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === home);
    expect(requests.some((p) => /leaflet|tile\.openstreetmap|OnlyOnDevice/.test(p))).toBe(false);

    const invalid = await page.evaluate(async () => {
      const result = [];
      for (const key of await caches.keys()) {
        const cache = await caches.open(key);
        for (const req of await cache.keys()) {
          const url = new URL(req.url);
          if (url.origin !== location.origin || url.search || /admin|\/api\/|leaflet|analytics|insights/.test(url.pathname)
            || (url.pathname.endsWith('.webp') && !/-(192|384)w.webp$/.test(url.pathname))) result.push(url.pathname);
          if (url.pathname.endsWith('/') && (await (await cache.match(req)).text()).includes('OnlyOnDevice_594')) result.push('note');
        }
      }
      return result;
    });
    expect(invalid).toEqual([]);
  });
}

test('中断或空间不足不会替换完整版本，更新后原子切换，移除不清空便签和收藏', async ({ page, context, request }) => {
  test.setTimeout(60000);
  await page.addInitScript(() => {
    const put = Cache.prototype.put;
    Cache.prototype.put = function (path, result) {
      if (window.outOfSpace && path === '/p/gym-anh-tu-cs2/') throw new DOMException('No space', 'QuotaExceededError');
      return put.call(this, path, result);
    };
  });
  const url = packageUrl('zh-CN');
  const source = await (await request.get(url)).json();
  const update = structuredClone(source);
  update.files['/'] = update.files['/'].replace('class="hero-title"', 'class="hero-title" data-build="next"');
  update.version = createHash('sha256').update(JSON.stringify(update.files)).digest('hex').slice(0, 16);
  const partial = structuredClone(source);
  delete partial.files['/p/gym-anh-tu-cs2/'];
  let next = null;
  const download = Promise.withResolvers();
  await page.route(url, async (route) => {
    if (next === update) await download.promise;
    return next ? route.fulfill({ json: next }) : route.abort('failed');
  });
  await page.goto('/');
  await panel(page);
  const action = page.locator('#offline-save');
  const report = page.locator('#offline-feedback');
  await action.click();
  await expect(report).toContainText(UI['zh-CN'].offlineError);
  expect(await packs(page)).toEqual([]);
  next = source;
  await save(page);
  const original = await packs(page);
  expect(original).toHaveLength(1);
  await panel(page);
  for (const [pkg, quota] of [[null, false], [partial, false], [source, true]]) {
    next = pkg;
    await page.evaluate((fail) => { window.outOfSpace = fail; }, quota);
    await action.click();
    await expect(action).toBeEnabled();
    await expect(report).toContainText(quota ? UI['zh-CN'].offlineQuota : UI['zh-CN'].offlineError);
    await expect(report).toContainText(UI['zh-CN'].offlineEarlier);
    expect(await packs(page)).toEqual(original);
  }
  await context.setOffline(true);
  await offline(page, '/');
  await expect(page.locator('.hero-title')).not.toHaveAttribute('data-build');
  await page.locator('[data-toggle-fav="gym-anh-tu-cs2"]').first().click();
  await page.locator('#plan-open').click();
  await page.locator('#plan-memo').fill('保留我的便签');
  await page.keyboard.press('Escape');
  await context.setOffline(false);
  next = update;
  await panel(page);
  await save(page, async () => {
    try {
      await expect(report).toHaveText(UI['zh-CN'].offlineDownload);
      await expect(page.locator('#offline-dialog progress')).toBeVisible();
      await expect(page.locator('#offline-status')).toContainText('MB');
      await expect(action).toBeDisabled();
      await expect(page.locator('#offline-remove')).toBeDisabled();
      expect(await packs(page)).toEqual(original);
    } finally {
      download.resolve();
    }
  });
  const changed = await packs(page);
  expect(changed).toHaveLength(1);
  expect(changed).not.toEqual(original);
  await context.setOffline(true);
  await offline(page, '/');
  await expect(page.locator('.hero-title')).toHaveAttribute('data-build', 'next');
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#offline-banner')).toBeHidden();
  await expect(page.locator('.hero-title')).not.toHaveAttribute('data-build');
  await panel(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#offline-remove').click();
  await expect(report).toContainText(UI['zh-CN'].offlineRemoved);
  expect(await packs(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.locator('[data-toggle-fav="gym-anh-tu-cs2"]').first()).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#plan-open').click();
  await expect(page.locator('#plan-memo')).toHaveValue('保留我的便签');
});

test('不支持离线存储时给出提示，在线目录仍可用', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'serviceWorker', { value: undefined }));
  await page.goto('/vi/');
  await panel(page);
  await expect(page.locator('#offline-status')).toHaveText(UI.vi.offlineUnsupported);
  await expect(page.locator('#offline-save')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#directory-search')).toBeEditable();
});
