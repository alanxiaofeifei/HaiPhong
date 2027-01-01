import { dailyTag, error, json, origin } from './http.mjs';

const cookieName = '__Host-hp-group';
const maxAge = 180 * 86_400;
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const encoder = new TextEncoder();

export function communityAvailable(env, url) {
  return url.origin === origin && Boolean(env.DB && env.RATE_LIMIT_SECRET);
}

export function textField(text, max) {
  return typeof text === 'string' && text.length <= max && !/[\u0000-\u0009\u000B-\u001F\u007F]/.test(text);
}

async function deviceTag(request, env) {
  const raw = request.headers.get('Cookie')?.split(';').map(s => s.trim()).find(s => s.startsWith(cookieName + '='));
  const token = raw?.slice(cookieName.length + 1);
  if (!/^[a-f\d-]{36}$/.test(token ?? '')) return null;
  return dailyTag(env.RATE_LIMIT_SECRET, 'community-v1', 'device', token);
}

function sessionResponse(token) {
  const response = json({ ok: true });
  response.headers.set('Set-Cookie', `${cookieName}=${token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${token ? maxAge : 0}`);
  return response;
}

export async function memberFor(request, env, now) {
  const tag = await deviceTag(request, env);
  if (!tag) return null;
  return env.DB.prepare(`SELECT m.id, m.nickname, m.device_tag FROM community_members m
    JOIN community_invite i ON i.id = 1 AND i.generation = m.generation
    WHERE m.device_tag = ? AND m.expires > ?`).bind(tag, now).first();
}

// 写入时再次检查会话，防止在换码或退出前发出的请求事后写入。
export const activeMember = `EXISTS (SELECT 1 FROM community_members m
  JOIN community_invite i ON i.id = 1 AND i.generation = m.generation
  WHERE m.id = ? AND m.device_tag = ? AND m.expires > ?)`;

export async function rateAllowed(env, scope, value, now, cap) {
  if (!value) return false;
  const hour = Math.floor(now / 3_600_000);
  const tag = await dailyTag(env.RATE_LIMIT_SECRET, hour, 'community-' + scope, value);
  const [, result] = await env.DB.batch([
    env.DB.prepare('DELETE FROM community_limits WHERE expires <= ?').bind(now),
    env.DB.prepare(`INSERT INTO community_limits (bucket, uses, expires) VALUES (?, 1, ?)
      ON CONFLICT(bucket) DO UPDATE SET uses = uses + 1 WHERE uses < ?`)
      .bind(tag, (hour + 1) * 3_600_000, cap),
  ]);
  return result.meta.changes === 1;
}

const inviteDigest = (env, code) => dailyTag(env.RATE_LIMIT_SECRET, 'community-v1', 'invite', code);

export async function rotateInvite(env, previous) {
  // 明文只在这次受 Access 保护的响应里返回。刷新会丢失，重新生成使旧码失效。
  const code = Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => alphabet[byte & 31]).join('');
  const digest = await inviteDigest(env, code);
  const generation = crypto.randomUUID();
  const result = previous
    ? await env.DB.prepare('UPDATE community_invite SET digest = ?, generation = ? WHERE id = 1 AND generation = ?')
      .bind(digest, generation, previous).run()
    : await env.DB.prepare('INSERT OR IGNORE INTO community_invite (id, digest, generation) VALUES (1, ?, ?)')
      .bind(digest, generation).run();
  if (!result.meta.changes) return error('stale', 409);
  return json({ code: code.match(/.{4}/g).join('-'), generation });
}

export async function enterGroup(request, env, data, now) {
  // 宿舍共用网络。只有输入邀请码受 IP 限制，参加活动后按个人设备限流。
  if (!await rateAllowed(env, 'login', request.headers.get('CF-Connecting-IP'), now, 80)) return error('limit', 429);
  if (!textField(data.nickname, 40) || !textField(data.code, 40)) return error('invalid');
  const nickname = data.nickname.normalize('NFKC').trim().replace(/ +/g, ' ');
  const handle = nickname.toLowerCase();
  if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.-]*$/u.test(nickname) || nickname.length > 20) return error('nickname');
  const code = data.code.replace(/[\s-]/g, '').toUpperCase();
  const invite = await env.DB.prepare('SELECT digest, generation FROM community_invite WHERE id = 1').first();
  const provided = await inviteDigest(env, code);
  if (!invite || !crypto.subtle.timingSafeEqual(encoder.encode(provided), encoder.encode(invite.digest))) {
    return error('invite', 403);
  }

  const oldTag = await deviceTag(request, env);
  const previous = oldTag && await env.DB.prepare('SELECT id, handle FROM community_members WHERE device_tag = ?')
    .bind(oldTag).first();
  if (previous && previous.handle !== handle) return error('device', 409);
  const token = crypto.randomUUID();
  const tag = await dailyTag(env.RATE_LIMIT_SECRET, 'community-v1', 'device', token);
  const expires = now + maxAge * 1000;
  const result = previous
    ? await env.DB.prepare(`UPDATE community_members SET generation = ?, device_tag = ?, expires = ?
      WHERE id = ? AND device_tag = ? AND EXISTS (SELECT 1 FROM community_invite WHERE generation = ?)`)
      .bind(invite.generation, tag, expires, previous.id, oldTag, invite.generation).run()
    : await env.DB.prepare(`INSERT OR IGNORE INTO community_members (id, nickname, handle, device_tag, generation, expires)
      SELECT ?, ?, ?, ?, generation, ? FROM community_invite WHERE generation = ?`)
      .bind(crypto.randomUUID(), nickname, handle, tag, expires, invite.generation).run();
  if (!result.meta.changes) return error(previous ? 'stale' : 'taken', 409);
  return sessionResponse(token);
}

export async function leaveGroup(request, env) {
  const tag = await deviceTag(request, env);
  if (tag) await env.DB.prepare('UPDATE community_members SET device_tag = ?, expires = 0 WHERE device_tag = ?')
    .bind(crypto.randomUUID(), tag).run();
  return sessionResponse('');
}
