import { expect, test } from '@playwright/test';
import { PLACES } from '../src/data/places.js';
import { BANKS, FX_RATES } from '../src/data/banks.js';
import { ITINERARIES } from '../src/data/itineraries.js';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (route) => route.fulfill({ status: 204 }));
});

test('切换主题，轮播前进、后退、跳图和放大', async ({ page }) => {
  await page.goto('/vi/');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
  await page.reload();
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light dark');
  const selected = page.locator('.carousel-marker[aria-current="true"]');
  await page.locator('#reel-next').click();
  await expect(selected).toHaveAttribute('data-goto-slide', '1');
  await page.locator('#reel-prev').click();
  await expect(selected).toHaveAttribute('data-goto-slide', '0');
  await page.locator('[data-goto-slide="2"]').click();
  await expect(selected).toHaveAttribute('data-goto-slide', '2');
  const photo = page.locator('.reel-photo-btn').nth(2);
  const src = await photo.getAttribute('data-open-lightbox');
  await photo.click();
  await expect(page.locator('#lightbox-dialog img')).toHaveAttribute('src', src);
  await page.locator('[data-close-lightbox]').click();
  await expect(page.locator('#lightbox-dialog')).toBeHidden();
});

test('随机推荐符合口味和距离，详情、外卖复制各自地址', async ({ page }) => {
  // 验证发送给浏览器剪贴板的值，不改测试电脑的系统剪贴板。
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.copied = text; } } });
  });
  await page.goto('/en/');
  await page.locator('#delivery-anchor').selectOption('haophuc');
  await page.locator('#copy-delivery-addr').click();
  expect(await page.evaluate(() => window.copied)).toBe(await page.locator('#delivery-preview').textContent());
  await page.locator('#picker-mood').selectOption('cafe');
  await page.locator('#picker-range').selectOption('walk10');
  const pick = page.locator('#picker-result-slot [data-open-place]');
  const previous = await pick.getAttribute('data-open-place');
  await page.locator('#picker-roll-btn').click();
  const id = await pick.getAttribute('data-open-place');
  expect(id).not.toBe(previous);
  const place = PLACES.find((p) => p.id === id);
  expect(place.zone).toBe('walk10');
  expect(place.moods).toContain('cafe');
  await pick.click();
  await expect(page).toHaveURL(`/en/p/${id}/`);
  await page.locator('[data-copy-addr]').click();
  expect(await page.evaluate(() => window.copied)).toBe(place.address);
  await page.keyboard.press('Escape');
  await expect(pick).toBeFocused();
});

test('切换银行卡和汇率换算，银行与周末路线指向正确店铺', async ({ page, isMobile }) => {
  await page.goto('/zh-tw/');
  await page.locator('[data-card-type="visa"]').click();
  await expect(page.locator('[data-network="unionpay"]')).toBeHidden();
  const visa = page.locator('[data-network="visa"]');
  await expect(visa).toBeVisible();
  await expect(visa.locator('tbody tr')).toHaveCount(BANKS.length);
  await page.locator('#calc-currency').selectOption('USD');
  await page.locator('#calc-amount').fill('2');
  await expect(page.locator('.calc-out-value').first()).toHaveText((2 * FX_RATES.VND_PER_USD).toLocaleString('en-US') + '₫');
  await expect(page.locator('.itinerary-card')).toHaveCount(ITINERARIES.length);
  const bank = visa.locator('[data-open-place]').first();
  const step = page.locator('.itinerary-step a').first();
  for (const link of [bank, step]) {
    const id = await link.getAttribute('data-open-place');
    await expect(link).toHaveAttribute('href', `/zh-tw/p/${id}/`);
    // 手机的路线配图遮挡问题由 #14 单独处理，这里也检查键盘访问。
    if (isMobile && link === step) await link.press('Enter');
    else await link.click();
    await expect(page.locator('#place-dialog[open] article')).toHaveAttribute('data-place', id);
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL('/zh-tw/');
    await expect(link).toBeFocused();
  }
});
