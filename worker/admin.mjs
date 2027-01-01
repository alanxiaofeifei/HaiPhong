import { createRemoteJWKSet, jwtVerify } from 'jose';
import { error, json, origin } from './http.mjs';
import { readPhoto, writePhoto } from './canteen/photo.mjs';
import { gym } from './gym.mjs';
import { canteen } from './canteen/handler.mjs';
import { adminPage } from './admin-page.mjs';

// 只信任本应用的配置。公钥从已配置的团队获取，不使用令牌自带的网址。
async function signedIn(request, { ACCESS_TEAM_DOMAIN, ACCESS_AUD }) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  const domain = ACCESS_TEAM_DOMAIN?.trim().replace(/^https:\/\//, '').replace(/\/$/, '');
  if (!token || !ACCESS_AUD || !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(domain)) return false;
  try {
    const issuer = 'https://' + domain;
    const keys = createRemoteJWKSet(new URL(issuer + '/cdn-cgi/access/certs'));
    const { payload } = await jwtVerify(token, keys, {
      issuer, audience: ACCESS_AUD.trim(), algorithms: ['RS256'], requiredClaims: ['exp', 'sub'],
    });
    return payload.type === 'app' && Boolean(payload.sub);
  } catch {
    return false;
  }
}

async function canRead(request, secret) {
  const supplied = request.headers.get('Authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!secret || !supplied) return false;
  const digest = text => crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const [provided, expected] = await Promise.all([digest(supplied), digest(secret)]);
  return crypto.subtle.timingSafeEqual(provided, expected);
}

function mask(text) {
  return text.normalize('NFKC')
    .replace(/[^\s,;<>，。；]+@[^\s,;<>，。；]+/gu, '[…]')
    .replace(/\+?\(?\p{Nd}(?:[\s\p{Pd}().·/]*\p{Nd}){6,}/gu, '[…]');
}

async function list(db, url, mode) {
  const before = Number(url.searchParams.get('before') ?? Number.MAX_SAFE_INTEGER);
  if (!Number.isSafeInteger(before) || before < 1) return error('invalid');
  const admin = mode === 'admin';
  const week = mode === 'week';
  const size = 50;
  const fields = admin ? ', nickname, handled_at' : '';
  const pending = admin ? '' : 'AND handled_at IS NULL';
  const time = week ? 'AND created_at >= ?' : '';
  const cutoff = week ? [Date.now() - 7 * 86_400_000] : [];
  const { results } = await db.prepare(`SELECT id, kind, content, place_id, created_at ${fields}
    FROM feedback WHERE id < ? ${pending} ${time} ORDER BY id DESC LIMIT ?`)
    .bind(before, ...cutoff, size + 1).all();
  const items = results.slice(0, size);
  if (!admin) for (const item of items) item.content = mask(item.content);
  return json({ items, next: results.length > size ? items.at(-1).id : null });
}

export async function pending(request, env, url) {
  if (url.origin !== origin || !await canRead(request, env.FEEDBACK_READ_TOKEN)) return error('unauthorized', 401);
  if (request.method !== 'GET') return error('method', 405);
  return list(env.DB, url, 'pending');
}

// 路由调用前验证 Access。只用受支持的语言选择静态外壳，页面数据另走受保护的 API。
export const canteenPage = (env, url) => communityPage(env, url, 'canteen');
export const gymPage = (env, url) => communityPage(env, url, 'gym');

async function communityPage(env, url, section) {
  const raw = url.searchParams.get('lang');
  const lang = ['zh-TW', 'vi', 'en'].includes(raw) ? raw.toLowerCase() : 'zh-cn';
  const page = await env.ASSETS.fetch(new Request(origin + '/admin/' + section + '/' + lang + '/'));
  if (!page.ok) return error('unavailable', 503);
  return new Response(page.body, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
  } });
}

export async function admin(request, env, url) {
  if (url.origin !== origin || !await signedIn(request, env)) return error('unauthorized', 401);
  const { pathname } = url;
  if (pathname === '/admin/api/canteen/photo') return writePhoto(request, env, url);
  if (pathname.startsWith('/admin/api/canteen/photo/')) return readPhoto(request, env, url, true);
  if (pathname === '/admin/api/gym') return gym(request, env, url, true);
  if (pathname === '/admin/api/canteen') return canteen(request, env, url, true);
  if (request.method === 'GET') {
    if (pathname === '/admin' || pathname === '/admin/') return adminPage(url.searchParams.get('lang'));
    if (pathname === '/admin/gym/' || pathname === '/admin/gym') return gymPage(env, url);
    if (pathname === '/admin/canteen/' || pathname === '/admin/canteen') {
      return canteenPage(env, url);
    }
    if (pathname === '/admin/client.js') {
      const script = await env.ASSETS.fetch(request);
      return new Response(script.body, {
        status: script.status,
        headers: { 'Content-Type': 'text/javascript', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
      });
    }
    if (pathname === '/admin/api/feedback') return list(env.DB, url, 'admin');
    if (pathname === '/admin/api/week') return list(env.DB, url, 'week');
  }
  const id = Number(pathname.match(/^\/admin\/api\/feedback\/([1-9]\d*)$/)?.[1]);
  if (!Number.isSafeInteger(id)) return error('missing', 404);
  if (request.headers.get('Origin') !== origin) return error('invalid', 403);
  if (request.method === 'PATCH') {
    const result = await env.DB.prepare('UPDATE feedback SET handled_at = ? WHERE id = ? AND handled_at IS NULL')
      .bind(Date.now(), id).run();
    return result.meta.changes ? json({ handled: true }) : error('missing', 404);
  }
  if (request.method === 'DELETE') {
    const result = await env.DB.prepare('DELETE FROM feedback WHERE id = ?').bind(id).run();
    return result.meta.changes ? json({ deleted: true }) : error('missing', 404);
  }
  return error('method', 405);
}
