import { error, origin, readJSON } from '../http.mjs';
import { communityAvailable, enterGroup, leaveGroup, memberFor, rateAllowed, rotateInvite } from '../community.mjs';
import { readWeek } from './read.mjs';
import { editMeal, editReview, editSignup, publish } from './write.mjs';

// 管理端仅由已核实 Access 签名的 /admin/ 路由调用。预览域名连只读请求也不接正式库。
export async function canteen(request, env, url, admin = false, now = Date.now()) {
  if (!communityAvailable(env, url)) return error('unavailable', 503);
  if (request.method === 'GET') {
    const member = admin ? null : await memberFor(request, env, now);
    return readWeek(env, url, now, member, admin);
  }
  if (request.method !== 'POST') return error('method', 405);
  if (request.headers.get('Origin') !== origin || url.search) return error('invalid', 403);
  const data = await readJSON(request, admin ? 32_768 : 4096);
  if (data instanceof Response) return data;

  if (admin) {
    if (data.action === 'rotate' && typeof data.previous === 'string' && data.previous.length <= 36) {
      return rotateInvite(env, data.previous);
    }
    if (data.action === 'publish') return publish(env.DB, data, now);
    if (data.action === 'update' || data.action === 'settle') return editMeal(env.DB, data);
    return error('invalid');
  }
  if (data.action === 'enter') return enterGroup(request, env, data, now);
  if (data.action === 'exit') return leaveGroup(request, env);
  const member = await memberFor(request, env, now);
  if (!member) return error('unauthorized', 401);
  if (!await rateAllowed(env, 'canteen', member.id, now, 120)) return error('limit', 429);
  if (data.action === 'review') return editReview(env.DB, member, data, now);
  if (data.action === 'join' || data.action === 'cancel') return editSignup(env.DB, member, data, now);
  return error('invalid');
}
