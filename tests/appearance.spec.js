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
