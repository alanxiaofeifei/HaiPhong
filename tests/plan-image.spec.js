import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

const words = 'Thứ Bảy Ở Thủy Nguyên · 週六採買 · 中午碰面 · Lunch';
test('四语图片包含完整标题、长清单、路线和多行备注，实际绘制范围在画布内', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
  await page.addInitScript(() => {
    window.drawn = [];
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...args) {
      if (this.canvas.width === 1080) {
        const box = this.measureText(text);
        const inside = x - box.actualBoundingBoxLeft >= 0 && x + box.actualBoundingBoxRight <= this.canvas.width
          && y - box.actualBoundingBoxAscent >= 0 && y + box.actualBoundingBoxDescent <= this.canvas.height;
        window.drawn.push({ text, inside });
      }
      fill.call(this, text, x, y, ...args);
    };
  });
  for (const lang of ['/', '/zh-tw/', '/vi/', '/en/']) {
    await page.goto(lang + 'p/banh-mi-sai-gon/');
    await page.locator('.dialog-footer [data-plan]').click();
    await page.locator('#plan-title').fill(words);
    if (lang === '/') {
      await page.locator('#plan-task').fill(words.repeat(3));
      await page.locator('#plan-task').press('Enter');
      await page.locator('.plan-check input').check();
      await page.locator('#plan-memo').fill('Dòng 1\n\n' + '長'.repeat(96) + '\nĐiểm cuối');
    }
    const estimate = await page.locator('.plan-estimate').innerText();
    const ready = page.waitForEvent('download');
    await page.locator('#plan-image').click();
    const download = await ready;
    const bytes = await readFile(await download.path());
    const info = await sharp(bytes).metadata();
    expect(info.format).toBe('png');
    expect(info.width).toBe(1080);
    expect(info.height).toBeGreaterThan(800);
    const drawn = await page.evaluate(() => window.drawn);
    expect(drawn.filter((line) => !line.inside)).toEqual([]);
    expect(drawn.map((r) => r.text).join('')).not.toContain('undefined');
    const plain = (s) => s.replace(/\s/g, '');
    const text = plain(drawn.map((r) => r.text).join(''));
    for (const value of [words, words.repeat(3), estimate, 'Dòng 1', '長'.repeat(96), 'Điểm cuối']) {
      expect(text).toContain(plain(value));
    }
  }
});

test('手机优先分享本地 PNG，微信内只展示可长按的图片', async ({ browser, baseURL }) => {
  for (const wechat of [false, true]) {
    const page = await browser.newPage({
      baseURL, viewport: { width: 390, height: 844 },
      userAgent: wechat ? 'Mozilla/5.0 Mobile MicroMessenger/8.0' : 'Mozilla/5.0 Mobile',
    });
    try {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'canShare', { value: () => true });
        Object.defineProperty(navigator, 'share', { value: async ({ files }) => {
          window.shared = files.map((file) => [file.type, file.name, file.size > 0]);
        } });
      });
      await page.goto('/');
      await page.locator('#plan-open').click();
      await page.locator('#plan-title').fill(words);
      await page.locator('#plan-image').click();
      if (wechat) {
        await expect(page.locator('.plan-image[open]')).toContainText('长按');
        await expect.poll(() => page.locator('.plan-image img').evaluate((img) => img.naturalWidth)).toBe(1080);
        expect(await page.evaluate(() => window.shared)).toBeUndefined();
        await page.keyboard.press('Escape');
        await expect(page.locator('#plan-panel')).toBeVisible();
      } else {
        await expect.poll(() => page.evaluate(() => window.shared)).toEqual([['image/png', 'haiphong-plan.png', true]]);
      }
    } finally {
      await page.close();
    }
  }
});
