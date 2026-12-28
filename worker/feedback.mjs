import { PLACES } from '../src/data/places.js';
import { feedbackProblem } from '../src/lib/feedback.js';
import { dailyTag, error, json, origin, readJSON, vietnamDay } from './http.mjs';

const placeIds = new Set(PLACES.map(place => place.id));
const dailyLimit = 20;

async function verify(token, secret) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    if (!response.ok) return false;
    const check = await response.json();
    return check.success === true && check.hostname === new URL(origin).hostname && check.action === 'feedback';
  } catch {
    return false;
  }
}

async function save({ DB, RATE_LIMIT_SECRET }, ip, data) {
  const { kind, placeId = '' } = data;
  const content = data.content.trim();
  const nickname = data.nickname?.trim() || null;
  const now = Date.now();
  const day = vietnamDay(now);
  const [visitor, fingerprint] = await Promise.all([
    dailyTag(RATE_LIMIT_SECRET, day, 'feedback', ip),
    dailyTag(RATE_LIMIT_SECRET, day, 'duplicate', [ip, kind, placeId, content.normalize('NFC')]),
  ]);
  const attempt = crypto.randomUUID();
  // D1 按顺序在同一事务内执行。只有本次新取得凭据的请求能写入留言。
  const [receipt, message] = await DB.batch([
    DB.prepare(`INSERT INTO feedback_receipts (day, visitor, fingerprint, attempt)
      SELECT ?, ?, ?, ? WHERE (SELECT count(*) FROM feedback_receipts WHERE day = ? AND visitor = ?) < ?
      ON CONFLICT DO NOTHING`).bind(day, visitor, fingerprint, attempt, day, visitor, dailyLimit),
    DB.prepare(`INSERT INTO feedback (kind, content, nickname, place_id, created_at)
      SELECT ?, ?, ?, ?, ? WHERE EXISTS (
        SELECT 1 FROM feedback_receipts WHERE day = ? AND visitor = ? AND fingerprint = ? AND attempt = ?
      )`).bind(kind, content, nickname, placeId || null, now, day, visitor, fingerprint, attempt),
  ]);
  if (receipt.meta.changes && message.meta.changes) return json({ sent: true }, 201);
  const duplicate = await DB.prepare(
    'SELECT 1 FROM feedback_receipts WHERE day = ? AND visitor = ? AND fingerprint = ?',
  ).bind(day, visitor, fingerprint).first();
  return duplicate ? error('duplicate', 409) : error('limit', 429);
}

export async function feedback(request, env, path) {
  const { DB, TURNSTILE_SITE_KEY, TURNSTILE_SECRET, RATE_LIMIT_SECRET } = env;
  if (new URL(request.url).origin !== origin) return error('preview', 503);
  if (!DB || !TURNSTILE_SITE_KEY || !TURNSTILE_SECRET || !RATE_LIMIT_SECRET) return error('unavailable', 503);
  if (path === '/api/feedback/config') {
    return request.method === 'GET' ? json({ sitekey: TURNSTILE_SITE_KEY }) : error('method', 405);
  }
  if (request.method !== 'POST') return error('method', 405);
  if (request.headers.get('origin') !== origin) return error('invalid', 403);
  const data = await readJSON(request, 12_288);
  if (data instanceof Response) return data;
  const problem = feedbackProblem(data, placeIds);
  if (problem) return error(problem);
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return error('unavailable', 503);
  if (!await verify(data.token, TURNSTILE_SECRET)) return error('challenge', 400);
  return save(env, ip, data);
}

export async function cleanup(db, time) {
  await db.prepare('DELETE FROM feedback_receipts WHERE day < ?').bind(vietnamDay(time)).run();
}
