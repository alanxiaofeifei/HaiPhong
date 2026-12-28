import { readFile } from 'node:fs/promises';
import { buildImages } from './images.mjs';
import { pages } from '../src/render/page.js';
import { PLACES } from '../src/data/places.js';

// Vite 负责打包和带哈希的资源路径。只替换最终模板，所有页面共用一份 JS 和 CSS。
export function guidePages() {
  return {
    name: 'guide-pages',
    applyToEnvironment: (env) => env.name === 'client',
    resolveId(id) {
      if (id === 'virtual:guide-search-aliases') return '\0' + id;
    },
    load(id) {
      if (id !== '\0virtual:guide-search-aliases') return;
      const aliases = Object.fromEntries(PLACES.map((p) => [p.id, p.tags.en.join(' ').toLowerCase()]));
      return `export default ${JSON.stringify(aliases)}`;
    },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const sources = await buildImages((asset) => this.emitFile(asset));
        const index = bundle['index.html'];
        const template = index.source;
        for (const [fileName, render] of pages(sources)) {
          const source = render(template);
          if (fileName === 'index.html') index.source = source;
          else this.emitFile({ type: 'asset', fileName, source });
        }
      },
    },
    configureServer(server) {
      const routes = new Map(pages());
      server.middlewares.use(async (req, res, next) => {
        if (!req.headers.accept?.includes('text/html')) return next();
        const { pathname, search } = new URL(req.url, 'http://localhost');
        const path = pathname.slice(1);
        if (routes.has(path + '/index.html')) {
          res.writeHead(308, { Location: pathname + '/' + search });
          return res.end();
        }
        const page = routes.get(pathname.endsWith('/') ? path + 'index.html' : path);
        const lang = path.split('/')[0];
        const render = page ?? routes.get(`${lang}/404.html`) ?? routes.get('404.html');
        const source = await readFile(new URL('../index.html', import.meta.url), 'utf8');
        const template = await server.transformIndexHtml('/index.html', source);
        res.writeHead(page ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(render(template));
      });
    },
  };
}
