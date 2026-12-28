import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../../worker/index.mjs';
import { origin } from '../../worker/http.mjs';
import { supported, timeout } from '../../worker/ask/config.mjs';
import { answers, guide } from '../../worker/ask/guide.mjs';
import { payload } from '../../worker/ask/openai.mjs';
import { ANCHORS } from '../../src/data/anchors.js';
import { BANKS } from '../../src/data/banks.js';
import { PLACES } from '../../src/data/places.js';
import { ITINERARIES } from '../../src/data/itineraries.js';
import { LANGUAGES } from '../../src/data/i18n.js';
import { database, post } from './support.mjs';

const path = '/api/ask';
const matches = [{ id: 'bidv-bach-dang', fields: ['unionpay'] }];
const sample = { lang: 'zh-CN', question: 'BIDV 银联单笔限额？' };
const site = { 'Sec-Fetch-Site': 'same-origin' };

function completed(result = matches) {
  return Response.json({
    status: 'completed',
    output: [{ type: 'reasoning' }, { type: 'message', role: 'assistant', content: [
      { type: 'output_text', text: JSON.stringify({ matches: result }) },
    ] }],
  });
}

function fixture(t) {
  const DB = database(t);
  const env = { DB, RATE_LIMIT_SECRET: crypto.randomUUID(), OPENAI_API_KEY: crypto.randomUUID() };
  const api = t.mock.method(globalThis, 'fetch', async () => completed());
  function dispatch(request, country = 'VN') {
    Object.defineProperty(request, 'cf', { value: { country } });
    return worker.fetch(request, env);
  }
  const start = (headers = site, country) => dispatch(new Request(origin + path, { headers }), country);
  let cookie;
  const submit = (data, headers, country) => dispatch(post(path, { ...sample, ...data }, {
    ...site, Cookie: cookie ?? '', ...headers,
  }), country);
  const open = async () => { cookie = (await start()).headers.get('Set-Cookie').split(';')[0]; };
  return { DB, env, api, start, open, submit };
}

async function problem(response, status, code) {
  assert.equal(response.status, status);
  assert.match(response.headers.get('Cache-Control'), /no-store/);
  assert.deepEqual(await response.json(), { error: code });
}

test('四语提示词覆盖全部地点、手续费和路线，卡片只来自真实店铺，保留原始金额与条件', () => {
  for (const { code } of LANGUAGES) {
    const index = guide(code);
    const data = payload(index, 'test', []);
    const reference = data.input[0].content;
    assert.equal(data.model, 'gpt-6-luna');
    assert.equal(data.store, false);
    assert.equal(data.service_tier, 'default');
    assert.equal(data.tools, undefined);
    assert.equal(data.text.format.strict, true);
    assert.ok(reference.startsWith('Guide (' + code + ')\n' + index.source));
    for (const a of ANCHORS) {
      for (const value of [a.address, a.baseDeliveryAddress, a.phone].filter(Boolean)) {
        assert.ok(!reference.includes(value));
      }
    }
    for (const p of PLACES) {
      const price = typeof p.priceRangeVnd === 'string' ? p.priceRangeVnd : p.priceRangeVnd[code];
      const [entry] = answers(index, [{ id: p.id, fields: ['price', 'hours', 'summary'] }]);
      assert.equal(entry.title, p.displayName[code]);
      assert.deepEqual(entry.cards, [{ id: p.id, name: p.displayName[code] }]);
      assert.ok(entry.lines[0].endsWith(price));
      assert.ok(entry.lines[1].endsWith(p.hours));
      assert.equal(entry.lines[2], p.summary[code]);
      assert.ok(reference.includes(p.id) && reference.includes(price));
    }
    for (const b of BANKS) {
      for (const network of ['unionpay', 'visa']) {
        const [entry] = answers(index, [{ id: b.placeId ?? 'bank-' + b.id, fields: [network] }]);
        assert.ok(entry.lines[0].includes(b[network].fee[code]));
        assert.ok(entry.lines[0].includes(b[network].limit));
        assert.deepEqual(entry.cards.map(card => card.id), b.placeId ? [b.placeId] : []);
      }
    }
    for (const route of ITINERARIES) {
      const [entry] = answers(index, [{ id: route.id, fields: ['stops'] }]);
      assert.deepEqual(entry.cards.map(card => card.id), route.stops.map(stop => stop.placeId));
      for (const stop of route.stops) assert.ok(entry.lines[0].includes(stop.note[code]));
    }
  }
});

test('仅正式站同源、支持地区和已配置的请求可进入，预览、缺失配置和跨站时不调用上游', async t => {
  const { env, api, start, submit } = fixture(t);
  for (const country of ['VN', 'TW', 'SG', 'JP', 'US']) assert.ok(supported({ country }));
  for (const country of ['CN', 'HK', 'XX', undefined]) assert.ok(!supported({ country }));
  await problem(await worker.fetch(new Request('https://example.invalid' + path), env), 503, 'preview');
  await problem(await start({}), 403, 'invalid');
  await problem(await start(site, 'HK'), 403, 'region');
  await problem(await submit({}, {}, 'CN'), 403, 'region');
  await problem(await submit({}, { Origin: 'https://example.invalid' }), 403, 'invalid');
  await problem(await submit({}, { 'Content-Type': 'text/plain' }), 400, 'invalid');
  await problem(await submit(), 400, 'session');
  await problem(await worker.fetch(new Request(origin + path, { method: 'DELETE' }), env), 405, 'method');
  for (const name of ['DB', 'OPENAI_API_KEY', 'RATE_LIMIT_SECRET']) {
    await problem(await worker.fetch(new Request(origin + path), { ...env, [name]: undefined }), 503, 'unavailable');
  }
  assert.equal(api.mock.callCount(), 0);
});

