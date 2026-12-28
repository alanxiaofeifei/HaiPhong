import { expect, test } from '@playwright/test';
import { UI } from '../src/data/i18n.js';
import { PLACES } from '../src/data/places.js';
import { placeSchema } from '../src/data/schema.js';
import { context, pathFor } from '../src/render/context.js';
import { detail } from '../src/render/detail.js';

const gym = PLACES.find((p) => p.id === 'gym-anh-tu-cs2');
const cart = PLACES.find((p) => p.id === 'banh-mi-sai-gon');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204 }));
});

test('从列表打开的单图没有切换按钮，按 Escape 逐级返回原位置', async ({ page }) => {
  await page.goto('/?q=Jollibee#directory');
  const card = page.locator('[data-place-card="jollibee-bach-dang"] .card-footer [data-open-place]');
  await card.press('Enter');
  const hero = page.locator('#place-dialog .dialog-hero-media');
  await hero.press('Enter');
  const dialog = page.locator('#lightbox-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-photo-step]')).toHaveCount(0);
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('img')).toHaveAttribute('src', '/images/photo_jollibee.webp');
  await expect(dialog.locator('img')).toHaveAttribute('alt', /Jollibee.*实拍/);
  await expect(dialog.locator('p')).toContainText(UI['zh-CN'].teamPhotoCredit);
  await page.keyboard.press('Escape');
  await expect(hero).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
  await expect(page.locator('#directory-search')).toHaveValue('Jollibee');
});

for (const lang of ['zh-CN', 'zh-TW', 'vi', 'en']) {
  test(`${lang} 示意图有署名，价目表可独立打开并返回触发按钮`, async ({ page }) => {
    const { t } = context(lang);
    await page.goto(pathFor(lang, gym.id));
    const hero = page.locator('.dialog-hero-media');
    await expect(hero).toContainText(t('photoSetCount', { n: 2 }));
    const dialog = page.locator('#lightbox-dialog');
    await hero.click();
    const next = dialog.getByRole('button', { name: t('reelNext') });
    const prev = dialog.getByRole('button', { name: t('reelPrev') });
    await expect(dialog.locator('.image-credit')).toContainText('Scott Webb');
    await expect(dialog.locator('.lightbox-caption')).toContainText(t('illustrationTag'));
    await expect(dialog.locator('img')).toHaveAttribute('src', gym.image);
    await next.click();
    await expect(dialog.locator('img')).toHaveAttribute('src', gym.menuImage.src);
    await expect(dialog.locator('img')).toHaveAttribute('alt', t('pricesPhoto') + ' · ' + gym.displayName[lang] + ' · ' + t('realPhotoTag'));
    await expect(dialog.locator('.image-credit')).toHaveCount(0);
    await expect(dialog.locator('.lightbox-caption')).toHaveText(t('teamPhotoCredit'));
    await expect(dialog.getByRole('status')).toHaveText(t('reelSlideOf', { i: 2, n: 2 }));
    await expect(next).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('img')).toHaveAttribute('src', gym.image);
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.locator('img')).toHaveAttribute('src', gym.menuImage.src);
    await prev.click();
    await expect(dialog.locator('.image-credit')).toContainText('CC0');
    await dialog.locator('[data-close-lightbox]').click();
    await expect(hero).toBeFocused();
    const price = page.locator('.menu-photo-btn');
    await price.click();
    await expect(dialog.locator('img')).toHaveAttribute('src', gym.menuImage.src);
    await page.keyboard.press('Escape');
    await expect(price).toBeFocused();
  });
}

test('法棍菜单从列表可单独打开，触控或点击切换后关闭回到原处', async ({ page, isMobile }) => {
  await page.goto('/vi/?q=28#directory');
  const trigger = page.locator(`[data-place-card="${cart.id}"] .card-footer [data-open-place]`);
  await trigger.click();
  const menu = page.locator('.menu-photo-btn');
  await menu.click();
  const dialog = page.locator('#lightbox-dialog');
  const image = dialog.locator('img');
  await expect(image).toHaveAttribute('src', cart.menuImage.src);
  await expect(image).toHaveAttribute('alt', UI.vi.menuPhoto + ' · ' + cart.displayName.vi + ' · ' + UI.vi.realPhotoTag);
  await image.evaluate((el) => el.decode());
  if (isMobile) {
    const session = await page.context().newCDPSession(page);
    const { x, y, width, height } = await image.boundingBox();
    const move = (type, fraction) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: fraction ? [{ x: x + width * fraction, y: y + height / 2 }] : [],
    });
    await move('touchStart', 0.85);
    for (const x of [0.7, 0.5, 0.3, 0.15]) await move('touchMove', x);
    await move('touchEnd');
    await session.detach();
  } else {
    await dialog.locator('[data-photo-step="1"]').click();
  }
  await expect(image).toHaveAttribute('src', cart.image);
  if (isMobile) {
    // 横滑结束后立即轻点，第一次就应生效。
    await dialog.locator('[data-photo-step="-1"]').tap();
    await expect(image).toHaveAttribute('src', cart.menuImage.src);
  }
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
});

test('补充照片按需加载，必须有日期、来源、四语替代文字且无重复', async ({ page }) => {
  // 只在这个测试中把同一家店的完整原图放入补图字段，线上菜单入口不变。
  const alt = Object.fromEntries(Object.keys(cart.displayName).map((lang) => [lang, UI[lang].menuPhoto]));
  const extra = { src: cart.menuImage.src, alt };
  const sample = {
    ...cart, menuImage: undefined, photos: [extra],
    sources: ['https://example.org/fixture'], verifiedAt: '2026-12-28',
  };
  expect(placeSchema.safeParse(sample).success).toBe(true);
  for (const invalid of [
    { verifiedAt: undefined }, { sources: [] }, { menuImage: cart.menuImage },
    { photos: [{ src: cart.image, alt }] }, { photos: [extra, extra] },
    { photos: [{ ...extra, alt: { ...alt, vi: '' } }] },
  ]) expect(placeSchema.safeParse({ ...sample, ...invalid }).success).toBe(false);

  const requests = [];
  page.on('request', (req) => { if (new URL(req.url()).pathname === extra.src) requests.push(req.url()); });
  await page.goto(pathFor('en', cart.id));
  const view = detail(context('en'), sample);
  await page.locator('#place-dialog-content').evaluate((article, html) => { article.innerHTML = html; }, view);
  await page.locator('.dialog-hero-media').click();
  const image = page.locator('#lightbox-dialog img');
  await image.evaluate((el) => el.decode());
  expect(requests).toHaveLength(0);
  await page.keyboard.press('ArrowRight');
  await expect(image).toHaveAttribute('src', extra.src);
  await expect(image).toHaveAttribute('alt', cart.displayName.en + ' · ' + alt.en + ' · ' + UI.en.realPhotoTag);
  await image.evaluate((el) => el.decode());
  expect(requests).toHaveLength(1);
});
