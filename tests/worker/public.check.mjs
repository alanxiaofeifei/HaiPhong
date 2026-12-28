import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

test('正式构建只按名字声明密钥，访客脚本和离线包均不含服务端配置', () => {
  const root = new URL('../../.cloudflare/output/v1/workers/default/', import.meta.url);
  const worker = JSON.parse(readFileSync(new URL('worker.config.json', root)));
  assert.equal(worker.observability.logs.invocationLogs, false);
  assert.equal(worker.env.DB.name, 'haiphong-guide-db');
  assert.equal(worker.placement.region, 'aws:ap-southeast-1');
  const secrets = ['TURNSTILE_SECRET', 'TURNSTILE_SITE_KEY', 'ACCESS_TEAM_DOMAIN',
    'ACCESS_AUD', 'RATE_LIMIT_SECRET', 'FEEDBACK_READ_TOKEN', 'OPENAI_API_KEY'];
  for (const name of secrets) assert.deepEqual(worker.env[name], { type: 'secret' });
  const publicDir = new URL('assets/', root);
  const serverOnly = new RegExp([...secrets, 'api[.]openai[.]com', 'gpt-6-luna'].join('|'));
  for (const path of readdirSync(publicDir, { recursive: true })) {
    if (!/\.(?:html|js|json)$/.test(path)) continue;
    assert.equal(serverOnly.test(readFileSync(new URL(path, publicDir), 'utf8')), false, path);
  }
});
