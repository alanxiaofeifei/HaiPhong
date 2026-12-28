import { expect, test } from '@playwright/test';
import { LANGUAGES, UI } from '../src/data/i18n.js';
import { PLACES } from '../src/data/places.js';
import { esc } from '../src/lib/format.js';

const site = 'https://haiphong.alanzhu.dev';
const paths = { 'zh-CN': '/', 'zh-TW': '/zh-tw/', vi: '/vi/', en: '/en/' };

for (const { code, htmlLang, title } of LANGUAGES) {
  const home = paths[code];
  test(`${code} 首页和每家店的原始 HTML 有本语言正文、分享信息和四语链接`, async ({ request }) => {
    for (const place of [null, ...PLACES]) {
      const suffix = place ? `p/${place.id}/` : '';
      const url = home + suffix;
      const response = await request.get(url);
      expect(response.status(), url).toBe(200);
      const html = await response.text();
      const heading = esc(place ? `${place.displayName[code]} · ${title}` : title);
      const description = esc(place ? place.summary[code] : UI[code].pageDescription);
      const image = place?.image ?? '/images/hero_haiphong_thuynguyen.webp';
      const expected = [
        `<html lang="${htmlLang}">`,
        `<title>${heading}</title>`,
        `<meta name="description" content="${description}"`,
        `<link rel="canonical" href="${site}${url}"`,
        `<meta property="og:title" content="${heading}"`,
        `<meta property="og:image" content="${site}${image}"`,
        `<meta property="og:url" content="${site}${url}"`,
        ...LANGUAGES.map((l) => `<link rel="alternate" hreflang="${l.htmlLang}" href="${site}${paths[l.code]}${suffix}"`),
      ];
      if (place) {
        expected.push(`data-place="${place.id}"`, `>${esc(place.displayName[code])}</h1>`, `>${description}</p>`);
      } else {
        expected.push(...PLACES.map((p) => `href="${home}p/${p.id}/"`));
      }
      expect(expected.filter((part) => !html.includes(part)), url).toEqual([]);
      const images = Array.from(html.matchAll(/<img\s[^>]+>/g), (m) => m[0]);
      expect(images.length, url).toBeGreaterThan(0);
      expect(images.filter((img) => !/srcset="[^"]+\d+w, [^"]+\d+w"/.test(img) || !img.includes('sizes=')), url).toEqual([]);
      expect(html.match(/(?:undefined|null|NaN)\s*(?:分钟|分鐘|phút|min)/g), url).toBeNull();
      const labels = JSON.parse(html.match(/id="guide-data">(.+?)<\/script>/s)[1]).labels;
      expect(labels.savePlace, url).toBe(UI[code].savePlace);
      await response.dispose();
    }
  });

  test(`${code} 不存在的店铺和普通路径均返回 404`, async ({ request }) => {
    for (const path of ['p/missing-store/', 'unknown/']) {
      const response = await request.get(home + path);
      expect(response.status()).toBe(404);
      const html = await response.text();
      expect(html).toContain(`<html lang="${htmlLang}">`);
      expect(html).toContain(UI[code].notFound);
      expect(html).toContain('name="robots" content="noindex"');
    }
  });
}

test('首页使用小图，放大仍是登记的原图', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.mosaic-tile-main img');
  const url = await hero.evaluate(async (img) => {
    await img.decode();
    return new URL(img.currentSrc).pathname;
  });
  expect(url).toMatch(/^\/images\/hero_haiphong_thuynguyen-\d+w\.webp$/);
  await hero.click();
  await expect(page.locator('#lightbox-dialog img')).toHaveAttribute('src', '/images/hero_haiphong_thuynguyen.webp');
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox-dialog')).toBeHidden();
});
