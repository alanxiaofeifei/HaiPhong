import { test, expect } from '@playwright/test';
import { kitchenHarness } from './kitchen-harness.js';
import { signup } from './worker/community.mjs';
import { sampleMenu } from '../src/data/canteen.js';

const meal = '[data-slot="0"]';
const button = (page, name) => page.getByRole('button', { name, exact: true });

test('邀请验证、按餐报名、改偏好和取消。新浏览器只能看公开菜单', async ({ context, page, baseURL, browser }) => {
  const kit = kitchenHarness();
  const stranger = await browser.newContext({ baseURL });
  try {
    await kit.attach(context, baseURL);
    await kit.attach(stranger, baseURL);
    const { code } = await kit.invite();
    await kit.admin({ action: 'publish', week: kit.week, menus: sampleMenu });
    const url = '/canteen/?week=' + kit.week;
    await page.goto(url);
    await page.locator(meal + ' button.primary').click();
    await page.locator('#entry [name=nickname]').fill('测试甲');
    await page.locator('#entry [name=code]').fill(code);
    await page.locator('#entry [type=submit]').click();
    const form = page.locator('#booking');
    await expect(form).toBeVisible();
    expect(await page.evaluate(() => document.cookie)).not.toContain('__Host-hp-group');
    expect(page.url()).not.toContain(code);
    await expect(form.locator('[type=submit]')).toBeDisabled();
    await form.locator('input[value=prep]').check();
    await form.locator('input[value=clean]').check();
    await form.locator('.chooser summary').click();
    await form.locator('[value=rice]').check();
    await form.locator('[value=egg-noodles]').check();
    await form.locator('.rank [data-rank="1"] button').first().click();
    await expect(form.locator('.rank li').first()).toContainText('番茄鸡蛋面');
    await form.locator('[name=suggestion]').fill('青菜汤');
    await form.locator('[name=note]').fill('PRIVATE-123');
    await form.locator('[type=submit]').click();
    await expect(page.locator(meal + ' .own')).toContainText('备菜 / 清洁');
    await page.reload();
    await page.locator(meal + ' .change').click();
    await expect(form.locator('[name=note]')).toHaveValue('PRIVATE-123');
    await expect(form.locator('[name=suggestion]')).toHaveValue('青菜汤');
    await form.locator('[value=cook]').check();
    await form.locator('[type=submit]').click();
    await expect(page.locator(meal + ' .own')).toContainText('掌勺');
    const publicPage = await stranger.newPage();
    await publicPage.goto(url);
    await expect(publicPage.locator('.live-meal')).toHaveCount(6);
    await expect(publicPage.locator('#sample')).toBeHidden();
    await expect(publicPage.locator('#kitchen-app')).not.toContainText(/PRIVATE-123|测试甲|青菜汤/);
    await page.locator(meal + ' .change').click();
    page.once('dialog', d => d.accept());
    await button(page, '取消报名').click();
    await expect(page.locator(meal + ' button.primary')).toBeVisible();
    expect((await kit.manage()).meals[0].registrations).toHaveLength(0);
  } finally {
    try { await kit.close(); } finally { await stranger.close(); }
  }
});

test('组织者编辑草稿、发布、采纳建议、截止报名与实到分摊', async ({ context, page, baseURL }) => {
  const kit = kitchenHarness();
  try {
    await kit.attach(context, baseURL, true);
    page.on('dialog', d => d.accept());
    await page.goto('/admin/canteen/?lang=zh-CN&week=' + kit.week);
    await button(page, '生成群邀请码').click();
    await expect(page.locator('.invitation output')).toBeVisible();
    const code = await page.locator('.invitation output').innerText();
    await page.locator('[data-edit="0"]').click();
    await page.locator('[name=custom]').fill('南瓜汤');
    await button(page, '加入菜单').click();
    await page.locator('#menu-editor [type=submit]').click();
    await expect(page.locator(meal)).toContainText('南瓜汤');
    await page.locator('#publish').click();
    await expect(page.locator(meal + ' .badge')).toHaveText('报名中');
    const cookie = await kit.enter(code, '试吃');
    const guest = await kit.view(cookie);
    expect((await kit.send(signup(guest, 0, { suggestion: '冬瓜汤', note: '<i>清淡</i>' }), cookie)).ok).toBe(true);
    await button(page, '刷新').click();
    await expect(page.locator(meal)).toContainText('冬瓜汤');
    await expect(page.locator(meal + ' i')).toHaveCount(0);
    await page.locator('[data-edit="0"]').click();
    await page.locator('[name=state]').selectOption('closed');
    await page.locator('.proposal button:visible').last().click();
    await page.locator('#menu-editor [type=submit]').click();
    await expect(page.locator(meal + ' .dish-row')).toContainText('冬瓜汤');
    await page.locator('[data-account="0"]').click();
    const cost = page.locator('#settlement');
    await cost.locator('[name=total]').fill('100001');
    await expect(cost.locator('[type=submit]')).toBeDisabled();
    await cost.locator('[name=present]').first().check();
    await cost.locator('[name=extra]').fill('2');
    await cost.locator('[type=submit]').click();
    await expect(page.locator(meal + ' .badge')).toHaveText('已结算');
    expect((await kit.view(cookie)).weekTotal).toBe(33334);
    await page.reload();
    await expect(page.locator('.invitation output')).toHaveCount(0);
    await expect(page.locator(meal + ' .own')).toContainText('33,334');
  } finally {
    await kit.close();
  }
});

test('四语后台切换保留周末，320 像素的长文字可换行', async ({ context, page, baseURL }) => {
  const kit = kitchenHarness();
  try {
    await kit.attach(context, baseURL, true);
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/admin/canteen/?week=' + kit.week);
    for (const language of ['vi', 'en', 'zh-TW', 'zh-CN']) {
      await expect(page.locator('#publish')).toBeVisible();
      await page.locator('[data-lang="' + language + '"]').click();
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.locator('#kitchen-app h2')).toHaveText(kit.week);
      await page.locator('[data-edit="0"]').click();
      await expect(page.locator('#menu-editor')).toBeVisible();
      expect(await page.evaluate(() => [document.documentElement, document.querySelector('dialog')]
        .every(el => el.scrollWidth <= el.clientWidth + 1))).toBe(true);
      await page.keyboard.press('Escape');
    }
  } finally {
    await kit.close();
  }
});
