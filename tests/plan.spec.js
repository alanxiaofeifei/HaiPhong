import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const openPanel = async (page) => {
  await page.locator('#plan-open').click();
  await expect(page.locator('#plan-panel')).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/tile\.openstreetmap\.org/, (route) => route.fulfill({ status: 204 }));
});

test('便签按需加载，四个模板独立，键盘勾选和关闭，写入期间无请求', async ({ page, isMobile }) => {
  const requests = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('/');
  expect(requests.some((url) => /\/panel-.*\.(css|js)$/.test(url))).toBe(false);
  await openPanel(page);
  expect(requests.some((url) => /\/panel-.*\.js$/.test(url))).toBe(true);
  const box = await page.locator('#plan-panel').boundingBox();
  const { width, height } = page.viewportSize();
  expect(box.x + box.width).toBeCloseTo(width, 0);
  expect(box.y + box.height).toBeCloseTo(height, 0);
  expect(isMobile ? box.y > 0 : box.x > 0).toBe(true);
  await expect(page.locator('.plan-files')).toContainText(/Safari.*7 天/);
  requests.length = 0;
  const title = page.locator('#plan-title');
  for (const period of ['today', 'saturday', 'sunday', 'weekend']) {
    await page.locator(`[data-period="${period}"]`).click();
    await expect(title).toHaveValue('');
    await title.fill(period);
  }
  const input = page.locator('#plan-task');
  await input.fill('逛市场');
  await input.press('Enter');
  const check = page.getByRole('checkbox', { name: '逛市场' });
  await check.focus();
  await page.keyboard.press('Space');
  await expect(check).toBeChecked();
  await page.locator('#plan-memo').fill('Ghi chú · 備註');
  expect(requests).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#plan-open')).toBeFocused();
  await page.reload();
  await openPanel(page);
  await expect(title).toHaveValue('weekend');
  await expect(check).toBeChecked();
  await expect(page.locator('#plan-memo')).toHaveValue('Ghi chú · 備註');
  await page.locator('[data-period="today"]').click();
  await expect(title).toHaveValue('today');
  await expect(check).toHaveCount(0);
});

test('真实备份可在新浏览器上下文恢复，损坏、缺字段和取消覆盖时原文不变', async ({ browser, page, baseURL }) => {
  await page.goto('/en/p/gym-anh-tu-cs2/');
  await openPanel(page);
  await page.locator('#plan-title').fill('Thứ Bảy · 週六');
  const ready = page.waitForEvent('download');
  await page.locator('#plan-backup').click();
  const file = await ready;
  const backup = await readFile(await file.path());
  const other = await browser.newPage({ baseURL, reducedMotion: 'reduce' });
  try {
    await other.goto('/zh-tw/');
    await openPanel(other);
    const title = other.locator('#plan-title');
    const upload = other.locator('#plan-panel input[type=file]');
    const load = (buffer) => upload.setInputFiles({ name: 'notes.json', mimeType: 'application/json', buffer });
    await expect(title).toHaveValue('');
    await title.fill('保留');
    const bad = JSON.parse(backup);
    delete bad.notes.sunday;
    const unknown = JSON.parse(backup);
    unknown.notes.today.route = { origin: 'dorm', ids: ['not-a-real-place'] };
    for (const value of ['invalid', JSON.stringify(bad), JSON.stringify(unknown)]) {
      await load(Buffer.from(value));
      await expect(other.locator('.plan-files [role=status]')).toContainText('格式');
      await expect(title).toHaveValue('保留');
    }
    other.once('dialog', (dialog) => dialog.dismiss());
    await load(backup);
    await expect(title).toHaveValue('保留');
    other.once('dialog', (dialog) => dialog.accept());
    await load(backup);
    await expect(title).toHaveValue('Thứ Bảy · 週六');
    await other.reload();
    await openPanel(other);
    await expect(title).toHaveValue('Thứ Bảy · 週六');
  } finally {
    await other.close();
  }
});

for (const mode of ['disabled', 'full', 'damaged']) {
  test(`本机存储 ${mode} 时清楚提示，保留当前页内容和导出能力`, async ({ page }) => {
    await page.addInitScript((kind) => {
      if (kind === 'disabled') {
        Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Unavailable', 'InvalidStateError'); } });
      } else if (kind === 'full') {
        const set = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (key === 'hp-guide-plans') throw new DOMException('Full', 'QuotaExceededError');
          set.call(this, key, value);
        };
      } else {
        localStorage.setItem('hp-guide-plans', '{');
      }
    }, mode);
    await page.goto('/');
    await openPanel(page);
    await page.locator('#plan-memo').fill('先备份');
    const text = { disabled: '存储不可用', full: '空间已满', damaged: '原数据未被覆盖' };
    await expect(page.locator('.plan-warning')).toContainText(text[mode]);
    await page.keyboard.press('Escape');
    await openPanel(page);
    await expect(page.locator('#plan-memo')).toHaveValue('先备份');
    const ready = page.waitForEvent('download');
    await page.locator('#plan-backup').click();
    const saved = JSON.parse(await readFile(await (await ready).path()));
    expect(saved.notes.today.memo).toBe('先备份');
    if (mode === 'damaged') expect(await page.evaluate(() => localStorage.getItem('hp-guide-plans'))).toBe('{');
  });
}
