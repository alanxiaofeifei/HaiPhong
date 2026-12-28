export const origin = 'https://haiphong.alanzhu.dev';

export function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}

export function error(code, status = 400) {
  return json({ error: code }, status);
}

// 即使没有 Content-Length，也只读到接口允许的大小。
export async function readJSON(request, limit) {
  if (!request.body || request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return error('invalid');
  }
  if (Number(request.headers.get('content-length')) > limit) return error('tooLong', 413);
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let body = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      limit -= value.byteLength;
      if (limit < 0) {
        await reader.cancel();
        return error('tooLong', 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(body + decoder.decode());
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch {
    // 不把请求正文或解析错误写入日志。
  } finally {
    reader.releaseLock();
  }
  return error('invalid');
}

export function vietnamDay(now = Date.now()) {
  return new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);
}

const encoder = new TextEncoder();

export async function dailyTag(secret, day, scope, value) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, encoder.encode(JSON.stringify([day, scope, value])));
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}
