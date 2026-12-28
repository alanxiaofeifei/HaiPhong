import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { LANGUAGES, UI } from '../src/data/i18n.js';
import { esc } from '../src/lib/format.js';
import { PLACES } from '../src/data/places.js';
import { pathFor } from '../src/render/context.js';
import { packageType, packageUrl } from '../src/lib/offline.js';

// 从构建产物直接生成每种语言的一份完整快照，避免逐页抓取和混合两个版本。
// 不复制浏览器访问过的响应，因此不含访客输入、统计注入或外部脚本。
export async function* offlinePackages({ documents, fonts, thumbnails, bundle }) {
  const shared = {};
  for (const path of ['/favicon.svg', '/ink/brush.svg']) {
    shared[path] = await readFile(new URL('../public' + path, import.meta.url), 'utf8');
  }
  for (const [fileName, asset] of Object.entries(bundle)) {
    const path = '/' + fileName;
    const type = packageType(path, '/');
    if (type === 'text/css' || type === 'text/javascript') {
      shared[path] = asset.type === 'chunk' ? asset.code : Buffer.from(asset.source).toString();
    }
  }
  for (const { code: lang } of LANGUAGES) {
    const home = pathFor(lang);
    const files = { ...shared };
    for (const path of [home, ...PLACES.map((place) => pathFor(lang, place.id))]) {
      const html = documents.get(path.slice(1) + 'index.html');
      const compact = html.replace(/src="(\/images\/[^"]+\.webp)" srcset="[^"]+"/g, (_, src) => {
        for (const width of [384, 192]) {
          const small = src.replace(/\.webp$/, '-' + width + 'w.webp');
          if (!thumbnails.has(small)) continue;
          files[small] ??= thumbnails.get(small).toString('base64');
          return `src="${small}" srcset="${small} ${width}w"`;
        }
        throw new Error(`没有适合离线查看的小图 ${src}`);
      });
      const font = compact.match(/as="font"[^>]+href="\/([^"]+\.woff2)"/)[1];
      files['/' + font] ??= Buffer.from(fonts.get(font)).toString('base64');
      files[path] = compact;
    }
    for (const path of Object.keys(files).sort()) {
      if (!packageType(path, home)) throw new Error(`离线包包含未登记的路径 ${path}`);
    }
    const version = createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 16);
    const missing = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="color-scheme" content="light dark">
      <title>${esc(UI[lang].offlineTitle)}</title></head>
      <body style="font:1.1rem/1.6 system-ui;max-width:30rem;margin:12vh auto;padding:1.5rem">
        <main><h1>${esc(UI[lang].offlineTitle)}</h1><p>${esc(UI[lang].offlineMissing)}</p>
        <a href="${home}">← ${esc(UI[lang].returnHome)}</a></main>
      </body></html>`;
    yield {
      type: 'asset', fileName: packageUrl(lang).slice(1),
      source: JSON.stringify({ format: 1, lang, version, missing, files }),
    };
  }
}
