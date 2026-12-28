import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { Blob as FontBlob, Face } from 'harfbuzzjs';
import fontverter from 'fontverter';
import subsetFont from 'subset-font';

// 使用包含繁体字与越南语附标的完整字库。原字体只用于构建，部署时只发布子集和授权。
const fontDir = new URL('../node_modules/@expo-google-fonts/noto-serif-sc/', import.meta.url);
const language = (html) => html.match(/<html lang="([^"]+)"/)[1];

function collect(text, letters) {
  const decoded = text.replace(/<[^>]*>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
  for (const c of decoded.replace(/\s+/g, ' ')) letters.add(c);
}

export function titleLetters(html, letters = new Set()) {
  for (const [, title] of html.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi)) collect(title, letters);
  // 地图气泡复用出发地和店铺名。大图标题在点击时才创建。
  for (const [, title] of html.matchAll(/<span class="(?:brand-title|brand-mark|anchor-name|stat-value)[^"]*">([^<]*)<\/span>/g)) {
    collect(title, letters);
  }
  for (const [, title] of html.matchAll(/data-lightbox-title="([^"]*)"/g)) collect(title, letters);
  return letters;
}

export async function withTitleFonts(documents) {
  const letters = new Map();
  for (const html of documents.values()) {
    const lang = language(html);
    letters.set(lang, titleLetters(html, letters.get(lang)));
  }

  const source = await readFile(new URL('600SemiBold/NotoSerifSC_600SemiBold.ttf', fontDir));
  const fonts = new Map();
  const headers = new Map();
  for (const [lang, chars] of letters) {
    const font = await subsetFont(source, [...chars].sort().join(''), {
      targetFormat: 'woff2', noHinting: true, noLayoutClosure: true,
      keepFeatures: ['kern', 'mark', 'mkmk', 'ccmp'], preserveNameIds: [0, 13, 14],
    });
    // 检查交付的 WOFF2 文件，任何缺字都应阻止构建。
    const sfnt = await fontverter.convert(font, 'sfnt');
    const face = new Face(new FontBlob(Uint8Array.from(sfnt).buffer));
    const encoded = new Set(face.collectUnicodes());
    const missing = [...chars].filter((c) => !encoded.has(c.codePointAt(0)));
    if (missing.length) throw new Error(`${lang} 标题字体缺字：${missing.join('')}`);
    const hash = createHash('sha256').update(font).digest('hex').slice(0, 12);
    const file = `assets/noto-serif-sc-${lang.toLowerCase()}-${hash}.woff2`;
    fonts.set(file, font);
    headers.set(lang, `<link rel="preload" as="font" type="font/woff2" href="/${file}" crossorigin />
    <style>@font-face{font-family:"Guide Serif";src:url("/${file}") format("woff2");font-weight:600;font-display:swap}</style>`);
  }

  for (const [name, html] of documents) {
    documents.set(name, html.replace('</head>', headers.get(language(html)) + '\n  </head>'));
  }
  fonts.set('fonts/OFL.txt', await readFile(new URL('LICENSE_FONT', fontDir)));
  return fonts;
}
