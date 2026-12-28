import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../../worker/index.mjs';
import { dailyTag, origin, vietnamDay } from '../../worker/http.mjs';
import { PLACES } from '../../src/data/places.js';
import { database, post } from './support.mjs';

const path = '/api/feedback';
const valid = { success: true, hostname: new URL(origin).hostname, action: 'feedback' };

function fixture(t) {
  const env = {
    DB: database(t), TURNSTILE_SITE_KEY: crypto.randomUUID(),
    TURNSTILE_SECRET: crypto.randomUUID(), RATE_LIMIT_SECRET: crypto.randomUUID(),
  };
  const challenge = t.mock.method(globalThis, 'fetch', async () => Response.json(valid));
  const submit = (data, headers) => worker.fetch(post(path, {
    kind: 'suggestion', content: '建议补充营业日', token: crypto.randomUUID(), ...data,
  }, headers), env);
  return { env, sql: env.DB.sql, challenge, submit };
}

async function rejects(response, status, error) {
  const r = await response;
  assert.equal(r.status, status);
  assert.match(r.headers.get('cache-control'), /no-store/);
  assert.deepEqual(await r.json(), { error });
}

test('预览及缺失配置时不连库、不提供站点凭据，正式站只返回公开 sitekey', async t => {
  const { env, challenge } = fixture(t);
  const config = path + '/config';
  for (const suffix of [config, path]) {
    await rejects(worker.fetch(new Request('https://preview.invalid' + suffix), env), 503, 'preview');
    await rejects(worker.fetch(new Request(origin + suffix), {}), 503, 'unavailable');
  }
  const r = await worker.fetch(new Request(origin + config), env);
  assert.deepEqual(await r.json(), { sitekey: env.TURNSTILE_SITE_KEY });
  await rejects(worker.fetch(new Request(origin + path), env), 405, 'method');
  assert.equal(challenge.mock.callCount(), 0);
});

test('空白、超长、非法类型、店铺与来源在验证和入库前拒绝', async t => {
  const { submit, challenge, sql, env } = fixture(t);
  for (const [data, error] of [
    [{ content: ' \n ' }, 'empty'], [{ content: '海'.repeat(501) }, 'tooLong'],
    [{ nickname: '字'.repeat(41) }, 'nicknameLong'], [{ kind: 'other' }, 'invalid'],
    [{ kind: 'correction', placeId: 'unknown' }, 'invalid'], [{ placeId: PLACES[0].id }, 'invalid'],
    [{ content: ['abc'] }, 'invalid'], [{ nickname: 10 }, 'invalid'], [{ content: '\0' }, 'invalid'],
  ]) await rejects(submit(data), 400, error);
  await rejects(submit({ content: 'x'.repeat(13000) }), 413, 'tooLong');
  await rejects(submit({}, { Origin: 'https://example.invalid' }), 403, 'invalid');
  await rejects(submit({}, { 'Content-Type': 'text/plain' }), 400, 'invalid');
  await rejects(submit({}, { 'CF-Connecting-IP': '' }), 503, 'unavailable');
  await rejects(worker.fetch(post(path, null), env), 400, 'invalid');
  assert.equal(challenge.mock.callCount(), 0);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM feedback').get().n, 0);
});

test('Turnstile 的失败、过期、站点不符、操作不符和网络中断均不落库', async t => {
  const { submit, challenge, sql } = fixture(t);
  for (const token of [null, '', 'x'.repeat(2049)]) await rejects(submit({ token }), 400, 'challenge');
  assert.equal(challenge.mock.callCount(), 0);
  for (const response of [
    () => Response.json({ success: false, 'error-codes': ['timeout-or-duplicate'] }),
    () => Response.json({ ...valid, hostname: 'example.invalid' }),
    () => Response.json({ ...valid, action: 'other' }),
    () => Response.json(valid, { status: 500 }), () => { throw new Error('offline'); },
  ]) {
    challenge.mock.mockImplementation(response);
    await rejects(submit(), 400, 'challenge');
  }
  assert.equal(sql.prepare('SELECT count(*) AS n FROM feedback_receipts').get().n, 0);
});

