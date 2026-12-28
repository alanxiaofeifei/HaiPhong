import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../worker/index.mjs';
import { startSession, takeQuota } from '../../worker/quota.mjs';
import { database, post } from './support.mjs';

function fixture(t) {
  const DB = database(t);
  const RATE_LIMIT_SECRET = crypto.randomUUID();
  const session = (Cookie = '') => startSession(post('/api/ask', {}, { Cookie }), RATE_LIMIT_SECRET);
  const device = async () => (await session()).headers.get('Set-Cookie').split(';')[0];
  const ask = (Cookie, ip = '192.0.2.1') => takeQuota(post('/api/ask', {}, {
    Cookie, 'CF-Connecting-IP': ip,
  }), { DB, RATE_LIMIT_SECRET });
  return { session, device, ask, sql: DB.sql, env: { DB } };
}

test('问答只认当天签发的匿名设备，保留已有 Cookie，越南零点自动换日', async t => {
  const { session, ask, sql, env } = fixture(t);
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-28T16:59:59Z') });
  const response = await session();
  assert.match(response.headers.get('cache-control'), /no-store/);
  const cookie = response.headers.get('Set-Cookie');
  assert.match(cookie, /^__Host-hp-ask=.+; Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=1$/);
  const pair = cookie.split(';')[0];
  assert.equal((await session('other=1; ' + pair)).headers.has('Set-Cookie'), false);
  assert.equal((await ask('')).status, 400);
  assert.equal((await ask(pair + 'x')).status, 400);
  assert.equal((await ask(pair, '')).status, 503);
  assert.equal(await ask(pair), undefined);
  const rows = () => sql.prepare('SELECT * FROM ai_usage ORDER BY scope').all();
  const yesterday = rows();
  assert.deepEqual(yesterday.map(row => row.scope), ['device', 'ip', 'site']);
  assert.ok(yesterday.every(row => row.day === '2026-12-28' && row.used === 1));
  assert.ok(!JSON.stringify(yesterday).includes(pair.split('=')[1].split('.')[0]));
  assert.doesNotMatch(JSON.stringify(yesterday), /192\.0\.2\./);
  t.mock.timers.tick(1000);
  assert.equal((await ask(pair)).status, 400);
  const fresh = (await session(pair)).headers.get('Set-Cookie').split(';')[0];
  assert.notEqual(fresh, pair);
  assert.equal(await ask(fresh), undefined);
  assert.equal(rows().length, 6);
  await worker.scheduled({ scheduledTime: Date.now() }, env);
  assert.equal(rows().length, 3);
  assert.ok(rows().every(row => row.day === '2026-12-29' && row.used === 1));
  assert.notEqual(rows()[1].tag, yesterday[1].tag);
});

test('并发问答不能越过设备 100、IP 200、全站 300，未获准的请求不占用其他名额', async t => {
  const { device, ask, sql } = fixture(t);
  const [a, b, c, d, e] = await Promise.all(Array.from({ length: 5 }, device));
  const batch = async (cookie, ip, total, expected) => {
    const results = await Promise.all(Array.from({ length: total }, () => ask(cookie, ip)));
    assert.equal(results.filter(result => !result).length, expected);
    for (const blocked of results.filter(Boolean)) {
      assert.equal(blocked.status, 429);
      assert.deepEqual(await blocked.json(), { error: 'limit' });
    }
  };
  await batch(a, '192.0.2.1', 110, 100);
  await batch(a, '192.0.2.2', 4, 0);
  await batch(b, '192.0.2.1', 92, 92);
  await batch(c, '192.0.2.1', 15, 8);
  await batch(c, '192.0.2.2', 88, 88);
  await batch(d, '192.0.2.3', 20, 12);
  await batch(e, '192.0.2.4', 4, 0);
  const totals = sql.prepare('SELECT scope, sum(used) AS n FROM ai_usage GROUP BY scope').all();
  assert.equal(totals.length, 3);
  assert.ok(totals.every(row => row.n === 300));
  assert.equal(sql.prepare('SELECT max(used) AS n FROM ai_usage WHERE scope = ?').get('device').n, 100);
  assert.equal(sql.prepare('SELECT max(used) AS n FROM ai_usage WHERE scope = ?').get('ip').n, 200);
});

test('暂停问答即使在新的一天也不占次数，站点上限只能调低', async t => {
  const { ask, device, sql } = fixture(t);
  assert.throws(() => sql.exec('INSERT INTO ai_site_limit VALUES (1, 301)'));
  sql.exec('INSERT INTO ai_site_limit VALUES (1, 0)');
  const cookie = await device();
  assert.deepEqual(await (await ask(cookie)).json(), { error: 'paused' });
  assert.equal(sql.prepare('SELECT count(*) AS n FROM ai_usage').get().n, 0);
  sql.exec('UPDATE ai_site_limit SET daily_cap = 1');
  assert.equal(await ask(cookie), undefined);
  assert.equal((await ask(cookie)).status, 429);
});
