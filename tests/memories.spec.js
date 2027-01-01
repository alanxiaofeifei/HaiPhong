import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { kitchenHarness } from './kitchen-harness.js';
import { sampleMenu } from '../src/data/canteen.js';
import { shift } from '../src/lib/canteen.js';

const slot = index => '[data-slot="' + index + '"]';
const panel = index => '[data-image-slot="' + index + '"]';
const example = async (color = 'orange') => ({
  name: 'source.jpg', mimeType: 'image/jpeg',
  buffer: await sharp({ create: { width: 1600, height: 900, channels: 3, background: color } })
    .withMetadata().jpeg().toBuffer(),
});
async function prepare(context, baseURL, admin) {
  const kit = kitchenHarness();
  await kit.attach(context, baseURL, admin);
  kit.setTime(Date.parse(kit.week + 'T07:00:00+07:00'));
  await kit.admin({ action: 'publish', week: kit.week, menus: sampleMenu });
  return kit;
}
async function select(page, index, file) {
  const field = page.locator(panel(index));
  await field.locator('[type=file]').setInputFiles(file);
  await expect(field.locator('.to-post')).toBeVisible();
  return field;
}

test('逐图确认后才可公开，撤下误传照片，来源和压缩结果可核对', async ({ page, context, baseURL }) => {
  const kit = await prepare(context, baseURL, true);
  try {
    page.on('dialog', d => d.accept());
    await page.goto('/admin/canteen/?week=' + kit.week);
    await page.locator('[data-photos="0"]').click();
    const publish = page.locator('#photos [type=submit]');
    const field = await select(page, 0, await example());
    await expect(publish).toBeDisabled();
    await field.locator('select').selectOption('licensed');
    await field.locator('[name=credit]').fill('TEST · 授权');
    await field.locator('[name=rights]').check();
    await publish.click();
    await expect(page.locator('#photos')).toHaveCount(0);
    const photo = page.locator(slot(0) + ' figure');
    await expect(photo).toContainText('TEST · 授权');
    const item = kit.db.sql.prepare('SELECT pixels FROM canteen_photos WHERE slot=0').get();
    expect(item.pixels.length).toBeLessThanOrEqual(300000);
    const info = await sharp(item.pixels).metadata();
    expect(info.width).toBeLessThanOrEqual(1440);
    expect(info.exif).toBeUndefined();
    await page.locator('[data-photos="0"]').click();
    await page.locator(panel(0) + ' .unpublish').click();
    await expect(photo).toHaveCount(0);
    expect((await kit.view()).meals[0].photo).toBeUndefined();
  } finally { await kit.close(); }
});

