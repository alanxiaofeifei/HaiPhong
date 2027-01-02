// 全站图片登记表。每张图只在这里写一次来源，页面上的“实拍 / 示意图”标签和图片署名都由它决定。
// kind:
//   photo         同事在现场拍的
//   stock         图库照片，不是这家店；必须写 credit（作者、许可、出处）
//   official      商家官方图；必须写 credit（授权依据和出处）
//   illustration  通用插画
export const IMAGES = {
  '/images/photo_jollibee.webp': { kind: 'photo' },
  '/images/photo_kfc.webp': { kind: 'photo' },
  '/images/photo_pizza_company.webp': { kind: 'photo' },
  '/images/photo_lanchi_mart.webp': { kind: 'photo' },
  '/images/photo_banh_mi_cover.webp': { kind: 'photo' },
  '/images/photo_banh_mi.webp': { kind: 'photo' },
  '/images/photo_gym_anh_tu.webp': { kind: 'photo' },
  '/images/photo_cantonese_menu.webp': { kind: 'photo' },
  '/images/photo_den_pho_ma.webp': { kind: 'photo' },
  '/images/photo_yageo_chilisin.webp': { kind: 'photo' },

  '/images/stock_gym.webp': {
    kind: 'stock',
    credit: {
      author: 'Scott Webb',
      license: 'CC0',
      url: 'https://commons.wikimedia.org/wiki/File:Strength_training_(Unsplash).jpg',
    },
  },
  '/images/stock_gym_equipment.webp': {
    kind: 'stock',
    credit: {
      author: 'Shixart1985',
      license: 'CC BY 2.0 (cropped)',
      url: 'https://commons.wikimedia.org/wiki/File:Design_and_equipment_in_modern_gym.jpg',
    },
  },
  '/images/stock_pool_table.webp': {
    kind: 'stock',
    credit: {
      author: 'Gina Zee',
      license: 'CC0',
      url: 'https://commons.wikimedia.org/wiki/File:Gina_Zee_2016_(Unsplash).jpg',
    },
  },
  '/images/stock_hoang_van_thu_bridge.webp': {
    kind: 'stock',
    credit: {
      author: 'HP1992',
      license: 'CC BY-SA 4.0 (cropped)',
      url: 'https://commons.wikimedia.org/wiki/File:Cau-hoang-van-thu-hai-phong.jpg',
    },
  },

  '/images/share_zh_cn.jpg': { kind: 'illustration' },
  '/images/hero_haiphong_thuynguyen.webp': { kind: 'illustration' },
  '/images/dining_michelin_spread.webp': { kind: 'illustration' },
  '/images/banking_lifestyle_guide.webp': { kind: 'illustration' },
  '/images/cat_noodles_rice.webp': { kind: 'illustration' },
  '/images/cat_viet_bbq.webp': { kind: 'illustration' },
  '/images/cat_chinese_wok.webp': { kind: 'illustration' },
  '/images/cat_cafe_vietnam.webp': { kind: 'illustration' },
  '/images/cat_market_grocery.webp': { kind: 'illustration' },
  '/images/cat_wellness_spa.webp': { kind: 'illustration' },
};
