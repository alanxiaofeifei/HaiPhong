import assert from 'node:assert/strict';
import { timingSafeEqual } from 'node:crypto';
import test from 'node:test';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import worker from '../../worker/index.mjs';
import { origin } from '../../worker/http.mjs';
import { database } from './support.mjs';

// Node 的 Web Crypto 没有 Workers 提供的 timingSafeEqual。测试使用 Node 的原生等时比较。
Object.defineProperty(crypto.subtle, 'timingSafeEqual', { value: timingSafeEqual, configurable: true });
test.after(() => { delete crypto.subtle.timingSafeEqual; });

const team = 'example.cloudflareaccess.com';
const audience = crypto.randomUUID();
const issuer = 'https://' + team;
const pair = await generateKeyPair('RS256');
const pending = '/api/feedback/pending';

async function assertion(claims = {}, keys = pair) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    type: 'app', sub: 'tester', aud: [audience], iss: issuer, exp: now + 300, nbf: now - 60, ...claims,
  }).setProtectedHeader({ alg: 'RS256', kid: 'test' }).sign(keys.privateKey);
}

async function adminFixture(t) {
  const env = {
    DB: database(t), ACCESS_TEAM_DOMAIN: issuer + '/', ACCESS_AUD: audience,
    FEEDBACK_READ_TOKEN: crypto.randomUUID(),
  };
  const jwt = await assertion();
  const jwk = await exportJWK(pair.publicKey);
  const keys = t.mock.method(globalThis, 'fetch', async () => Response.json({ keys: [{ ...jwk, kid: 'test' }] }));
  function fetchAs(path, method = 'GET', headers = {}, host = origin) {
    return worker.fetch(new Request(host + path, { method, headers }), env);
  }
  const reader = { Authorization: 'Bearer ' + env.FEEDBACK_READ_TOKEN };
  const admin = (path, method = 'GET', headers = {}) => fetchAs('/admin/' + path, method, {
    'Cf-Access-Jwt-Assertion': jwt, Origin: origin, ...headers,
  });
  const add = (content, created = Date.now()) => env.DB.sql.prepare(
    "INSERT INTO feedback (kind,content,nickname,created_at) VALUES ('suggestion',?,'匿名访客',?)",
  ).run(content, created).lastInsertRowid;
  return { env, jwt, keys, fetchAs, admin, add, reader };
}

test('后台页面、脚本、列表、复制与操作逐一核实 Access，未登录或令牌无效均拒绝', async t => {
  const { fetchAs, add, env, reader, jwt } = await adminFixture(t);
  const id = add('仅供内存测试');
  const invalid = [
    {}, reader, ...[
      'invalid', await assertion({ exp: 1 }), await assertion({ aud: 'elsewhere' }),
      await assertion({ nbf: Math.floor(Date.now() / 1000) + 300 }), await assertion({ exp: undefined }),
      await assertion({ type: 'org' }), await assertion({ iss: 'https://example.invalid' }),
      await assertion({}, await generateKeyPair('RS256')),
    ].map(token => ({ 'Cf-Access-Jwt-Assertion': token })),
  ];
  for (const [path, method] of [
    ['/admin/gym/'], ['/admin/api/gym'], ['/admin/api/gym', 'POST'],
    ['/admin/api/canteen/photo', 'POST'], ['/admin/api/canteen/photo/test'],
    ['/admin/canteen/'], ['/admin/api/canteen'], ['/admin/api/canteen', 'POST'],
    ['/admin'], ['/admin/'], ['/admin/client.js'], ['/admin/api/feedback'], ['/admin/api/week'],
    ['/admin/api/feedback/' + id, 'PATCH'], ['/admin/api/feedback/' + id, 'DELETE'],
  ]) {
    for (const headers of invalid) {
      const r = await fetchAs(path, method, { ...headers, Origin: origin });
      assert.equal(r.status, 401);
      assert.match(r.headers.get('cache-control'), /no-store/);
    }
    const r = await fetchAs(path, method, { 'Cf-Access-Jwt-Assertion': jwt }, 'https://preview.invalid');
    assert.equal(r.status, 401);
  }
  assert.equal(env.DB.sql.prepare('SELECT handled_at FROM feedback').get().handled_at, null);
});

test('食堂管理接口沿用 Access，留言只读凭据不能取食堂数据', async t => {
  const { env, reader, admin, fetchAs } = await adminFixture(t);
  env.RATE_LIMIT_SECRET = crypto.randomUUID();
  assert.equal((await fetchAs('/admin/api/canteen', 'GET', reader)).status, 401);
  assert.equal((await fetchAs('/admin/api/gym', 'GET', reader)).status, 401);
  assert.deepEqual((await (await admin('api/gym')).json()).sessions, []);
  assert.equal((await admin('api/gym', 'POST', { Origin: 'https://other.invalid' })).status, 403);
  const response = await admin('api/canteen');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.deepEqual((await response.json()).members, []);
  assert.equal((await admin('api/canteen', 'POST', { Origin: 'https://other.invalid' })).status, 403);
});

