import { error, origin, readJSON } from '../http.mjs';
import { startSession, takeQuota } from '../quota.mjs';
import { supported } from './config.mjs';
import { guide, validMatches } from './guide.mjs';
import { respond } from './openai.mjs';

function question(value) {
  return typeof value === 'string' && value.trim() && [...value].length <= 300;
}

export async function ask(request, env) {
  if (new URL(request.url).origin !== origin) return error('preview', 503);
  if (!env.DB || !env.OPENAI_API_KEY || !env.RATE_LIMIT_SECRET) return error('unavailable', 503);
  if (request.method !== 'GET' && request.method !== 'POST') return error('method', 405);
  if (request.headers.get('Sec-Fetch-Site') !== 'same-origin') return error('invalid', 403);
  if (!supported(request.cf)) return error('region', 403);
  if (request.method === 'GET') return startSession(request, env.RATE_LIMIT_SECRET);
  if (request.headers.get('Origin') !== origin) return error('invalid', 403);
  const data = await readJSON(request, 16_384);
  if (data instanceof Response) return data;
  if (!['zh-CN', 'zh-TW', 'vi', 'en'].includes(data.lang)) return error('invalid');
  if (!question(data.question)) return error('invalid');
  const index = guide(data.lang);
  const history = data.history ?? [];
  if (!Array.isArray(history) || history.length > 4 ||
    !history.every(turn => question(turn?.question) && validMatches(index, turn.matches))) return error('invalid');
  const denied = await takeQuota(request, env);
  if (denied) return denied;
  return respond(index, data.question.trim(), history.map(({ question, matches }) => ({ question, matches })),
    env.OPENAI_API_KEY);
}
