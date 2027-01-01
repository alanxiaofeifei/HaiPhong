import { timingSafeEqual } from 'node:crypto';
import { origin, vietnamDay } from '../../worker/http.mjs';
import { canteen } from '../../worker/canteen/handler.mjs';
import { weekend } from '../../src/lib/canteen.js';
import { database, post } from './support.mjs';

// 仅在 Node 的内存测试环境补齐 Workers 的 Web Crypto 等时比较。
if (!crypto.subtle.timingSafeEqual) {
  Object.defineProperty(crypto.subtle, 'timingSafeEqual', { value: timingSafeEqual, configurable: true });
}

export function fixture(t) {
  const db = database(t);
  const env = { DB: db, RATE_LIMIT_SECRET: crypto.randomUUID() };
  const week = weekend(vietnamDay(Date.now() + 7 * 86_400_000));

  // 仅测试进程可调时钟，服务端的路由始终使用真实越南日期。
  let instant;
  const now = () => instant ?? Date.now();
  const setTime = value => { instant = value; };
  function send(data, cookie = '', admin = false, headers = {}, search = '') {
    const path = (admin ? '/admin/api/canteen' : '/api/canteen') + search;
    const req = data ? post(path, data, { Cookie: cookie, ...headers })
      : new Request(origin + path, { headers: { Cookie: cookie, ...headers } });
    return canteen(req, env, new URL(req.url), admin, now());
  }
  const admin = data => send(data, '', true);
  const view = async (cookie = '', date = week) => (await send(null, cookie, false, {}, '?week=' + date)).json();
  const manage = async (date = week) => (await send(null, '', true, {}, '?week=' + date)).json();
  const invite = async (previous = '') => (await admin({ action: 'rotate', previous })).json();
  const login = (code, nickname, cookie) => send({ action: 'enter', nickname, code }, cookie);
  const enter = async (code, nickname, cookie) => {
    const result = await login(code, nickname, cookie);
    if (!result.ok) throw Error('报名测试入群失败 ' + result.status);
    return result.headers.get('Set-Cookie').split(';')[0];
  };
  return { db, env, week, now, setTime, send, admin, view, manage, invite, login, enter };
}

export function signup(state, slot = 0, extra = {}) {
  const meal = state.meals[slot];
  return {
    action: 'join', week: state.week, slot, revision: meal.revision, own: meal.own?.revision ?? '',
    roles: ['shop'], choices: ['rice', 'greens'], suggestion: '', note: '', ...extra,
  };
}
