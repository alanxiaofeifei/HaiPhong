import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { LANGS, reviewSchema } from '../src/data/schema.js';
import { PLACES } from '../src/data/places.js';
import { REVIEWS, REVIEW_TARGETS } from '../src/data/reviews.js';
import { context, pathFor } from '../src/render/context.js';
import { reviews } from '../src/render/reviews.js';
import { esc } from '../src/lib/format.js';

const place = (id) => PLACES.find((p) => p.id === id);
const pageFile = (path) => readFileSync(new URL('../.cloudflare/output/v1/workers/default/assets' + path + 'index.html', import.meta.url), 'utf8');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
});

test('逐店核对四语摘要、原图与评价链接，首页不带短评正文', () => {
  for (const lang of LANGS) {
    const home = pageFile(pathFor(lang));
    expect(home).not.toContain('class="place-reviews');
    for (const p of PLACES) {
      const html = pageFile(pathFor(lang, p.id));
      const section = html.match(/<details class="place-reviews[\s\S]*?<\/details>/)?.[0] ?? '';
      const sources = REVIEWS.find((r) => r.id === p.id)?.sources ?? [];
      expect(!!section).toBe(!!sources.length || !!(p.reviews && p.googlePlaceId));
      if (p.reviews && p.googlePlaceId) expect(section).toContain('query_place_id=' + p.googlePlaceId);
      else expect(section).not.toContain('google.com/maps');
      for (const source of sources) {
        expect(section).toContain(source.publishedAt);
        expect(section).toContain(esc(source.kind === 'photo' ? new URL(source.url).pathname : source.url));
        for (const note of source.items) {
          expect(section).toContain(esc(note[lang]));
          expect(home).not.toContain(esc(note[lang]));
        }
      }
    }
  }
});

test('从列表用键盘展开实拍摘要、打开原图并返回，展开不请求第三方', async ({ page }) => {
  const external = [];
  page.on('request', (r) => {
    if (new URL(r.url()).hostname !== '127.0.0.1' && !r.url().includes('tile.openstreetmap.org')) external.push(r.url());
  });
  await page.goto('/?q=Jollibee#directory');
  const button = page.locator('[data-place-card="jollibee-bach-dang"] .card-footer [data-open-place]');
  await button.press('Enter');
  const details = page.locator('#place-dialog .place-reviews');
  const toggle = details.locator('summary');
  await expect(details.locator('ul')).toBeHidden();
  await toggle.press('Enter');
  await expect(details.locator('li')).toHaveCount(2);
  await expect(details.locator('li').first()).toContainText('红酱');
  expect(external).toEqual([]);
  const original = details.locator('[data-open-lightbox]');
  await original.click();
  await expect(page.locator('#lightbox-dialog img')).toHaveAttribute('src', place('jollibee-bach-dang').image);
  await page.keyboard.press('Escape');
  await expect(original).toBeFocused();
  await toggle.press('Space');
  await expect(details.locator('ul')).toBeHidden();
  await toggle.press('Enter');
  await original.click();
  await expect(page.locator('#lightbox-dialog')).toBeVisible();
  // 关闭动作先同步还原焦点，close 事件稍后才到。用户此时可能已经开始收起摘要。
  await toggle.evaluate(async (summary) => {
    const dialog = document.getElementById('lightbox-dialog');
    const done = new Promise((resolve) => dialog.addEventListener('close', resolve, { once: true }));
    dialog.close();
    summary.focus();
    await done;
  });
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Space');
  await expect(details.locator('ul')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
});

test('合并条目只标明相应分店，只有外链时不冒充站内短评', async ({ page }) => {
  for (const [id, target] of Object.entries(REVIEW_TARGETS)) {
    await page.goto(pathFor('vi', id));
    const details = page.locator('.place-reviews');
    await details.locator('summary').click();
    await expect(details.locator('.review-source')).toHaveCount(0);
    await expect(details.locator('.review-maps')).toContainText(target);
    const link = details.locator('a');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    const url = new URL(await link.getAttribute('href'));
    expect(url.origin).toBe('https://www.google.com');
    expect(url.searchParams.get('query')).toBe(target + ', Thủy Nguyên, Hải Phòng');
    expect(url.searchParams.get('query_place_id')).toBe(place(id).googlePlaceId);
    await details.locator('summary').click();
    await expect(link).toBeHidden();
  }
});

test('只有实拍摘要时能打开对应图，资料不足时不显示空面板', async ({ page }) => {
  const gym = place('gym-anh-tu-cs2');
  await page.goto(pathFor('zh-TW', gym.id));
  const details = page.locator('.place-reviews');
  await details.locator('summary').click();
  await expect(details.locator('.review-maps')).toHaveCount(0);
  await details.locator('[data-open-lightbox]').click();
  await expect(page.locator('#lightbox-dialog img')).toHaveAttribute('src', gym.menuImage.src);
  const ctx = context('en');
  expect(reviews(ctx, { ...gym, reviews: 0 }, [])).toBe('');
  expect(reviews(ctx, { ...gym, reviews: 1, googlePlaceId: null }, [])).toBe('');
});

test('获许可的外部摘要与译文使用不同标记，并检查来源、日期和四语', () => {
  const p = place('gym-anh-tu-cs2');
  const items = [Object.fromEntries(LANGS.map((lang) => [lang, lang + ' <test>']))];
  const source = { url: 'https://example.org/fixture', publishedAt: '2026-12-15', platform: 'Example', permission: 'fixture', items };
  for (const kind of ['summary', 'translation']) {
    const s = { ...source, kind };
    const record = { id: p.id, verifiedAt: '2026-12-28', sources: [s] };
    expect(reviewSchema.safeParse(record).success).toBe(true);
    for (const invalid of [
      { permission: '' }, { url: 'http://example.org' }, { publishedAt: '2027-01-01' },
      { items: [{ ...items[0], vi: '' }] },
    ]) expect(reviewSchema.safeParse({ ...record, sources: [{ ...s, ...invalid }] }).success).toBe(false);
    for (const lang of LANGS) {
      const ctx = context(lang);
      const content = reviews(ctx, p, [s]);
      expect(content).toContain(ctx.t(kind === 'summary' ? 'reviewSummary' : 'reviewTranslation'));
      expect(content).toContain(lang + ' &lt;test&gt;');
      expect(content).toContain('href="' + s.url + '"');
    }
  }
});
