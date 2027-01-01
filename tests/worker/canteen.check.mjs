import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../../worker/index.mjs';
import { origin, vietnamDay } from '../../worker/http.mjs';
import { sampleMenu } from '../../src/data/canteen.js';
import { finished, splitCost, weekend, validWeek } from '../../src/lib/canteen.js';
import { fixture, signup } from './community.mjs';
import { post } from './support.mjs';

test('越南周末跨月、跨年，按当地时间结束。分摊按整数守恒', () => {
  assert.equal(weekend('2027-01-01'), '2027-01-02');
  assert.equal(weekend('2027-01-03'), '2027-01-02');
  assert.equal(weekend('2027-01-04'), '2027-01-09');
  assert.equal(weekend('2026-12-28'), '2027-01-02');
  assert.equal(validWeek('2027-02-30'), false);
  assert.equal(validWeek('2027-01-03'), false);
  assert.equal(finished('2027-01-02', 0, Date.parse('2027-01-02T00:59:59Z')), false);
  assert.equal(finished('2027-01-02', 0, Date.parse('2027-01-02T01:00:00Z')), true);
  assert.equal(finished('2027-01-02', 5, Date.parse('2027-01-03T10:59:59Z')), false);
  assert.equal(finished('2027-01-02', 5, Date.parse('2027-01-03T11:00:00Z')), true);
  assert.equal(vietnamDay(Date.parse('2027-01-01T17:00:00Z')), '2027-01-02');
  assert.equal(splitCost(1, 0), null);
  for (const total of [0, 1, 50000, 123456789, 1e9]) {
    for (let n = 1; n <= 100; n++) {
      const parts = splitCost(total, n);
      assert.equal(parts.reduce((sum, cost) => sum + cost, 0), total);
      assert.ok(Math.max(...parts) - Math.min(...parts) <= 1);
    }
  }
});

test('域名、Access、请求来源和长度。公共端不能调用管理操作', async t => {
  const { env, send } = fixture(t);
  const path = '/api/canteen';
  for (const endpoint of ['/admin/api/canteen', '/admin/canteen/', '/admin/canteen/en/']) {
    assert.equal((await worker.fetch(new Request(origin + endpoint), env)).status, 401);
    assert.equal((await worker.fetch(post(endpoint, { action: 'rotate', previous: '' }), env)).status, 401);
  }
  for (const host of ['https://test.haiphong.alanzhu.dev', origin]) {
    const r = await worker.fetch(new Request(host + path), host === origin ? {} : env);
    assert.equal(r.status, 503);
    assert.match(r.headers.get('Cache-Control'), /no-store/);
  }
  assert.equal((await send({ action: 'rotate' })).status, 401);
  assert.equal((await send({ action: 'enter' }, '', false, { Origin: 'https://other.invalid' })).status, 403);
  assert.equal((await send({ action: 'rotate' }, '', true, { Origin: 'https://other.invalid' })).status, 403);
  assert.equal((await send({ action: 'enter' }, '', false, {}, '?code=test')).status, 403);
  assert.equal((await send({ action: 'enter', text: 'z'.repeat(5000) })).status, 413);
  assert.equal((await send(null, '', false, {}, '?admin=1')).status, 400);
  assert.equal((await send(null, '', true, {}, '?week=2027-01-04')).status, 400);
  assert.equal((await worker.fetch(new Request(origin + path, { method: 'DELETE' }), env)).status, 405);
});

