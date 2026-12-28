import { dailyTag, error, json, vietnamDay } from './http.mjs';

const cookie = '__Host-hp-ask';

async function deviceFrom(request, secret, day) {
  const header = request.headers.get('Cookie') ?? '';
  const value = header.split(';').map(pair => pair.trim()).find(pair => pair.startsWith(cookie + '='));
  if (!value) return;
  const [id, signature, extra] = value.slice(cookie.length + 1).split('.');
  if (extra !== undefined || !/^[a-f0-9-]{36}$/.test(id)) return;
  if (signature === await dailyTag(secret, day, 'ask-cookie', id)) return id;
}

// 只在打开问答时设置。按越南日期签发，换日后旧签名不再有效。
export async function startSession(request, secret) {
  const now = Date.now();
  const day = vietnamDay(now);
  const response = json({ ready: true });
  if (!await deviceFrom(request, secret, day)) {
    const id = crypto.randomUUID();
    const signature = await dailyTag(secret, day, 'ask-cookie', id);
    const seconds = Math.ceil((Date.parse(day + 'T17:00:00Z') - now) / 1000);
    response.headers.set('Set-Cookie', `${cookie}=${id}.${signature}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${seconds}`);
  }
  return response;
}

// 在同一条写语句里先检查三个上限，再一起递增。即使并发请求来自不同 Worker，
// D1 也不会让最后一个名额发放两次。失败的上游请求可能已计费，不自动退回或重发。
const reserve = `WITH quotas(scope, tag, cap) AS (
  VALUES ('device', ?, 100), ('ip', ?, 200),
    ('site', '', coalesce((SELECT daily_cap FROM ai_site_limit WHERE id = 1), 300))
), allowed AS MATERIALIZED (
  SELECT 1 WHERE NOT EXISTS (
    SELECT 1 FROM quotas q LEFT JOIN ai_usage u
    ON u.day = ? AND u.scope = q.scope AND u.tag = q.tag
    WHERE coalesce(u.used, 0) >= q.cap
  )
)
INSERT INTO ai_usage (day, scope, tag, used)
  SELECT ?, scope, tag, 1 FROM quotas, allowed WHERE true
  ON CONFLICT(day, scope, tag) DO UPDATE SET used = used + 1`;

export async function takeQuota(request, { DB, RATE_LIMIT_SECRET: secret }) {
  const day = vietnamDay();
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return error('unavailable', 503);
  const id = await deviceFrom(request, secret, day);
  if (!id) return error('session', 400);
  const [device, network] = await Promise.all([
    dailyTag(secret, day, 'ask-device', id),
    dailyTag(secret, day, 'ask-ip', ip),
  ]);
  const result = await DB.prepare(reserve).bind(device, network, day, day).run();
  if (result.meta.changes === 3) return;
  const paused = await DB.prepare('SELECT 1 FROM ai_site_limit WHERE id = 1 AND daily_cap = 0').first();
  return paused ? error('paused', 503) : error('limit', 429);
}

export async function clearUsage(db, time) {
  await db.prepare('DELETE FROM ai_usage WHERE day < ?').bind(vietnamDay(time)).run();
}
