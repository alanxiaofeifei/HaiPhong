// 检查 src/data/ 的全部数据：npm run validate
// 发现问题会逐条列出并以非零状态退出，GitHub Actions 会因此失败。
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { z } from 'zod';
import { ANCHORS, LODGINGS } from '../src/data/anchors.js';
import { BANKS } from '../src/data/banks.js';
import { courses, dayNames, mealNames, mealTimes, sampleMenu } from '../src/data/canteen.js';
import { ingredients } from '../src/data/ingredients.js';
import { recipes } from '../src/data/recipes.js';
import { guides, lessons } from '../src/data/lessons.js';
import { gymId, openHours } from '../src/lib/gym.js';
import { gymStops } from '../src/data/gym.js';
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

const recipeText = z.strictObject(Object.fromEntries(LANGS.map((lang) => [lang, z.string().trim().min(1)])));
const venue = PLACES.find(({ id }) => id === gymId);
if (venue?.hours !== `Mon–Sat ${openHours.map(pair => pair.join('–')).join(', ')} (Sun closed)` ||
    !venue?.googlePlaceId || !venue?.verifiedWalkMinFromDorm || !venue?.menuImage) {
  fail('健身搭子', '请同步检查场馆开放时间、地点编号、步行分钟和价目表');
}
checkList('gymStops', gymStops, z.strictObject({
  id: z.string().refine(id => placeIds.has(id) && id !== gymId),
  icon: z.enum(['bag', 'cup', 'bowl']), reason: recipeText,
}));

const recipeLink = z.url({ protocol: /^https$/, hostname: /^(www\.bilibili\.com|github\.com|www\.lxjchina\.com\.cn)$/ });
const dishIds = checkList('recipes', recipes, z.strictObject({
  id: z.string().regex(/^[a-z]+(-[a-z]+)*$/),
  name: recipeText, course: z.enum(Object.keys(courses)), minutes: z.int().positive(),
  amounts: z.partialRecord(z.enum(Object.keys(ingredients)), z.int().positive()).refine((obj) => Object.keys(obj).length > 0),
  source: z.object({ href: recipeLink, name: recipeText }).nullable(),
  lesson: z.enum(Object.keys(lessons)).optional(),
  steps: z.array(recipeText).min(2).max(4),
}).refine((item) => item.source || item.lesson, '至少提供一个参考出处'));
for (const link of [...guides, ...Object.values(lessons)]) {
  if (!recipeLink.safeParse(link.href).success || !recipeText.safeParse(link.caption).success ||
    (link.archive && (!z.iso.date().safeParse(link.archive.date).success ||
      !z.int().positive().safeParse(link.archive.views).success || !recipeLink.safeParse(link.archive.href).success))) {
    fail('食堂参考资料', link.href);
  }
}
if (mealTimes.join() !== '07:00–08:00,12:00–13:00,17:00–18:00' ||
    mealNames.length !== 3 || dayNames.length !== 2 || sampleMenu.length !== 6 ||
    sampleMenu.some((meal) => !meal.length || new Set(meal).size !== meal.length || meal.some((id) => !dishIds.has(id)))) {
  fail('食堂示范菜单', '请检查六餐、时段和对应的菜谱编号');
}
console.log(`食堂数据：${sampleMenu.length} 餐、${recipes.length} 道家常菜。`);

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
// 群聊海报只从分享说明链接，和站内图片一样校验原图及登记。
const sources = [...files, 'index.html', 'docs/POSTER.md'].map((file) => [file, readFileSync(new URL(file, root), 'utf8')]);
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
