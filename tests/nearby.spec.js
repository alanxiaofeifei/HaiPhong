import { expect, test } from '@playwright/test';
import { ANCHOR_BY_ID } from '../src/data/anchors.js';
import { UI } from '../src/data/i18n.js';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
});

const guesthouse = ANCHOR_BY_ID.ngocphuong;
const shop = 'https://maps.app.goo.gl/Ps4mXHoc1PprtDbb6';

for (const [lang, home] of Object.entries({ 'zh-CN': '/', 'zh-TW': '/zh-tw/', vi: '/vi/', en: '/en/' })) {
  test(`${lang} 只列三处收件地，玉凤地址和地标分开，个人输入不进入导航或请求`, async ({ page }) => {
    const requests = [];
    page.on('request', (r) => requests.push(r.url(), r.postData() ?? ''));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (value) => { window.copied = value; } } });
    });
    await page.goto(home);
    const select = page.locator('#delivery-anchor');
    await expect(select).toHaveValue('dorm');
    expect(await select.locator('option').evaluateAll((items) => items.map((o) => o.value)))
      .toEqual(['dorm', 'ngocphuong', 'haophuc']);
    await select.selectOption('ngocphuong');
    await expect(select.locator(':checked')).toHaveText(guesthouse.label[lang]);
    await expect(page.locator('#delivery-map-note')).toHaveText(guesthouse.mapNote[lang]);
    await page.locator('#delivery-room').fill('ROOM_TEST_ONLY');
    await page.locator('#delivery-name').fill('NAME_TEST_ONLY');
    await page.locator('#copy-delivery-addr').click();
    expect(await page.evaluate(() => window.copied)).toBe(
      'Nhà nghỉ Ngọc Phượng, Tổ dân phố 4, Thuỷ Sơn, Thuỷ Nguyên, Hải Phòng (cạnh Shop For Teen) · Phòng ROOM_TEST_ONLY · NAME_TEST_ONLY · Gửi lễ tân giúp mình'
    );
    await expect(page.locator('#delivery-map-link')).toHaveAttribute('href', shop);
    await select.selectOption('haophuc');
    await expect(page.locator('#delivery-map-note')).toBeHidden();
    await expect(page.locator('#delivery-map-link')).toHaveAttribute('href', /ChIJE4M4DNF7SjERHCb74ir2Bl4/);
    await page.locator('[data-anchor="ngocphuong"]').click();
    await expect(page.locator('#anchor-alert')).toHaveText(guesthouse.mapNote[lang]);
    await expect(page).toHaveURL(home + '?anchor=ngocphuong');
    expect(requests.join(' ')).not.toContain('_TEST_ONLY');
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('_TEST_ONLY');
  });
}

test('玉凤以第 4 居民组估算步行，切换出发地和直达链接都正确，导航使用隔壁店铺', async ({ page }) => {
  await page.goto('/');
  await page.locator('#picker-range').selectOption('walk10');
  await page.locator('[data-anchor="ngocphuong"]').click();
  await page.locator('[data-radius="walk10"]').click();
  await expect(page.locator('[data-place-card="banh-mi-sai-gon"]')).toHaveCount(0);
  const card = page.locator('[data-place-card="kfc-thuy-nguyen"]');
  await expect(card.locator('.media-distance')).toHaveText('步行 6 分');
  const store = page.locator('[data-place-card="lan-chi-dt359"]');
  await expect(store.locator('.card-title')).not.toContainText('18 分');
  await expect(store.locator('.media-distance')).toHaveText('步行 6 分');
  await expect(store.locator('.tag-row')).toContainText('从俊鲜步行 18 分');
  const pick = await page.locator('#picker-result-slot [data-open-place]').getAttribute('data-open-place');
  await expect(page.locator(`[data-place-card="${pick}"]`)).toHaveCount(1);
  await page.locator('#map-section').scrollIntoViewIfNeeded();
  const marker = page.locator('.hp-marker-anchor');
  await expect(marker).toHaveText('A2');
  await marker.click();
  await expect(page.locator('.map-popup-meta')).toContainText('第 4 居民组');
  await expect(page.locator('.map-popup-link')).toHaveAttribute('href', shop);
  await card.locator('.card-title a').click();
  await expect(page).toHaveURL('/p/kfc-thuy-nguyen/?anchor=ngocphuong&radius=walk10');
  await page.reload();
  await expect(page.locator('.place-page [data-distance]')).toContainText('第 4 居民组估算');
  await page.locator('.dialog-footer [data-plan]').click();
  const panel = page.locator('#plan-panel');
  await expect(panel.locator('select')).toHaveValue('ngocphuong');
  await expect(panel.locator('.plan-route')).toContainText(guesthouse.mapNote['zh-CN']);
  const route = new URL(await panel.locator('.plan-route a').getAttribute('href'));
  expect(route.searchParams.get('origin')).toBe('Shop For Teen');
  // 分享链接中的公开 ftid 两段分别以小端序存放在商店的地点编号中。
  const id = Buffer.from(route.searchParams.get('origin_place_id'), 'base64url');
  expect(id.readBigUInt64LE(3)).toBe(0x314a7b8933fcfd97n);
  expect(id.readBigUInt64LE(12)).toBe(0xf824008fbaf7f843n);
  await panel.locator('select').selectOption('vsip');
  await expect(panel.locator('.plan-route')).not.toContainText('Shop For Teen');
  await expect(panel.locator('.plan-route a')).toHaveText(UI['zh-CN'].planNavigate + ' ↗');
});

