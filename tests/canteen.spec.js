import { expect, test } from '@playwright/test';
import { LANGUAGES } from '../src/data/i18n.js';
import { canteenTitle, mealTimes } from '../src/data/canteen.js';
import { kitchen } from '../src/data/kitchen.js';
import { pathFor } from '../src/render/context.js';

test('食堂四语直达、原始六餐、菜谱出处和站内链接', async ({ request }) => {
  for (const { code } of LANGUAGES) {
    const home = pathFor(code);
    const url = home + 'canteen/';
    const response = await request.get(url);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<link rel="canonical" href="https://haiphong.alanzhu.dev${url}"`);
    expect(html).toContain(`<h1>${canteenTitle[code]}</h1>`);
    expect(html).toContain(kitchen.example[code]);
    for (const time of mealTimes) expect(html.split(time)).toHaveLength(3);
    for (const { code: other } of LANGUAGES) expect(html).toContain(`href="${pathFor(other)}canteen/"`);
    expect(html.match(/class="recipe"/g)).toHaveLength(24);
    expect(html).toContain('CookLikeHOC');
    expect(html).toContain('HowToCook');
    expect(html).toContain('www.lxjchina.com.cn');
    expect(html).toContain('BV1Wp4y1F74e');
    expect(html).not.toMatch(/<iframe|(?:src|poster)="https?:|(?:undefined|NaN)\b/);
  }
});

test('食堂从首页进入，按菜名调整备料，关闭恢复位置，切语言和主题再返回', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.locator('[data-canteen]').click();
  await expect(page).toHaveURL(/\/canteen\/$/);
  const dish = page.locator('#sample [data-dish="egg-noodles"]');
  const dialog = page.locator('#instructions');
  await dish.scrollIntoViewIfNeeded();
  const top = await page.evaluate(() => window.scrollY);
  if (isMobile) await dish.tap();
  else await dish.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-amount="480"]')).toHaveText('480');
  await dialog.locator('select').selectOption('1');
  await expect(dialog.locator('[data-amount="480"]')).toHaveText('80');
  if (isMobile) await dialog.locator('button').tap();
  else await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  if (!isMobile) await expect(dish).toBeFocused();
  expect(Math.abs(await page.evaluate(() => window.scrollY) - top)).toBeLessThan(2);
  await expect(page.locator('#servings')).toHaveValue('1');
  await page.locator('#servings').selectOption('12');
  await page.locator('button[data-course="main"]').click();
  await expect(page.locator('.recipe:visible')).toHaveCount(6);
  await page.locator('summary[data-dish="pepper-chicken"]').click();
  await expect(dialog.locator('[data-amount="600"]')).toHaveText('1200');
  await page.keyboard.press('Escape');
  await page.locator('#theme-toggle').click();
  await page.locator('[data-lang="zh-TW"]').click();
  await expect(page.locator('h1')).toHaveText(canteenTitle['zh-TW']);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
  await page.locator('header .guide').click();
  await expect(page).toHaveURL(/\/zh-tw\/$/);
});

test('指南断网时食堂入口解释联网要求，保留当前页面', async ({ page, context }) => {
  await page.goto('/?anchor=haophuc');
  await expect(page.locator('#theme-toggle svg')).toBeVisible();
  await context.setOffline(true);
  await expect(page.locator('#offline-banner')).toBeVisible();
  await page.locator('[data-canteen]').click();
  await expect(page.locator('#offline-alert')).toContainText('周末食堂');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/?anchor=haophuc');
});

test('四语食堂从 320px 到桌面都能读完整的菜单、用量和做法', async ({ page }) => {
  for (const { code } of LANGUAGES) {
    await page.goto(pathFor(code) + 'canteen/');
    await page.locator('summary[data-dish="cabbage-tofu"]').click();
    await expect(page.locator('#instructions')).toBeVisible();
    for (const width of [320, 360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 740 });
      expect(await page.evaluate(() => [document.documentElement, document.querySelector('#instructions')]
        .every((el) => el.scrollWidth <= el.clientWidth + 1)), `${code} ${width}`).toBe(true);
    }
  }
});
