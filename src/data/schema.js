// 数据规则。scripts/validate-data.mjs 用它检查，迁到 Astro 后内容集合直接复用。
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
  // 菜单或价目表照片，显示在详情里，不当封面
  menuImage: z.strictObject({ src: imagePath, type: z.enum(['menu', 'prices']) }).optional(),
  // 核实记录。旧数据没有，先不强制；每次更新某家店时补上
  verifiedAt: date.optional(),
  sources: z.array(httpsUrl).min(1).optional(),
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
  googlePlaceId,
  lat,
  lng,
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  shortCode: text,
  image: imagePath.optional(),
  mapsUrl: httpsUrl,
  plusCode: text,
  phone: z.string(),
  address: text,
  baseDeliveryAddress: z.string(),
  label: loc,
  shortLabel: loc,
  roleNote: loc,
  mapNote: loc,
});