test('豪福餐厅和酒店共用导航图钉，独立展示早餐信息，不套用酒店评分', async ({ page }) => {
  await page.goto('/?anchor=haophuc&radius=walk10');
  const card = page.locator('[data-place-card="hao-phuc-restaurant"]');
  await expect(card.locator('.media-distance')).toHaveText('酒店内');
  await expect(card.locator('.card-rating')).toContainText('暂无独立评分');
  await expect(page.locator('[data-place-card="huong-sen-vsip"]')).toBeVisible();
  await card.locator('[data-locate-place]').click();
  const popup = page.locator('.leaflet-popup');
  await expect(popup.locator('.map-popup-title')).toContainText('豪福酒店');
  await popup.locator('[data-open-place="hao-phuc-restaurant"]').click();
  const detail = page.locator('#place-dialog[open]');
  await expect(detail).toContainText('07:00–10:00');
  await expect(detail).toContainText('成人早餐 140,000₫/位');
  await expect(detail.locator('[data-distance]')).toHaveText('酒店内');
  await expect(detail.locator('.inspector-box')).toContainText('到店提示');
  await expect(detail.locator('a[href*="vn.trip.com"]')).toHaveCount(1);
  await expect(detail.locator('.place-reviews')).toHaveCount(0);
  const hotel = ANCHOR_BY_ID.haophuc.googlePlaceId;
  const map = new URL(await detail.locator('.dialog-footer a').getAttribute('href'));
  expect(map.searchParams.get('query_place_id')).toBe(hotel);
  await detail.locator('[data-plan]').click();
  const plan = page.locator('#plan-panel');
  await expect(plan.locator('.plan-estimate')).toContainText('步行约 0 分钟');
  await plan.locator('select').selectOption('dorm');
  const route = new URL(await plan.locator('.plan-route a').getAttribute('href'));
  expect(route.searchParams.get('destination_place_id')).toBe(hotel);
});

test('三处住宿各有四个周边链接，切换和详情返回后保留出发地，公司的入口独立', async ({ page }) => {
  await page.goto('/?radius=walk10');
  const group = page.locator('[data-nearby]:visible');
  for (const [id, sample] of [['dorm', 'banh-mi-sai-gon'], ['ngocphuong', 'hien-minh-68'], ['haophuc', 'hao-phuc-restaurant']]) {
    await page.locator(`[data-anchor="${id}"]`).click();
    await expect(group).toHaveAttribute('data-nearby', id);
    await expect(group.locator('a')).toHaveCount(4);
    const link = group.locator(`[data-open-place="${sample}"]`);
    const url = page.url();
    await link.click();
    await expect(page.locator('#place-dialog')).toBeVisible();
    const params = (href) => [...new URL(href).searchParams].sort();
    expect(params(page.url())).toEqual(params(url));
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(url);
    await expect(link).toBeFocused();
  }
  await page.locator('[data-anchor="vsip"]').click();
  await expect(group).toHaveCount(0);
  await page.goto('/en/?anchor=ngocphuong&radius=walk10&category=cafe');
  await expect(page.locator('[data-place-card="18-coffee"]')).toBeVisible();
  await page.locator('[data-lang="vi"]').click();
  await expect(group).toHaveAttribute('aria-label', UI.vi.nearbyPicks);
  await group.locator('[data-open-place="18-coffee"]').click();
  const detail = page.locator('#place-dialog[open]');
  await expect(detail.locator('[data-distance]')).toContainText(guesthouse.shortLabel.vi);
  await expect(detail.locator('a[href*="tripmap.vn"]')).toHaveCount(1);
  const map = new URL(await detail.locator('.dialog-footer a').getAttribute('href'));
  expect(map.searchParams.get('query')).toBe('20.908945,106.6729227');
  expect(map.searchParams.has('query_place_id')).toBe(false);
});