test('四种类型和选填字段，允许 500 个 Unicode 字符，验证服务收不到 IP 或留言', async t => {
  const { submit, challenge, sql, env } = fixture(t);
  for (const kind of ['suggestion', 'correction', 'new', 'praise']) {
    const input = { kind, content: '🎉'.repeat(500), token: crypto.randomUUID() };
    if (kind === 'correction') Object.assign(input, { placeId: PLACES[0].id, nickname: ' 访客 ' });
    const response = await submit(input);
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { sent: true });
    const [url, request] = challenge.mock.calls.at(-1).arguments;
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    assert.equal(request.method, 'POST');
    assert.deepEqual(Object.fromEntries(request.body), { secret: env.TURNSTILE_SECRET, response: input.token });
    const row = sql.prepare('SELECT * FROM feedback WHERE kind = ?').get(kind);
    assert.equal(row.place_id, input.placeId ?? null);
    assert.equal(row.nickname, input.nickname ? '访客' : null);
    assert.equal(row.content, input.content);
    assert.equal(row.handled_at, null);
  }
});

test('同时提交只写一条，共用网络的不同留言不互相覆盖，20 条后限流', async t => {
  const { submit, sql } = fixture(t);
  const copies = await Promise.all(Array.from({ length: 8 }, () => submit()));
  assert.equal(copies.filter(r => r.status === 201).length, 1);
  for (const r of copies.filter(r => r.status !== 201)) await rejects(r, 409, 'duplicate');
  await rejects(submit({ content: ' 建议补充营业日 ', nickname: '匿名' }), 409, 'duplicate');
  const results = await Promise.all(Array.from({ length: 23 }, (_, i) => submit({ content: String(i) })));
  assert.equal(results.filter(r => r.status === 201).length, 19);
  for (const r of results.filter(r => r.status !== 201)) await rejects(r, 429, 'limit');
  assert.equal((await submit({}, { 'CF-Connecting-IP': '192.0.2.2' })).status, 201);
  for (const table of ['feedback', 'feedback_receipts']) {
    const rows = sql.prepare('SELECT * FROM ' + table).all();
    assert.equal(rows.length, 21);
    assert.doesNotMatch(JSON.stringify(rows), /192\.0\.2\./);
  }
});

test('越南零点更换每日标识并自动清理旧限流记录，保留留言和新一天的记录', async t => {
  const { env, submit, sql } = fixture(t);
  const start = Date.parse('2026-12-28T16:59:59Z');
  t.mock.timers.enable({ apis: ['Date'], now: start });
  assert.equal(vietnamDay(), '2026-12-28');
  assert.equal((await submit()).status, 201);
  const first = sql.prepare('SELECT * FROM feedback_receipts').get();
  assert.equal(first.visitor, await dailyTag(env.RATE_LIMIT_SECRET, first.day, 'feedback', '192.0.2.1'));
  t.mock.timers.tick(1000);
  assert.equal(vietnamDay(), '2026-12-29');
  assert.equal((await submit()).status, 201);
  await worker.scheduled({ scheduledTime: Date.now() }, env);
  const rows = sql.prepare('SELECT * FROM feedback_receipts').all();
  assert.equal(rows.length, 1);
  assert.notEqual(first.visitor, rows[0].visitor);
  assert.notEqual(first.fingerprint, rows[0].fingerprint);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM feedback').get().n, 2);
});

test('写入失败时回滚限流记录，允许重试，不返回数据库报错细节', async t => {
  const { submit, sql } = fixture(t);
  sql.exec(`CREATE TRIGGER fail BEFORE INSERT ON feedback BEGIN SELECT RAISE(ABORT, 'internal'); END;`);
  await rejects(submit(), 503, 'unavailable');
  assert.equal(sql.prepare('SELECT count(*) AS n FROM feedback_receipts').get().n, 0);
  sql.exec('DROP TRIGGER fail');
  assert.equal((await submit()).status, 201);
});
