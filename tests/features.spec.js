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

for (const [lang, home] of Object.entries({ 'zh-CN': '/', 'zh-TW': '/zh-tw/', vi: '/vi/', en: '/en/' })) {
  test(`${lang} 随机推荐的长店名、星级、说明和按钮完整留在卡片内`, async ({ page, isMobile }) => {
    // 豪福步行 10 分钟内的越南菜当前只有香莲餐厅，直接通过筛选复现长标题。
    const place = PLACES.find((p) => p.id === 'huong-sen-vsip');
    await page.goto(home + '?anchor=haophuc#weekend-picker');
    await page.locator('#picker-mood').selectOption('viet');
    await page.locator('#picker-range').selectOption('walk10');
    const card = page.locator('.picker-result');
    await expect(card.locator('.picker-result-title')).toHaveText(place.displayName[lang]);
    await expect(card.locator('.tier-pill')).toHaveText('★'.repeat(place.tier));
    await page.evaluate(() => document.fonts.ready);
    for (const width of isMobile ? [320, 360, 390] : [1280]) {
      await page.setViewportSize({ width, height: 844 });
      const parts = card.locator('.picker-result-title, .tier-pill, .picker-result-meta, .picker-result-actions .btn');
      await expect(parts).toHaveCount(5);
      const clipped = await parts.evaluateAll((nodes) => {
        const bounds = nodes[0].closest('.picker-result').getBoundingClientRect();
        return nodes.filter((node) => {
          const box = node.getBoundingClientRect();
          return !box.width || !box.height || box.left < bounds.left || box.right > bounds.right ||
            box.top < bounds.top || box.bottom > bounds.bottom ||
            node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1;
        }).map((node) => node.className);
      });
      expect(clipped, `${width}px`).toEqual([]);
    }
    await card.locator('[data-locate-place]').click();
    await expect(page.locator('.leaflet-popup .map-popup-title')).toHaveText(place.displayName[lang]);
  });
}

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
    // 保留键盘访问测试，下面另测滚动后的触控和鼠标点击。
    if (isMobile && link === step) await link.press('Enter');
    else await link.click();
    await expect(page.locator('#place-dialog[open] article')).toHaveAttribute('data-place', id);
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL('/zh-tw/');
    await expect(link).toBeFocused();
  }
});

for (const width of [390, 768, 959, 960, 1280]) {
  test(`周末路线滚动后文字可读、站点可点（${width}px）`, async ({ page, isMobile }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.goto('/#weekends');
    await page.evaluate(() => document.fonts.ready);
    const layout = page.locator('.weekends-layout');
    const photo = layout.locator('.weekend-photo');
    const start = () => layout.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await start();
    const before = await photo.boundingBox();
    await page.evaluate(() => scrollBy(0, 120));
    const after = await photo.boundingBox();
    if (width < 960) {
      expect(before.y - after.y).toBeCloseTo(120, 0);
      await page.evaluate((height) => scrollBy(0, height), before.height);
      await expect(photo).not.toBeInViewport();
    } else {
      expect(after.y).toBeCloseTo(before.y, 0);
      const routes = await layout.locator('.itineraries-grid').boundingBox();
      expect(after.x + after.width).toBeLessThanOrEqual(routes.x);
    }

    for (const [index, route] of ITINERARIES.entries()) {
      const card = layout.locator('.itinerary-card').nth(index);
      await card.evaluate((el) => el.scrollIntoView({ block: 'start' }));
      for (const selector of ['.itinerary-title', '.itinerary-desc', '.step-btn']) {
        const visible = await card.locator(selector).first().evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        });
        expect(visible, `${route.id} ${selector}`).toBe(true);
      }
      const stop = card.locator('.step-btn').first();
      if (isMobile) await stop.tap();
      else await stop.click();
      await expect(page.locator('#place-dialog[open] article')).toHaveAttribute('data-place', route.stops[0].placeId);
      await page.keyboard.press('Escape');
      await expect(page).toHaveURL('/#weekends');
      await expect(stop).toBeFocused();
    }
    await start();
    await expect(photo).toBeInViewport();
    expect((await photo.boundingBox()).y).toBeCloseTo(before.y, 0);
  });
}
