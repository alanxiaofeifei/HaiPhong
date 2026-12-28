// 构建后检查所有静态页。上限只能调低，不能为了通过检查而调高。
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { parseAst } from 'vite';

const LIMITS_KB = { js: 30, css: 10, image: 240, font: 80 };
const dir = new URL('../.cloudflare/output/v1/workers/default/assets/', import.meta.url);
const files = readdirSync(dir, { recursive: true }).map((f) => f.replaceAll('\\', '/'));
const pages = files.filter((f) => f.endsWith('.html'));
const cache = new Map();
const fonts = new Map();
const read = (file) => readFileSync(new URL(file, dir), 'utf8');
const gzip = (source) => source ? gzipSync(source).length / 1000 : 0;
if (!pages.includes('index.html')) throw new Error('没有找到首页，请先运行 npm run build');

// 跟踪静态 import 和再导出。仅在滚动到地图附近时动态加载的 Leaflet 不属于首屏。
function imports(code) {
  return parseAst(code).body.flatMap((node) => node.source ? [node.source.value] : []);
}

function measure(file) {
  const html = read(file);
  const lang = html.match(/<html lang="([^"]+)"/)[1].toLowerCase();
  const font = html.match(/as="font"[^>]+href="\/([^"]+\.woff2)"/)?.[1];
  if (!font?.startsWith(`assets/noto-serif-sc-${lang}-`) || !html.includes(`url("/${font}")`)) {
    throw new Error(`${file} 没有预加载和使用本语言的标题字体`);
  }
  if (fonts.has(lang) && fonts.get(lang) !== font) throw new Error(`${lang} 加载了多份标题字体`);
  fonts.set(lang, font);
  const size = { js: 0, css: 0 };
  const seen = new Set();
  const origin = 'https://haiphong.alanzhu.dev/';
  function include(ref, from = file) {
    const url = new URL(ref, origin + from);
    if (url.origin !== new URL(origin).origin) throw new Error(`站外首屏资源：${ref}`);
    const asset = url.pathname.slice(1);
    if (seen.has(asset)) return;
    seen.add(asset);
    const type = asset.endsWith('.css') ? 'css' : 'js';
    if (!cache.has(asset)) {
      const code = read(asset);
      cache.set(asset, { kb: gzip(code), deps: type === 'js' ? imports(code) : [] });
    }
    const { kb, deps } = cache.get(asset);
    size[type] += kb;
    for (const dep of deps) include(dep, asset);
  }

  const scripts = [];
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const src = attrs.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    if (src) include(src);
    else {
      scripts.push(code); // 包括当前语言的 JSON 数据
      if (/type=["']module["']/i.test(attrs)) imports(code).forEach((dep) => include(dep));
    }
  }
  for (const [link] of html.matchAll(/<link\b[^>]*>/gi)) {
    if (!/rel=["'](?:stylesheet|modulepreload)["']|as=["'](?:style|script)["']/i.test(link)) continue;
    include(link.match(/\bhref=["']([^"']+)["']/i)[1]);
  }
  // 别人分享的链接可能带有英文搜索词。非英语目录按加载了标签索引的情况计。
  if (!file.startsWith('en/') && html.includes('id="directory-search"')) {
    for (const index of files.filter((path) => /guide-search-aliases-.*\.js$/.test(path))) include('/' + index);
  }
  // 短页打开时可能直接看到页尾，把山水画的延迟资源也算入首屏。
  if (!html.includes('id="directory-search"') && html.includes('class="ink-scene"')) {
    for (const path of files.filter((path) => /\/harbour-.*\.(js|css)$/.test(path))) include('/' + path);
  }
  const styles = [
    ...Array.from(html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi), (m) => m[1]),
    ...Array.from(html.matchAll(/\sstyle="([^"]*)"/gi), (m) => m[1]),
  ];
  size.js += gzip(scripts.join('\n'));
  size.css += gzip(styles.join('\n'));
  if (!size.js || !size.css) throw new Error(`${file} 没有找到首屏 JS 或 CSS`);
  return { file, ...size };
}

const sizes = pages.map(measure);
const rows = ['js', 'css'].map((type) => {
  const largest = sizes.reduce((a, b) => a[type] > b[type] ? a : b);
  return [`首屏 ${type.toUpperCase()}（gzip，${largest.file}）`, largest[type], LIMITS_KB[type]];
});
for (const [lang, font] of fonts) {
  rows.push([`${lang} 标题字体`, statSync(new URL(font, dir)).size / 1000, LIMITS_KB.font]);
}
rows.push(...files.filter((f) => f.startsWith('images/'))
  .map((f) => [f, statSync(new URL(f, dir)).size / 1000, LIMITS_KB.image])
  .sort((a, b) => b[1] - a[1])
  .filter(([, kb], i) => i === 0 || kb > LIMITS_KB.image));

console.log(`检查 ${sizes.length} 页，列出各项最大值和超限图片。`);
for (const [name, kb, limit] of rows) {
  const over = kb > limit;
  if (over) process.exitCode = 1;
  console.log(`${over ? '超出' : '通过'}  ${name}：${kb.toFixed(1)} KB / 上限 ${limit} KB`);
}
