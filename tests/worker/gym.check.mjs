import test from 'node:test';
import assert from 'node:assert/strict';
import { firstDay, sessionError } from '../../src/lib/gym.js';
import { gymFixture } from './gym-fixture.mjs';
import worker from '../../worker/index.mjs';
import { origin } from '../../worker/http.mjs';

test('约练按越南时间。开始、午休、周日、过期和跨天边界', () => {
  const local = { today: '2027-01-02', clock: '04:59' };
  const check = (starts, ends, day = local.today) => sessionError({ starts, ends, day }, local);
  assert.equal(check('05:00', '11:00'), '');
  assert.equal(check('14:00', '20:30'), '');
  assert.equal(check('04:59', '05:30'), 'past');
  assert.equal(check('05:00', '06:00', '2027-01-03'), 'sunday');
  assert.equal(check('06:00', '06:30', '2027-02-29'), 'invalid');
  assert.equal(check('07:00', '08:00', '2027-01-01'), 'past');
  for (const pair of [['10:30', '11:01'], ['11:00', '13:00'], ['13:59', '14:15'], ['20:00', '20:31']]) {
    assert.equal(check(...pair), 'hoursError');
  }
  for (const pair of [['7:00', '08:00'], ['07:00', '07:00'], ['20:00', '08:00'], ['08:60', '09:30'], [null, '09:00']]) {
    assert.equal(check(...pair), 'invalid');
  }
  assert.equal(firstDay({ ...local, clock: '20:30' }), '2027-01-04');
  assert.equal(firstDay({ ...local, today: '2027-01-03' }), '2027-01-04');
});

test('约练仅在正式域工作，不能从公开路由发布或取消，未验证不透露行程', async t => {
  const { create, send, kitchen, read, manage, day } = gymFixture(t);
  const request = (path, host = origin) => worker.fetch(new Request(host + path), kitchen.env);
  assert.equal((await request('/api/gym', 'https://preview.invalid')).status, 503);
  assert.equal((await request('/api/gym?admin=true')).status, 400);
  assert.equal((await request('/admin/api/gym')).status, 401);
  assert.equal((await send({ action: 'publish', admin: true })).status, 401);
  assert.equal((await send({ action: 'enter' }, '', false, { Origin: 'https://other.invalid' })).status, 403);
  assert.equal((await send({ action: 'enter', note: 'A'.repeat(1100) })).status, 413);
  assert.equal((await create()).status, 201);
  const { id } = (await manage()).sessions[0];
  const out = await request('/api/gym');
  assert.match(out.headers.get('cache-control'), /no-store/);
  assert.deepEqual(await out.json(), { authenticated: false });
  const { code } = await kitchen.invite();
  const login = await send({ action: 'enter', code, nickname: 'Buddy' });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  assert.equal((await kitchen.view(cookie)).nickname, 'Buddy');
  assert.equal((await read(cookie)).sessions[0].day, day);
  assert.equal((await send({ action: 'cancel', admin: true, id }, cookie)).status, 400);
  assert.equal((await send({ action: 'exit' }, cookie)).status, 200);
  assert.deepEqual(await read(cookie), { authenticated: false });
  assert.equal((await kitchen.view(cookie)).nickname, undefined);
});

test('同场不可重复报名，只有参加者和组织者能看昵称，退出只能本人操作，换码时原身份失效', async t => {
  const { create, send, kitchen, read, manage } = gymFixture(t);
  const { code } = await kitchen.invite();
  const a = await kitchen.enter(code, '甲');
  const b = await kitchen.enter(code, '乙');
  const c = await kitchen.enter(code, '丙');
  await create();
  const { id } = (await read(a)).sessions[0];
  const join = { action: 'join', id };
  const attempts = await Promise.all([send(join, a), send(join, b), send(join, a)]);
  assert.deepEqual(attempts.map(r => r.status).sort(), [200, 200, 409]);
  const one = (await read(a)).sessions[0];
  assert.equal(one.count, 2);
  assert.deepEqual(one.names.toSorted(), ['乙', '甲']);
  assert.deepEqual((await manage()).sessions[0].names, one.names);
  const outside = (await read(c)).sessions[0];
  assert.equal(outside.count, 2);
  assert.equal(outside.names, undefined);
  assert.equal(outside.own, undefined);
  assert.doesNotMatch(JSON.stringify(outside), /甲|乙|member|device/);
  const withdraw = { action: 'withdraw', id, own: one.own };
  assert.equal((await send(withdraw, b)).status, 409);
  assert.equal((await send(withdraw, a)).status, 200);
  assert.equal((await read(a)).sessions[0].names, undefined);
  assert.equal((await send(join, a)).status, 200);
  assert.equal((await send(withdraw, a)).status, 409);
  const next = await kitchen.invite((await kitchen.manage()).generation);
  assert.deepEqual(await read(a), { authenticated: false });
  assert.equal((await send(join, c)).status, 401);
  const rejoined = await kitchen.enter(next.code, '甲', a);
  assert.ok((await read(rejoined)).sessions[0].own);
});

test('同一时段只发布一次。取消后可重新约，截止锁定，活动结束不再展示，新发布清除旧出勤', async t => {
  const { create, send, kitchen, read, manage, cancel, at } = gymFixture(t);
  const a = await kitchen.enter((await kitchen.invite()).code, '甲');
  const rejected = await create({ starts: '10:00', ends: '14:00' });
  assert.equal((await rejected.json()).error, 'hoursError');
  assert.equal((await create({ day: '2027-01-03' })).status, 400);
  const responses = await Promise.all([create(), create()]);
  assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]);
  assert.equal((await create({ starts: '06:15', ends: '07:01' })).status, 409);
  const first = (await manage()).sessions[0].id;
  await send({ action: 'join', id: first }, a);
  assert.equal((await cancel(first)).status, 200);
  assert.equal((await cancel(first)).status, 409);
  assert.equal((await read(a)).sessions[0].state, 'cancelled');
  assert.equal((await send({ action: 'join', id: first }, a)).status, 409);
  assert.equal((await create()).status, 201);
  assert.equal((await create({ starts: '08:00', ends: '09:00' })).status, 201);
  const active = (await manage()).sessions.find(r => r.id !== first && r.starts === '07:00');
  const { id } = active;
  await send({ action: 'join', id }, a);
  at('07:00');
  const current = (await read(a)).sessions.find(s => s.id === id);
  assert.equal(current.state, 'started');
  assert.equal((await cancel(id)).status, 409);
  assert.equal((await send({ action: 'withdraw', id, own: current.own }, a)).status, 409);
  at('08:00');
  assert.equal((await manage()).sessions.length, 1);
  await create({ starts: '17:00', ends: '18:00' });
  assert.equal(kitchen.db.sql.prepare('SELECT COUNT(*) n FROM gym_signups').get().n, 0);
  assert.equal((await kitchen.view(a)).nickname, '甲');
});

test('健身操作按成员限流，独立于同一设备的食堂额度', async t => {
  const { kitchen, send } = gymFixture(t);
  const member = await kitchen.enter((await kitchen.invite()).code, '测试');
  for (let i = 0; i < 120; i++) assert.equal((await send({ action: 'join' }, member)).status, 400);
  assert.equal((await send({ action: 'join' }, member)).status, 429);
  assert.equal((await kitchen.send({ action: 'join' }, member)).status, 400);
});
