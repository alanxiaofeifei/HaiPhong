import { expect, test } from '@playwright/test';
import { CATEGORY_META } from '../src/data/places.js';

// 用浏览器的实际样式合成半透明背景，照片上的文字在纯白、纯黑两种底图上都要能读。
function contrastProblems(root) {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function paint(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
  }
  function luminance() {
    const rgb = Array.from(ctx.getImageData(0, 0, 1, 1).data, (v) => v / 255)
      .map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  }

  const problems = new Set();
  const seen = new Set();
  for (const el of root.querySelectorAll('*')) {
    if (!el.checkVisibility() || el.closest('.sr-only, [hidden]')) continue;
    const icon = el.matches('svg');
    const text = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!icon && !text && !el.matches('input, select')) continue;
    const style = getComputedStyle(el);
    const font = parseFloat(style.fontSize);
    const large = font >= 24 || (font >= 18.67 && Number(style.fontWeight) >= 700);
    const min = icon || large ? 3 : 4.5;
    const stack = [];
    for (let node = el; node; node = node.parentElement) {
      const bg = getComputedStyle(node).backgroundColor;
      if (bg !== 'rgba(0, 0, 0, 0)') stack.unshift(bg);
      if (node.matches('.mosaic-tile, .card-media, .reel-photo-btn, .dialog-hero-media, .site-header')) break;
    }
    const colors = [style.color];
    if (el.matches('input[placeholder]')) colors.push(getComputedStyle(el, '::placeholder').color);
    for (const color of colors) {
      const key = [min, color, ...stack].join('/');
      if (seen.has(key)) continue;
      seen.add(key);
      for (const backdrop of ['#fff', '#000']) {
        paint(backdrop);
        stack.forEach(paint);
        const bg = luminance();
        paint(color);
        const fg = luminance();
        const ratio = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
        if (ratio < min) problems.add(`${el.tagName}.${el.getAttribute('class')} ${ratio.toFixed(2)} < ${min} (${color} on ${stack.at(-1)})`);
      }
    }
  }
  return [...problems];
}

for (const colorScheme of ['light', 'dark']) {
  test(`${colorScheme} 正文、标题、图标和地图标记对比度`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
    await page.goto('/');
    await page.locator('#map-section').scrollIntoViewIfNeeded();
    await expect(page.locator('.hp-marker')).toHaveCount(48);
    const categories = CATEGORY_META.filter((c) => c.id !== 'all');
    expect(new Set(categories.map((c) => c.color)).size).toBe(categories.length);
    expect(await page.locator('body').evaluate(contrastProblems)).toEqual([]);
    await page.locator('[data-place-card="gym-anh-tu-cs2"] .card-footer a').click();
    const dialog = page.locator('#place-dialog[open]');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(contrastProblems)).toEqual([]);
  });
}

for (const [lang, path] of [['zh-cn', '/'], ['zh-tw', '/zh-tw/'], ['vi', '/vi/'], ['en', '/en/']]) {
  test(`${lang} 窄屏首页和店铺页的标题与按钮完整可用`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const url of [path, `${path}p/jollibee-bach-dang/`]) {
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [390, 360, 320]) {
        await page.setViewportSize({ width, height: 680 });
        // 手机浏览器可能缩放整页，直接对照指定宽度，不用可能已经变大的 innerWidth。
        const header = await page.locator('#site-header').evaluate((node) => {
          const buttons = node.querySelectorAll('.brand-title, [data-lang], #theme-toggle, #menu-toggle');
          return {
            width: Math.max(document.documentElement.scrollWidth, node.scrollWidth),
            hits: [...buttons].filter((button) => {
              const r = button.getBoundingClientRect();
              const center = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
              return r.left >= 0 && r.right <= node.clientWidth && button.contains(center);
            }).length,
          };
        });
        expect(header, `${url} at ${width}px`).toEqual({ width, hits: 7 });
      }
      await page.locator('#menu-toggle').click();
      await expect(page.locator('#primary-nav')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#primary-nav')).toBeHidden();
    }
  });

  test(`${lang} 的标题只加载一份对应的本地字体`, async ({ page, baseURL }) => {
    const files = [];
    page.on('request', (req) => {
      if (req.resourceType() === 'font') files.push(req.url());
    });
    await page.goto(path);
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      const heading = document.querySelector('h1');
      return {
        family: getComputedStyle(heading).fontFamily,
        available: [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family),
      };
    });
    expect(loaded.family).toMatch(/^"Guide Serif"/);
    expect(loaded.available).toEqual(['Guide Serif']);
    expect(files).toHaveLength(1);
    expect(files[0]).toContain(`${baseURL}/assets/noto-serif-sc-${lang}-`);
  });
}

test('页尾按需加载，减少动态效果下笔触、山水和船保持静止，绘制不挤动正文', async ({ page, baseURL }) => {
  const resources = [];
  page.on('request', (req) => {
    if (['script', 'stylesheet', 'font'].includes(req.resourceType())) resources.push(req.url());
  });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const scene = page.locator('.ink-scene');
  const paint = scene.locator('[data-layer="paint"]');
  const layout = () => page.evaluate(() => [
    document.documentElement.scrollHeight,
    document.querySelector('.ink-scene').clientHeight,
    document.querySelector('.site-footer').offsetTop,
  ]);
  const animations = () => page.evaluate(() => document.getAnimations().length);
  const initial = await layout();
  expect(resources.some((url) => url.includes('harbour-'))).toBe(false);
  expect(await page.locator('h1').evaluate((el) => getComputedStyle(el, '::after').maskImage)).toContain('/ink/brush.svg');
  expect(await animations()).toBe(0);
  await expect(scene).toHaveCSS('pointer-events', 'none');
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-painted', 'true');
  expect(await layout()).toEqual(initial);
  expect(await animations()).toBe(0);
  expect(resources.some((url) => url.includes('harbour-'))).toBe(true);
  expect(resources.filter((url) => !url.startsWith(baseURL + '/'))).toEqual([]);
  const filled = await scene.locator('canvas').evaluateAll((layers) => layers.map((canvas) =>
    canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v)));
  expect(filled).toEqual([true, true]);
  const oldLayer = await paint.elementHandle();
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await oldLayer.evaluate((el) => el.isConnected)).toBe(false);
  await expect(paint).toHaveCount(1);
  expect(await layout()).toEqual(initial);
  const oldWidth = await paint.evaluate((canvas) => canvas.width);
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect.poll(() => paint.evaluate((canvas) => canvas.width)).not.toBe(oldWidth);
  expect(await animations()).toBe(0);
});

test('开启减少动态效果会停止正在运行的山水和滚动动画', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const scene = page.locator('.ink-scene');
  await scene.scrollIntoViewIfNeeded();
  await expect(scene.locator('[data-layer="boat"]')).toHaveCSS('animation-name', 'ink-bob');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(scene).toHaveAttribute('data-painted', 'true');
  await expect(scene.locator('[data-layer="paint"]')).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});
