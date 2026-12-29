// 数据规则。scripts/validate-data.mjs 在生成各语言页面前检查原始数据。
// 只在检查时加载，不会进入网页代码。
import { z } from 'zod';

export const LANGS = ['zh-CN', 'zh-TW', 'vi', 'en'];

// 指南覆盖的范围：海防市区到水原，超出就是坐标写错了
const lat = z.number().min(20.8).max(21.05);
const lng = z.number().min(106.55).max(106.85);
const googlePlaceId = z.string().regex(/^ChIJ[\w-]{23}$/).nullable();

const text = z.string().trim().min(1);
const localized = (value) => z.strictObject(Object.fromEntries(LANGS.map((l) => [l, value])));
const loc = localized(text);
const textOrLoc = z.union([text, loc]);
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, '只能用小写字母、数字和连字符');
const imagePath = z.string().regex(/^\/images\/[a-z0-9_]+\.webp$/);
const date = z.iso.date();
const httpsUrl = z.url({ protocol: /^https$/ });

export const imageSchema = z
  .strictObject({
    kind: z.enum(['photo', 'stock', 'official', 'illustration']),
    credit: z.strictObject({ author: text, license: text, url: httpsUrl }).optional(),
  })
  .refine((v) => !['stock', 'official'].includes(v.kind) || v.credit, {
    message: '图库图和官方图必须写 credit（作者、许可、出处）',
  });

export const placeSchema = z.strictObject({
  id,
  atAnchor: id.optional(),
  googlePlaceId,
  name: text,
  category: z.enum(['dining', 'chinese_intl', 'cafe', 'grocery_mall', 'bank', 'leisure_health']),
  zone: z.enum(['walk10', 'walk30', 'haophuc_vsip', 'excursion']),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  rating: z.number().min(1).max(5).nullable(),
  reviews: z.number().int().nonnegative().nullable(),
  lat,
  lng,
  verifiedWalkMinFromDorm: z.number().positive().optional(),
  driveMinFromDorm: z.number().positive().optional(),
  address: text,
  hours: text,
  phone: z.string(),
  priceRangeVnd: textOrLoc,
  payment: z.array(text),
  moods: z.array(text),
  displayName: loc,
  summary: loc,
  mustTry: loc,
  inspectorNote: loc,
  tags: localized(z.array(text).min(1)),
  image: imagePath,
  // 封面以外的本店照片。放大时按数组顺序查看，不在列表中加载。
  photos: z.array(z.strictObject({ src: imagePath, alt: loc })).min(1).optional(),
  // 菜单或价目表照片，显示在详情里，不当封面
  menuImage: z.strictObject({ src: imagePath, type: z.enum(['menu', 'prices']) }).optional(),
  // 核实记录。旧数据没有，先不强制；每次更新某家店时补上
  verifiedAt: date.optional(),
  sources: z.array(httpsUrl).min(1).optional(),
}).refine((p) => !p.photos || (p.verifiedAt && p.sources), {
  message: '补充店铺照片时必须填写 verifiedAt 和 sources',
}).refine((p) => {
  const images = [p.image, ...(p.photos ?? []).map((item) => item.src)];
  if (p.menuImage) images.push(p.menuImage.src);
  return new Set(images).size === images.length;
}, {
  message: '封面、补充照片、菜单或价目表不能重复',
});

// 外部内容需有明确的转载或摘要许可。只有外链时不存放第三方原文。
const sourceFields = {
  publishedAt: date,
  url: httpsUrl,
  items: z.array(loc).min(1).max(3),
};
export const reviewSchema = z.strictObject({
  id,
  verifiedAt: date,
  sources: z.array(z.union([
    z.strictObject({ ...sourceFields, kind: z.literal('photo') }),
    z.strictObject({
      ...sourceFields,
      kind: z.enum(['summary', 'translation']),
      platform: text,
      permission: text,
    }),
  ])).min(1).max(3),
}).refine((r) => r.sources.every((s) => s.publishedAt <= r.verifiedAt), {
  message: '短评来源的发布日期晚于核实日期',
}).refine((r) => r.sources.flatMap((s) => s.items).length <= 3, {
  message: '每个地点最多三条短评',
});

const cardTerms = z.strictObject({
  fee: loc,
  limit: text,
  verdictTier: text,
  verdict: loc,
});

export const bankSchema = z.strictObject({
  id,
  name: text,
  branch: text,
  walkLabel: loc,
  lang: textOrLoc,
  mapsUrl: httpsUrl,
  placeId: id.nullable(),
  unionpay: cardTerms,
  visa: cardTerms,
  verifiedAt: date.optional(),
  sources: z.array(httpsUrl).min(1).optional(),
});

export const itinerarySchema = z.strictObject({
  id,
  mode: loc,
  duration: text,
  title: loc,
  desc: loc,
  stops: z.array(z.strictObject({ placeId: id, note: loc })).min(1),
});

export const gallerySchema = z.strictObject({
  id,
  image: imagePath,
  placeId: id.nullable(),
  anchorId: id.optional(),
  badge: loc,
  title: loc,
  caption: loc,
});

export const anchorSchema = z.strictObject({
  id,
  nearby: z.array(z.strictObject({ placeId: id, title: loc })).min(1).optional(),
  googlePlaceId,
  landmark: z.strictObject({
    name: text,
    googlePlaceId: googlePlaceId.unwrap(),
    url: z.url({ protocol: /^https$/, hostname: /^maps\.app\.goo\.gl$/ }),
    areaSource: httpsUrl,
    verifiedAt: date,
  }).optional(),
  lat,
  lng,
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  shortCode: text,
  image: imagePath.optional(),
  plusCode: text,
  phone: z.string(),
  address: text,
  baseDeliveryAddress: z.string(),
  label: loc,
  shortLabel: loc,
  roleNote: loc,
  mapNote: loc,
}).refine((a) => !a.landmark || a.googlePlaceId === null, {
  message: '使用相邻地标时须将住宿点本身的编号设为 null',
});
