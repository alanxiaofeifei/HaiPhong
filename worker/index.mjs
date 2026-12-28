import { feedback, cleanup } from './feedback.mjs';
import { error } from './http.mjs';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/') || pathname === '/admin' || pathname.startsWith('/admin/')) {
      try {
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
    if (env.DB) await cleanup(env.DB, event.scheduledTime);
  },
};
