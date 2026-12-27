// 检查首屏体积：先构建，再 npm run size
// 上限只能调低，不要为了通过检查而调高。
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const LIMITS_KB = {
  js: 75, // 首屏 JS（gzip）。迁到 Astro 后降到 30
  css: 10, // 首屏 CSS（gzip）
  image: 240, // 单张图片
};

const dir = new URL('../.cloudflare/output/v1/workers/default/assets/', import.meta.url);
const html = readFileSync(new URL('index.html', dir), 'utf8');
const entries = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(js|css))"/g)];
const size = { js: 0, css: 0 };
for (const [, file, type] of entries) size[type] += gzipSync(readFileSync(new URL(file, dir))).length / 1000;

const rows = [
  ['首屏 JS（gzip）', size.js, LIMITS_KB.js],
  ['首屏 CSS（gzip）', size.css, LIMITS_KB.css],
  ...readdirSync(new URL('images/', dir))
    .map((f) => [f, statSync(new URL(`images/${f}`, dir)).size / 1000, LIMITS_KB.image])
    .sort((a, b) => b[1] - a[1])
    .filter(([, kb], i) => i === 0 || kb > LIMITS_KB.image),
];
if (!size.js || !size.css) throw new Error('没有找到首屏 JS 或 CSS，请先运行 npm run build');

let failed = false;
for (const [name, kb, limit] of rows) {
  const over = kb > limit;
  failed ||= over;
  console.log(`${over ? '超出' : '通过'}  ${name}：${kb.toFixed(1)} KB / 上限 ${limit} KB`);
}
if (failed) process.exit(1);
