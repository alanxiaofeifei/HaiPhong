import { readFile } from 'node:fs/promises';
import { withTitleFonts } from './fonts.mjs';
import { buildImages } from './images.mjs';
import { offlinePackages } from './offline.mjs';
import { pages } from '../src/render/page.js';
import { gymPages } from '../src/render/gym.js';
import { canteenPages } from '../src/render/canteen.js';
import { PLACES } from '../src/data/places.js';
import { UI } from '../src/data/i18n.js';
import { ANCHORS, mapTarget } from '../src/data/anchors.js';

async function renderSite(template, kitchen, workouts, sources) {
  const documents = new Map();
  for (const [file, render] of pages(sources)) documents.set(file, render(template));
  for (const [file, html] of canteenPages(kitchen)) documents.set(file, html);
  for (const [file, html] of gymPages(workouts)) documents.set(file, html);
  return { documents, fonts: await withTitleFonts(documents) };
}

// 指南、食堂和健身搭子分别打包，首页不加载子页交互。共用各语言标题字体。
export function guidePages() {
  return {
    name: 'guide-pages',
    applyToEnvironment: (env) => env.name === 'client',
    resolveId(id) {
      if (id === 'virtual:guide-search-aliases' || id === 'virtual:guide-plan') return '\0' + id;
    },
    load(id) {
      if (id === '\0virtual:guide-plan') {
        // 详情页同样能独立打开便签，编辑时无须发出请求。
        const labels = Object.fromEntries(Object.entries(UI).map(([lang, dict]) =>
          [lang, Object.fromEntries(Object.entries(dict).filter(([key]) => key.startsWith('plan')))]));
        const points = Object.fromEntries([...ANCHORS, ...PLACES].map((p) => {
          const target = mapTarget(p);
          return [p.id, {
            id: p.id, name: target.name ?? target.label.vi, labels: p.shortLabel ?? p.displayName,
            landmarkNote: p.landmark && p.mapNote,
            origin: Boolean(p.shortLabel), lat: p.lat, lng: p.lng, googlePlaceId: target.googlePlaceId,
          }];
        }));
        return `export const labels = ${JSON.stringify(labels)}; export const points = ${JSON.stringify(points)}`;
      }
      if (id !== '\0virtual:guide-search-aliases') return;
      const aliases = Object.fromEntries(PLACES.map((p) => [p.id, p.tags.en.join(' ').toLowerCase()]));
      return `export default ${JSON.stringify(aliases)}`;
    },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const thumbnails = new Map();
        const sources = await buildImages((asset) => {
          thumbnails.set('/' + asset.fileName, asset.source);
          this.emitFile(asset);
        });
        const index = bundle['index.html'];
        // 入口加载失败时才请求。与当前发布的 HTML 一起生成，不写入离线副本。
        const entry = {};
        for (const ext of ['css', 'js']) {
          const file = Object.keys(bundle).find((name) => name.startsWith('assets/index-') &&
            name.endsWith('.' + ext) && index.source.includes('"/' + name + '"'));
          if (!file) throw new Error('没有找到入口文件 ' + ext);
          entry[ext] = '/' + file;
        }
        this.emitFile({ type: 'asset', fileName: 'guide-entry.json', source: JSON.stringify(entry) });
        const { documents, fonts } = await renderSite(index.source, bundle['canteen.html'].source, bundle['gym.html'].source, sources);
        delete bundle['gym.html'];
        delete bundle['canteen.html'];
        for await (const pack of offlinePackages({ documents, fonts, thumbnails, bundle })) {
          this.emitFile(pack);
        }
        for (const [fileName, source] of [...documents, ...fonts]) {
          if (fileName === 'index.html') index.source = source;
          else this.emitFile({ type: 'asset', fileName, source });
        }
      },
    },
    configureServer(server) {
      let site;
      async function prepare() {
        const source = await readFile(new URL('../index.html', import.meta.url), 'utf8');
        const kitchen = await readFile(new URL('../canteen.html', import.meta.url), 'utf8');
        const workouts = await readFile(new URL('../gym.html', import.meta.url), 'utf8');
        return renderSite(await server.transformIndexHtml('/index.html', source),
          await server.transformIndexHtml('/canteen.html', kitchen),
          await server.transformIndexHtml('/gym.html', workouts));
      }
      server.middlewares.use(async (req, res, next) => {
        const { pathname, search } = new URL(req.url, 'http://localhost');
        const path = pathname.slice(1);
        const font = path.startsWith('assets/noto-serif-sc-') || path === 'fonts/OFL.txt';
        if (!font && !req.headers.accept?.includes('text/html')) return next();
        site ??= prepare();
        const { documents: routes, fonts } = await site;
        if (fonts.has(path)) {
          res.writeHead(200, { 'Content-Type': path.endsWith('.woff2') ? 'font/woff2' : 'text/plain' });
          return res.end(fonts.get(path));
        }
        if (routes.has(path + '/index.html')) {
          res.writeHead(308, { Location: pathname + '/' + search });
          return res.end();
        }
        const page = routes.get(pathname.endsWith('/') ? path + 'index.html' : path);
        const lang = path.split('/')[0];
        const html = page ?? routes.get(`${lang}/404.html`) ?? routes.get('404.html');
        res.writeHead(page ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
      });
    },
  };
}