test('邀请码仅生成时可见，换码后同浏览器重新验证。不能凭昵称接管、复用退出令牌或泄漏 IP', async t => {
  const { db, invite, login, enter, manage, view, send } = fixture(t);
  const { code, generation } = await invite();
  assert.match(code, /^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/);
  assert.equal((await login('invalid', '甲')).status, 403);
  assert.equal((await login(code, '<script>')).status, 400);
  const r = await login(code.toLowerCase(), '甲');
  const header = r.headers.get('Set-Cookie');
  for (const flag of ['__Host-', 'HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) assert.ok(header.includes(flag));
  const cookie = header.split(';')[0];
  assert.equal((await login(code, '甲')).status, 409);
  assert.equal((await login(code, '乙', cookie)).status, 409);
  assert.equal((await view(cookie)).nickname, '甲');
  const manager = await manage();
  assert.equal(manager.members.length, 1);
  assert.equal(JSON.stringify(manager).includes(code), false);
  const stored = ['community_invite', 'community_members', 'community_limits'].map(table =>
    db.sql.prepare('SELECT * FROM ' + table).all());
  for (const secret of [cookie.split('=')[1], code.replaceAll('-', ''), '192.0.2.1']) {
    assert.equal(JSON.stringify(stored).includes(secret), false);
  }
  const next = await invite(generation);
  assert.equal((await send({ action: 'rotate', previous: generation }, '', true)).status, 409);
  assert.equal((await view(cookie)).nickname, undefined);
  assert.equal((await login(code, '甲', cookie)).status, 403);
  const fresh = await enter(next.code, '甲', cookie);
  assert.notEqual(fresh, cookie);
  assert.equal((await view(fresh)).nickname, '甲');
  assert.equal((await view(cookie)).nickname, undefined);
  const out = await send({ action: 'exit' }, fresh);
  assert.match(out.headers.get('Set-Cookie'), /Max-Age=0/);
  assert.equal((await view(fresh)).nickname, undefined);
});

test('多窗口报名、编辑与取消均按本人所见版本。群内只公开昵称和分工', async t => {
  const { admin, invite, enter, week, send, view, manage } = fixture(t);
  const { code } = await invite();
  const a = await enter(code, 'A1');
  const b = await enter(code, 'B2');
  assert.deepEqual((await view()).meals, []);
  const publish = { action: 'publish', week, menus: sampleMenu };
  assert.equal((await admin({ ...publish, menus: sampleMenu.slice(1) })).status, 400);
  assert.equal((await admin({ ...publish, menus: [...sampleMenu.slice(1), ['unknown']] })).status, 400);
  assert.equal((await admin(publish)).status, 201);
  assert.equal((await admin(publish)).status, 409);
  const start = await view(a);
  assert.equal(start.meals.length, 6);
  const entry = signup(start, 0, { roles: ['prep', 'cook'], note: 'PRIVATE-NOTE', suggestion: 'PRIVATE-DISH' });
  for (const bad of [{ roles: [] }, { roles: ['shop', 'shop'] }, { roles: ['madeup'] },
    { choices: ['rice', 'rice'] }, { choices: ['+unknown'] }, { choices: ['zzz'] },
    { slot: 6 }, { slot: -1 }, { note: 'z'.repeat(201) }, { suggestion: null }]) {
    assert.equal((await send({ ...entry, ...bad }, a)).status, 400);
  }
  const writes = await Promise.all([send(entry, a), send(entry, a), send(signup(start), b)]);
  assert.deepEqual(writes.map(r => r.status).sort(), [200, 200, 409]);
  const mine = await view(a);
  const other = await view(b);
  const publicData = await view();
  assert.deepEqual(mine.meals[0].own.choices, ['rice', 'greens']);
  assert.deepEqual(other.meals[0].team[0], { nickname: 'A1', roles: ['prep', 'cook'] });
  assert.equal((await manage()).meals[0].registrations[0].note, 'PRIVATE-NOTE');
  assert.doesNotMatch(JSON.stringify(other), /PRIVATE-/);
  assert.doesNotMatch(JSON.stringify(publicData), /nickname|PRIVATE-|A1|B2|revision|attendees|team|settlement|weekTotal/);
  const edit = signup(mine, 0, { roles: ['flex'], choices: ['greens', 'rice'] });
  assert.equal((await send(edit, b)).status, 409);
  assert.equal((await send(edit, a)).status, 200);
  assert.equal((await send(edit, a)).status, 409);
  const changed = await view(a);
  assert.deepEqual(changed.meals[0].own.choices, ['greens', 'rice']);
  assert.equal((await send(signup(changed, 0, { action: 'cancel' }), a)).status, 200);
  assert.equal((await send(edit, a)).status, 409);
  assert.equal((await view(a)).meals[0].own, null);
  assert.equal((await view(b)).meals[0].team.length, 1);
});

test('组织者按餐改菜单、停开与结算。只向本人显示实际份额，多餐合计，重复确认不重记', async t => {
  const { admin, invite, enter, week, send, view, manage } = fixture(t);
  const { code } = await invite();
  const a = await enter(code, '甲');
  const b = await enter(code, '乙');
  const c = await enter(code, '丙');
  await admin({ action: 'publish', week, menus: sampleMenu });
  const start = await view(a);
  const ids = Object.fromEntries((await manage()).members.map(m => [m.nickname, m.id]));
  const menu = ['rice', '+青菜汤'];
  const edit = async (action, slot, patch = {}) => {
    const { revision } = (await manage()).meals[slot];
    return admin({ action, week, menu, slot, revision, ...patch });
  };
  assert.equal((await edit('update', 0, { state: 'cancelled' })).status, 200);
  assert.equal((await send(signup(start), a)).status, 409);
  assert.equal((await edit('update', 0, { state: 'open' })).status, 200);
  assert.equal((await send(signup(start), a)).status, 409);
  const reopened = await view(a);
  assert.deepEqual((await view()).meals[0].menu, menu);
  assert.equal((await send(signup(reopened, 0, { choices: ['+青菜汤'] }), a)).status, 200);
  assert.equal((await send(signup(reopened), b)).status, 200);
  const attendance = { total: 100001, attendees: [ids.甲, ids.丙], extra: 1 };
  assert.equal((await edit('settle', 0, attendance)).status, 409);
  assert.equal((await edit('update', 0, { state: 'closed' })).status, 200);
  assert.equal((await send(signup(await view(a), 0, { action: 'cancel' }), a)).status, 409);
  for (const bad of [{ total: -1 }, { total: 0.2 }, { total: 1e10 }, { extra: -2 },
    { attendees: [ids.甲, ids.甲] }, { attendees: [], extra: 0 }]) {
    assert.equal((await edit('settle', 0, { ...attendance, ...bad })).status, 400);
  }
  assert.equal((await edit('settle', 0, { ...attendance, attendees: [crypto.randomUUID()] })).status, 409);
  const rev = (await manage()).meals[0].revision;
  assert.equal((await edit('settle', 0, attendance)).status, 200);
  assert.equal((await edit('settle', 0, { ...attendance, revision: rev })).status, 409);
  assert.equal((await edit('update', 0, { state: 'open' })).status, 409);
  const first = (await view(a)).meals[0].share;
  const third = (await view(c)).meals[0].share;
  assert.equal(first + third, 66668);
  assert.equal((await view(b)).meals[0].share, undefined);
  assert.equal((await view(b)).weekTotal, 0);
  assert.deepEqual((await manage()).meals[0].settlement.shares, [33334, 33334, 33333]);
  assert.equal((await edit('update', 1, { state: 'closed' })).status, 200);
  assert.equal((await edit('settle', 1, { attendees: [ids.甲], total: 9000, extra: 0 })).status, 200);
  assert.equal((await view(a)).weekTotal, first + 9000);
  assert.equal((await edit('settle', 0, { ...attendance, total: 3000 })).status, 200);
  assert.equal((await view(a)).weekTotal, 10000);
  assert.doesNotMatch(JSON.stringify(await view()), /share|total|甲|乙|丙|9000|settlement/);
  assert.doesNotMatch(JSON.stringify(await view(b)), /attendees|settlement|"total"|"share"/);
});

test('邀请码尝试按小时限流。过期计数清理，其他网络不受影响', async t => {
  const { env, db } = fixture(t);
  const { rateAllowed } = await import('../../worker/community.mjs');
  const now = Date.parse('2027-01-01T06:00:00Z');
  for (let i = 0; i < 3; i++) assert.equal(await rateAllowed(env, 'login', '192.0.2.2', now, 3), true);
  assert.equal(await rateAllowed(env, 'login', '192.0.2.2', now, 3), false);
  assert.equal(await rateAllowed(env, 'login', '192.0.2.3', now, 3), true);
  assert.equal(await rateAllowed(env, 'login', '192.0.2.2', now + 3_600_000, 3), true);
  assert.equal(db.sql.prepare('SELECT count(*) AS n FROM community_limits').get().n, 1);
});
