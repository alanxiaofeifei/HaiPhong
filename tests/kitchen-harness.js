import { readFileSync } from 'node:fs';
import { fixture } from './worker/community.mjs';
import { gym } from '../worker/gym.mjs';
import { canteenPage, gymPage } from '../worker/admin.mjs';
import { origin } from '../worker/http.mjs';
import { readPhoto, writePhoto } from '../worker/canteen/photo.mjs';
import { canteen } from '../worker/canteen/handler.mjs';

// 私有流程只在测试进程中跑。拦截指定测试域的页面和接口，绝不把模拟报名发到线上。
export function kitchenHarness() {
  const teardown = [];
  const contexts = new Set();
  const data = fixture({ after(fn) { teardown.push(fn); } });
  async function attach(context, baseURL, manage = false) {
    const site = new URL(baseURL).origin;
    if (site === origin) throw Error('禁止在正式站模拟报名');
    contexts.add(context);
    await context.route(url => url.origin === site && (url.pathname === '/api/gym' || url.pathname === '/api/canteen' ||
      url.pathname.startsWith('/api/canteen/photo/') || url.pathname.startsWith('/admin/')), async route => {
      const input = route.request();
      const url = new URL(input.url());
      if (url.pathname.startsWith('/admin/') && !manage) return route.fulfill({ status: 401 });
      if (url.pathname === '/admin/canteen/' || url.pathname === '/admin/gym/') {
        const ASSETS = {
          fetch(req) {
            const path = new URL(req.url).pathname;
            return new Response(readFileSync(new URL('../.cloudflare/output/v1/workers/default/assets' + path + 'index.html', import.meta.url)));
          },
        };
        const shell = url.pathname === '/admin/gym/' ? gymPage : canteenPage;
        const page = await shell({ ASSETS }, url);
        return route.fulfill({ headers: Object.fromEntries(page.headers), body: await page.text() });
      }
      const getImage = /^\/(?:admin\/)?api\/canteen\/photo\//.test(url.pathname);
      const upload = url.pathname === '/admin/api/canteen/photo';
      const workout = ['/api/gym', '/admin/api/gym'].includes(url.pathname);
      if (!workout && !getImage && !upload && !['/api/canteen', '/admin/api/canteen'].includes(url.pathname)) {
        return route.fulfill({ status: 404 });
      }
      const headers = await input.allHeaders();
      const request = new Request(origin + url.pathname + url.search, {
        method: input.method(),
        headers: {
          'CF-Connecting-IP': '192.0.2.100', Cookie: headers.cookie || '',
          'Content-Type': headers['content-type'] || '',
          Origin: headers.origin === site ? origin : '',
        },
        body: input.postDataBuffer() ?? undefined,
      });
      const realURL = new URL(request.url);
      const admin = url.pathname.startsWith('/admin/');
      const response = workout ? await gym(request, data.env, realURL, admin, data.now())
        : upload ? await writePhoto(request, data.env, realURL, data.now())
        : getImage ? await readPhoto(request, data.env, realURL, admin, data.now())
        : await canteen(request, data.env, realURL, admin, data.now());
      return route.fulfill({
        status: response.status, headers: Object.fromEntries(response.headers),
        body: Buffer.from(await response.arrayBuffer()),
      });
    });
  }
  async function close() {
    // 图片可能仍在等请求头。先停止这些测试上下文的路由并等在途处理结束，再关共享内存库。
    await Promise.all([...contexts].filter(context => !context.isClosed())
      .map(context => context.unrouteAll({ behavior: 'wait' })));
    teardown.forEach(fn => fn());
  }
  return { ...data, attach, close };
}