test('登录后只提供选定语言的食堂和约练后台，不转发访问令牌，不允许缓存或嵌套页面', async t => {
  const { admin, env } = await adminFixture(t);
  env.ASSETS = {
    async fetch(request) {
      assert.equal(request.headers.has('Cf-Access-Jwt-Assertion'), false);
      return new Response(new URL(request.url).pathname);
    },
  };
  const start = await admin('');
  const html = await start.text();
  assert.match(html, /href="\/admin\/canteen\/\?lang=zh-CN"/);
  assert.match(html, /href="\/admin\/gym\/\?lang=zh-CN"/);
  for (const [lang, expected] of [['zh-TW', 'zh-tw'], ['vi', 'vi'], ['en', 'en'], ['other', 'zh-cn']]) {
    for (const section of ['canteen', 'gym']) {
      const r = await admin(section + '/?lang=' + lang);
      assert.equal(r.status, 200);
      assert.match(r.headers.get('cache-control'), /no-store/);
      assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
      assert.equal(await r.text(), '/admin/' + section + '/' + expected + '/');
    }
  }
  assert.equal((await admin('canteen/en/')).status, 404);
  assert.equal((await admin('gym/en/')).status, 404);
  env.ASSETS = { fetch: () => new Response('', { status: 404 }) };
  assert.equal((await admin('canteen')).status, 503);
  assert.equal((await admin('gym')).status, 503);
});

test('只接受独立只读凭据。只返回未处理的留言，邮箱和电话打码', async t => {
  const { fetchAs, admin, add, reader, jwt, env } = await adminFixture(t);
  const first = add('已处理');
  const contact = ['test', 'example.invalid'].join('@');
  const phone = ['+84', '(000)', '000', '000'].join(' ');
  const second = add('建议 ' + contact + ' 和 ' + phone + ' 还有 ０００－０００－００００');
  assert.equal((await admin('api/feedback/' + first, 'PATCH')).status, 200);
  for (const headers of [{}, { Authorization: 'Bearer ' + crypto.randomUUID() }, { 'Cf-Access-Jwt-Assertion': jwt }]) {
    assert.equal((await fetchAs(pending, 'GET', headers)).status, 401);
  }
  assert.equal((await fetchAs(pending, 'DELETE', reader)).status, 405);
  const r = await fetchAs(pending, 'GET', reader);
  assert.match(r.headers.get('cache-control'), /no-store/);
  const { items } = await r.json();
  assert.equal(items.length, 1);
  assert.equal(items[0].id, second);
  assert.deepEqual(Object.keys(items[0]).sort(), ['content', 'created_at', 'id', 'kind', 'place_id']);
  assert.equal(items[0].content, '建议 […] 和 […] 还有 […]');
  assert.deepEqual((await (await admin('api/week')).json()).items, items);
  const full = await (await admin('api/feedback')).json();
  assert.equal(full.items[0].nickname, '匿名访客');
  assert.ok(full.items[0].content.includes(contact));
  assert.ok(full.items[1].handled_at);
  delete env.FEEDBACK_READ_TOKEN;
  assert.equal((await fetchAs(pending, 'GET', reader)).status, 401);
});

test('后台沿用已配置团队。只允许同源操作，缺失配置或公钥不可用时拒绝', async t => {
  const { add, admin, keys, env } = await adminFixture(t);
  const path = 'api/feedback/' + add('本周');
  const r = await admin('');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(keys.mock.calls.at(-1).arguments[0].toString(), issuer + '/cdn-cgi/access/certs');
  for (const method of ['DELETE', 'PATCH']) {
    assert.equal((await admin(path, method, { Origin: 'https://example.invalid' })).status, 403);
  }
  env.ACCESS_TEAM_DOMAIN = team;
  assert.equal((await admin(path, 'DELETE')).status, 200);
  assert.equal((await admin(path, 'PATCH')).status, 404);
  assert.equal((await (await admin('api/feedback')).json()).items.length, 0);
  keys.mock.mockImplementation(async () => { throw new Error('offline'); });
  assert.equal((await admin('')).status, 401);
  keys.mock.resetCalls();
  delete env.ACCESS_AUD;
  assert.equal((await admin('')).status, 401);
  assert.equal(keys.mock.callCount(), 0);
});

test('上周之前未处理的留言仍可分页读取，本周复制不包含旧记录', async t => {
  const { add, admin, fetchAs, reader } = await adminFixture(t);
  add('旧记录', Date.now() - 8 * 86_400_000);
  for (let i = 0; i < 50; i++) add('新记录');
  const first = await (await fetchAs(pending, 'GET', reader)).json();
  assert.equal(first.items.length, 50);
  const last = await (await fetchAs(pending + '?before=' + first.next, 'GET', reader)).json();
  assert.deepEqual(last.items.map(item => item.content), ['旧记录']);
  assert.equal(last.next, null);
  const week = await (await admin('api/week')).json();
  assert.equal(week.items.length, 50);
  assert.equal(week.next, null);
  assert.equal((await admin('api/week?before=x')).status, 400);
});
