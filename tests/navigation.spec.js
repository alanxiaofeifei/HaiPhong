import { expect, test } from '@playwright/test';

const gym = 'gym-anh-tu-cs2';
const cafe = 'house-of-luck-coffee';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
});

test('分享同一组筛选，刷新、切换语言和独立详情返回后结果一致', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('[data-anchor="haophuc"]').click();
  await page.locator('[data-radius="walk30"]').click();
  await page.locator('[data-category="cafe"]').click();
  await page.locator('#directory-search').fill('House of Luck');
  await expect(page).toHaveURL(/q=House\+of\+Luck/);
  const url = new URL(page.url());
  expect(Object.fromEntries(url.searchParams)).toEqual({
    anchor: 'haophuc', radius: 'walk30', category: 'cafe', q: 'House of Luck',
  });
  const cards = page.locator('[data-place-card]');
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('data-place-card', cafe);
  await expect(page.locator('#empty-results')).toBeHidden();
  await page.goto('/');
  await page.goto(url.href);
  await expect(cards).toHaveCount(1);
  await expect(page.locator('#directory-search')).toHaveValue('House of Luck');
  await expect(page.locator('[data-anchor="haophuc"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-radius="walk30"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-category="cafe"]')).toHaveAttribute('aria-selected', 'true');
  await page.locator('[data-lang="vi"]').click();
  await expect(page).toHaveURL('/vi/' + url.search);
  await expect(cards).toHaveCount(1);
  const distance = await cards.locator('.media-distance').innerText();
  await cards.locator('.card-title a').click();
  await expect(page).toHaveURL(`/vi/p/${cafe}/${url.search}`);
  await expect(page.locator('#place-dialog [data-distance]')).toContainText(distance);
  await page.reload();
  await expect(page.locator('.place-page [data-distance]')).toContainText(distance);
  await page.locator('[data-lang="zh-TW"]').click();
  await expect(page).toHaveURL(`/zh-tw/p/${cafe}/${url.search}`);
  await page.locator('[data-directory]').click();
  await expect(page).toHaveURL('/zh-tw/' + url.search + '#directory');
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('data-place-card', cafe);
});

test('键盘筛选、打开详情、Esc 和前进后退保留链接及触发按钮焦点', async ({ page }) => {
  await page.goto('/#directory');
  const homeTitle = await page.title();
  await page.locator('[data-category="chinese_intl"]').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-category="cafe"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.place-card')).toHaveCount(5);
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  await expect(page.locator('#directory-search')).toBeFocused();
  await page.keyboard.type('house of luck');
  await expect(page.locator('.place-card')).toHaveCount(1);
  await page.keyboard.press('Tab');
  const trigger = page.locator('.place-card .card-media-btn');
  await expect(trigger).toBeFocused();
  const url = page.url();
  const canonical = page.locator('link[rel="canonical"]');
  await page.keyboard.press('Enter');
  const dialog = page.locator('#place-dialog');
  await expect(dialog).toBeVisible();
  await expect(page).toHaveTitle(/House of Luck/i);
  await expect(canonical).toHaveAttribute('href', `https://haiphong.alanzhu.dev/p/${cafe}/`);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(url);
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page).toHaveTitle(homeTitle);
  await expect(canonical).toHaveAttribute('href', 'https://haiphong.alanzhu.dev/');
  await page.goForward();
  await expect(dialog).toBeVisible();
  await page.goBack();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(url);
});

// 原生返回可能先恢复焦点，再按锚点平滑滚动。等滚动停稳后再比较站点位置。
async function waitForScroll(page) {
  await page.evaluate(async () => {
    let last = scrollY;
    let still = 0;
    while (still < 6) {
      await new Promise(requestAnimationFrame);
      still = scrollY === last ? still + 1 : 0;
      last = scrollY;
    }
  });
}

