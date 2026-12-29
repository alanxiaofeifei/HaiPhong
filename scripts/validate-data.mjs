// 检查 src/data/ 的全部数据：npm run validate
// 发现问题会逐条列出并以非零状态退出，GitHub Actions 会因此失败。
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { z } from 'zod';
import { ANCHORS, LODGINGS } from '../src/data/anchors.js';
import { BANKS } from '../src/data/banks.js';
import { GALLERY_ITEMS } from '../src/data/gallery.js';
import { UI } from '../src/data/i18n.js';
import { IMAGES } from '../src/data/images.js';
import { ITINERARIES } from '../src/data/itineraries.js';
import { CATEGORY_META, PLACES } from '../src/data/places.js';
import { REVIEWS, REVIEW_TARGETS } from '../src/data/reviews.js';
import {
  LANGS,
  anchorSchema,
  bankSchema,
  gallerySchema,
  imageSchema,
  itinerarySchema,
  placeSchema,
  reviewSchema,
} from '../src/data/schema.js';

const root = new URL('../', import.meta.url);
const problems = [];
const fail = (where, message) => problems.push(`${where}：${message}`);

function checkList(name, list, schema) {
  const seen = new Set();
  for (const [i, item] of list.entries()) {
    const where = `${name}[${item?.id ?? i}]`;
    const result = schema.safeParse(item);
    if (!result.success) {
      for (const issue of result.error.issues) {
        fail(where, `${issue.path.join('.') || '(整条)'} ${issue.message}`);
      }
    }
    if (seen.has(item?.id)) fail(where, 'id 重复');
    seen.add(item?.id);
  }
  return seen;
}

z.config(z.locales.zhCN());
const placeIds = checkList('places', PLACES, placeSchema);
const anchorIds = checkList('anchors', ANCHORS, anchorSchema);
checkList('banks', BANKS, bankSchema);
checkList('itineraries', ITINERARIES, itinerarySchema);
checkList('gallery', GALLERY_ITEMS, gallerySchema);
checkList('reviews', REVIEWS, reviewSchema);

// 引用的店铺和地点必须存在
const needPlace = (where, id) => {
  if (id != null && !placeIds.has(id)) fail(where, `找不到店铺 ${id}`);
};
BANKS.forEach((b) => needPlace(`banks[${b.id}]`, b.placeId));
for (const a of LODGINGS) {
  const ids = (a.nearby ?? []).map((pick) => pick.placeId);
  const where = `anchors[${a.id}].nearby`;
  if (!ids.length || new Set(ids).size !== ids.length) fail(where, '住宿周边推荐不能为空或重复');
  ids.forEach((id) => needPlace(where, id));
}
for (const p of PLACES.filter((place) => place.atAnchor)) {
  const host = ANCHORS.find((a) => a.id === p.atAnchor);
  if (!host || p.googlePlaceId !== null || p.lat !== host.lat || p.lng !== host.lng || !p.verifiedAt || !p.sources) {
    fail(`places[${p.id}]`, '共用图钉的店铺必须引用同一坐标的出发地，独立编号填 null，并记录核实日期和来源');
  }
}
for (const [id, name] of Object.entries(REVIEW_TARGETS)) {
  const place = PLACES.find((p) => p.id === id);
  if (!place?.googlePlaceId || !name || !place.name.includes(name)) {
    fail(`reviewTargets[${id}]`, '请核对组合条目的店名和地点编号');
  }
}
for (const review of REVIEWS) {
  const where = `reviews[${review.id}]`;
  needPlace(where, review.id);
  const place = PLACES.find((p) => p.id === review.id);
  if (!place || !reviewSchema.safeParse(review).success) continue;
  for (const source of review.sources) {
    if (source.kind !== 'photo') continue;
    const { pathname } = new URL(source.url);
    const photos = [place.image, place.menuImage?.src, ...(place.photos ?? []).map((p) => p.src)];
    if (source.url !== 'https://haiphong.alanzhu.dev' + pathname ||
      !photos.includes(pathname) || IMAGES[pathname]?.kind !== 'photo') {
      fail(where, '实拍摘要必须指向本店已登记的实拍原图');
    }
  }
}
GALLERY_ITEMS.forEach((g) => {
  needPlace(`gallery[${g.id}]`, g.placeId);
  if (g.anchorId && !anchorIds.has(g.anchorId)) fail(`gallery[${g.id}]`, `找不到地点 ${g.anchorId}`);
});
ITINERARIES.forEach((it) => it.stops.forEach((s) => needPlace(`itineraries[${it.id}]`, s.placeId)));

