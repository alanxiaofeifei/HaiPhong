import { feedback, cleanup } from './feedback.mjs';
import { admin, pending } from './admin.mjs';
import { clearUsage } from './quota.mjs';
import { ask } from './ask/handler.mjs';
import { error } from './http.mjs';
import { readPhoto } from './canteen/photo.mjs';
import { gym } from './gym.mjs';
import { canteen } from './canteen/handler.mjs';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (pathname.startsWith('/api/') || pathname === '/admin' || pathname.startsWith('/admin/')) {
      try {
        if (pathname.startsWith('/api/canteen/photo/')) return await readPhoto(request, env, url);
        if (pathname === '/api/gym') return await gym(request, env, url);
        if (pathname === '/api/canteen') return await canteen(request, env, url);
        if (pathname === '/api/ask') return await ask(request, env);
        if (pathname === '/admin' || pathname.startsWith('/admin/')) return await admin(request, env, url);
        if (pathname === '/api/feedback/pending') return await pending(request, env, url);
        if (pathname === '/api/feedback' || pathname === '/api/feedback/config') {
          return await feedback(request, env, pathname);
        }
        return error('missing', 404);
      } catch {
        // D1 和第三方错误里可能有访客输入，响应和日志都不透传。
        return error('unavailable', 503);
      }
    }
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Frame-Options', 'SAMEORIGIN');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
  async scheduled(event, env) {
    if (env.DB) await Promise.all([
      cleanup(env.DB, event.scheduledTime),
      clearUsage(env.DB, event.scheduledTime),
    ]);
  },
};
