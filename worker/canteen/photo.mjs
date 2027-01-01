import { finished } from '../../src/lib/canteen.js';
import { mealPhoto, photoLimit } from '../../src/lib/meal-photo.js';
import { communityAvailable, textField } from '../community.mjs';
import { error, json, origin, readJSON } from '../http.mjs';
import { validSlot, id } from './write.mjs';

// 给其他业务、索引与页开销预留空间。数据库写满或失败时，原图仍在。
const budget = 400_000_000;

export function visiblePhoto(row, ended) {
  return row.state !== 'cancelled' && (row.kind === 'real' || (!ended && row.state !== 'settled'));
}

export async function readPhoto(request, env, url, admin = false, now = Date.now()) {
  if (!communityAvailable(env, url)) return error('unavailable', 503);
  if (request.method !== 'GET') return error('method', 405);
  const version = url.pathname.split('/').at(-1);
  const prefix = admin ? '/admin/api/canteen/photo/' : '/api/canteen/photo/';
  if (!id(version) || url.pathname !== prefix + version || url.search) return error('missing', 404);
  const row = await env.DB.prepare(`SELECT p.week, p.slot, p.kind, p.pixels, m.state
    FROM canteen_photos p JOIN canteen_meals m USING(week, slot) WHERE p.version = ?`).bind(version).first();
  if (!row || (!admin && !visiblePhoto(row, finished(row.week, row.slot, now)))) return error('missing', 404);
  return new Response(new Uint8Array(row.pixels), { headers: {
    'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "default-src 'none'",
  } });
}

function decode(source) {
  if (typeof source !== 'string' || !source || source.length > 4 * Math.ceil(photoLimit / 3)) return null;
  try {
    if (Uint8Array.fromBase64) return mealPhoto(Uint8Array.fromBase64(source));
    const data = atob(source);
    const bytes = new Uint8Array(data.length);
    for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
    return mealPhoto(bytes);
  } catch { return null; }
}

// 只由已通过 Access 验证的后台路由调用。每餐一条条件写入，禁止先删除再上传。
export async function writePhoto(request, env, url, now = Date.now()) {
  if (!communityAvailable(env, url)) return error('unavailable', 503);
  if (request.method !== 'POST') return error('method', 405);
  if (request.headers.get('Origin') !== origin || url.search) return error('invalid', 403);
  const data = await readJSON(request, 405_000);
  if (data instanceof Response) return data;
  const { week, slot, revision, previous, action } = data;
  if (!validSlot(data) || !id(revision) || !(previous === '' || id(previous)) || data.confirmed !== true) {
    return error('invalid');
  }
  const db = env.DB;
  const stale = () => error('stale', 409);
  if (action === 'remove' && previous) {
    const gone = await db.prepare(`DELETE FROM canteen_photos WHERE week = ? AND slot = ? AND version = ?
      AND EXISTS (SELECT 1 FROM canteen_meals WHERE week = ? AND slot = ? AND revision = ?)`)
      .bind(week, slot, previous, week, slot, revision).run();
    return gone.meta.changes ? json({ ok: true }) : stale();
  }
  const { credit, kind } = data;
  const ended = finished(week, slot, now);
  if (action !== 'upload' || !['real', 'ai', 'licensed'].includes(kind) || (kind === 'real') !== ended ||
      !textField(credit, 160) || credit !== credit.trim() || credit.includes('\n') ||
      (kind === 'licensed') !== Boolean(credit)) return error('invalid');
  const pixels = decode(data.image);
  if (!pixels) return error('badPhoto');
  const capacity = await db.prepare('SELECT COALESCE(SUM(length(pixels)), 0) AS used FROM canteen_photos WHERE version <> ?')
    .bind(previous).first();
  if (capacity.used + pixels.byteLength > budget) return error('storage', 409);

  // 容量与版本在写入语句内复查，防止两个窗口同时占用最后的空间。
  const allowed = `EXISTS (SELECT 1 FROM canteen_meals WHERE week = ? AND slot = ? AND revision = ?
    AND state <> 'cancelled' AND (state <> 'settled' OR ? = 'real'))
    AND (SELECT COALESCE(SUM(length(pixels)), 0) FROM canteen_photos WHERE version <> ?) <= ?`;
  const guard = [week, slot, revision, kind, previous, budget - pixels.byteLength];
  const values = [crypto.randomUUID(), kind, credit, pixels];
  const result = previous
    ? await db.prepare(`UPDATE canteen_photos SET version = ?, kind = ?, credit = ?, pixels = ?
        WHERE week = ? AND slot = ? AND version = ? AND (kind <> 'real' OR ? = 'real') AND ${allowed}`)
      .bind(...values, week, slot, previous, kind, ...guard).run()
    : await db.prepare(`INSERT OR IGNORE INTO canteen_photos (week, slot, version, kind, credit, pixels)
        SELECT ?, ?, ?, ?, ?, ? WHERE ${allowed}`)
      .bind(week, slot, ...values, ...guard).run();
  return result.meta.changes ? json({ ok: true }) : stale();
}