// 图片：用到的都要登记，登记的都要有文件，文件不能闲置
const files = readdirSync(new URL('src/', root), { recursive: true })
  .map((name) => name.replaceAll('\\', '/'))
  .filter((name) => !name.startsWith('data/') && /\.(?:m?js|html|css)$/.test(name))
  .map((name) => `src/${name}`);
const sources = [...files, 'index.html'].map((file) => [file, readFileSync(new URL(file, root), 'utf8')]);
const used = new Map();
const use = (where, src) => src && used.set(src, where);
PLACES.forEach((p) => {
  use(`places[${p.id}]`, p.image);
  use(`places[${p.id}]`, p.menuImage?.src);
  for (const photo of p.photos ?? []) {
    const where = `places[${p.id}].photos`;
    use(where, photo.src);
    if (!['photo', 'official'].includes(IMAGES[photo.src]?.kind)) {
      fail(where, `${photo.src} 只能补充本店实拍或已授权的官方图`);
    }
  }
});
GALLERY_ITEMS.forEach((g) => use(`gallery[${g.id}]`, g.image));
ANCHORS.forEach((a) => use(`anchors[${a.id}]`, a.image));
for (const [file, code] of sources) {
  for (const [src] of code.matchAll(/\/images\/[\w-]+\.\w+/g)) use(file, src);
}

for (const [src, where] of used) if (!IMAGES[src]) fail(where, `图片 ${src} 没有在 images.js 登记`);
for (const [src, meta] of Object.entries(IMAGES)) {
  const result = imageSchema.safeParse(meta);
  if (!result.success) result.error.issues.forEach((i) => fail(`images[${src}]`, i.message));
  if (!existsSync(new URL(`public${src}`, root))) fail(`images[${src}]`, '文件不存在');
  if (!used.has(src)) fail(`images[${src}]`, '没有地方用到，请删除文件和登记');
}
for (const file of readdirSync(new URL('public/images/', root))) {
  if (!IMAGES[`/images/${file}`]) fail(`public/images/${file}`, '没有在 images.js 登记');
}

// 界面文字：四种语言的键必须一致，占位符也要一致，代码里用到的键必须存在
const reference = UI['zh-CN'];
const placeholders = (s) => [...String(s).matchAll(/\{\w+\}/g)].map(String).sort().join();
for (const lang of LANGS) {
  const dict = UI[lang];
  if (!dict) {
    fail('i18n', `缺少语言 ${lang}`);
    continue;
  }
  for (const key of new Set([...Object.keys(reference), ...Object.keys(dict)])) {
    if (!dict[key]?.trim()) fail(`i18n.${lang}`, `缺少 ${key}`);
    else if (!(key in reference)) fail(`i18n.${lang}`, `${key} 在 zh-CN 中不存在`);
    else if (placeholders(dict[key]) !== placeholders(reference[key])) fail(`i18n.${lang}`, `${key} 的占位符与 zh-CN 不同`);
  }
}
for (const [file, code] of sources) {
  for (const [, key] of code.matchAll(/\bt\(['"](\w+)['"]/g)) {
    if (!(key in reference)) fail(file, `用到了不存在的文字 ${key}`);
  }
}
for (const c of CATEGORY_META) if (!(c.labelKey in reference)) fail(`CATEGORY_META[${c.id}]`, `用到了不存在的文字 ${c.labelKey}`);

if (problems.length) {
  console.error(`数据检查未通过，共 ${problems.length} 个问题：\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
const dated = PLACES.filter((p) => p.verifiedAt).length;
console.log(
  `数据检查通过：${PLACES.length} 个地点、${BANKS.length} 家银行、${ITINERARIES.length} 条路线、${Object.keys(IMAGES).length} 张图、${LANGS.length} 种语言。已有核实日期的地点：${dated}/${PLACES.length}。`,
);