test('同日几餐一起上传，实拍取代宣传，过期图片不进历史，点击可放大', async ({ page, context, baseURL }) => {
  const kit = await prepare(context, baseURL, true);
  try {
    page.on('dialog', d => d.accept());
    await page.goto('/admin/canteen/?week=' + kit.week);
    const edit = page.locator('[data-photos="0"]');
    const publish = page.locator('#photos [type=submit]');
    await edit.click();
    await (await select(page, 0, await example())).locator('[name=rights]').check();
    await publish.click();
    await expect(page.locator(slot(0) + ' figure')).toContainText('AI');
    const prev = (await kit.view()).meals[0].photo.version;
    kit.setTime(Date.parse(kit.week + 'T18:05:00+07:00'));
    await page.reload();
    await edit.click();
    for (const index of [0, 2]) {
      const field = await select(page, index, await example('green'));
      await expect(field.locator('select')).toHaveCount(0);
      await field.locator('[name=rights]').check();
    }
    await publish.click();
    await expect(page.locator('#photos')).toHaveCount(0);
    const saved = (await kit.view()).meals;
    expect(saved[0].photo.version).not.toBe(prev);
    expect(saved[2].photo.kind).toBe('real');
    expect(saved[1].photo).toBeUndefined();
    await page.goto('/canteen/?date=' + kit.week);
    await expect(page.locator('.live-meal')).toHaveCount(2);
    await expect(page.locator('.meal-photo')).toHaveCount(2);
    await expect(page.locator('.meal-photo').first()).toContainText('本餐实拍');
    await expect(page.locator('#sample')).toBeHidden();
    await page.locator('.meal-photo button').first().click();
    await expect(page.locator('.meal-zoom')).toBeVisible();
    await expect.poll(() => page.locator('.meal-zoom').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await page.locator('nav [data-lang="vi"]').click();
    await expect(page).toHaveURL('/vi/canteen/?date=' + kit.week);
    await expect(page.locator('.live-meal')).toHaveCount(2);
    await expect(page.locator('.meal-photo').first()).toContainText('Ảnh thực tế');
    const photos = page.locator('.meal-photo img');
    await expect(photos).toHaveCount(2);
    for (const image of await photos.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    }
  } finally { await kit.close(); }
});

test('测试收尾时在途读图可完成查询，随后才释放内存库', async ({ page, context, baseURL }) => {
  const kit = kitchenHarness();
  const started = Promise.withResolvers();
  const resume = Promise.withResolvers();
  let closing;
  try {
    await kit.attach(context, baseURL);
    await page.goto('/favicon.svg');
    // 在实际读图请求中暂停一次 SQLite 查询，模拟路由尚未完成就进入测试收尾。
    const prepare = kit.db.prepare;
    kit.db.prepare = sql => {
      const query = prepare(sql);
      const first = query.first;
      query.first = async () => {
        started.resolve();
        await resume.promise;
        return first();
      };
      return query;
    };
    const path = '/api/canteen/photo/' + crypto.randomUUID();
    const response = page.evaluate(async url => (await fetch(url)).status, path);
    await started.promise;
    closing = kit.close();
    resume.resolve();
    // 随机版本在空库应当正常查不到，不能因为连接提前关闭而抛错。
    await expect(response).resolves.toBe(404);
    await closing;
    expect(kit.db.sql.isOpen).toBe(false);
  } finally {
    resume.resolve();
    await (closing ?? kit.close());
  }
});

test('点名成员可给零花费餐点赞，修改或清空建议。历史链接不暴露意见', async ({ page, context, baseURL }) => {
  const kit = await prepare(context, baseURL, false);
  try {
    const { code } = await kit.invite();
    kit.setTime(Date.parse(kit.week + 'T08:05:00+07:00'));
    await page.goto('/canteen/?week=' + kit.week);
    await page.locator('.join-box button').click();
    await page.locator('[name=nickname]').fill('测试');
    await page.locator('[name=code]').fill(code);
    await page.locator('#entry [type=submit]').click();
    await expect(page.locator('.join-box b')).toHaveText('测试');
    const edit = async changes => {
      const { menu, revision } = (await kit.manage()).meals[0];
      return kit.admin({ week: kit.week, slot: 0, menu, revision, ...changes });
    };
    await edit({ action: 'update', state: 'closed' });
    await edit({ action: 'settle', total: 0, extra: 0, attendees: [(await kit.manage()).members[0].id] });
    await page.reload();
    await page.locator('.calendar summary').click();
    await page.locator('[name=day]').fill(shift(kit.week, -1));
    await page.locator('.calendar [type=submit]').click();
    await expect(page.locator('.calendar [role=alert]')).toBeVisible();
    await page.locator('.recent a').first().click();
    await expect(page).toHaveURL('/canteen/?date=' + kit.week);
    await page.locator('.thumb').click();
    await expect(page.locator('.thumb')).toHaveAttribute('aria-pressed', 'true');
    for (const note of ['PRIVATE-1', 'PRIVATE-2', '']) {
      await page.locator('button.review').click();
      await page.locator('#review textarea').fill(note);
      await page.locator('#review [type=submit]').click();
      await expect(page.locator('#review')).toHaveCount(0);
      expect((await kit.manage()).meals[0].reviews[0]?.note ?? '').toBe(note);
      expect(JSON.stringify(await kit.view())).not.toMatch(/PRIVATE|测试|likes|review/);
      expect(page.url()).not.toContain('PRIVATE');
    }
    await page.locator('.thumb').click();
    await expect(page.locator('.thumb')).toHaveAttribute('aria-pressed', 'false');
    expect((await kit.manage()).meals[0].likes).toBe(0);
  } finally { await kit.close(); }
});
