import { expect, test } from '@playwright/test';

const LANGS = ['zh-CN', 'zh-TW', 'vi', 'en'];
const PICKUP_NOTE = {
  'zh-CN': /入口.*上车点.*坐标/,
  'zh-TW': /入口.*上車地點.*座標/,
  vi: /lối vào.*điểm đón.*tọa độ/,
  en: /entrance.*pickup point.*coordinates/,
};
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

// 收集报错和请求；地图图块换成本地图片，测试不访问外部网站
async function open(page, lang) {
  const seen = { errors: [], urls: [] };
  page.on('pageerror', (e) => seen.errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && seen.errors.push(m.text()));
  page.on('request', (r) => seen.urls.push(r.url()));
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ contentType: 'image/png', body: PIXEL }));
  if (lang) await page.addInitScript((l) => localStorage.setItem('guide-lang', l), lang);
  await page.goto('/');
  await expect(page.locator('.place-card')).toHaveCount(46);
  return seen;
}

for (const lang of LANGS) {
  for (const colorScheme of ['light', 'dark']) {
    test(`${lang} ${colorScheme}：无报错、无横向溢出、首屏不加载外部资源和地图库`, async ({ page, baseURL }) => {
      await page.emulateMedia({ colorScheme });
      const seen = await open(page, lang);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('#anchor-alert')).toHaveText(PICKUP_NOTE[lang]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(seen.urls.filter((u) => u.startsWith('http') && !u.startsWith(baseURL))).toEqual([]);
      expect(seen.urls.filter((u) => /leaflet/.test(u))).toEqual([]);
      expect(seen.errors).toEqual([]);
    });
  }
}

test('切换语言后，页头仍跟随滚动变化', async ({ page }) => {
  await open(page);
  await page.locator('[data-lang="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.evaluate(() => scrollTo(0, 800));
  await expect(page.locator('#site-header')).toHaveClass(/is-scrolled/);
});

test('地图滚到附近才加载，并与分类筛选一致', async ({ page }) => {
  const seen = await open(page);
  await page.locator('#map-section').scrollIntoViewIfNeeded();
  const anchors = 3;
  const markers = page.locator('.leaflet-marker-icon');
  await expect(markers).toHaveCount(46 + anchors - 1); // 豪福酒店和店内餐厅共用图钉
  await page.locator('[data-category="cafe"]').click();
  await expect(page.locator('.place-card')).toHaveCount(5);
  await expect(markers).toHaveCount(5 + anchors);
  expect(seen.errors).toEqual([]);
});

test('点“地图定位”会加载地图并打开店铺气泡', async ({ page }) => {
  await open(page);
  const card = page.locator('[data-place-card="jollibee-bach-dang"]');
  await card.locator('[data-locate-place]').click();
  const popup = page.locator('.leaflet-popup .map-popup-title');
  await expect(popup).toContainText('Jollibee');
  // 滚动途中地图不能再重画一次，否则气泡会消失
  await page.waitForTimeout(1500);
  await expect(popup).toContainText('Jollibee');
});

test('详情里能打开价目表，图片标明实拍或示意图', async ({ page }) => {
  await open(page);
  await expect(page.locator('[data-place-card="jollibee-bach-dang"] .media-kind-badge')).toHaveText('实拍');
  const gym = page.locator('[data-place-card="gym-anh-tu-cs2"]');
  await expect(gym.locator('.media-kind-badge')).toHaveText('示意图');
  await gym.locator('.card-footer [data-open-place]').click();
  await page.locator('#place-dialog .menu-photo-btn').click();
  await expect(page.locator('#lightbox-dialog img')).toHaveAttribute('src', '/images/photo_gym_anh_tu.webp');
});

test('Google 地图导航带店名和地点编号，切换外卖地点时同步更新', async ({ page }) => {
  await open(page);
  const mapsParams = async (selector) => new URL(await page.locator(selector).getAttribute('href')).searchParams;

  await page.locator('[data-place-card="fpt-long-chau-58"] .card-footer [data-open-place]').click();
  const pharmacy = await mapsParams('#place-dialog .dialog-footer a');
  expect(pharmacy.get('query')).toContain('FPT Long Châu & Phú Vinh');
  expect(pharmacy.get('query_place_id')).toBe('ChIJ46OlqFp7SjERjWUdln28h9k');
  await page.locator('#place-dialog [data-close-dialog]').click();

  const dorm = await mapsParams('#delivery-map-link');
  expect(dorm.get('query_place_id')).toBe('ChIJk59ejep7SjERmljpVnZJcBQ');
  expect(dorm.get('query')).toMatch(/\p{L}/u);
  await page.locator('#leaflet-map').scrollIntoViewIfNeeded();
  await page.locator('.hp-marker-anchor').click();
  const popup = await mapsParams('.leaflet-popup .map-popup-link');
  expect(popup.toString()).toBe(dorm.toString());
  await page.locator('#delivery-anchor').selectOption('haophuc');
  const hotel = await mapsParams('#delivery-map-link');
  expect(hotel.get('query')).toContain('Khách sạn Hào Phúc');
  expect(hotel.get('query_place_id')).toBe('ChIJE4M4DNF7SjERHCb74ir2Bl4');
});

test('安全响应头和缓存', async ({ request }) => {
  const home = await request.get('/');
  const asset = (await home.text()).match(/\/assets\/[^"]+\.js/)[0];
  for (const path of ['/', '/images/photo_jollibee.webp', asset]) {
    const headers = (await request.get(path)).headers();
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['x-frame-options'], path).toBe('SAMEORIGIN');
    expect(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin');
  }
  expect((await request.get(asset)).headers()['cache-control']).toContain('immutable');
});

test('正式网址可以被搜索引擎收录，预览网址不可以', async ({ request }) => {
  const robots = async (host) => {
    const response = await request.get('/', { headers: { host } });
    expect(response.status(), host).toBe(200);
    return response.headers()['x-robots-tag'];
  };
  expect(await robots('haiphong.alanzhu.dev')).toBeUndefined();
  expect(await robots('some-branch.haiphong.alanzhu.dev')).toBe('noindex');
});