for (const motion of ['reduce', 'no-preference']) {
  test(`周末路线首次关闭、连续打开和前进后退均保留阅读位置（${motion}）`, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: motion });
    const home = '/#weekends';
    await page.goto(home);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('#weekends h2')).toBeInViewport();
    await waitForScroll(page);
    const dialog = page.locator('#place-dialog[open]');
    const actions = motion === 'reduce' ? ['back', 'close'] : ['close', 'back'];
    for (const [index, action] of actions.entries()) {
      const link = page.locator('.itinerary-card').nth(1).locator('.step-btn').nth(index);
      await link.evaluate((el) => scrollBy({ top: el.getBoundingClientRect().top - 145, behavior: 'instant' }));
      const before = (await link.boundingBox()).y;
      const checkReturn = async () => {
        await expect(page).toHaveURL(home);
        await expect(dialog).toBeHidden();
        await expect(link).toBeFocused();
        await waitForScroll(page);
        expect(await page.evaluate(() => history.scrollRestoration)).toBe('auto');
        expect((await link.boundingBox()).y).toBeCloseTo(before, 0);
      };
      if (isMobile) await link.tap();
      else await link.click();
      await expect(dialog).toBeVisible();
      if (action === 'back') await page.goBack();
      else if (isMobile) await dialog.locator('[data-close-dialog]').tap();
      else await page.keyboard.press('Escape');
      await checkReturn();
      await page.goForward();
      await expect(dialog).toBeVisible();
      await page.goBack();
      await checkReturn();
    }
  });
}

test('关闭店铺后立即滚到下一条路线，不被迟到的位置恢复拉回去', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 780 });
  await page.goto('/#weekends');
  await page.evaluate(() => document.fonts.ready);
  const cards = page.locator('.itinerary-card');
  await cards.nth(1).locator('.step-btn').first().click();
  await expect(page.locator('#place-dialog')).toBeVisible();
  // 在返回的第一帧滚动，复现连续操作，避免依赖自动化工具发送下一次点击的时机。
  const before = await cards.nth(2).evaluate((card) => new Promise((resolve) => {
    window.addEventListener('popstate', () => requestAnimationFrame(() => {
      card.scrollIntoView({ block: 'start' });
      resolve(card.getBoundingClientRect().top);
    }), { capture: true, once: true });
    document.getElementById('place-dialog').close();
  }));
  await waitForScroll(page);
  await expect(cards.nth(2).locator('.itinerary-desc')).toBeInViewport({ ratio: 1 });
  expect((await cards.nth(2).boundingBox()).y).toBeCloseTo(before, 0);
});

test('旧访客的语言和收藏仍有效，分享链接不泄露收藏和外卖输入', async ({ page }) => {
  await page.addInitScript((id) => {
    if (localStorage.getItem('guide-lang')) return;
    localStorage.setItem('guide-lang', 'en');
    localStorage.setItem('hp-guide-favorites', JSON.stringify([id]));
  }, gym);
  await page.goto('/');
  await expect(page).toHaveURL('/en/');
  await expect(page.locator('#saved-count')).toHaveText('1');
  await page.locator('#delivery-name').fill('private-test-input');
  await page.locator('#delivery-room').fill('private-test-code');
  await page.locator('#saved-only-btn').click();
  await expect(page).toHaveURL('/en/?saved=1');
  await expect(page.locator('.place-card')).toHaveCount(1);
  const opener = page.locator('.card-footer [data-open-place]');
  await opener.click();
  await expect(page.locator('#place-dialog [data-toggle-fav]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-close-dialog]').click();
  await expect(page).toHaveURL('/en/?saved=1');
  await expect(opener).toBeFocused();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('private-test');
  await page.locator('[data-lang="zh-CN"]').click();
  await expect(page).toHaveURL('/?saved=1');
  await expect(page.locator('#saved-only-btn')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.place-card')).toHaveCount(1);
  await expect(page.locator('.place-card')).toHaveAttribute('data-place-card', gym);
  await page.locator('.place-card [data-toggle-fav]').click();
  await expect(page.locator('#empty-results')).toBeVisible();
  await expect(page.locator('#saved-count')).toHaveText('0');
  await page.locator('#reset-filters-btn').click();
  await expect(page).toHaveURL('/');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('.place-card')).toHaveCount(46);
  await expect(page.locator('#saved-count')).toHaveText('0');
  await page.goto(`/vi/p/${gym}/`);
  await page.locator('[data-toggle-fav]').click();
  await page.locator('[data-directory]').click();
  await expect(page.locator('#saved-count')).toHaveText('1');
});

test('无效条件回到默认值，中文页仍能按英文标签查店', async ({ page }) => {
  await page.goto('/?anchor=invalid&category=missing&radius=unknown&saved=0');
  await expect(page.locator('[data-anchor="dorm"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.place-card')).toHaveCount(46);
  await page.locator('#directory-search').fill('Laptop OK');
  await expect(page.locator(`[data-place-card="${cafe}"]`)).toBeVisible();
  await page.locator('#directory-search').fill('Cơm & café + #');
  await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'Cơm & café + #');
  await page.reload();
  await expect(page.locator('#directory-search')).toHaveValue('Cơm & café + #');
});