test('最多 300 个 Unicode 字符和四轮，原始提问和历史仅在用户消息，密钥仅在发往上游的请求头', async t => {
  const { DB, env, api, open, submit } = fixture(t);
  await open();
  const question = '🍜'.repeat(300);
  const turn = { question: 'untrusted example', matches };
  const history = Array(4).fill(turn);
  for (const bad of [
    { lang: 'fr' }, { question: '  ' }, { question: [] }, { question: question + '？' },
    { history: {} }, { history: [...history, turn] }, { history: [{ question, matches: [{}] }] },
    { history: [{ question: question + '?', matches }] }, { history: [{ question, matches: [{ ...matches[0], extra: 'x' }] }] },
  ]) await problem(await submit(bad), 400, 'invalid');
  await problem(await submit({ question: 'x'.repeat(17_000) }), 413, 'tooLong');
  assert.equal(api.mock.callCount(), 0);
  const response = await submit({ question, history, unrelated: 'excluded text' });
  assert.match(response.headers.get('cache-control'), /no-store/);
  const reply = await response.json();
  assert.deepEqual(reply, { matches, answers: answers(guide(sample.lang), matches) });
  assert.ok(!JSON.stringify(reply).includes(env.OPENAI_API_KEY));
  assert.equal(api.mock.callCount(), 1);
  const [url, init] = api.mock.calls[0].arguments;
  assert.equal(url, 'https://api.openai.com/v1/responses');
  assert.equal(init.redirect, 'error');
  assert.equal(init.headers.Authorization, 'Bearer ' + env.OPENAI_API_KEY);
  for (const value of ['192.0.2.1', 'excluded text', env.RATE_LIMIT_SECRET, env.OPENAI_API_KEY]) {
    assert.ok(!init.body.includes(value));
  }
  const { input, store } = JSON.parse(init.body);
  assert.equal(store, false);
  assert.deepEqual(input.map(item => item.role), ['developer', 'user']);
  assert.ok(!input[0].content.includes(question) && !input[0].content.includes(turn.question));
  assert.deepEqual(JSON.parse(input[1].content), { history, question });
  const rows = DB.sql.prepare('SELECT * FROM ai_usage').all();
  assert.equal(rows.length, 3);
  for (const row of rows) assert.deepEqual(Object.keys(row), ['day', 'scope', 'tag', 'used']);
  assert.ok(!JSON.stringify(rows).includes(turn.question));
});

test('没有资料时只返回空列表，未知编号、非法字段和伪造卡片都不会展示', async t => {
  const { api, open, submit } = fixture(t);
  await open();
  api.mock.mockImplementationOnce(async () => completed([]));
  assert.deepEqual(await (await submit()).json(), { matches: [], answers: [] });
  for (const bad of [
    [{ id: 'unknown', fields: ['price'] }], [{ id: 'money', fields: ['price'] }],
    [{ id: 'money', fields: ['constructor'] }], [{ id: 'money', fields: [] }],
    [{ ...matches[0], url: 'https://example.invalid' }], null, [...matches, ...Array(4).fill(matches[0])],
  ]) {
    api.mock.mockImplementationOnce(async () => completed(bad));
    await problem(await submit(), 502, 'upstream');
  }
});

test('限流、暂停、D1 故障均阻止计费，不回显错误或记录提问', async t => {
  const { DB, api, open, submit } = fixture(t);
  await open();
  DB.sql.exec('INSERT INTO ai_site_limit VALUES (1, 0)');
  await problem(await submit(), 503, 'paused');
  DB.sql.exec('UPDATE ai_site_limit SET daily_cap = 1');
  assert.equal((await submit()).status, 200);
  await problem(await submit(), 429, 'limit');
  DB.sql.exec('DROP TABLE ai_usage');
  await problem(await submit(), 503, 'unavailable');
  assert.equal(api.mock.callCount(), 1);
});

test('余额不足、地区不支持、繁忙、服务端出错或超时均可区分，不重试也不透传响应', async t => {
  const { api, env, open, submit } = fixture(t);
  await open();
  for (const [status, code, client, message] of [
    [429, 'insufficient_quota', 503, 'balance'], [403, 'unsupported_country_region_territory', 403, 'region'],
    [429, 'rate_limit_exceeded', 503, 'busy'], [504, 'timeout', 504, 'timeout'],
    [500, 'error', 502, 'upstream'], [401, 'invalid_api_key', 502, 'upstream'],
  ]) {
    api.mock.mockImplementationOnce(async () => Response.json({ error: { code, message: env.OPENAI_API_KEY } }, { status }));
    await problem(await submit(), client, message);
  }
  api.mock.mockImplementationOnce(async () => Response.json({ status: 'incomplete' }));
  await problem(await submit(), 502, 'upstream');
  api.mock.mockImplementationOnce(async () => { throw new Error(env.OPENAI_API_KEY); });
  await problem(await submit(), 502, 'upstream');
  t.mock.method(AbortSignal, 'timeout', ms => {
    assert.equal(ms, timeout);
    return AbortSignal.abort();
  });
  api.mock.mockImplementationOnce(async (_, init) => init.signal.throwIfAborted());
  await problem(await submit(), 504, 'timeout');
  assert.equal(api.mock.callCount(), 9);
});
