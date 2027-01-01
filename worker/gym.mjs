import { sessionError } from '../src/lib/gym.js';
import { activeMember, communityAvailable, enterGroup, leaveGroup, memberFor, rateAllowed } from './community.mjs';
import { error, json, origin, readJSON, vietnamDay } from './http.mjs';

const validId = id => typeof id === 'string' && /^[a-f0-9-]{36}$/.test(id);
const stale = () => error('stale', 409);
const upcoming = '(day > ? OR (day = ? AND starts > ?))';
const visible = '(day > ? OR (day = ? AND ends > ?))';

async function schedule(db, local, member, admin) {
  if (!member && !admin) return json({ authenticated: false });
  const { today, clock } = local;
  const [slots, registrations] = await db.batch([
    db.prepare(`SELECT id, day, starts, ends, cancelled FROM gym_sessions
      WHERE ${visible} ORDER BY day, starts, cancelled DESC`).bind(today, today, clock),
    db.prepare(`SELECT s.session, s.member, s.revision, m.nickname FROM gym_signups s
      JOIN gym_sessions g ON g.id = s.session JOIN community_members m ON m.id = s.member
      WHERE ${visible} AND g.cancelled = 0 ORDER BY m.nickname`).bind(today, today, clock),
  ]);
  const groups = new Map();
  for (const row of registrations.results) {
    if (!groups.has(row.session)) groups.set(row.session, []);
    groups.get(row.session).push(row);
  }
  const sessions = slots.results.map(({ id, day, starts, ends, cancelled }) => {
    const going = groups.get(id) ?? [];
    const mine = going.find(row => row.member === member?.id);
    const state = cancelled ? 'cancelled' : day === today && starts <= clock ? 'started' : 'open';
    const item = { id, day, starts, ends, state, count: going.length };
    if (admin || mine) item.names = going.map(row => row.nickname);
    if (mine) item.own = mine.revision;
    return item;
  });
  return json({ ...local, ...(member && { nickname: member.nickname }), sessions });
}

async function publish(db, data, local) {
  const problem = sessionError(data, local);
  if (problem) return error(problem);
  const { day, starts, ends } = data;
  const { today, clock } = local;
  // 不存日常训练历史。下次发布时连同旧场次报名一起清理，不涉及食堂。
  const [, result] = await db.batch([
    db.prepare('DELETE FROM gym_sessions WHERE day < ? OR (day = ? AND ends <= ?)').bind(today, today, clock),
    db.prepare(`INSERT INTO gym_sessions(id, day, starts, ends)
      SELECT ?, ?, ?, ? WHERE NOT EXISTS (
        SELECT 1 FROM gym_sessions WHERE day = ? AND cancelled = 0 AND starts < ? AND ends > ?
      )`).bind(crypto.randomUUID(), day, starts, ends, day, ends, starts),
  ]);
  return result.meta.changes ? json({ ok: true }, 201) : error('overlap', 409);
}

async function signup(db, data, member, local, now) {
  const { id, action } = data;
  const { today, clock } = local;
  if (!validId(id)) return error('invalid');
  const allowed = `EXISTS (SELECT 1 FROM gym_sessions WHERE id = ? AND cancelled = 0 AND ${upcoming})
    AND ${activeMember}`;
  const args = [id, today, today, clock, member.id, member.device_tag, now];
  if (action === 'join') {
    const result = await db.prepare(`INSERT OR IGNORE INTO gym_signups(session, member, revision)
      SELECT ?, ?, ? WHERE ${allowed}`).bind(id, member.id, crypto.randomUUID(), ...args).run();
    return result.meta.changes ? json({ ok: true }) : stale();
  }
  if (action !== 'withdraw' || !validId(data.own)) return error('invalid');
  const result = await db.prepare(`DELETE FROM gym_signups WHERE session = ? AND member = ? AND revision = ?
    AND ${allowed}`).bind(id, member.id, data.own, ...args).run();
  return result.meta.changes ? json({ ok: true }) : stale();
}

// admin 只由 /admin/ 路由在验证 Access 之后传入。浏览器传入的身份或权限字段一律不采用。
export async function gym(request, env, url, admin = false, now = Date.now()) {
  if (!communityAvailable(env, url)) return error('unavailable', 503);
  if (url.search) return error('invalid');
  const today = vietnamDay(now);
  const clock = new Date(now + 7 * 3_600_000).toISOString().slice(11, 16);
  const local = { today, clock, now };
  if (request.method === 'GET') {
    const person = admin ? null : await memberFor(request, env, now);
    return schedule(env.DB, local, person, admin);
  }
  if (request.method !== 'POST') return error('method', 405);
  if (request.headers.get('Origin') !== origin) return error('invalid', 403);
  const data = await readJSON(request, 1024);
  if (data instanceof Response) return data;
  if (admin) {
    if (data.action === 'publish') return publish(env.DB, data, local);
    if (data.action !== 'cancel' || !validId(data.id)) return error('invalid');
    const result = await env.DB.prepare(`UPDATE gym_sessions SET cancelled = 1
      WHERE id = ? AND cancelled = 0 AND ${upcoming}`).bind(data.id, today, today, clock).run();
    return result.meta.changes ? json({ ok: true }) : stale();
  }
  if (data.action === 'enter') return enterGroup(request, env, data, now);
  if (data.action === 'exit') return leaveGroup(request, env);
  const member = await memberFor(request, env, now);
  if (!member) return error('unauthorized', 401);
  if (!await rateAllowed(env, 'gym', member.id, now, 120)) return error('limit', 429);
  return signup(env.DB, data, member, local, now);
}
