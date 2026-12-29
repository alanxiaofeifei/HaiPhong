import { expect, test } from '@playwright/test';
import { ANCHOR_BY_ID } from '../src/data/anchors.js';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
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
