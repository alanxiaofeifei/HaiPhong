import { expect, test } from '@playwright/test';
import { LANGUAGES } from '../src/data/i18n.js';
import { PLACES } from '../src/data/places.js';
import { gymTitle, gymStops, gymLabels, gymPage } from '../src/data/gym.js';
import { gymId } from '../src/lib/gym.js';
import { getMapsUrl } from '../src/lib/format.js';
import { pathFor } from '../src/render/context.js';
import { kitchenHarness } from './kitchen-harness.js';

const day = '2027-01-02';
const when = clock => Date.parse(day + 'T' + clock + ':00+07:00');
const venue = PLACES.find(p => p.id === gymId);
async function checkNarrow(page) {
  for (const width of [369, 390, 320]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    const lines = await page.locator('header .guide').evaluate(link => {
      const text = document.createRange();
      text.selectNodeContents(link.lastChild);
      return [...text.getClientRects()].filter(rect => rect.width > 0).length;
    });
    expect(lines, 'header at ' + width + 'px').toBe(1);
  }
}

test('四语健身页与场馆详情互通，公开源文件含场馆资料和三处周边，不含行程与后台', async ({ request }) => {
  for (const { code } of LANGUAGES) {
    const url = pathFor(code) + 'gym/';
    const response = await request.get(url);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<link rel="canonical" href="https://haiphong.alanzhu.dev${url}"`);
    expect(html).toContain(`<h1>${gymTitle[code]}</h1>`);
    expect(html).toContain(gymPage.slogan[code]);
    expect(html).toContain(venue.priceRangeVnd[code]);
    expect(html).toContain(venue.address);
    expect(html).toContain('05:00–11:00 / 14:00–20:30');
    expect(html).toContain(getMapsUrl(venue).replaceAll('&', '&amp;'));
    for (const { id, reason } of gymStops) {
      expect(html).toContain(`href="${pathFor(code, id)}"`);
      expect(html).toContain(reason[code]);
    }
    expect(html).not.toMatch(/<iframe|(?:src|poster)="https?:|\/admin\/|__Host-|\d{4}-\d\d-\d\d|undefined|NaN/);
    const place = await request.get(pathFor(code, gymId));
    expect(await place.text()).toContain(`href="${url}" data-gym data-online-only`);
  }
});

test('健身搭子支持手机触摸与键盘，切换主题和语言，查看场馆、价目表和周边', async ({ page, isMobile }) => {
  const follow = locator => isMobile ? locator.tap() : locator.press('Enter');
  await page.goto('/');
  await follow(page.locator('.hero [data-gym]'));
  await expect(page).toHaveURL('/gym/');
  await expect(page.locator('[data-gym-map]')).toHaveAttribute('href', getMapsUrl(venue));
  await expect(page.locator('#gym-app [role=status]')).toHaveText(gymLabels.preview['zh-CN']);
  await expect(page.locator('#gym-app')).not.toContainText(gymLabels.loading['zh-CN']);
  await follow(page.locator('#theme-toggle'));
  await follow(page.locator('[data-lang="vi"]'));
  await expect(page.locator('h1')).toHaveText(gymTitle.vi);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
  await follow(page.locator('[data-gym-detail]'));
  await expect(page).toHaveURL(pathFor('vi', gymId));
  await expect(page.locator('.menu-photo-btn')).toBeVisible();
  await follow(page.locator('.dialog-body [data-gym]'));
  await expect(page.locator('.walk').first()).toContainText('1');
  await follow(page.locator('[data-nearby]').first());
  await expect(page).toHaveURL(pathFor('vi', gymStops[0].id));
});

test('健身入口在断网时说明需要联网，不跳走、不改筛选', async ({ page, context }) => {
  await page.goto('/?q=gym');
  await expect(page.locator('#theme-toggle svg')).toBeVisible();
  await context.setOffline(true);
  await expect(page.locator('#offline-banner')).toBeVisible();
  await page.locator('.hero [data-gym]').click();
  await expect(page.locator('#offline-alert')).toContainText('健身搭子');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/?q=gym');
  await expect(page.locator('#directory-search')).toHaveValue('gym');
});

async function login(page, code, nickname) {
  await page.locator('[data-enter]').click();
  await expect(page.locator('[name=nickname]')).toBeFocused();
  await page.locator('[name=nickname]').fill(nickname);
  await page.locator('[name=code]').fill(code);
  await page.locator('.entry [type=submit]').click();
  await expect(page.locator('.nickname')).toHaveText(nickname);
}

async function publish(page, starts, ends, date = day) {
  await page.locator('[name=day]').fill(date);
  await page.locator('[name=starts]').fill(starts);
  await page.locator('[name=ends]').fill(ends);
  await page.locator('.publish [type=submit]').click();
}

test('后台发布约练、拒绝周日和午休、拦下时间重叠，取消后群内可见且不能加入', async ({ context, page, baseURL }) => {
  const kit = kitchenHarness();
  kit.setTime(when('04:55'));
  try {
    await kit.attach(context, baseURL, true);
    const { code } = await kit.invite();
    page.on('dialog', d => d.accept());
    await page.goto('/admin/gym/');
    await expect(page.locator('[name=day]')).toHaveValue(day);
    await publish(page, '10:00', '11:10');
    await expect(page.getByRole('alert')).toContainText(gymLabels.hoursError['zh-CN']);
    await publish(page, '07:00', '08:00', '2027-01-03');
    await expect(page.getByRole('alert')).toContainText(gymLabels.sunday['zh-CN']);
    await expect(page.locator('.session')).toHaveCount(0);
    await publish(page, '07:00', '08:00');
    await expect(page.locator('.session')).toContainText('07:00–08:00');
    await publish(page, '07:30', '09:00');
    await expect(page.getByRole('alert')).toContainText(gymLabels.overlap['zh-CN']);
    await expect(page.locator('.session')).toHaveCount(1);
    await page.goto('/gym/');
    await login(page, code, '测试搭子');
    await page.locator('[data-action=join]').click();
    await expect(page.locator('.team')).toContainText('测试搭子');
    await page.goto('/admin/gym/?lang=vi');
    await expect(page.locator('.team')).toContainText('测试搭子');
    await page.locator('[data-action=cancel]').click();
    await expect(page.locator('.session')).toHaveAttribute('data-state', 'cancelled');
    await page.goto('/gym/');
    await expect(page.locator('.session')).toContainText('已取消');
    await expect(page.locator('.session button,.team')).toHaveCount(0);
  } finally { await kit.close(); }
});

test('打开入群框再按 Esc，即使两次按键之间没有新画面也能返回原按钮', async ({ page, context, baseURL }) => {
  const kit = kitchenHarness();
  try {
    await kit.attach(context, baseURL);
    await page.clock.install({ time: new Date(when('06:00')) });
    await page.goto('/gym/');
    const enter = page.locator('[data-enter]');
    await expect(enter).toBeVisible();
    await expect(enter).not.toBeFocused();
    await page.clock.pauseAt(new Date(when('06:01')));
    await enter.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[name=nickname]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(enter).toBeFocused();
  } finally { await kit.close(); }
});

test('独立浏览器进群前看不到时间，同场才有昵称，可自行退出，两边共用身份', async ({ browser, context, page, baseURL }) => {
  const kit = kitchenHarness();
  kit.setTime(when('04:55'));
  const second = await browser.newContext({ baseURL });
  try {
    await kit.attach(context, baseURL, true);
    await kit.attach(second, baseURL);
    const { code } = await kit.invite();
    page.on('dialog', d => d.accept());
    await page.goto('/admin/gym/');
    await publish(page, '18:10', '19:05');
    await expect(page.locator('.session')).toHaveCount(1);
    await page.goto('/gym/');
    await page.locator('[data-enter]').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-enter]')).toBeFocused();
    await login(page, code, '甲组');
    await page.locator('[data-action=join]').click();
    await expect(page.locator('.badge')).toHaveText('已参加');
    const other = await second.newPage();
    await other.clock.install({ time: new Date('2035-03-01T12:30:00Z') });
    await other.goto('/gym/');
    await expect(other.locator('[data-enter]')).toBeVisible();
    await expect(other.locator('body')).not.toContainText(/甲组|18:10/);
    await login(other, code, '乙组');
    await expect(other.locator('.session')).toContainText('18:10–19:05');
    await expect(other.locator('.session strong')).toHaveText('1');
    await expect(other.locator('body')).not.toContainText('甲组');
    await other.locator('[data-action=join]').click();
    await expect(other.locator('.team')).toContainText('甲组');
    expect(await other.evaluate(() => document.cookie)).not.toContain('__Host-hp-group');
    expect(other.url()).not.toContain(code);
    expect(await other.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(code);
    await page.locator('[data-refresh]').click();
    await expect(page.locator('.team')).toContainText('乙组');
    await page.locator('[data-action=withdraw]').click();
    await expect(page.locator('.session strong')).toHaveText('1');
    await expect(page.locator('.team')).toHaveCount(0);
    expect((await page.evaluate(async () => (await (await fetch('/api/canteen')).json()).nickname))).toBe('甲组');
    await page.locator('[data-exit]').click();
    await expect(page.locator('[data-enter]')).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/甲组|乙组|18:10/);
    // 手机时钟与服务器相差数年。在开场前 15 秒进入页面，不手动刷新也要准时切换。
    kit.setTime(when('18:10') - 15_000);
    await other.reload();
    await expect(other.locator('.session')).toHaveAttribute('data-state', 'open');
    await other.clock.runFor(200);
    kit.setTime(when('18:10'));
    await other.clock.fastForward(16_000);
    await expect(other.locator('.session')).toHaveAttribute('data-state', 'started');
    await expect(other.locator('.session button')).toHaveCount(0);
    await other.clock.runFor(200);
    kit.setTime(when('19:05'));
    await other.clock.fastForward(55 * 60_000 + 1000);
    await expect(other.locator('.session')).toHaveCount(0);
  } finally {
    try { await kit.close(); } finally { await second.close(); }
  }
});

test('四语健身页、输入框和管理表单在 320 至 390px 窄屏都可读，没有横向溢出', async ({ page, context, baseURL }) => {
  const kit = kitchenHarness();
  try {
    await kit.attach(context, baseURL, true);
    await page.setViewportSize({ width: 320, height: 720 });
    for (const { code } of LANGUAGES) {
      await page.goto(pathFor(code) + 'gym/');
      await page.locator('[data-enter]').click();
      await expect(page.locator('[name=code]')).toHaveAttribute('type', 'password');
      await checkNarrow(page);
      await page.goto('/admin/gym/?lang=' + code);
      await expect(page.locator('.publish')).toBeVisible();
      await checkNarrow(page);
    }
  } finally { await kit.close(); }
});
