import { ANCHOR_BY_ID } from './anchors.js';

export const CATEGORY_META = [
  {
    "id": "all",
    "labelKey": "catAll",
    "color": "#34614c"
  },
  {
    "id": "dining",
    "labelKey": "catDining",
    "color": "#34614c"
  },
  {
    "id": "chinese_intl",
    "labelKey": "catChinese",
    "color": "#68547d"
  },
  {
    "id": "cafe",
    "labelKey": "catCafe",
    "color": "#096778"
  },
  {
    "id": "grocery_mall",
    "labelKey": "catGrocery",
    "color": "#344875"
  },
  {
    "id": "bank",
    "labelKey": "catBank",
    "color": "#596632"
  },
  {
    "id": "leisure_health",
    "labelKey": "catLeisure",
    "color": "#4c6268"
  }
];

export const PLACES = [
  {
    "id": "com-nieu-dong-cau",
    "googlePlaceId": "ChIJBz6ExpZ7SjERKW5yec-zFQc",
    "name": "Cơm niêu Đồng Cau",
    "category": "dining",
    "zone": "walk10",
    "tier": 3,
    "rating": 4.3,
    "reviews": 350,
    "lat": 20.9181018,
    "lng": 106.6798155,
    "verifiedWalkMinFromDorm": 5,
    "address": "67 Đồng Cau, Thường Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "10:00–22:00",
    "phone": "0971 862 888",
    "priceRangeVnd": "120k–220k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "viet"
    ],
    "displayName": {
      "zh-CN": "同沟砂锅饭 · Cơm niêu Đồng Cau",
      "zh-TW": "同溝砂鍋飯 · Cơm niêu Đồng Cau",
      "vi": "Cơm niêu Đồng Cau",
      "en": "Cơm niêu Đồng Cau"
    },
    "summary": {
      "zh-CN": "Núi Đèo 商圈口碑最稳的越式砂锅饭，锅巴香脆、家常菜分量实在，适合一人简餐或同事小聚。",
      "zh-TW": "Núi Đèo 商圈評價最穩的越式砂鍋飯，鍋巴酥脆、家常菜份量夠，一人用餐或同事小聚都適合。",
      "vi": "Quán cơm niêu nổi tiếng nhất khu Núi Đèo, cơm cháy giòn rụm, món Việt đậm vị, rất hợp ăn tối cuối tuần.",
      "en": "The flagship claypot rice house in Núi Đèo—crisp scorched rice, homestyle dishes, and ideal for solo dinners or small groups."
    },
    "mustTry": {
      "zh-CN": "砂锅红烧肉、鱼露脆炸豆腐、酸汤鱼煲",
      "zh-TW": "砂鍋控肉、魚露炸豆腐、酸辣魚湯煲",
      "vi": "Cơm niêu, thịt kho tàu, đậu phụ rán mắm hành, canh chua cá",
      "en": "Claypot rice, braised pork, crispy tofu with scallion sauce, sour fish soup"
    },
    "inspectorNote": {
      "zh-CN": "离宿舍步行 5 分钟即达（Google 350+ 条高基数评价）。周末晚餐建议 18:00 前到，菜品上得快且无需等位。",
      "zh-TW": "距宿舍步行 5 分鐘（350+ 則高評價）。週末晚餐建議 18:00 前抵達，出餐快且不用候位。",
      "vi": "Cách KTX chỉ 5 phút đi bộ. Cuối tuần nên đi trước 18:00 để khỏi chờ bàn.",
      "en": "5 min walk from dorm with 350+ reviews. Arrive before 6 PM on weekends to avoid peak wait times."
    },
    "tags": {
      "zh-CN": [
        "砂锅饭",
        "离宿舍超近",
        "越南家常"
      ],
      "zh-TW": [
        "砂鍋飯",
        "離宿舍近",
        "越南家常菜"
      ],
      "vi": [
        "Cơm niêu",
        "Gần KTX",
        "Món gia đình"
      ],
      "en": [
        "Claypot Rice",
        "5-Min Walk",
        "Homestyle"
      ]
    },
    "image": "/images/cat_noodles_rice.webp"
  },
  {
    "id": "banh-mi-sai-gon",
    "googlePlaceId": "ChIJ7UymhDh7SjERcTvDSIAAGN0",
    "name": "Bánh Mì Sài Gòn (28 Bạch Đằng)",
    "category": "dining",
    "zone": "walk10",
    "tier": 2,
    "rating": 5,
    "reviews": 2,
    "lat": 20.9192867,
    "lng": 106.67654,
    "verifiedWalkMinFromDorm": 3,
    "address": "28 Bạch Đằng, Phường Thủy Nguyên, Hải Phòng",
    "hours": "05:30–01:00",
    "phone": "0877 544 654",
    "priceRangeVnd": "20k–40k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "viet"
    ],
    "image": "/images/photo_banh_mi_cover.webp",
    "menuImage": {
      "src": "/images/photo_banh_mi.webp",
      "type": "menu"
    },
    "displayName": {
      "zh-CN": "西贡法棍 · Bánh Mì Sài Gòn（夜宵）",
      "zh-TW": "西貢法國麵包 · Bánh Mì Sài Gòn",
      "vi": "Bánh Mì Sài Gòn (28 Bạch Đằng)",
      "en": "Bánh Mì Sài Gòn (Late-Night Cart)"
    },
    "summary": {
      "zh-CN": "距俊鲜宿舍 170 m 的现烤法棍与汉堡摊，清晨 05:30 开到凌晨 01:00，性价比爆表。",
      "zh-TW": "距俊鮮宿舍僅 170 m 的現烤法國麵包攤，05:30 賣到凌晨 01:00，早餐與宵夜救星。",
      "vi": "Xe bánh mì nóng giòn mở từ sáng sớm tới 1 giờ đêm, chỉ cách Tuân Tươi 3 phút.",
      "en": "Crisp made-to-order baguettes & burgers 170 m away—open from 5:30 AM until 1:00 AM."
    },
    "mustTry": {
      "zh-CN": "招牌综合法棍 (30–40k)、烤肉加蛋 (25k)、鱼饼法棍",
      "zh-TW": "招牌綜合夾料 (30–40k)、烤肉加蛋 (25k)、熱烤魚餅麵包",
      "vi": "Bánh mì đặc biệt (30–40k), pate chả trứng (25k), chả cá nóng",
      "en": "Special mixed bánh mì (30–40k), pâté & egg (25k), hot fishcake"
    },
    "inspectorNote": {
      "zh-CN": "实拍菜单价格透明，可加笑脸牛芝士，买早餐或深夜加班饿了步行 3 分钟即可搞定。",
      "zh-TW": "實拍菜單價格透明，早上買去上班或半夜嘴饞散步 3 分鐘就有。",
      "vi": "Menu niêm yết rõ giá ngay mặt xe; có nhận đặt số lượng lớn.",
      "en": "Transparent menu printed right on the cart; accepts bulk group orders by phone."
    },
    "tags": {
      "zh-CN": [
        "步行 3 分",
        "营业至 01:00",
        "平价小吃"
      ],
      "zh-TW": [
        "步行3分",
        "開到01:00",
        "銅板小吃"
      ],
      "vi": [
        "3 phút",
        "Tới 01:00",
        "20k–40k"
      ],
      "en": [
        "3-Min Walk",
        "Open to 1 AM",
        "Budget"
      ]
    }
  },
  {
    "id": "madame-thu",
    "googlePlaceId": "ChIJla4vktN7SjERfCI-jhBDJZY",
    "name": "Madame Thu - Buffet Lẩu & Nướng",
    "category": "dining",
    "zone": "walk10",
    "tier": 2,
    "rating": 4.8,
    "reviews": 35,
    "lat": 20.9190205,
    "lng": 106.6760282,
    "verifiedWalkMinFromDorm": 3,
    "address": "6 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "11:00–23:00",
    "phone": "0936 594 595",
    "priceRangeVnd": "200k–350k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "bbq"
    ],
    "displayName": {
      "zh-CN": "Madame Thu 火锅烧烤自助",
      "zh-TW": "Madame Thu 火鍋燒肉吃到飽",
      "vi": "Madame Thu - Buffet Lẩu & Nướng",
      "en": "Madame Thu Hotpot & BBQ Buffet"
    },
    "summary": {
      "zh-CN": "紧挨宿舍旁 3 分钟的火锅烤肉自助，营业到深夜 23:00，周末不想跑远解馋首选。",
      "zh-TW": "離宿舍只要 3 分鐘的火鍋燒肉吃到飽，營業到晚上 23:00，週末懶得走遠的最佳選擇。",
      "vi": "Quán buffet lẩu nướng sát KTX (chỉ 3 phút đi bộ), mở cửa tới 23:00, rất tiện khi muốn ăn khuya.",
      "en": "Steps from the dorm (3-min walk), serving hotpot and BBQ buffet until 11 PM—great for cozy weekend nights."
    },
    "mustTry": {
      "zh-CN": "酸辣泰式锅底、腌制牛五花、海鲜拼盘",
      "zh-TW": "泰式酸辣鍋底、醃製牛五花、海鮮拼盤",
      "vi": "Lẩu Thái chua cay, ba chỉ bò ướp, hải sản nướng",
      "en": "Tom Yum hotpot base, marinated beef belly, grilled seafood tray"
    },
    "inspectorNote": {
      "zh-CN": "4.8★ 新锐高分店，距离是最大杀器。单人建议提前致电确认是否开单人锅或选双人以上前往。",
      "zh-TW": "4.8★ 高分好評，距離近是最大優勢。若一人前往建議先確認能否開個人鍋，找同事一起去最划算。",
      "vi": "Điểm đánh giá rất cao (4.8★). Nếu đi 1 người nên hỏi trước về suất lẩu đơn.",
      "en": "Strong 4.8★ rating and unbeatable proximity. Solo diners should confirm single-pot availability first."
    },
    "tags": {
      "zh-CN": [
        "火锅自助",
        "夜宵 23:00",
        "3 分钟可达"
      ],
      "zh-TW": [
        "火鍋吃到飽",
        "宵夜到23:00",
        "3 分鐘"
      ],
      "vi": [
        "Buffet",
        "Mở muộn 23:00",
        "Sát KTX"
      ],
      "en": [
        "Buffet",
        "Late Night",
        "3-Min Walk"
      ]
    },
    "image": "/images/cat_viet_bbq.webp"
  },
  {
    "id": "khoi-bep",
    "googlePlaceId": "ChIJyZdWXZx7SjERqAJdLr777U0",
    "name": "Khói Bếp",
    "category": "dining",
    "zone": "walk10",
    "tier": 2,
    "rating": 4.1,
    "reviews": 140,
    "lat": 20.9199804,
    "lng": 106.680141,
    "verifiedWalkMinFromDorm": 5,
    "address": "76 Trần Hưng Đạo, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "05:30–22:00",
    "phone": "0768 393 222",
    "priceRangeVnd": "60k–160k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "viet",
      "bbq"
    ],
    "displayName": {
      "zh-CN": "Khói Bếp 烟火厨房（全日越餐）",
      "zh-TW": "Khói Bếp 越式家常廚房（全日供餐）",
      "vi": "Khói Bếp (76 Trần Hưng Đạo)",
      "en": "Khói Bếp All-Day Kitchen"
    },
    "summary": {
      "zh-CN": "清晨 05:30 就开门直到晚上 22:00，周末早饭粉面到晚餐聚会全天候都能兜底。",
      "zh-TW": "清晨 05:30 營業到晚上 22:00，從週末早餐河粉到晚餐小聚全時段都能解決。",
      "vi": "Phục vụ xuyên suốt từ 05:30 sáng đến 22:00 tối, hợp ăn sáng lẫn ăn tối nhẹ nhàng quanh Trần Hưng Đạo.",
      "en": "Dependable all-day kitchen open 5:30 AM to 10 PM—covers early weekend breakfast noodles through casual dinners."
    },
    "mustTry": {
      "zh-CN": "早晨越南米线、炭烤鸡肉饭、铁板牛肉",
      "zh-TW": "晨間越式米線、炭烤雞腿飯、鐵板牛肉",
      "vi": "Bún sáng, cơm gà nướng, bò né chảo gang",
      "en": "Morning noodle bowls, grilled chicken rice, sizzling beef plate"
    },
    "inspectorNote": {
      "zh-CN": "当地人气老店，早晚客流都很稳定，价格亲民，适合不想纠结的时候直接走去吃。",
      "zh-TW": "在地人氣常備店，價格實在、翻桌快，不想煩惱要吃什麼時直接走來最省事。",
      "vi": "Quán quen dân địa phương, giá hợp lý, khung giờ mở cửa siêu dài.",
      "en": "Local staple with steady foot traffic and honest prices whenever you want an easy backup."
    },
    "tags": {
      "zh-CN": [
        "全天候",
        "早餐可达",
        "平价"
      ],
      "zh-TW": [
        "全時段",
        "有賣早餐",
        "平價"
      ],
      "vi": [
        "Cả ngày",
        "Ăn sáng",
        "Bình dân"
      ],
      "en": [
        "All-Day",
        "Breakfast",
        "Budget"
      ]
    },
    "image": "/images/dining_michelin_spread.webp"
  },
  {
    "id": "lao-tru-bbq",
    "googlePlaceId": "ChIJbypHXCd7SjERbwJNW8yUd28",
    "name": "Lão Trư BBQ Buffet Hải Sản",
    "category": "dining",
    "zone": "walk30",
    "tier": 3,
    "rating": 4.6,
    "reviews": 340,
    "lat": 20.9175357,
    "lng": 106.6697939,
    "verifiedWalkMinFromDorm": 16,
    "address": "Lô 19 N2 KĐT mới Gò Gai (WM99+2W), Thủy Nguyên, Hải Phòng",
    "hours": "10:30–14:30, 16:30–22:00",
    "phone": "0987 414 004",
    "priceRangeVnd": "220k–380k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "bbq"
    ],
    "displayName": {
      "zh-CN": "老猪海鲜烧烤自助 · Lão Trư BBQ",
      "zh-TW": "老豬海鮮燒肉吃到飽 · Lão Trư BBQ",
      "vi": "Lão Trư BBQ Buffet Hải Sản",
      "en": "Lão Trư Seafood BBQ Buffet"
    },
    "summary": {
      "zh-CN": "Gò Gai 新区口碑炸裂的海鲜烤肉自助，评价超 340 条仍保持 4.6★，聚餐首选。",
      "zh-TW": "Gò Gai 新區口碑最好的海鮮燒肉吃到飽，340+ 則評論仍維持 4.6★，聚餐首選。",
      "vi": "Quán buffet nướng hải sản được đánh giá cao nhất khu Gò Gai (4.6★ / 340+ đánh giá), không gian rộng.",
      "en": "Hailed as Gò Gai’s top seafood BBQ buffet (4.6★ across 340+ reviews). Spacious and ideal for weekend feasts."
    },
    "mustTry": {
      "zh-CN": "芝士烤生蚝、鲜虾、炭烤五花肉",
      "zh-TW": "起司烤生蠔、現烤大蝦、炭烤五花肉",
      "vi": "Hàu nướng phô mai, tôm nướng, ba chỉ nướng than",
      "en": "Cheese-baked oysters, grilled prawns, charcoal pork belly"
    },
    "inspectorNote": {
      "zh-CN": "注意午间 14:30–16:30 闭餐休息！周末晚上务必早点到或提前电话订位。",
      "zh-TW": "注意下午 14:30–16:30 中場休息！週末晚餐建議提早到或先打電話訂位。",
      "vi": "Lưu ý quán nghỉ trưa 14:30–16:30; cuối tuần nên đặt bàn trước.",
      "en": "Midday break between 2:30 PM and 4:30 PM. Call ahead for weekend dinner tables."
    },
    "tags": {
      "zh-CN": [
        "海鲜烧烤",
        "340+评价",
        "聚餐首选"
      ],
      "zh-TW": [
        "海鮮燒肉",
        "340+評論",
        "聚餐首選"
      ],
      "vi": [
        "Hải sản",
        "Nướng BBQ",
        "Đông khách"
      ],
      "en": [
        "Seafood BBQ",
        "Top Rated",
        "Groups"
      ]
    },
    "image": "/images/cat_viet_bbq.webp"
  },
  {
    "id": "tiem-nuong-thong-dong",
    "googlePlaceId": "ChIJDd8YrSV7SjERUQQarJSXdXg",
    "name": "Tiệm nướng Thong Dong",
    "category": "dining",
    "zone": "walk30",
    "tier": 2,
    "rating": 4.6,
    "reviews": 121,
    "lat": 20.9118765,
    "lng": 106.6747298,
    "verifiedWalkMinFromDorm": 15,
    "address": "WM6F+VW2, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "16:00–22:00",
    "phone": "0936 883 815",
    "priceRangeVnd": "180k–300k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "bbq"
    ],
    "displayName": {
      "zh-CN": "悠哉烧烤庭院 · Thong Dong",
      "zh-TW": "悠哉庭院燒烤 · Thong Dong",
      "vi": "Tiệm nướng Thong Dong",
      "en": "Thong Dong Garden Grill"
    },
    "summary": {
      "zh-CN": "水原年轻人口碑很高的户外炭火烧烤，环境松弛出片，晚风吹着吃肉很舒服。",
      "zh-TW": "水原年輕人很愛的戶外炭火燒烤，氛圍放鬆好拍照，傍晚吹風吃烤肉很舒服。",
      "vi": "Quán nướng sân vườn chill kiểu Đà Lạt rất được giới trẻ Thủy Nguyên yêu thích.",
      "en": "Relaxed Đà Lạt–style outdoor grill favored by local young crowds—breezy atmosphere after sunset."
    },
    "mustTry": {
      "zh-CN": "秘制牛排、烤鸡翅、蔬菜拼盘",
      "zh-TW": "醃製牛排、炭烤雞翅、蔬菜烤盤",
      "vi": "Bò tảng nướng, cánh gà nướng, nấm cuốn thịt",
      "en": "Charcoal beef steak, grilled wings, enoki beef rolls"
    },
    "inspectorNote": {
      "zh-CN": "主打晚餐场（至 22:00），雨天建议先打电话确认棚区是否有位。",
      "zh-TW": "主攻晚餐時段（到 22:00），下雨天建議先致電確認遮雨棚座位。",
      "vi": "Không gian mở, trời mưa nên gọi trước kiểm tra bàn mái che.",
      "en": "Open-air courtyard setup—call ahead on rainy evenings to confirm covered seating."
    },
    "tags": {
      "zh-CN": [
        "庭院氛围",
        "炭火烧烤",
        "年轻向"
      ],
      "zh-TW": [
        "戶外庭院",
        "炭火燒烤",
        "氛圍感"
      ],
      "vi": [
        "Sân vườn",
        "Đồ nướng",
        "Chill"
      ],
      "en": [
        "Outdoor",
        "Grill",
        "Breezy"
      ]
    },
    "image": "/images/cat_viet_bbq.webp"
  },
  {
    "id": "cang-tin-quan-doi",
    "googlePlaceId": "ChIJf7N69YJ7SjERXlZcqmQB8G8",
    "name": "Căng Tin Quân Đội",
    "category": "dining",
    "zone": "walk30",
    "tier": 1,
    "rating": 4,
    "reviews": 242,
    "lat": 20.9177891,
    "lng": 106.6690604,
    "verifiedWalkMinFromDorm": 15,
    "address": "2 Đường 25/10, KĐT mới Gò Gai, Thủy Nguyên, Hải Phòng",
    "hours": "09:00–22:30",
    "phone": "0378 112 370",
    "priceRangeVnd": "130k–260k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "viet",
      "bbq"
    ],
    "displayName": {
      "zh-CN": "军队食堂主题餐厅 · Căng Tin Quân Đội",
      "zh-TW": "軍隊食堂主題餐廳 · Căng Tin Quân Đội",
      "vi": "Căng Tin Quân Đội (Gò Gai)",
      "en": "Căng Tin Quân Đội (Gò Gai)"
    },
    "summary": {
      "zh-CN": "怀旧军旅风装修的本地聚餐大馆子，菜系齐全、上菜利落，适合想体验热闹越南氛围。",
      "zh-TW": "復古軍旅風裝潢的在地熱炒大館子，菜色多元、出餐快，適合體驗道地越南熱鬧氛圍。",
      "vi": "Phong cách hoài cổ độc đáo tại đường 25/10, hợp nhậu lai rai và đi nhóm đông.",
      "en": "Retro military-canteen theme along 25/10 Street—lively local vibe with a wide shareable Vietnamese menu."
    },
    "mustTry": {
      "zh-CN": "铁板鹿肉/牛肉、脆皮五花、本地生啤",
      "zh-TW": "鐵板炒肉、脆皮五花肉、在地生啤酒",
      "vi": "Bò xào lúc lắc, ba chỉ quay giòn, bia hơi",
      "en": "Shaking beef, crispy pork belly, local draft beer"
    },
    "inspectorNote": {
      "zh-CN": "偏热闹喧哗的大排档升级版，追求安静勿选；但就在老猪烤肉旁边，可作为备选。",
      "zh-TW": "氣氛偏熱鬧吵雜，想安靜吃飯請跳過；就在老豬燒肉旁，客滿時很好替補。",
      "vi": "Không khí khá sôi nổi, nằm sát Lão Trư BBQ nên tiện làm lựa chọn thay thế.",
      "en": "Can get loud on Saturday nights—great backup right next door to Lão Trư BBQ."
    },
    "tags": {
      "zh-CN": [
        "复古装修",
        "热闹大馆",
        "Gò Gai"
      ],
      "zh-TW": [
        "復古風格",
        "熱炒聚餐",
        "Gò Gai"
      ],
      "vi": [
        "Quán nhậu",
        "Hoài cổ",
        "Đường 25/10"
      ],
      "en": [
        "Theme Dining",
        "Lively",
        "Groups"
      ]
    },
    "image": "/images/dining_michelin_spread.webp"
  },
  {
    "id": "quan-tre",
    "googlePlaceId": "ChIJFwYnCZ17SjERr9ilugHLVBQ",
    "name": "Nhà Hàng Quán Trễ",
    "category": "dining",
    "zone": "walk30",
    "tier": 1,
    "rating": 4,
    "reviews": 125,
    "lat": 20.9141906,
    "lng": 106.6792638,
    "verifiedWalkMinFromDorm": 11,
    "address": "WM7H+MPC, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "08:00–22:00",
    "phone": "0919 585 588",
    "priceRangeVnd": "120k–220k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "viet"
    ],
    "displayName": {
      "zh-CN": "Quán Trễ 越式家常菜馆",
      "zh-TW": "Quán Trễ 越式合菜餐館",
      "vi": "Nhà Hàng Quán Trễ",
      "en": "Quán Trễ Restaurant"
    },
    "summary": {
      "zh-CN": "宿舍往南步行 11 分钟的传统越菜馆，中午和晚餐均可承接小组点菜，分量足。",
      "zh-TW": "宿舍往南步行 11 分鐘的傳統越菜館，午晚餐都能輕鬆點合菜，份量十足。",
      "vi": "Nhà hàng món Việt lâu năm dọc hướng về phía Nam Núi Đèo, hợp gọi mâm cơm gia đình.",
      "en": "Reliable old-school Vietnamese restaurant 11 min south of the dorm—good portions for sit-down meals."
    },
    "mustTry": {
      "zh-CN": "蒜炒空心菜、炸春卷、河内风味煲鱼",
      "zh-TW": "蒜炒空心菜、越式炸春捲、紅燒燉魚",
      "vi": "Rau muống xào tỏi, nem rán Hải Phòng, cá kho",
      "en": "Garlic morning glory, Hải Phòng spring rolls, braised fish"
    },
    "inspectorNote": {
      "zh-CN": "门面朴实、价格合理，点菜前可先看越语菜单图片或用翻译软件核对海鲜时价。",
      "zh-TW": "門面樸實但價格實在，點海鮮前建議先確認時價再下單。",
      "vi": "Giá khá dễ chịu; nếu gọi hải sản nên hỏi giá theo cân trước khi làm.",
      "en": "No-frills classic. Always confirm per-kg pricing when ordering market seafood dishes."
    },
    "tags": {
      "zh-CN": [
        "合菜馆",
        "11 分钟走",
        "平实"
      ],
      "zh-TW": [
        "合菜餐館",
        "步行11分",
        "實在"
      ],
      "vi": [
        "Cơm Việt",
        "Truyền thống",
        "Nhóm nhỏ"
      ],
      "en": [
        "Family Style",
        "11-Min Walk",
        "Classic"
      ]
    },
    "image": "/images/dining_michelin_spread.webp"
  },
  {
    "id": "bun-ca-cay-thang-bom",
    "googlePlaceId": "ChIJw6m0Lt97SjERdc9fl9f8n_4",
    "name": "Bún Cá Cay Thằng Bờm",
    "category": "dining",
    "zone": "walk30",
    "tier": 2,
    "rating": 4.1,
    "reviews": 65,
    "lat": 20.9077054,
    "lng": 106.6793435,
    "verifiedWalkMinFromDorm": 22,
    "address": "WM5H+3P, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "05:00–21:00",
    "phone": "0966 990 999",
    "priceRangeVnd": "35k–60k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "viet"
    ],
    "displayName": {
      "zh-CN": "海防招牌辣鱼粉 · Thằng Bờm",
      "zh-TW": "海防招牌辣魚米線 · Thằng Bờm",
      "vi": "Bún Cá Cay Thằng Bờm",
      "en": "Bún Cá Cay Thằng Bờm"
    },
    "summary": {
      "zh-CN": "来海防必吃的灵魂小吃！炸鱼块配酸辣汤底、鱼饼与蒜醋，性价比超高。",
      "zh-TW": "來海防必吃的靈魂小吃！酥炸魚塊搭酸辣湯頭、魚餅與蒜醋，CP 值超高。",
      "vi": "Đặc sản trứ danh Hải Phòng: cá rán giòn, chả cá, dọc mùng chua cay ăn sáng hay tối đều ngon.",
      "en": "Hải Phòng’s signature dish: crispy fried fish, fishcake, taro stem, and tangy spicy broth for around $2."
    },
    "mustTry": {
      "zh-CN": "全家福辣鱼粉（加双份鱼饼）、自制辣椒酱",
      "zh-TW": "綜合辣魚米線（加魚餅）、在地辣醬配蒜醋",
      "vi": "Bún cá cay đầy đủ, thêm quẩy & tương ớt Hải Phòng",
      "en": "Full mixed spicy fish noodle bowl with fried dough sticks (quẩy)"
    },
    "inspectorNote": {
      "zh-CN": "谷歌实测步行 22 分钟（1.6 km）。注意海防本地辣酱很猛，建议先放半勺试口；备好零钱现金结账更快。",
      "zh-TW": "實測步行 22 分鐘（1.6 km）。海防辣椒醬後勁強，先加半匙試試；帶小鈔現金結帳最快。",
      "vi": "Đi bộ ~22 phút (1,6 km). Tương ớt rất cay nên cho ít một, nên có tiền lẻ.",
      "en": "Verified 22-min walk (1.6 km). Hải Phòng chili paste packs a punch—add lightly. Small cash bills speed up checkout."
    },
    "tags": {
      "zh-CN": [
        "海防必吃",
        "平价小吃",
        "早晚餐"
      ],
      "zh-TW": [
        "海防必吃",
        "銅板小吃",
        "免小費"
      ],
      "vi": [
        "Đặc sản HP",
        "Bình dân",
        "Cay ngon"
      ],
      "en": [
        "Local Icon",
        "Under $3",
        "Spicy Soup"
      ]
    },
    "image": "/images/cat_noodles_rice.webp"
  },
  {
    "id": "pho-pham",
    "googlePlaceId": "ChIJS7V5XgB7SjERNA2uC_lNqYg",
    "name": "Phở Phạm",
    "category": "dining",
    "zone": "walk30",
    "tier": 1,
    "rating": 4.8,
    "reviews": 5,
    "lat": 20.9150296,
    "lng": 106.6743968,
    "verifiedWalkMinFromDorm": 11,
    "address": "50 ĐT359, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "Mon–Sat 06:00–09:30 (Sun closed)",
    "phone": "0904 877 886",
    "priceRangeVnd": "40k–60k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "viet"
    ],
    "displayName": {
      "zh-CN": "Phở Phạm 清汤牛肉河粉（早市）",
      "zh-TW": "Phở Phạm 清燉牛肉河粉（早市限定）",
      "vi": "Phở Phạm (50 ĐT359)",
      "en": "Phở Phạm (Morning Only)"
    },
    "summary": {
      "zh-CN": "只卖早晨 3.5 小时的社区河粉铺，汤头清爽。若周日睡懒觉可改去附近的 24h Phở Bò Minh Chuân。",
      "zh-TW": "只賣早上 3.5 小時的社區河粉攤，湯頭清甜。週日若睡太晚可改去 24 小時營業的 Phở Bò Minh Chuân。",
      "vi": "Quán phở sáng sạch sẽ trên trục ĐT359. Chủ nhật nghỉ — cần phở khuya/CN ghé Phở Bò Minh Chuân (24h).",
      "en": "Clean morning-only neighborhood phở spot. Closed Sundays—backup is 24h Phở Bò Minh Chuân (4.0★, 20.9229, 106.6848)."
    },
    "mustTry": {
      "zh-CN": "生熟牛肉河粉（Tái Chín）、油条",
      "zh-TW": "半生熟牛肉河粉（Tái Chín）配油條",
      "vi": "Phở bò tái chín + quẩy nóng",
      "en": "Rare & well-done beef phở (tái chín) with fried crullers"
    },
    "inspectorNote": {
      "zh-CN": "周日不营业、09:30 收摊！备选：Phở Bò Nam Định Xuân Phóng (4.5★/18，往东 1.3 km)。",
      "zh-TW": "週日公休、09:30 打烊！備選：Phở Bò Nam Định Xuân Phóng (4.5★/18，往東 1.3 km)。",
      "vi": "Nghỉ Chủ nhật và đóng lúc 09:30 sáng. Dự phòng: Phở Bò Nam Định Xuân Phóng (4.5★).",
      "en": "Strict 6:00–9:30 AM Mon–Sat window. Backup: Phở Bò Nam Định Xuân Phóng (4.5★/18)."
    },
    "tags": {
      "zh-CN": [
        "仅早市",
        "周日休",
        "河粉"
      ],
      "zh-TW": [
        "早市限定",
        "週日公休",
        "牛肉河粉"
      ],
      "vi": [
        "Phở sáng",
        "Nghỉ CN",
        "ĐT359"
      ],
      "en": [
        "Breakfast Only",
        "No Sunday",
        "Phở"
      ]
    },
    "image": "/images/cat_noodles_rice.webp"
  },
  {
    "id": "phu-thanh-chinese",
    "googlePlaceId": "ChIJB4yMgDB7SjERimulN21mOKU",
    "name": "Nhà Hàng Phú Thành (富诚饭店)",
    "category": "chinese_intl",
    "zone": "walk10",
    "tier": 2,
    "rating": 4.2,
    "reviews": 11,
    "lat": 20.9189406,
    "lng": 106.6800806,
    "verifiedWalkMinFromDorm": 7,
    "address": "108 Trần Hưng Đạo, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "10:30–22:00",
    "phone": "+84 387 167 768",
    "priceRangeVnd": "150k–300k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "chinese"
    ],
    "displayName": {
      "zh-CN": "富诚饭店（步行 7 分钟）",
      "zh-TW": "富誠飯店（步行 7 分鐘）",
      "vi": "Nhà Hàng Phú Thành (Món Trung)",
      "en": "Phú Thành Chinese Restaurant (富诚)"
    },
    "summary": {
      "zh-CN": "离俊鲜宿舍很近的正经中餐馆，就在陈兴道街 108 号，不想吃鱼露和香菜时的救命稻草。",
      "zh-TW": "離俊鮮宿舍最近的中式餐館，就在 Trần Hưng Đạo 108 號，想念熟悉醬油味時的救星。",
      "vi": "Quán cơm Trung Hoa gần KTX nhất ngay trên phố Trần Hưng Đạo, hợp khẩu vị người Hoa/Đài.",
      "en": "The closest Chinese kitchen to your dorm (5-min walk on Trần Hưng Đạo)—handy when you crave familiar soy & ginger flavors."
    },
    "mustTry": {
      "zh-CN": "家常炒菜、麻婆豆腐、热汤面",
      "zh-TW": "家常熱炒、麻婆豆腐、現煮湯麵",
      "vi": "Các món xào Trung Hoa, đậu phụ Tứ Xuyên, mì nước",
      "en": "Stir-fried homestyle dishes, mapo tofu, warm noodle soups"
    },
    "inspectorNote": {
      "zh-CN": "距俊鲜宿舍实测 500 m / 步行 7 分钟，评价基数偏小（11 条）；想吃重口川菜可往南走去园区西门。",
      "zh-TW": "距俊鮮宿舍實測 500 m / 步行 7 分鐘，評論數偏少（11 則）；想吃重口川菜可往南走去園區西門。",
      "vi": "Cách Tuân Tươi 500 m / 7 phút đi bộ. Muốn quán điểm cao hơn (4.8★) ghé cụm cổng Tây KCN.",
      "en": "Verified 500 m / 7-min walk from Tuân Tươi; head south to the West Gate strip for spicy Sichuan fare."
    },
    "tags": {
      "zh-CN": [
        "最近中餐",
        "步行 7 分",
        "中国胃"
      ],
      "zh-TW": [
        "最近中餐",
        "步行7分",
        "家鄉味"
      ],
      "vi": [
        "Món Hoa",
        "7 phút",
        "Gần KTX"
      ],
      "en": [
        "Chinese Food",
        "7-Min Walk",
        "Comfort"
      ]
    },
    "image": "/images/cat_chinese_wok.webp"
  },
  {
    "id": "jollibee-bach-dang",
    "googlePlaceId": "ChIJ5ZUaNet7SjER8pdcaVQOm4c",
    "name": "Jollibee Thủy Nguyên (151 Bạch Đằng)",
    "category": "chinese_intl",
    "zone": "walk10",
    "tier": 3,
    "rating": 4.8,
    "reviews": 1319,
    "lat": 20.9201272,
    "lng": 106.6794093,
    "verifiedWalkMinFromDorm": 4,
    "address": "151 Bạch Đằng, Phường Thủy Nguyên, Hải Phòng",
    "hours": "09:00–21:00",
    "phone": "+84 225 6566 322",
    "priceRangeVnd": "45k–110k₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [
      "chinese",
      "bbq"
    ],
    "image": "/images/photo_jollibee.webp",
    "displayName": {
      "zh-CN": "Jollibee 快乐蜂炸鸡（白藤街 151）",
      "zh-TW": "Jollibee 快樂蜂炸雞（白藤街 151）",
      "vi": "Jollibee (151 Bạch Đằng)",
      "en": "Jollibee Fried Chicken (151 Bạch Đằng)"
    },
    "summary": {
      "zh-CN": "1,319 条评价仍稳守 4.8★ 的人气炸鸡门店！步行 4 分钟即达，空调凉爽、出餐快、可刷卡。",
      "zh-TW": "1,319 則評論仍穩守 4.8★ 的超人氣炸雞店！步行 4 分鐘即達，冷氣強、出餐快、可刷卡。",
      "vi": "Quán gà rán đông khách nhất Thủy Nguyên (4.8★ / 1.319 đánh giá), cách Tuân Tươi chỉ 4 phút.",
      "en": "Massive local favorite (4.8★ across 1,319 reviews) just 4 min away—crisp fried chicken, AC, and card acceptance."
    },
    "mustTry": {
      "zh-CN": "辣酱脆皮鸡配饭套餐、鸡腿堡、甜口肉酱意面",
      "zh-TW": "辣味脆雞飯套餐、脆雞堡、招牌番茄肉醬義大利麵",
      "vi": "Gà giòn sốt cay kèm cơm, burger gà giòn, mì Ý sốt bò bằm",
      "en": "Spicy glazed chicken & rice meal, crunchy chicken burger, Jolly spaghetti"
    },
    "inspectorNote": {
      "zh-CN": "官方门店号 JBVN181，距俊鲜宿舍实测 270 m。注意晚上 21:00 打烊，比周边夜宵店早一些。",
      "zh-TW": "門市編號 JBVN181，距俊鮮宿舍實測 270 m。提醒晚上 21:00 打烊，想吃晚餐要早點去。",
      "vi": "Cửa hàng JBVN181, cách Tuân Tươi 270 m. Đóng cửa lúc 21:00.",
      "en": "Official store JBVN181, verified 270 m from Tuân Tươi. Closes promptly at 9 PM."
    },
    "tags": {
      "zh-CN": [
        "步行 4 分",
        "1300+高评",
        "炸鸡快餐"
      ],
      "zh-TW": [
        "步行4分",
        "1300+好評",
        "炸雞速食"
      ],
      "vi": [
        "4 phút",
        "4.8★ top",
        "Gà rán"
      ],
      "en": [
        "4-Min Walk",
        "1,319 Reviews",
        "Fried Chicken"
      ]
    }
  },
  {
    "id": "the-pizza-company",
    "googlePlaceId": "ChIJW-JHcdh7SjERtDzQcIO0LCg",
    "name": "The Pizza Company Thủy Nguyên",
    "category": "chinese_intl",
    "zone": "walk10",
    "tier": 2,
    "rating": 4.8,
    "reviews": 312,
    "lat": 20.9176275,
    "lng": 106.6752967,
    "verifiedWalkMinFromDorm": 6,
    "address": "Số 1 Bạch Đằng (Đối diện Công viên 25 Tháng 10), Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "10:00–22:00 (confirm on site)",
    "phone": "1900 6066",
    "priceRangeVnd": "120k–260k₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [
      "chinese",
      "bbq"
    ],
    "image": "/images/photo_pizza_company.webp",
    "displayName": {
      "zh-CN": "The Pizza Company（新开披萨店）",
      "zh-TW": "The Pizza Company（新開披薩店）",
      "vi": "The Pizza Company (Núi Đèo)",
      "en": "The Pizza Company (New)"
    },
    "summary": {
      "zh-CN": "25/10 公园对面新开连锁披萨（4.8★ / 312 评），环境整洁明亮，个人小披萨或同事拼单都很合适。",
      "zh-TW": "25/10 公園對面新開的連鎖披薩（4.8★ / 312 則），個人小披薩或同仁聚餐分食都超合適。",
      "vi": "Cửa hàng pizza mới mở đối diện công viên 25/10, không gian hiện đại, nhận thanh toán thẻ.",
      "en": "Newly opened chain pizzeria opposite 25/10 Park (4.8★ / 312 reviews)—great for personal pan lunches or sharing."
    },
    "mustTry": {
      "zh-CN": "海鲜青酱披萨、个人套餐、芝士卷边饼底",
      "zh-TW": "海鮮青醬披薩、個人小披薩套餐、起司捲邊餅皮",
      "vi": "Pizza hải sản sốt pesto, combo cá nhân, viền phô mai",
      "en": "Seafood pesto pizza, personal lunch set, stuffed cheese crust"
    },
    "inspectorNote": {
      "zh-CN": "距俊鲜宿舍实测 400 m / 步行 6 分钟。Google Maps 暂未录入营业时间，建议以门店现场或官网 1900 6066 为准。",
      "zh-TW": "距俊鮮宿舍實測 400 m / 步行 6 分鐘。Google Maps 暫未登錄營業時間，建議以現場為準。",
      "vi": "Cách Tuân Tươi 400 m (6 phút). Giờ mở cửa chưa cập nhật trên Maps, có thể gọi 1900 6066.",
      "en": "Verified 400 m (6-min walk). Hours not yet listed on Google Maps—confirm on site or via 1900 6066."
    },
    "tags": {
      "zh-CN": [
        "新开门店",
        "步行 6 分",
        "可刷卡"
      ],
      "zh-TW": [
        "新開門市",
        "步行6分",
        "可刷卡"
      ],
      "vi": [
        "Mới mở",
        "6 phút",
        "Pizza"
      ],
      "en": [
        "Newly Opened",
        "6-Min Walk",
        "Cards OK"
      ]
    }
  },
  {
    "id": "tuong-ngo-chinese",
    "googlePlaceId": "ChIJg0thRwB7SjERNL9vwWt8vvg",
    "name": "Ẩm thực Trung Hoa Tương Ngộ",
    "category": "chinese_intl",
    "zone": "walk30",
    "tier": 2,
    "rating": 4.8,
    "reviews": 6,
    "lat": 20.9063059,
    "lng": 106.6726441,
    "verifiedWalkMinFromDorm": 23,
    "address": "WM4F+G3C, Thủy Sơn, gần cổng VSIP, Thủy Nguyên, Hải Phòng",
    "hours": "10:30–23:00",
    "phone": "",
    "priceRangeVnd": "180k–350k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "chinese"
    ],
    "displayName": {
      "zh-CN": "相逢中华美食 · Tương Ngộ",
      "zh-TW": "相逢中華美食 · Tương Ngộ",
      "vi": "Ẩm thực Trung Hoa Tương Ngộ",
      "en": "Tương Ngộ Chinese Cuisine"
    },
    "summary": {
      "zh-CN": "工业区西门外 4.8★ 口碑中华菜，营业至深夜 23:00，台陆派驻工程师圈子聚餐常选。",
      "zh-TW": "VSIP 西門外 4.8★ 好評中式餐館，開到晚上 23:00，派駐工程師下班聚餐常去。",
      "vi": "Quán Trung Hoa 4.8★ gần cổng Tây VSIP, mở tới 23:00, rất được nhân viên KCN ưa chuộng.",
      "en": "Well-loved 4.8★ Chinese dining right near VSIP West Gate—stays open until 11 PM for late dinners."
    },
    "mustTry": {
      "zh-CN": "炒菜、干锅、手工水饺/炒饭",
      "zh-TW": "現炒熱菜、乾鍋料理、水餃與蛋炒飯",
      "vi": "Món xào Tứ Xuyên, nồi khô, sủi cảo, cơm rang",
      "en": "Wok-fried plates, dry hotpot, dumplings, and fried rice"
    },
    "inspectorNote": {
      "zh-CN": "谷歌实测步行 23 分钟（1.7 km），也在四川饭店与 Nabo 韩餐同一条线上，顺路好逛。",
      "zh-TW": "實測步行 23 分鐘（1.7 km），和四川飯店、Nabo 韓式料理同在一條線上。",
      "vi": "Đi bộ 23 phút (1,7 km), cùng cụm với Quán Tứ Xuyên và Nabo Hàn Quốc.",
      "en": "Verified 23-min walk (1.7 km); sits in the same VSIP West Gate food strip as Sichuan & Nabo."
    },
    "tags": {
      "zh-CN": [
        "中华料理",
        "夜宵 23:00",
        "工业区西门"
      ],
      "zh-TW": [
        "中式料理",
        "開到23:00",
        "園區西門"
      ],
      "vi": [
        "Món Trung",
        "Cổng Tây",
        "4.8★"
      ],
      "en": [
        "Chinese",
        "West Gate",
        "Late Night"
      ]
    },
    "image": "/images/cat_chinese_wok.webp"
  },
  {
    "id": "sichuan-vsip",
    "googlePlaceId": "ChIJSfJ5j9Z7SjERvusvJfKOjtM",
    "name": "四川饭店 (Sichuan Restaurant)",
    "category": "chinese_intl",
    "zone": "walk30",
    "tier": 2,
    "rating": 4.8,
    "reviews": 5,
    "lat": 20.9052565,
    "lng": 106.672651,
    "verifiedWalkMinFromDorm": 25,
    "address": "WM4F+433 ĐT359, đối diện cổng VSIP, Thủy Nguyên, Hải Phòng",
    "hours": "10:30–22:00",
    "phone": "",
    "priceRangeVnd": "180k–350k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "chinese"
    ],
    "displayName": {
      "zh-CN": "四川饭店（工业区西门对面）",
      "zh-TW": "四川飯店（VSIP 西門對面）",
      "vi": "四川饭店 (Quán Tứ Xuyên VSIP)",
      "en": "Sichuan Restaurant (四川饭店)"
    },
    "summary": {
      "zh-CN": "正对 工业区西门的川菜馆，重油重辣、中文无障碍点菜，解馋首选。",
      "zh-TW": "正對 VSIP 西門的川菜館，香辣夠味、中文點菜零障礙，想吃辣時首選。",
      "vi": "Nằm đối diện cổng VSIP trên trục ĐT359, chuyên món Tứ Xuyên cay tê chuẩn vị.",
      "en": "Directly opposite VSIP West Gate on ĐT359—authentic fiery Sichuan dishes with Chinese menu ordering."
    },
    "mustTry": {
      "zh-CN": "水煮鱼、回锅肉、辣子鸡、酸菜鱼",
      "zh-TW": "水煮魚、回鍋肉、辣子雞、酸菜魚",
      "vi": "Cá nấu ớt Tứ Xuyên, thịt ba chỉ xào, gà xào ớt khô",
      "en": "Boiled spicy fish, twice-cooked pork, Chongqing chili chicken"
    },
    "inspectorNote": {
      "zh-CN": "步行 25 分钟可达（1.8 km）。周末回程懒得走可以叫 Grab Bike（通常约 15k–25k₫）。",
      "zh-TW": "步行 25 分鐘可達（1.8 km）。回程吃太飽懶得走可叫 Grab 機車（約 15k–25k₫）。",
      "vi": "Đi bộ 25 phút (1,8 km). No quá có thể đặt GrabBike về KTX rất rẻ.",
      "en": "25-min walk (1.8 km). Easy cheap GrabBike ride back if you’re full after dinner."
    },
    "tags": {
      "zh-CN": [
        "正宗川菜",
        "中文菜单",
        "园区西门对面"
      ],
      "zh-TW": [
        "香辣川菜",
        "中文點菜",
        "園區西門對面"
      ],
      "vi": [
        "Tứ Xuyên",
        "Cay tê",
        "Đối diện KCN"
      ],
      "en": [
        "Sichuan",
        "Spicy",
        "Chinese Menu"
      ]
    },
    "image": "/images/cat_chinese_wok.webp"
  },
  {
    "id": "nabo-korean-2",
    "googlePlaceId": "ChIJZ2IlXQB7SjERNmEOpW8DhPM",
    "name": "Nabo - Món Hàn Sáng Tạo (CS2)",
    "category": "chinese_intl",
    "zone": "walk30",
    "tier": 2,
    "rating": 4.6,
    "reviews": 43,
    "lat": 20.9049686,
    "lng": 106.6726445,
    "verifiedWalkMinFromDorm": 25,
    "address": "ĐT359, gần cổng VSIP, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "Mon–Sat 10:00–21:00 (Sun closed)",
    "phone": "",
    "priceRangeVnd": "80k–160k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "chinese",
      "viet"
    ],
    "displayName": {
      "zh-CN": "Nabo 创意韩餐（二店 · 近 VSIP）",
      "zh-TW": "Nabo 創意韓式料理（二店 · 近 VSIP）",
      "vi": "Nabo - Món Hàn Sáng Tạo (CS2)",
      "en": "Nabo Creative Korean (Branch 2)"
    },
    "summary": {
      "zh-CN": "海防本地年轻人追捧的韩式小馆，石锅拌饭、年糕、部队锅精致又干净。",
      "zh-TW": "在地年輕人很喜歡的韓式質感小館，石鍋拌飯、辣炒年糕與部隊鍋乾淨清爽。",
      "vi": "Quán Hàn được đánh giá 4.6★ (43 lượt), món ăn trình bày đẹp, gần cổng VSIP.",
      "en": "Crisp, modern Korean eatery scoring 4.6★ (43 reviews)—ideal for a lighter weekend lunch change of pace."
    },
    "mustTry": {
      "zh-CN": "石锅拌饭、奶酪年糕、韩式炸鸡",
      "zh-TW": "石鍋拌飯、起司辣炒年糕、韓式炸雞",
      "vi": "Cơm trộn Hàn Quốc, tokbokki phô mai, gà sốt cay",
      "en": "Bibimbap, cheese tteokbokki, Korean fried chicken"
    },
    "inspectorNote": {
      "zh-CN": "重要提醒：周日公休！且一店（CS1）在南侧步行 34 分钟（超半小时），请认准距宿舍 25 分钟的二店（CS2）。",
      "zh-TW": "重要提醒：週日公休！一店步行需 34 分鐘，請認明距宿舍 25 分鐘的二店（CS2）。",
      "vi": "Nghỉ Chủ nhật! Nhớ chọn CS2 (25 phút đi bộ), CS1 xa hơn (34 phút).",
      "en": "Closed Sundays! Aim for CS2 (25-min walk); Branch 1 is farther south (34-min walk)."
    },
    "tags": {
      "zh-CN": [
        "韩式料理",
        "周日休",
        "环境干净"
      ],
      "zh-TW": [
        "韓式料理",
        "週日公休",
        "環境乾淨"
      ],
      "vi": [
        "Món Hàn",
        "Nghỉ CN",
        "Sạch đẹp"
      ],
      "en": [
        "Korean",
        "No Sunday",
        "Clean Vibe"
      ]
    },
    "image": "/images/cat_chinese_wok.webp"
  },
  {
    "id": "kfc-thuy-nguyen",
    "googlePlaceId": "ChIJc8UDBl57SjERqWEwS0stmlE",
    "name": "KFC Thủy Nguyên",
    "category": "chinese_intl",
    "zone": "walk30",
    "tier": 1,
    "rating": 4.8,
    "reviews": 353,
    "lat": 20.9092935,
    "lng": 106.6729978,
    "verifiedWalkMinFromDorm": 18,
    "address": "WM5F+P5 ĐT359, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "09:00–22:00",
    "phone": "",
    "priceRangeVnd": "65k–130k₫",
    "payment": [
      "cash",
      "vietqr",
      "card",
      "nfc"
    ],
    "moods": [
      "chinese"
    ],
    "displayName": {
      "zh-CN": "KFC 肯德基（水原店）",
      "zh-TW": "KFC 肯德基（水原門市）",
      "vi": "KFC Thủy Nguyên (ĐT359)",
      "en": "KFC Thủy Nguyên"
    },
    "summary": {
      "zh-CN": "空调舒适、支持刷卡与 NFC，就在兰芝超市旁，品质稳定明亮。",
      "zh-TW": "冷氣舒服、支援刷卡與 Apple Pay，就在蘭芝超市旁，品質穩定明亮。",
      "vi": "Quán ăn nhanh sạch đẹp, nhận thẻ/NFC, ngay cạnh siêu thị Lan Chi.",
      "en": "Bright AC counter accepting cards & NFC, right next to Lan Chi Mart."
    },
    "mustTry": {
      "zh-CN": "原味脆皮鸡、蛋挞、香辣鸡腿堡套餐",
      "zh-TW": "咔啦脆雞、原味蛋撻、套餐最划算",
      "vi": "Gà rán giòn cay, bánh trứng egg tart, combo trưa",
      "en": "Hot & crispy fried chicken, Portuguese egg tarts, lunch combos"
    },
    "inspectorNote": {
      "zh-CN": "就在兰芝超市（ĐT359）旁边，去买菜可以顺路吃或者叫外卖；全区少有的 353 评价 4.8★ 满分链店。",
      "zh-TW": "緊鄰蘭芝超市（ĐT359），採買順路用餐或外送都超穩，支援免現金刷卡。",
      "vi": "Ngay cạnh siêu thị Lan Chi ĐT359, tiện kết hợp mua sắm cuối tuần.",
      "en": "Right next to Lan Chi Mart (ĐT359) and one of the few walk-zone venues taking cards & NFC."
    },
    "tags": {
      "zh-CN": [
        "支持刷卡",
        "空调Wi-Fi",
        "标准快餐"
      ],
      "zh-TW": [
        "可刷卡",
        "冷氣舒服",
        "速食連鎖"
      ],
      "vi": [
        "Nhận thẻ",
        "Điều hòa",
        "Chuẩn vị"
      ],
      "en": [
        "Cards/NFC",
        "AC & Wi-Fi",
        "Fast Food"
      ]
    },
    "image": "/images/photo_kfc.webp"
  },
  {
    "id": "house-of-luck-coffee",
    "googlePlaceId": "ChIJ0W3tETF7SjERS3sjYJd3v-w",
    "name": "House Of Luck Coffee",
    "category": "cafe",
    "zone": "walk30",
    "tier": 3,
    "rating": 4.8,
    "reviews": 410,
    "lat": 20.9057552,
    "lng": 106.6735232,
    "verifiedWalkMinFromDorm": 25,
    "address": "Số 6 Khu Đông Quán 1, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "07:00–23:00",
    "phone": "0522 955 666",
    "priceRangeVnd": "35k–65k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "cafe"
    ],
    "displayName": {
      "zh-CN": "House Of Luck 咖啡（全区口碑王）",
      "zh-TW": "House Of Luck 質感咖啡廳（區域評價冠軍）",
      "vi": "House Of Luck Coffee",
      "en": "House Of Luck Coffee"
    },
    "summary": {
      "zh-CN": "水原步行圈内综合评价最高的咖啡馆（4.8★ / 410 条！），空间大、空调足、适合周末久坐放空或带电脑。",
      "zh-TW": "水原步行圈內綜合評價最強的質感咖啡廳（4.8★ / 410 則！），空間寬敞、冷氣夠涼，非常適合週末帶筆電坐一下午。",
      "vi": "Quán cà phê số 1 trong bán kính đi bộ (4.8★ / 410+ đánh giá), không gian rộng đẹp, hợp làm việc cuối tuần.",
      "en": "Undisputed café champion in the walking zone (4.8★ across 410+ reviews). Spacious, AC-cooled, and great for laptops or reading."
    },
    "mustTry": {
      "zh-CN": "海盐奶盖咖啡、冰椰奶咖啡、水果茶",
      "zh-TW": "海鹽奶蓋咖啡、椰奶冰咖啡、鮮果茶",
      "vi": "Cà phê muối, cốt dừa đá xay, trà trái cây nhiệt đới",
      "en": "Salted cream coffee, coconut iced coffee, fresh fruit teas"
    },
    "inspectorNote": {
      "zh-CN": "谷歌实测步行 25 分钟（1.8 km），就在 工业区西门饮食集群旁，完全可以和四川饭店/相逢中餐连成半日动线。",
      "zh-TW": "實測步行 25 分鐘（1.8 km），就在 VSIP 西門餐飲聚落旁，可與中餐或韓餐排成半日遊。",
      "vi": "Cách KTX 25 phút đi bộ (1,8 km), sát cụm quán ăn Trung/Hàn cổng VSIP.",
      "en": "Verified 25-min walk (1.8 km). Pair easily with dinner at the VSIP West Gate cluster."
    },
    "tags": {
      "zh-CN": [
        "410+高分",
        "适合办公",
        "开到 23:00"
      ],
      "zh-TW": [
        "410+好評",
        "適合用筆電",
        "開到23:00"
      ],
      "vi": [
        "4.8★ top 1",
        "Làm việc",
        "Rộng rãi"
      ],
      "en": [
        "Top-Rated",
        "Laptop OK",
        "Open to 11 PM"
      ]
    },
    "image": "/images/cat_cafe_vietnam.webp"
  },
  {
    "id": "happy-house-cafe",
    "googlePlaceId": "ChIJPxTaRG57SjERefYtJgX0Ed0",
    "name": "Happy House Cafe",
    "category": "cafe",
    "zone": "walk10",
    "tier": 2,
    "rating": 4.1,
    "reviews": 220,
    "lat": 20.9192509,
    "lng": 106.6799103,
    "verifiedWalkMinFromDorm": 5,
    "address": "82 Đồng Cau, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "06:30–23:00",
    "phone": "0566 682 888",
    "priceRangeVnd": "30k–55k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "cafe"
    ],
    "displayName": {
      "zh-CN": "Happy House 咖啡（同沟街）",
      "zh-TW": "Happy House 咖啡廳（同溝街）",
      "vi": "Happy House Cafe (82 Đồng Cau)",
      "en": "Happy House Cafe"
    },
    "summary": {
      "zh-CN": "同沟街体量最大的人气老牌咖啡店之一，早 06:30 开到晚 23:00，下楼散步 5 分钟即可歇脚。",
      "zh-TW": "同溝街人氣最旺的老牌咖啡廳之一，06:30 開到 23:00，下樓散步 5 分鐘就能喝一杯。",
      "vi": "Quán cà phê quen thuộc bậc nhất phố Đồng Cau, giờ mở cửa rất rộng từ sáng sớm tới khuya.",
      "en": "Busy Đồng Cau neighborhood staple with long hours (6:30 AM–11 PM) just 5 minutes from the dorm."
    },
    "mustTry": {
      "zh-CN": "椰奶冰咖啡、鸡蛋咖啡、柠檬冰茶",
      "zh-TW": "椰奶冰咖啡、越式蛋咖啡、蜂蜜檸檬茶",
      "vi": "Cà phê cốt dừa, nâu đá, trà chanh",
      "en": "Coconut coffee, iced milk coffee (nâu đá), fresh lemon tea"
    },
    "inspectorNote": {
      "zh-CN": "周末上午人多略热闹；想更安静推荐往白藤街走 2 分钟的 Nguyên Coffee。",
      "zh-TW": "週末早上人偏多略吵；想安靜放空可改去同街轉角的 Nguyên Coffee。",
      "vi": "Cuối tuần buổi sáng khá đông; thích yên tĩnh hơn có thể ghé Nguyên Coffee.",
      "en": "Lively on Sunday mornings—walk 2 min toward Nguyên Coffee if you prefer a quieter nook."
    },
    "tags": {
      "zh-CN": [
        "5 分钟可达",
        "同沟街",
        "夜场"
      ],
      "zh-TW": [
        "步行5分",
        "同溝街",
        "開到23:00"
      ],
      "vi": [
        "Gần KTX",
        "Đồng Cau",
        "Đông vui"
      ],
      "en": [
        "5-Min Walk",
        "Local Hub",
        "Long Hours"
      ]
    },
    "image": "/images/cat_cafe_vietnam.webp"
  },
  {
    "id": "nguyen-coffee",
    "googlePlaceId": "ChIJxTOZUAt7SjERTguycb8l2tI",
    "name": "Nguyên Coffee",
    "category": "cafe",
    "zone": "walk10",
    "tier": 2,
    "rating": 4.5,
    "reviews": 41,
    "lat": 20.9189616,
    "lng": 106.6781178,
    "verifiedWalkMinFromDorm": 3,
    "address": "01A Đồng Cau, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "06:30–23:00",
    "phone": "0934 242 552",
    "priceRangeVnd": "28k–55k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "cafe"
    ],
    "displayName": {
      "zh-CN": "Nguyên Coffee（离宿舍 3 分钟）",
      "zh-TW": "Nguyên Coffee（距宿舍 3 分鐘）",
      "vi": "Nguyên Coffee (01A Đồng Cau)",
      "en": "Nguyên Coffee"
    },
    "summary": {
      "zh-CN": "4.5★ 社区精品小馆，出品扎实不甜腻，步行 3 分钟就能买到早间提神冰拿铁/滴滤黑咖。",
      "zh-TW": "4.5★ 精緻社區咖啡店，豆子香、不會死甜，步行 3 分鐘就能外帶早晨冰美式或煉乳咖啡。",
      "vi": "Quán nhỏ xinh 4.5★ ngay đầu phố Đồng Cau, pha chế ổn, không quá ngọt.",
      "en": "Solid 4.5★ corner café 3 min from the dorm—balanced roasts without overly sweet syrup."
    },
    "mustTry": {
      "zh-CN": "越式黑冰咖啡（Đen Đá）、白咖啡（Bạc Xỉu）",
      "zh-TW": "越式冰黑咖啡（Đen Đá）、煉乳白咖啡（Bạc Xỉu）",
      "vi": "Đen đá, bạc xỉu, cà phê phin",
      "en": "Iced black phin coffee, bạc xỉu (sweet iced milk coffee)"
    },
    "inspectorNote": {
      "zh-CN": "怕甜记得跟店员说 “ít đường”（少糖）或 “không đường”（无糖）。",
      "zh-TW": "怕甜記得跟店員說「ít đường」（少糖）或「không đường」（無糖）。",
      "vi": "Thích ít ngọt chỉ cần dặn “ít đường” hoặc “không đường”.",
      "en": "Ask for “ít đường” (less sugar) or “không đường” (unsweetened) for lighter brews."
    },
    "tags": {
      "zh-CN": [
        "步行 3 分",
        "4.5★",
        "早咖外带"
      ],
      "zh-TW": [
        "步行3分",
        "4.5★",
        "早晨外帶"
      ],
      "vi": [
        "3 phút",
        "4.5★",
        "Cà phê ngon"
      ],
      "en": [
        "3-Min Walk",
        "4.5★",
        "Good Roast"
      ]
    },
    "image": "/images/cat_cafe_vietnam.webp"
  },
  {
    "id": "highlands-bach-dang",
    "googlePlaceId": "ChIJCQ-kYpl7SjERmdhmYaYAKMQ",
    "name": "Highlands Coffee (1 Bạch Đằng)",
    "category": "cafe",
    "zone": "walk10",
    "tier": 1,
    "rating": 4,
    "reviews": 255,
    "lat": 20.9183318,
    "lng": 106.6758076,
    "verifiedWalkMinFromDorm": 4,
    "address": "1 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "07:00–23:00",
    "phone": "",
    "priceRangeVnd": "39k–69k₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [
      "cafe"
    ],
    "displayName": {
      "zh-CN": "Highlands 高原咖啡（白藤街 1 号）",
      "zh-TW": "Highlands 高原咖啡（白藤街 1 號）",
      "vi": "Highlands Coffee (1 Bạch Đằng)",
      "en": "Highlands Coffee (1 Bạch Đằng)"
    },
    "summary": {
      "zh-CN": "越南国民级连锁咖啡（地位类似星巴克+瑞幸），支持刷卡、环境统一、点单不怕踩雷。",
      "zh-TW": "越南國民級連鎖咖啡，支援刷卡、品質穩定、環境標準化，不確定要喝什麼時最保險。",
      "vi": "Chuỗi cà phê quốc dân ngay đầu phố Bạch Đằng, máy lạnh mạnh, nhận thanh toán thẻ.",
      "en": "Vietnam’s staple national chain—reliable AC, card acceptance, and zero-guesswork ordering 4 min away."
    },
    "mustTry": {
      "zh-CN": "莲子茶（Trà Sen Vàng）、抹茶冰沙、PhinDi 杏仁",
      "zh-TW": "黃金蓮子茶（Trà Sen Vàng）、抹茶冰沙、PhinDi 杏仁咖啡",
      "vi": "Trà Sen Vàng, Freeze Trà Xanh, PhinDi Hạnh Nhân",
      "en": "Golden Lotus Tea (Trà Sen Vàng), Matcha Freeze, PhinDi Almond"
    },
    "inspectorNote": {
      "zh-CN": "楼下就是 Điện máy HC 家电卖场，遇到大太阳或大雨不想走远的最佳避暑点。",
      "zh-TW": "樓下就是 Điện máy HC 家電賣場，大太陽或下雨天想就近吹冷氣的好去處。",
      "vi": "Nằm ngay cạnh Điện máy HC, cực tiện trú mưa hoặc tránh nắng.",
      "en": "Same corner as HC Electronics—great rainy-day refuge with reliable Wi-Fi."
    },
    "tags": {
      "zh-CN": [
        "连锁稳定",
        "支持刷卡",
        "步行 4 分"
      ],
      "zh-TW": [
        "連鎖穩定",
        "可刷卡",
        "步行4分"
      ],
      "vi": [
        "Chuỗi lớn",
        "Nhận thẻ",
        "4 phút"
      ],
      "en": [
        "Chain",
        "Cards OK",
        "4-Min Walk"
      ]
    },
    "image": "/images/cat_cafe_vietnam.webp"
  },
  {
    "id": "coffee-nui-1",
    "googlePlaceId": "ChIJPfWnH3l7SjERdAHAXLB-VwA",
    "name": "COFFEE NÚI 1",
    "category": "cafe",
    "zone": "walk10",
    "tier": 1,
    "rating": 4.1,
    "reviews": 118,
    "lat": 20.9190336,
    "lng": 106.6794254,
    "verifiedWalkMinFromDorm": 4,
    "address": "93 Đồng Cau, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "06:30–22:30",
    "phone": "",
    "priceRangeVnd": "25k–50k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "cafe"
    ],
    "displayName": {
      "zh-CN": "COFFEE NÚI 1 山景老牌咖啡",
      "zh-TW": "COFFEE NÚI 1 在地咖啡館",
      "vi": "COFFEE NÚI 1",
      "en": "Coffee Núi 1"
    },
    "summary": {
      "zh-CN": "本地老顾客扎堆的平价咖啡点，同沟街 93 号，适合顺路喝杯冰美式看街景。",
      "zh-TW": "在地常客聚集的平價咖啡館，位於同溝街 93 號，適合散步時順道坐下來喝一杯。",
      "vi": "Quán cà phê giá mềm, không khí địa phương quen thuộc trên trục Đồng Cau.",
      "en": "Friendly local spot right across the strip at 93 Đồng Cau—affordable everyday iced drinks."
    },
    "mustTry": {
      "zh-CN": "冰炼乳咖啡、酸奶水果杯",
      "zh-TW": "冰煉乳咖啡、鮮果優格杯",
      "vi": "Nâu đá, sữa chua đánh đá",
      "en": "Nâu đá, whipped yogurt with ice"
    },
    "inspectorNote": {
      "zh-CN": "性价比高、靠近富诚饭店与同沟砂锅饭，饭后走两步就能喝茶。",
      "zh-TW": "就在富誠飯店與同溝砂鍋飯附近，吃完飯走兩步就能坐下來喝飲料。",
      "vi": "Sát Cơm niêu Đồng Cau, rất tiện ngồi tráng miệng sau bữa tối.",
      "en": "Handy post-dinner tea/coffee stop just steps from Cơm niêu Đồng Cau."
    },
    "tags": {
      "zh-CN": [
        "平价",
        "饭后去处",
        "同沟街"
      ],
      "zh-TW": [
        "平價",
        "飯後去處",
        "同溝街"
      ],
      "vi": [
        "Giá mềm",
        "Đồng Cau",
        "Đông khách"
      ],
      "en": [
        "Budget",
        "Local Vibe",
        "Post-Dinner"
      ]
    },
    "image": "/images/cat_cafe_vietnam.webp"
  },
  {
    "id": "bach-hoa-xanh-nui-deo",
    "googlePlaceId": "ChIJhUSLDgB7SjERl7ggWrxABpA",
    "name": "Bách Hóa Xanh Núi Đèo",
    "category": "grocery_mall",
    "zone": "walk10",
    "tier": 2,
    "rating": 5,
    "reviews": 3,
    "lat": 20.9189186,
    "lng": 106.6802366,
    "verifiedWalkMinFromDorm": 5,
    "address": "110 Trần Hưng Đạo, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "06:00–22:00",
    "phone": "",
    "priceRangeVnd": "50k–250k₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "Bách Hóa Xanh 连锁生鲜超市",
      "zh-TW": "Bách Hóa Xanh 連鎖生鮮超市",
      "vi": "Bách Hóa Xanh (110 Trần Hưng Đạo)",
      "en": "Bách Hóa Xanh Grocery"
    },
    "summary": {
      "zh-CN": "全区最推荐的日常明码标价超市！蔬果肉蛋、牛奶、酸奶、面包、零食与日化一应俱全，不用讨价还价。",
      "zh-TW": "最推薦的日常明碼標價便利超市！生鮮蔬果、鮮奶、吐司、零食與生活用品齊全，不用講價最安心。",
      "vi": "Siêu thị thực phẩm sạch niêm yết giá rõ ràng ngay đầu Trần Hưng Đạo, mở từ 6h sáng đến 22h tối.",
      "en": "Best fixed-price daily grocery within 5 minutes—clean fresh produce, dairy, bread, snacks, and household supplies."
    },
    "mustTry": {
      "zh-CN": "瓶装饮用水、越南酸奶、芒果/火龙果、日用洗护",
      "zh-TW": "箱裝礦泉水、越南優格、芒果／火龍果、洗髮沐浴用品",
      "vi": "Nước suối, sữa chua, trái cây tươi, đồ gia dụng",
      "en": "Bottled water, TH/Vinamilk yogurt, tropical fruit, toiletries"
    },
    "inspectorNote": {
      "zh-CN": "比路边小店更干净透明，还能直接扫码/刷卡，紧邻富诚中餐，买完菜顺便带晚餐。",
      "zh-TW": "比路邊雜貨店乾淨透明、可刷卡，就在富誠飯店旁邊，買完日用品可順便帶晚餐。",
      "vi": "Sạch sẽ, giá chuẩn, nhận thẻ — nằm sát nhà hàng Phú Thành.",
      "en": "Cleaner and more transparent than corner kiosks; pairs easily with Phú Thành next door."
    },
    "tags": {
      "zh-CN": [
        "明码标价",
        "生鲜日用",
        "支持刷卡"
      ],
      "zh-TW": [
        "標價清楚",
        "生鮮日用",
        "可刷卡"
      ],
      "vi": [
        "Giá niêm yết",
        "Thực phẩm",
        "6h–22h"
      ],
      "en": [
        "Fixed Price",
        "Fresh Food",
        "Cards OK"
      ]
    },
    "image": "/images/cat_market_grocery.webp"
  },
  {
    "id": "cho-nui-deo",
    "googlePlaceId": "ChIJu3ap0H57SjER4cGFp0xFF8Y",
    "name": "Chợ Núi Đèo",
    "category": "grocery_mall",
    "zone": "walk10",
    "tier": 2,
    "rating": 4.1,
    "reviews": 284,
    "lat": 20.921493,
    "lng": 106.6796503,
    "verifiedWalkMinFromDorm": 4,
    "address": "26 Đường 359C, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "07:30–19:00",
    "phone": "0915 629 212",
    "priceRangeVnd": "20k–150k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "Núi Đèo 传统市场（Chợ Núi Đèo）",
      "zh-TW": "Núi Đèo 傳統早市（Chợ Núi Đèo）",
      "vi": "Chợ Núi Đèo",
      "en": "Núi Đèo Local Market"
    },
    "summary": {
      "zh-CN": "距宿舍仅 4 分钟（290 m）的本地最大传统市场，买热带水果、新鲜海货和感受海防市井烟火气最佳去处。",
      "zh-TW": "距宿舍僅 4 分鐘（290 m）的最大傳統市場，買便宜熱帶水果、體驗在地市集生活首選。",
      "vi": "Chợ truyền thống lớn nhất quanh KTX (chỉ 290 m đi bộ), trái cây tươi & đồ ăn vặt cực phong phú.",
      "en": "Hải Phòng local market life just 290 m away—best bargains for tropical fruit, herbs, and morning street bites."
    },
    "mustTry": {
      "zh-CN": "山竹/红毛丹/芒果、越南法棍、鲜花与现煮小吃",
      "zh-TW": "山竹／紅毛丹／芒果、越式法國麵包、現做小吃",
      "vi": "Trái cây theo mùa, bánh mì, hải sản tươi buổi sáng",
      "en": "Seasonal fruit, fresh bánh mì, flowers, and morning snacks"
    },
    "inspectorNote": {
      "zh-CN": "谷歌实测步行 4 分钟。一定准备小额现金（20k/50k），买水果可先用计算器问好每公斤单价（bao nhiêu tiền một cân）。",
      "zh-TW": "實測步行 4 分鐘。記得帶小鈔現金，買水果可請攤主按計算機確認每公斤價格（một cân）。",
      "vi": "Đi bộ 4 phút. Nên mang tiền mặt lẻ; đi buổi sáng sẽ tươi và mát nhất.",
      "en": "Verified 4-min walk (290 m). Bring small VND notes and visit before 10 AM for the freshest fruit."
    },
    "tags": {
      "zh-CN": [
        "步行 4 分",
        "热带水果",
        "现金为主"
      ],
      "zh-TW": [
        "步行4分",
        "便宜水果",
        "帶小鈔"
      ],
      "vi": [
        "290m đi bộ",
        "Trái cây",
        "Chợ sớm"
      ],
      "en": [
        "4-Min Walk",
        "Fresh Fruit",
        "Cash"
      ]
    },
    "image": "/images/cat_market_grocery.webp"
  },
  {
    "id": "thuy-nguyen-mall",
    "googlePlaceId": "ChIJ5aPVKXl7SjERqCDalCkJ0I4",
    "name": "Trung tâm Thương mại Thủy Nguyên",
    "category": "grocery_mall",
    "zone": "walk10",
    "tier": 1,
    "rating": 4.3,
    "reviews": 21,
    "lat": 20.9210772,
    "lng": 106.678517,
    "verifiedWalkMinFromDorm": 3,
    "address": "52 ĐT359, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "08:00–21:00",
    "phone": "",
    "priceRangeVnd": "50k–500k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "水原商业中心 · TTTM Thủy Nguyên",
      "zh-TW": "水原小型商場 · TTTM Thủy Nguyên",
      "vi": "TTTM Thủy Nguyên (52 ĐT359)",
      "en": "Thủy Nguyên Commercial Center"
    },
    "summary": {
      "zh-CN": "离宿舍 3 分钟的小型本地商贸综合体，非现代大型 Mall（要逛现代巨无霸请看武安岛 Vincom），适合买鞋服和日杂。",
      "zh-TW": "距宿舍 3 分鐘的傳統小型商場（不是現代百貨公司；大 Mall 請看武安島 Vincom），適合採買衣物與五金雜貨。",
      "vi": "Tổ hợp thương mại truyền thống cách KTX 3 phút — không phải mall hiện đại kiểu Vincom nhưng tiện mua đồ gia dụng.",
      "en": "Traditional town commercial center 3 min away—good for household odds & ends, not a modern luxury mall."
    },
    "mustTry": {
      "zh-CN": "家居日杂、床单衣架、平价服饰",
      "zh-TW": "居家雜貨、衣架床單、平價服飾",
      "vi": "Đồ gia dụng, quần áo cơ bản, phụ kiện",
      "en": "Home goods, hangers, bedding, everyday apparel"
    },
    "inspectorNote": {
      "zh-CN": "先降低预期：它是县城老牌商场结构，主要赢在离宿舍超近；要吹冷气看电影逛街请周末打车去 Vincom Royal Island。",
      "zh-TW": "小提醒：屬在地老商場定位；若想逛現代百貨吹冷氣，請改排武安島 Vincom Mega Mall。",
      "vi": "Cân nhắc kỳ vọng: mô hình chợ-TTTM cũ. Muốn mall hiện đại nên sang Vincom Vũ Yên.",
      "en": "Manage expectations: older local arcade style. Head to Vincom Royal Island for a modern mall experience."
    },
    "tags": {
      "zh-CN": [
        "步行 3 分",
        "传统商厦",
        "生活杂货"
      ],
      "zh-TW": [
        "步行3分",
        "傳統商場",
        "生活五金"
      ],
      "vi": [
        "3 phút",
        "Đồ gia dụng",
        "ĐT359"
      ],
      "en": [
        "3-Min Walk",
        "Local Arcade",
        "Odds & Ends"
      ]
    },
    "image": "/images/hero_haiphong_thuynguyen.webp"
  },
  {
    "id": "winmart-14-pho-moi",
    "googlePlaceId": "ChIJbTOXlcB7SjER5YIZlva_4do",
    "name": "WinMart+ (14 Phố Mới)",
    "category": "grocery_mall",
    "zone": "walk30",
    "tier": 1,
    "rating": 4.2,
    "reviews": 12,
    "lat": 20.9129392,
    "lng": 106.6744738,
    "verifiedWalkMinFromDorm": 13,
    "address": "14 Phố Mới, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "07:00–22:00",
    "phone": "",
    "priceRangeVnd": "30k–200k₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "WinMart+ 便利超市（14 Phố Mới）",
      "zh-TW": "WinMart+ 便利商店（14 Phố Mới）",
      "vi": "WinMart+ (14 Phố Mới)",
      "en": "WinMart+ Convenience (Phố Mới)"
    },
    "summary": {
      "zh-CN": "越南版“全家/罗森”，标价统一支持刷卡；比 154 白藤街分店更整洁货全（白藤分店仅 1.0★/1）。",
      "zh-TW": "越南連鎖便利商店（類似台灣全聯/超商），標價清楚可刷卡；貨品比 154 白藤分店齊全許多。",
      "vi": "Cửa hàng tiện lợi sạch sẽ hơn hẳn chi nhánh 154 Bạch Đằng (154 Bạch Đằng chỉ có 1.0★/1).",
      "en": "Clean chain mini-mart accepting cards. Much better reviewed than the closer 154 Bạch Đằng branch (1.0★/1)."
    },
    "mustTry": {
      "zh-CN": "泡面、零食、啤酒、牙膏纸巾",
      "zh-TW": "泡麵、零嘴、冰啤酒、牙膏衛生紙",
      "vi": "Mì gói, bánh kẹo, bia lạnh, đồ cá nhân",
      "en": "Instant noodles, snacks, cold beer, toiletries"
    },
    "inspectorNote": {
      "zh-CN": "更近的备选：154 Bạch Đằng（20.9211, 106.6809，步行约 6 分钟），仅适合紧急买水；大宗采购还是去 Bách Hóa Xanh 或兰芝超市。",
      "zh-TW": "更近備選：154 Bạch Đằng（步行 6 分）僅建議急買飲料；日常採購首推 Bách Hóa Xanh 或蘭芝超市。",
      "vi": "Tiện mua đồ vặt trên đường ra VSIP; mua đồ lớn nên vào Bách Hóa Xanh hoặc Lan Chi.",
      "en": "Note: closer 154 Bạch Đằng (6-min walk) works for emergency water only; shop Bách Hóa Xanh for daily groceries."
    },
    "tags": {
      "zh-CN": [
        "便利商店",
        "可刷卡",
        "往工业区路"
      ],
      "zh-TW": [
        "便利商店",
        "可刷卡",
        "順路補貨"
      ],
      "vi": [
        "Tiện lợi",
        "Nhận thẻ",
        "Phố Mới"
      ],
      "en": [
        "Mini-Mart",
        "Cards OK",
        "Clean"
      ]
    },
    "image": "/images/cat_market_grocery.webp"
  },
  {
    "id": "lan-chi-dt359",
    "googlePlaceId": "ChIJHY-tgJ57SjERZYU2n0XqBJo",
    "name": "Siêu Thị Lan Chi Thủy Nguyên (ĐT359)",
    "category": "grocery_mall",
    "zone": "walk30",
    "tier": 2,
    "rating": 4.3,
    "reviews": 6,
    "lat": 20.9095966,
    "lng": 106.6732496,
    "verifiedWalkMinFromDorm": 18,
    "address": "WM5F+R7Q ĐT359, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "08:00–21:30",
    "phone": "+84 964 169 446",
    "priceRangeVnd": "100k–600k₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "兰芝超市（ĐT359）",
      "zh-TW": "蘭芝超市（ĐT359）",
      "vi": "Siêu Thị Lan Chi (ĐT359)",
      "en": "Lan Chi Supermarket (ĐT359)"
    },
    "summary": {
      "zh-CN": "红招牌中型连锁超市就在 97 GYM 正对面，紧邻 KFC 与 VPBank，囤水日用品一站搞定。",
      "zh-TW": "紅招牌中型量販超市就在 97 GYM 正對面，緊鄰 KFC 與 VPBank，採買一次補齊。",
      "vi": "Siêu thị mặt tiền đỏ nổi bật ngay đối diện 97 GYM, sát KFC và VPBank ĐT359.",
      "en": "Large red-facade supermarket right across from 97 GYM, beside KFC and VPBank on ĐT359."
    },
    "mustTry": {
      "zh-CN": "整箱饮料、家居小件、咖啡豆/茶叶伴手礼",
      "zh-TW": "箱裝飲品、生活小物、越南咖啡／伴手禮",
      "vi": "Thực phẩm đóng gói, đồ dùng nhà bếp, cà phê Việt",
      "en": "Bulk drinks, kitchenware, packaged Vietnamese coffee & snacks"
    },
    "inspectorNote": {
      "zh-CN": "重要区分：谷歌上评分最多的“兰芝大卖场南店”（20.8494, 106.6727）距宿舍 9.2 km，那是以后骑车/打车才去的超级大卖场；别导错！",
      "zh-TW": "別導錯！評論最多的「蘭芝大賣場總店」在南邊 9.2 km 外（車程 18 分），步行請選這間 ĐT359 分店。",
      "vi": "Đừng nhầm với đại siêu thị Lan Chi miền Nam (cách 9,2 km / 18 phút lái xe)!",
      "en": "Don’t mix this up with the massive South hypermarket branch (9.2 km / 18-min drive away at 20.8494, 106.6727)."
    },
    "tags": {
      "zh-CN": [
        "中型超市",
        "从俊鲜步行 18 分",
        "紧挨 KFC"
      ],
      "zh-TW": [
        "中型量販",
        "從俊鮮走 18 分鐘",
        "鄰近KFC"
      ],
      "vi": [
        "Siêu thị",
        "Đi bộ 18 phút từ Tuân Tươi",
        "Gần KFC"
      ],
      "en": [
        "Supermarket",
        "18 min walk from Tuân Tươi",
        "Next to KFC"
      ]
    },
    "image": "/images/photo_lanchi_mart.webp",
    "verifiedAt": "2026-12-29",
    "sources": [
      "https://haiphong.alanzhu.dev/images/photo_lanchi_mart.webp",
      "https://github.com/alanxiaofeifei/HaiPhong/blob/f7cc3975d452f0a6db3870ba27d88496fccdb753/src/data/places.js#L1897-L1908"
    ]
  },
  {
    "id": "dien-may-hc",
    "googlePlaceId": "ChIJ5ekjOA57SjERgJUN7z5rDj0",
    "name": "Siêu thị Điện máy HC",
    "category": "grocery_mall",
    "zone": "walk10",
    "tier": 1,
    "rating": 4.5,
    "reviews": 10,
    "lat": 20.9180291,
    "lng": 106.6757477,
    "verifiedWalkMinFromDorm": 4,
    "address": "1 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "08:00–21:30",
    "phone": "1800 1788",
    "priceRangeVnd": "100k–5M₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "HC 家电数码大卖场（吹风机/插排）",
      "zh-TW": "HC 家電3C量販（吹風機／延長線）",
      "vi": "Siêu thị Điện máy HC",
      "en": "HC Electronics Hypermarket"
    },
    "summary": {
      "zh-CN": "宿舍旁 4 分钟的大型电器卖场，买转换插头、插线板、吹风机、电水壶、小风扇、网线最正规省心。",
      "zh-TW": "宿舍旁 4 分鐘的大型電器賣場，買吹風機、延長線、快煮壺、小電扇與轉接頭最安心。",
      "vi": "Siêu thị điện máy chính hãng sát KTX, tiện mua ổ cắm, máy sấy tóc, ấm siêu tốc, đồ điện.",
      "en": "Authorized electronics chain 4 min away—best for power strips, hair dryers, kettles, fans, and chargers."
    },
    "mustTry": {
      "zh-CN": "电水壶、加长插线板、除湿/风扇小家电",
      "zh-TW": "快煮壺、多孔延長線、電風扇與小家電",
      "vi": "Ấm siêu tốc, ổ cắm đa năng, quạt mini, phụ kiện điện thoại",
      "en": "Electric kettles, surge strips, desk fans, cables"
    },
    "inspectorNote": {
      "zh-CN": "楼上/隔壁就是 Highlands 咖啡。越南标准插座为 220V 圆孔/扁孔通用两脚为主，买三脚插头记得确认。",
      "zh-TW": "越南電壓 220V、多為兩孔圓／扁通用插頭；有保固與發票比路邊店可靠。",
      "vi": "Bảo hành chính hãng, thanh toán thẻ dễ dàng ngay góc Highlands Coffee.",
      "en": "Official warranty & card payment. Vietnam runs 220V with two-pin round/flat sockets."
    },
    "tags": {
      "zh-CN": [
        "电器数码",
        "步行 4 分",
        "正规保修"
      ],
      "zh-TW": [
        "3C家電",
        "步行4分",
        "原廠保固"
      ],
      "vi": [
        "Điện máy",
        "4 phút",
        "Chính hãng"
      ],
      "en": [
        "Electronics",
        "4-Min Walk",
        "Cards OK"
      ]
    },
    "image": "/images/hero_haiphong_thuynguyen.webp"
  },
  {
    "id": "bach-dang-retail",
    "googlePlaceId": "ChIJ-X0744h7SjERnUn8s5BVhAM",
    "name": "Xiaomi Store & YODY (Bạch Đằng)",
    "category": "grocery_mall",
    "zone": "walk10",
    "tier": 1,
    "rating": 4.9,
    "reviews": 867,
    "lat": 20.9206,
    "lng": 106.6798,
    "verifiedWalkMinFromDorm": 5,
    "address": "140–155 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "08:00–22:00",
    "phone": "",
    "priceRangeVnd": "150k–2M₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "白藤街潮流商圈（小米之家 + YODY 服饰）",
      "zh-TW": "白藤街零售商圈（小米專賣 + YODY 服飾）",
      "vi": "Cụm mua sắm Bạch Đằng (Xiaomi & YODY)",
      "en": "Bạch Đằng Strip (Xiaomi & YODY)"
    },
    "summary": {
      "zh-CN": "步行 5 分钟就能买到高分小米数码配件（5.0★/378）与越南国民优衣库 YODY（4.8★/489）基础服饰。",
      "zh-TW": "步行 5 分鐘就能逛超高評價的小米專賣店（5.0★/378）與越南國民服飾 YODY（4.8★/489）。",
      "vi": "Mua phụ kiện công nghệ tại Xiaomi (5.0★/378) và quần áo cơ bản tại YODY (4.8★/489) rất chất lượng.",
      "en": "Two standout retail stops side by side: Xiaomi Store (5.0★/378) for accessories and YODY (4.8★/489) for Vietnam’s Uniqlo-style basics."
    },
    "mustTry": {
      "zh-CN": "快充头/耳机/充电宝、透气的防晒衣与 Polo 衫",
      "zh-TW": "快充頭／行動電源／耳機、防曬薄外套與透氣上衣",
      "vi": "Sạc dự phòng Xiaomi, áo polo & áo chống nắng YODY",
      "en": "Fast chargers, power banks, UV jackets, and breathable polos"
    },
    "inspectorNote": {
      "zh-CN": "小米店支持全中文品牌辨识，YODY 衣服剪裁适合亚洲人，应急买换洗 T 恤或雨季外套超级靠谱。",
      "zh-TW": "YODY 版型適合亞洲身形、布料耐穿；急買換洗衣服或雨季薄外套很省心。",
      "vi": "Cả 2 cửa hàng đều nhận thẻ và niêm yết giá chuẩn toàn quốc.",
      "en": "Fixed national pricing and card acceptance at both storefronts."
    },
    "tags": {
      "zh-CN": [
        "小米数码",
        "国民服饰",
        "步行 5 分"
      ],
      "zh-TW": [
        "小米3C",
        "服飾採買",
        "步行5分"
      ],
      "vi": [
        "Xiaomi",
        "Thời trang",
        "Bạch Đằng"
      ],
      "en": [
        "Tech & Basics",
        "5-Min Walk",
        "Cards OK"
      ]
    },
    "image": "/images/hero_haiphong_thuynguyen.webp"
  },
  {
    "id": "fpt-long-chau-58",
    "googlePlaceId": "ChIJ46OlqFp7SjERjWUdln28h9k",
    "name": "Nhà thuốc FPT Long Châu & Phú Vinh",
    "category": "leisure_health",
    "zone": "walk10",
    "tier": 2,
    "rating": 4.4,
    "reviews": 27,
    "lat": 20.9198389,
    "lng": 106.6776393,
    "verifiedWalkMinFromDorm": 2,
    "address": "58 Bạch Đằng (Long Châu) & 99 Bạch Đằng (Phú Vinh), Núi Đèo",
    "hours": "07:00–22:30",
    "phone": "",
    "priceRangeVnd": "20k–250k₫",
    "payment": [
      "cash",
      "vietqr",
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "FPT Long Châu 连锁药局（+富荣药房）",
      "zh-TW": "FPT Long Châu 連鎖藥局（+富榮藥局）",
      "vi": "Nhà thuốc FPT Long Châu & Phú Vinh",
      "en": "FPT Long Châu & Phú Vinh Pharmacies"
    },
    "summary": {
      "zh-CN": "越南最正规的上市公司连锁药房！就在宿舍出门 2 分钟处，备药、防蚊液、电解质、创可贴与口罩首选。",
      "zh-TW": "越南最信賴的大型連鎖藥局！距宿舍僅 2 分鐘，買腸胃藥、防蚊液、電解質、維他命與 OK 繃最安心。",
      "vi": "Hệ thống nhà thuốc uy tín hàng đầu, chỉ cách KTX 2 phút. Phú Vinh (99 Bạch Đằng, 4.6★) mở tới 22:30.",
      "en": "Vietnam’s most trusted pharmacy chain just 2 min from the dorm. Backup Phú Vinh at #99 stays open till 10:30 PM (4.6★/17)."
    },
    "mustTry": {
      "zh-CN": "口服补液盐(Oresol)、防蚊喷雾、喉糖、维C、退烧止痛药",
      "zh-TW": "電解質沖劑(Oresol)、防蚊噴霧、喉糖、維他命C、OK繃",
      "vi": "Oresol, xịt muỗi, kẹo ngậm, khẩu trang, băng cá nhân",
      "en": "Oresol electrolytes, mosquito repellent, throat lozenges, plasters"
    },
    "inspectorNote": {
      "zh-CN": "药师懂英文药名（通用名/分子名），购药时直接展示药品通用英文名或翻译 App 症状描述即可，价格透明有小票。",
      "zh-TW": "藥師看得懂英文學名，買藥直接出示成分英文或翻譯軟體說明症狀即可，都有發票標價。",
      "vi": "Có thể xuất trình tên hoạt chất tiếng Anh; mua hàng luôn có hóa đơn rõ ràng.",
      "en": "Show generic English active-ingredient names for fast, accurate service; printed receipts provided."
    },
    "tags": {
      "zh-CN": [
        "步行 2 分",
        "正规连锁",
        "救急药局"
      ],
      "zh-TW": [
        "步行2分",
        "連鎖藥局",
        "價格透明"
      ],
      "vi": [
        "Nhà thuốc",
        "2 phút",
        "Uy tín"
      ],
      "en": [
        "2-Min Walk",
        "Chain Pharmacy",
        "Cards OK"
      ]
    },
    "image": "/images/cat_wellness_spa.webp"
  },
  {
    "id": "gym-anh-tu-cs2",
    "googlePlaceId": "ChIJGfRpSgB7SjERpfPUZ723Pr4",
    "name": "GYM ANH TÚ CS2 (Anh Tú Fitness Center)",
    "category": "leisure_health",
    "zone": "walk10",
    "tier": 3,
    "rating": null,
    "reviews": 0,
    "lat": 20.9203144,
    "lng": 106.6800863,
    "verifiedWalkMinFromDorm": 5,
    "address": "Tầng 3 Toà nhà Bác Mật - Ngã Tư Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "Mon–Sat 05:00–11:00, 14:00–20:30 (Sun closed)",
    "phone": "+84 855 720 989",
    "priceRangeVnd": {
      "zh-CN": "日卡 40k₫ · 月卡 400k₫ · 季卡 1.1M₫",
      "zh-TW": "單次 40k₫ · 月卡 400k₫ · 季卡 1.1M₫",
      "vi": "Ngày 40k₫ · Tháng 400k₫ · 3T 1.100k₫",
      "en": "40k₫ day · 400k₫/mo · 1.1M₫/3 mo"
    },
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [],
    "image": "/images/stock_gym.webp",
    "menuImage": {
      "src": "/images/photo_gym_anh_tu.webp",
      "type": "prices"
    },
    "displayName": {
      "zh-CN": "Gym Anh Tú CS2（同仁常去健身房）",
      "zh-TW": "Gym Anh Tú CS2（同仁常去健身房）",
      "vi": "Gym Anh Tú CS2 (Núi Đèo)",
      "en": "Gym Anh Tú CS2 (Colleague Gym)"
    },
    "summary": {
      "zh-CN": "离俊鲜宿舍仅 5 分钟（350 m）的常去健身房！早晚两段营业，现场实拍完整价目表已收录。",
      "zh-TW": "離俊鮮宿舍只要 5 分鐘（350 m）的常去健身房！早晚兩時段開放，現場價目表可直接放大看。",
      "vi": "Phòng tập quen thuộc cách Tuân Tươi chỉ 5 phút (350 m), tầng 3 tòa nhà Bác Mật.",
      "en": "The go-to colleague gym just 5 min (350 m) from Tuân Tươi—3rd floor of Bác Mật Building."
    },
    "mustTry": {
      "zh-CN": "单次 40k · 月卡 400k · 季卡 1,100k · 半年 2,400k+1月 · 年卡 4,800k+3月",
      "zh-TW": "單次 40k · 月卡 400k · 季卡 1,100k · 半年 2,400k+1月 · 年卡 4,800k+3月",
      "vi": "Ngày 40k · 1T 400k · 3T 1.100k · 6T 2.400k+1T · 1 năm 4.800k+3T",
      "en": "Day 40k · 1M 400k · 3M 1.1M · 6M 2.4M+1M · 1Y 4.8M+3M"
    },
    "inspectorNote": {
      "zh-CN": "注意三点：① 周日公休，11:00–14:00 午休；② 现场告示写明办卡后不退款、不可冻结保留（không hoàn tiền, không bảo lưu）；③ 请认准 CS2（Núi Đèo），CS1 在南边较远。实拍图二维码已打码保护。",
      "zh-TW": "注意三點：① 週日公休，11:00–14:00 午休；② 現場告示註明辦卡後不退費、不可凍結保留；③ 請認明 CS2（Núi Đèo），CS1 在南邊較遠。照片 QR Code 已遮蔽處理。",
      "vi": "Lưu ý: Nghỉ Chủ nhật và giờ trưa 11:00–14:00; đăng ký xong không hoàn tiền / không bảo lưu. Đừng nhầm với CS1 ở Đội 3.",
      "en": "Closed Sundays & 11 AM–2 PM midday. Sign states memberships are non-refundable and cannot be frozen. Go to CS2 (not CS1 south). Payment QR is blurred."
    },
    "tags": {
      "zh-CN": [
        "步行 5 分",
        "实拍价目表",
        "周日休"
      ],
      "zh-TW": [
        "步行5分",
        "實拍價目表",
        "週日公休"
      ],
      "vi": [
        "5 phút",
        "Có bảng giá",
        "Nghỉ CN"
      ],
      "en": [
        "5-Min Walk",
        "Price Board",
        "No Sunday"
      ]
    }
  },
  {
    "id": "den-pho-ma",
    "googlePlaceId": "ChIJ7T4Hvnh7SjERDHEE76DWjTA",
    "name": "Đền Phò Mã (Đền Lại Thanh tướng quân)",
    "category": "leisure_health",
    "zone": "walk10",
    "tier": 1,
    "rating": 4,
    "reviews": 7,
    "lat": 20.9192881,
    "lng": 106.6773149,
    "verifiedWalkMinFromDorm": 2,
    "address": "WM9G+PW8, 56 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "00:00–23:30",
    "phone": "+84 934 231 588",
    "priceRangeVnd": {
      "zh-CN": "免费参观",
      "zh-TW": "免費參觀",
      "vi": "Tham quan miễn phí",
      "en": "Free landmark"
    },
    "payment": [
      "cash"
    ],
    "moods": [],
    "image": "/images/photo_den_pho_ma.webp",
    "displayName": {
      "zh-CN": "Đền Phò Mã（陈朝显圣古庙）",
      "zh-TW": "Đền Phò Mã（陳朝顯聖古廟）",
      "vi": "Đền Phò Mã (56 Bạch Đằng)",
      "en": "Đền Phò Mã Historic Temple"
    },
    "summary": {
      "zh-CN": "紧邻住宿点的市级历史文化遗迹，供奉陈朝抗元名将驸马赖文清，门楼保留中文匾联。",
      "zh-TW": "緊鄰住宿點的市級歷史文化遺蹟，供奉陳朝名將駙馬賴文清，門樓仍保留漢字匾額對聯。",
      "vi": "Di tích lịch sử văn hóa cấp thành phố, thờ tướng quân triều Trần Lại Văn Thanh, cách chỉ 93 m.",
      "en": "City-designated heritage temple honoring 13th-century Trần Dynasty general Lại Văn Thanh, with classic Chinese inscriptions."
    },
    "mustTry": {
      "zh-CN": "傍晚饭后散步拍照、欣赏“陈朝显圣”传统汉字门楼",
      "zh-TW": "飯後散步欣賞「陳朝顯聖」漢字牌樓與古建築細節",
      "vi": "Dạo bộ buổi chiều và tìm hiểu nét kiến trúc cổ Núi Đèo",
      "en": "Evening stroll to see the classic Sino-Vietnamese gate inscriptions"
    },
    "inspectorNote": {
      "zh-CN": "距俊鲜宿舍仅 93 m（步行 2 分钟），出入请保持安静尊重当地信仰。",
      "zh-TW": "距俊鮮宿舍僅 93 m（步行 2 分鐘），參觀請保持安靜與禮貌。",
      "vi": "Cách Tuân Tươi 93 m; vui lòng giữ yên tĩnh và trang phục lịch sự.",
      "en": "93 m from Tuân Tươi—keep voices low and dress respectfully when visiting."
    },
    "tags": {
      "zh-CN": [
        "步行 2 分",
        "历史古迹",
        "免费打卡"
      ],
      "zh-TW": [
        "步行2分",
        "歷史古蹟",
        "免費景點"
      ],
      "vi": [
        "Di tích",
        "2 phút",
        "Bạch Đằng"
      ],
      "en": [
        "Heritage",
        "2-Min Walk",
        "Free"
      ]
    }
  },
  {
    "id": "massage-moc-huong",
    "googlePlaceId": "ChIJbyVrywJ7SjERouhhecsygd4",
    "name": "Massage Mộc Hương",
    "category": "leisure_health",
    "zone": "walk30",
    "tier": 2,
    "rating": 4.5,
    "reviews": 40,
    "lat": 20.9165764,
    "lng": 106.6697924,
    "verifiedWalkMinFromDorm": 17,
    "address": "Lô 29N2 KĐT mới Gò Gai, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "09:30–23:00",
    "phone": "0769 248 686",
    "priceRangeVnd": "200k–450k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "木香养生按摩 · Mộc Hương（正规）",
      "zh-TW": "木香養生按摩 · Mộc Hương（正規）",
      "vi": "Massage Mộc Hương (Gò Gai)",
      "en": "Mộc Hương Massage & Spa"
    },
    "summary": {
      "zh-CN": "Gò Gai 新区口碑极好的正规按摩店（4.5★ / 40），走完路/加完班周末来按肩颈足底非常解乏。",
      "zh-TW": "Gò Gai 新區高評價正規養生會館（4.5★ / 40），週末肩頸按摩或腳底放鬆超解壓。",
      "vi": "Cơ sở massage lành mạnh uy tín tại KĐT Gò Gai, mở cửa đến 23:00.",
      "en": "Clean, reputable spa in Gò Gai New Urban Area (4.5★/40)—great recovery massage until 11 PM."
    },
    "mustTry": {
      "zh-CN": "中草药足浴、肩颈推拿、精油放松 60–90 分钟",
      "zh-TW": "草本足浴、肩頸紓壓、精油指壓 60–90 分鐘",
      "vi": "Ngâm chân thảo dược, massage cổ vai gáy, tinh dầu",
      "en": "Herbal foot soak, neck/shoulder therapy, 60–90 min body massage"
    },
    "inspectorNote": {
      "zh-CN": "避坑说明：网上旧推荐的 MASSAGE AN TRANG（8 Đồng Cau）谷歌已标记永久停业，切勿白跑！直接去本家即可。",
      "zh-TW": "避雷提醒：舊文推薦的 MASSAGE AN TRANG（8 Đồng Cau）已永久停業，請勿白跑！直接來這家即可。",
      "vi": "Lưu ý: MASSAGE AN TRANG (8 Đồng Cau) đã đóng cửa vĩnh viễn trên Google Maps.",
      "en": "Closure alert: older listings for MASSAGE AN TRANG (8 Đồng Cau) are permanently closed—come here instead."
    },
    "tags": {
      "zh-CN": [
        "正规按摩",
        "4.5★",
        "开到 23:00"
      ],
      "zh-TW": [
        "正規按摩",
        "4.5★",
        "開到23:00"
      ],
      "vi": [
        "Massage",
        "Lành mạnh",
        "Gò Gai"
      ],
      "en": [
        "Reputable Spa",
        "4.5★",
        "Late Night"
      ]
    },
    "image": "/images/cat_wellness_spa.webp"
  },
  {
    "id": "97-gym",
    "googlePlaceId": "ChIJB3jCtNFxSjERTPNw9nOAuNQ",
    "name": "97 GYM",
    "category": "leisure_health",
    "zone": "walk30",
    "tier": 3,
    "rating": 5,
    "reviews": 69,
    "lat": 20.9090938,
    "lng": 106.6736155,
    "verifiedWalkMinFromDorm": 19,
    "address": "139 Phố Mới Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "05:30–21:00",
    "phone": "0931 224 666",
    "priceRangeVnd": {
      "zh-CN": "40k–60k₫/次 · 月卡约 400k–600k₫",
      "zh-TW": "40k–60k₫/次 · 月卡約 400k–600k₫",
      "vi": "40k–60k₫/buổi · Tháng ~400k–600k₫",
      "en": "40k–60k₫/visit · ~400k–600k₫/mo"
    },
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "97 GYM 健身房（5.0★ 满分 69 评）",
      "zh-TW": "97 GYM 健身房（5.0★ 滿分 69 則）",
      "vi": "97 GYM (139 Phố Mới)",
      "en": "97 GYM (5.0★)"
    },
    "summary": {
      "zh-CN": "水原健身界神级口碑（69 条评价全 5 星），器械齐、氛围好，支持单次按日体验或月卡。",
      "zh-TW": "水原健身房口碑天花板（69 則評論全 5 星），器材維護佳，可詢問單次入場或月卡。",
      "vi": "Phòng gym đạt tuyệt đối 5.0★ (69 đánh giá), máy tập mới, ngay gần Lan Chi ĐT359.",
      "en": "Unblemished 5.0★ gym (69 reviews) with modern machines and friendly staff—ask about drop-in or monthly passes."
    },
    "mustTry": {
      "zh-CN": "力量区、有氧跑步机、单次日卡体验",
      "zh-TW": "重訓區、有氧跑步機、單次體驗票",
      "vi": "Khu tạ tự do, cardio, vé tập theo buổi/tháng",
      "en": "Free weights, cardio zone, single-day trial pass"
    },
    "inspectorNote": {
      "zh-CN": "紧邻兰芝超市与 KFC（步行 19 分钟），下班或周末先练 1 小时再去隔壁吃鸡或买菜。",
      "zh-TW": "就在蘭芝超市與 KFC 旁（步行 19 分鐘），運動完順便採買超順路。",
      "vi": "Ngay sát cụm KFC & Lan Chi ĐT359; nhớ mang khăn & giày sạch.",
      "en": "Right beside KFC & Lan Chi Mart—remember to bring clean indoor shoes and a towel."
    },
    "tags": {
      "zh-CN": [
        "5.0★ 满分",
        "可办月卡",
        "步行 19 分"
      ],
      "zh-TW": [
        "5.0★滿分",
        "可辦月卡",
        "步行19分"
      ],
      "vi": [
        "Gym 5.0★",
        "Máy mới",
        "Phố Mới"
      ],
      "en": [
        "5.0★ Gym",
        "Walk-In OK",
        "19-Min Walk"
      ]
    },
    "image": "/images/stock_gym_equipment.webp"
  },
  {
    "id": "kings-billiard",
    "googlePlaceId": "ChIJ7YGHZgJ7SjERLsrGcxZiP-U",
    "name": "King's Billiard Club",
    "category": "leisure_health",
    "zone": "walk10",
    "tier": 1,
    "rating": 4,
    "reviews": 2,
    "lat": 20.9206011,
    "lng": 106.6815592,
    "verifiedWalkMinFromDorm": 8,
    "address": "19 Đồng Dộc, Thủy Đường, Thủy Nguyên, Hải Phòng",
    "hours": "24/7",
    "phone": "0966 898 609",
    "priceRangeVnd": {
      "zh-CN": "50k–80k₫ / 小时",
      "zh-TW": "50k–80k₫ / 小時",
      "vi": "50k–80k₫ / giờ",
      "en": "50k–80k₫ / hr"
    },
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "King's 台球俱乐部（24 小时）",
      "zh-TW": "King's 撞球館（24 小時）",
      "vi": "King's Billiard Club (24h)",
      "en": "King's Billiard Club (24h)"
    },
    "summary": {
      "zh-CN": "距宿舍 8 分钟的 24 小时台球室，周末晚上无聊约同事打两杆非常解压。",
      "zh-TW": "距宿舍 8 分鐘的 24 小時撞球館，週末晚上找同事打兩桿放鬆剛剛好。",
      "vi": "Quán bi-a mở 24/24 cách KTX chỉ 8 phút đi bộ, hợp rủ đồng nghiệp giải trí.",
      "en": "24-hour pool hall 8 minutes on foot—handy late-night hangout with colleagues."
    },
    "mustTry": {
      "zh-CN": "美式台球桌、冰镇饮料",
      "zh-TW": "撞球包台、冰涼飲料",
      "vi": "Bàn pool, nước giải khát",
      "en": "Hourly pool tables & cold drinks"
    },
    "inspectorNote": {
      "zh-CN": "评价较少（2 条），但胜在离宿舍近且全天候营业，去之前也可先发短信或打电话问有没有空台。",
      "zh-TW": "評論數較少（2 則），但勝在近且全天營業，建議結伴前往。",
      "vi": "Ít đánh giá nhưng mở 24/7 và rất gần KTX; đi nhóm sẽ vui hơn.",
      "en": "Few reviews so treat as casual backup; ideal with a colleague after dinner."
    },
    "tags": {
      "zh-CN": [
        "24 小时",
        "步行 8 分",
        "娱乐"
      ],
      "zh-TW": [
        "24小時",
        "步行8分",
        "撞球"
      ],
      "vi": [
        "Bi-a 24h",
        "8 phút",
        "Giải trí"
      ],
      "en": [
        "24/7",
        "Pool Hall",
        "8-Min Walk"
      ]
    },
    "image": "/images/stock_pool_table.webp"
  },
  {
    "id": "bidv-bach-dang",
    "googlePlaceId": "ChIJcY46wHh7SjERmE4iEfm9xsw",
    "name": "BIDV PGD Thủy Nguyên",
    "category": "bank",
    "zone": "walk10",
    "tier": 3,
    "rating": 3.5,
    "reviews": 11,
    "lat": 20.9197776,
    "lng": 106.67845,
    "verifiedWalkMinFromDorm": 3,
    "address": "117 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "Branch 08:00–16:30 · ATM 24/7",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "银联 0₫（历史）· 单笔 3M₫",
      "zh-TW": "銀聯 0₫（歷來）· 單筆 3M₫",
      "vi": "UnionPay 0₫ · Tối đa 3M₫",
      "en": "UnionPay 0₫ · Max 3M₫"
    },
    "payment": [
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "BIDV 银行 · 银联取现首选（3 分钟）",
      "zh-TW": "BIDV 銀行 · 銀聯提款首選（3 分鐘）",
      "vi": "BIDV PGD Thủy Nguyên (117 Bạch Đằng)",
      "en": "BIDV Bank & ATM (Best UnionPay Nearby)"
    },
    "summary": {
      "zh-CN": "距宿舍仅 3 分钟、带中文操作界面的国有大行！银联借记卡历史免本地机具费，单笔上限 300 万盾。",
      "zh-TW": "距宿舍僅 3 分鐘、支援中文介面的國營大行！銀聯金融卡歷來免當地機台費，單筆上限 300 萬盾。",
      "vi": "Ngân hàng lớn cách KTX 3 phút, có giao diện tiếng Trung; ưu tiên hàng đầu cho thẻ UnionPay.",
      "en": "State-owned giant 3 min away with Chinese UI—top local pick for UnionPay debit withdrawals (3M₫/txn cap)."
    },
    "mustTry": {
      "zh-CN": "银联卡（62 开头）取现，Visa/MC 外卡请改去 VPBank",
      "zh-TW": "銀聯卡提款（留意螢幕費用提示）；Visa/MC 國外卡改去 VPBank",
      "vi": "Rút thẻ UnionPay; nếu dùng Visa/MC nên sang VPBank",
      "en": "Use UnionPay debit here; avoid using Visa/MC (~3% fee min 50k₫)"
    },
    "inspectorNote": {
      "zh-CN": "注意：柜台周末休息，24/7 ATM 可直接取现。按下确认前务必核对屏幕是否显示额外手续费，若跳出 DCC 一律选 VND！",
      "zh-TW": "櫃檯週末公休，24/7 ATM 可隨時領錢。確認前務必看螢幕有無加收手續費，遇到 DCC 一律選 VND！",
      "vi": "Quầy giao dịch nghỉ cuối tuần, ATM 24/7. Luôn chọn VND để tránh phí chuyển đổi DCC.",
      "en": "Counter closed weekends; ATM is 24/7. Always check fee prompt and decline DCC conversion."
    },
    "tags": {
      "zh-CN": [
        "银联首选",
        "中文界面",
        "步行 3 分"
      ],
      "zh-TW": [
        "銀聯首選",
        "中文介面",
        "提款機"
      ],
      "vi": [
        "UnionPay 0₫",
        "Tiếng Trung",
        "ATM 24/7"
      ],
      "en": [
        "UnionPay #1",
        "Chinese UI",
        "3-Min Walk"
      ]
    },
    "image": "/images/banking_lifestyle_guide.webp"
  },
  {
    "id": "vpbank-dt359",
    "googlePlaceId": "ChIJGw4MnQx7SjERN9tFVkvXuss",
    "name": "VPBank Thủy Nguyên (ĐT359)",
    "category": "bank",
    "zone": "walk30",
    "tier": 3,
    "rating": 2.3,
    "reviews": 9,
    "lat": 20.9105282,
    "lng": 106.6736972,
    "verifiedWalkMinFromDorm": 17,
    "address": "WM6F+5FJ ĐT359, Thủy Sơn, Thủy Nguyên, Hải Phòng",
    "hours": "ATM 24/7",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "Visa/MC 0₫ · 单笔 5M–10M₫",
      "zh-TW": "Visa/MC 0₫ · 單筆 5M–10M₫",
      "vi": "Visa/MC 0₫ · Tối đa 5M–10M₫",
      "en": "Visa/MC 0₫ · 5M–10M₫ cap"
    },
    "payment": [
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "VPBank · 2026 外卡 Visa/MC 首选",
      "zh-TW": "VPBank · 2026 國外 Visa/MC 首選",
      "vi": "VPBank Thủy Nguyên (ĐT359)",
      "en": "VPBank ATM (2026 #1 Foreign Card)"
    },
    "summary": {
      "zh-CN": "2026 年少有的 Visa / Mastercard 外卡 0₫ 本地机具费神机！单笔限额高达 5M–10M₫，取大额最划算。",
      "zh-TW": "2026 年少數仍維持 Visa / Mastercard 國外卡 0₫ 機台費的神機！單筆最高 5M–10M₫。",
      "vi": "Ngân hàng hiếm hoi năm 2026 miễn phí máy ATM cho thẻ Visa/Mastercard quốc tế (hạn mức 5M–10M₫).",
      "en": "Vietnam’s #1 foreign-card ATM in 2026: 0₫ local surcharge on Visa/Mastercard with generous 5M–10M₫ withdrawal limits."
    },
    "mustTry": {
      "zh-CN": "Visa / MC 借记卡大额取现；银联卡 2025/9 新合作请先看机身贴纸",
      "zh-TW": "Visa / MC 大額提款；銀聯卡 2025/9 新合作，請先確認機身貼紙與螢幕提示",
      "vi": "Rút thẻ Visa/MC miễn phí; thẻ UnionPay cần kiểm tra logo & màn hình",
      "en": "Ideal for Visa/MC foreign debit. Partnered with UnionPay in Sep 2025—verify UnionPay logo on machine."
    },
    "inspectorNote": {
      "zh-CN": "谷歌低分主要是对柜台排队效率吐槽；纯去 ATM 非常香！南边还有一家 57–86 Phố Mới 网点可备用。",
      "zh-TW": "低分主要來自臨櫃排隊速度，單純使用 ATM 非常划算！另有一間 57–86 Phố Mới 據點備用。",
      "vi": "Điểm thấp do chờ quầy; rút ATM 24/7 cực tiện. Dự phòng tại 57–86 Phố Mới.",
      "en": "Low Google score reflects teller queues, not the ATM. Backup branch exists at 57–86 Phố Mới."
    },
    "tags": {
      "zh-CN": [
        "外卡 0₫",
        "单笔 10M",
        "步行 17 分"
      ],
      "zh-TW": [
        "外卡0₫",
        "額度最高",
        "步行17分"
      ],
      "vi": [
        "Visa/MC 0₫",
        "Hạn mức cao",
        "ATM 24/7"
      ],
      "en": [
        "Visa/MC 0₫",
        "5M–10M Cap",
        "17-Min Walk"
      ]
    },
    "image": "/images/banking_lifestyle_guide.webp"
  },
  {
    "id": "vietinbank-bach-dang",
    "googlePlaceId": "ChIJyTuIrn57SjERF3gGY3YChR8",
    "name": "VietinBank PGD Thủy Nguyên",
    "category": "bank",
    "zone": "walk10",
    "tier": 2,
    "rating": 3.5,
    "reviews": 33,
    "lat": 20.9207946,
    "lng": 106.68018,
    "verifiedWalkMinFromDorm": 5,
    "address": "181 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "ATM 24/7",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "银联 0₫（反馈）· Visa 4%",
      "zh-TW": "銀聯 0₫（回報）· Visa 4%",
      "vi": "UnionPay 0₫ · Visa 4%",
      "en": "UnionPay 0₫ · Visa 4%"
    },
    "payment": [
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "VietinBank · 银联备选（Visa 避坑）",
      "zh-TW": "VietinBank · 銀聯備選（Visa 避開）",
      "vi": "VietinBank (181 Bạch Đằng)",
      "en": "VietinBank ATM (UnionPay Backup)"
    },
    "summary": {
      "zh-CN": "ATM 独立评分 4.3★/8，距宿舍步行 5 分钟。银联卡反馈 0₫ 但单笔仅 2M₫；外卡 Visa/MC 极贵请勿用！",
      "zh-TW": "ATM 單獨評分 4.3★，步行 5 分鐘。銀聯卡回報 0₫ 但單筆僅 2M₫；國外 Visa/MC 手續費極高勿用！",
      "vi": "ATM ổn định cách KTX 5 phút. Thẻ UnionPay được ghi nhận 0₫ (hạn mức 2M); Visa/MC phí rất cao 4%.",
      "en": "Reliable 24/7 ATM 5 min away (ATM rated 4.3★). UnionPay reported 0₫ (2M cap), but Visa/MC incurs a harsh 4% fee."
    },
    "mustTry": {
      "zh-CN": "仅限银联卡小额应急取现（BIDV 吐不出钞时用）",
      "zh-TW": "僅限銀聯卡備用提款（BIDV 缺鈔時替代）",
      "vi": "Chỉ nên rút thẻ UnionPay dự phòng (tránh dùng Visa/MC)",
      "en": "Use only as a UnionPay fallback if BIDV is out of cash"
    },
    "inspectorNote": {
      "zh-CN": "2026 年 4 月官方费率表对外国 Visa/MC/Diners 收取 4%（最低 80,000₫ 未含税），千万别插错卡！",
      "zh-TW": "2026/4 官方費率對國外 Visa/MC 收 4%（最低 80,000₫ 未稅），切勿插錯卡！",
      "vi": "Biểu phí 04/2026 thu 4% (tối thiểu 80.000₫ chưa VAT) với thẻ Visa/MC nước ngoài.",
      "en": "April 2026 tariff charges 4% (min 80k₫ excl. VAT) on foreign Visa/MC/Diners—UnionPay only!"
    },
    "tags": {
      "zh-CN": [
        "银联次选",
        "禁插 Visa",
        "步行 5 分"
      ],
      "zh-TW": [
        "銀聯次選",
        "勿插Visa",
        "步行5分"
      ],
      "vi": [
        "UnionPay OK",
        "Tránh Visa",
        "5 phút"
      ],
      "en": [
        "UP Backup",
        "No Visa/MC",
        "5-Min Walk"
      ]
    },
    "image": "/images/banking_lifestyle_guide.webp"
  },
  {
    "id": "techcombank-bach-dang",
    "googlePlaceId": "ChIJUYVtR4V7SjERwWLQ_u3wIBk",
    "name": "Techcombank CN Thủy Nguyên",
    "category": "bank",
    "zone": "walk10",
    "tier": 2,
    "rating": 3.3,
    "reviews": 26,
    "lat": 20.9200027,
    "lng": 106.6788582,
    "verifiedWalkMinFromDorm": 3,
    "address": "104 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "Branch Mon–Fri · CDM 24/7",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "外卡取现 66k₫ · 本地开户首选",
      "zh-TW": "外卡提款 66k₫ · 本地開戶首選",
      "vi": "Rút thẻ ngoại 66k₫ · Nên mở TK",
      "en": "66k₫ flat · Best local VND acct"
    },
    "payment": [
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "Techcombank · 办本地卡开 VietQR 首选",
      "zh-TW": "Techcombank · 開立本地戶/VietQR 首選",
      "vi": "Techcombank (104 Bạch Đằng)",
      "en": "Techcombank (Best for Local VND Account)"
    },
    "summary": {
      "zh-CN": "外卡 ATM 取现固定收 66,000₫ 不推荐；但它是长期驻越开立本地银行卡、免手续费刷 VietQR 的最好选择！",
      "zh-TW": "國外卡直接領現收 66,000₫ 偏貴不推；但若打算長期派駐，帶護照工作簽開戶用 VietQR 免手續費超好用！",
      "vi": "Không nên rút thẻ ngoại (phí 66.000₫), nhưng là ngân hàng số 1 để mở tài khoản nội địa dùng VietQR miễn phí.",
      "en": "Expensive for foreign ATM withdrawals (66k₫ flat), yet widely praised as the #1 bank for opening a local VND + VietQR account."
    },
    "mustTry": {
      "zh-CN": "携带护照 + 有效签证/工作证/暂住证开户，全越餐馆扫码免现金",
      "zh-TW": "帶護照 + 工作簽證／暫住證開戶，全越南餐廳掃碼免帶現金",
      "vi": "Mang hộ chiếu + visa/TRC để mở tài khoản và app Techcombank Mobile",
      "en": "Bring passport + valid visa/work permit/TRC to open a fee-free VietQR mobile account"
    },
    "inspectorNote": {
      "zh-CN": "带 24/7 存取款一体机（CDM），一旦开了本地户，平时去 Chợ 和路边小吃店也能直接扫二维码，彻底告别厚厚的零钱。",
      "zh-TW": "設有 24/7 存取款機（CDM）；有本地帳戶後在路邊小吃攤也能掃 VietQR，免找一堆零錢。",
      "vi": "Có máy CDM 24/7; app tiếng Anh mượt, chuyển khoản 24/7 miễn phí.",
      "en": "Great English mobile app and 24/7 cash deposit machines (CDM) right around the corner."
    },
    "tags": {
      "zh-CN": [
        "开户首选",
        "VietQR",
        "步行 3 分"
      ],
      "zh-TW": [
        "開戶首選",
        "VietQR",
        "步行3分"
      ],
      "vi": [
        "Mở tài khoản",
        "VietQR",
        "CDM 24/7"
      ],
      "en": [
        "Open Acct",
        "VietQR",
        "3-Min Walk"
      ]
    },
    "image": "/images/banking_lifestyle_guide.webp"
  },
  {
    "id": "sacombank-bach-dang",
    "googlePlaceId": "ChIJnaoEKHl7SjERMnOLyD0KTcY",
    "name": "Sacombank PGD Thủy Nguyên",
    "category": "bank",
    "zone": "walk10",
    "tier": 1,
    "rating": 1.8,
    "reviews": 17,
    "lat": 20.9196513,
    "lng": 106.6783048,
    "verifiedWalkMinFromDorm": 2,
    "address": "111–113 Bạch Đằng, Núi Đèo, Thủy Nguyên, Hải Phòng",
    "hours": "CDM 24/7",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "银联 ~1.5% · Visa 2% (最低 50k)",
      "zh-TW": "銀聯 ~1.5% · Visa 2% (最低 50k)",
      "vi": "UnionPay ~1,5% · Visa 2% (min 50k)",
      "en": "UnionPay ~1.5% · Visa 2% (min 50k)"
    },
    "payment": [
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "Sacombank · 最近应急取现（有费）",
      "zh-TW": "Sacombank · 最近應急提款（有收費）",
      "vi": "Sacombank (111–113 Bạch Đằng)",
      "en": "Sacombank ATM (Emergency Backup)"
    },
    "summary": {
      "zh-CN": "全区离宿舍最近的银行网点（2 分钟，24/7 CDM），但无论银联或 Visa 均收手续费，仅作应急。",
      "zh-TW": "離宿舍最近的提款點（2 分鐘，24/7 CDM），但銀聯與 Visa 都會收手續費，僅限應急。",
      "vi": "Sát KTX nhất nhưng có thu phí thẻ ngoại (Visa 2% tối thiểu 50k, UnionPay ~1.5%).",
      "en": "Closest ATM to the dorm (2-min walk), though it charges fees on both UnionPay (~1.5%) and Visa/MC (2%, min 50k₫)."
    },
    "mustTry": {
      "zh-CN": "半夜急需现金且 BIDV/VietinBank 均故障时兜底",
      "zh-TW": "深夜急需現金且 BIDV/VietinBank 無法提款時備用",
      "vi": "Chỉ dùng khi các máy miễn phí xung quanh hết tiền",
      "en": "Backup only when BIDV or VPBank is down"
    },
    "inspectorNote": {
      "zh-CN": "就在 BIDV 隔壁几步路，平日优先走多 1 分钟去 BIDV 省钱。",
      "zh-TW": "就在 BIDV 隔壁而已，平時多走 1 分鐘去 BIDV 更省手續費。",
      "vi": "Ngay sát BIDV (117 Bạch Đằng) — ưu tiên rút bên BIDV trước.",
      "en": "Literally doors away from BIDV—walk 30 seconds more to save fees."
    },
    "tags": {
      "zh-CN": [
        "步行 2 分",
        "有手续费",
        "应急"
      ],
      "zh-TW": [
        "步行2分",
        "收手續費",
        "應急"
      ],
      "vi": [
        "2 phút",
        "Có phí",
        "Dự phòng"
      ],
      "en": [
        "2-Min Walk",
        "Charges Fee",
        "Backup"
      ]
    },
    "image": "/images/banking_lifestyle_guide.webp"
  },
  {
    "id": "vietcombank-quang-minh",
    "googlePlaceId": "ChIJM6u0Dot7SjER8807s4a5wtM",
    "name": "Vietcombank Đông Hải Phòng",
    "category": "bank",
    "zone": "walk30",
    "tier": 1,
    "rating": 4.1,
    "reviews": 39,
    "lat": 20.9078942,
    "lng": 106.6726184,
    "verifiedWalkMinFromDorm": 20,
    "address": "Số 12–13 LK 20 KĐT Quang Minh, Thủy Nguyên, Hải Phòng",
    "hours": "Branch 08:00–16:30 · ATM 24/7",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "银联 ~22k₫ · Visa 50k–55k₫",
      "zh-TW": "銀聯 ~22k₫ · Visa 50k–55k₫",
      "vi": "UnionPay ~22k₫ · Visa 50k–55k₫",
      "en": "UnionPay ~22k₫ · Visa 50k–55k₫"
    },
    "payment": [
      "card"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "Vietcombank 外贸银行（中文界面）",
      "zh-TW": "Vietcombank 外貿銀行（中文介面）",
      "vi": "Vietcombank Đông Hải Phòng (Quang Minh)",
      "en": "Vietcombank (Chinese UI, Flat Fee)"
    },
    "summary": {
      "zh-CN": "越南最权威的国有外贸大行（4.1★/39），ATM 支持中文且柜台专业，外卡取现收中等固定手续费。",
      "zh-TW": "越南規模最大的外貿銀行（4.1★/39），ATM 有中文介面，手續費為固定中等金額。",
      "vi": "Ngân hàng uy tín hàng đầu (4.1★/39), ATM có tiếng Trung nhưng có phụ phí cố định nhỏ.",
      "en": "Respected major bank (4.1★/39) with Chinese ATM menus and predictable moderate flat fees."
    },
    "mustTry": {
      "zh-CN": "需外币兑换业务或顺路逛光明新区时使用",
      "zh-TW": "需要外幣兌換櫃檯服務或順路經過光明新區時使用",
      "vi": "Rút dự phòng hoặc đổi ngoại tệ tại quầy trong giờ hành chính",
      "en": "Reliable backup ATM or official currency-exchange counter"
    },
    "inspectorNote": {
      "zh-CN": "单笔上限偏低（银联多为 2M₫，收 ~22k₫），若要一次取大额请直接去北边几百米的 VPBank。",
      "zh-TW": "單筆限額偏小（銀聯約 2M₫），想一次領大額建議走去北邊幾百公尺的 VPBank。",
      "vi": "Cách VPBank ĐT359 chỉ vài trăm mét; rút số tiền lớn nên ghé VPBank.",
      "en": "Just a few hundred meters south of VPBank—walk north to VPBank for bigger fee-free Visa/MC withdrawals."
    },
    "tags": {
      "zh-CN": [
        "中文界面",
        "正规大行",
        "4.1★"
      ],
      "zh-TW": [
        "中文介面",
        "大型銀行",
        "4.1★"
      ],
      "vi": [
        "Tiếng Trung",
        "Uy tín",
        "Quang Minh"
      ],
      "en": [
        "Chinese UI",
        "4.1★ Branch",
        "Flat Fee"
      ]
    },
    "image": "/images/banking_lifestyle_guide.webp"
  },
  {
    "id": "hao-phuc-restaurant",
    "atAnchor": "haophuc",
    "googlePlaceId": null,
    "name": "Nhà hàng tại Hào Phúc Hotel",
    "category": "dining",
    "zone": "haophuc_vsip",
    "tier": 1,
    "rating": null,
    "reviews": null,
    "lat": ANCHOR_BY_ID.haophuc.lat,
    "lng": ANCHOR_BY_ID.haophuc.lng,
    "address": "Hào Phúc Hotel, Lô 103 + 104 Thôn Bấc Vang, Dương Quan, Hải Phòng",
    "hours": "07:00–10:00",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "成人早餐 140,000₫/位",
      "zh-TW": "成人早餐每人 140,000₫",
      "vi": "Bữa sáng 140.000₫/người lớn",
      "en": "Breakfast 140,000₫ per adult"
    },
    "payment": [],
    "moods": [],
    "displayName": {
      "zh-CN": "豪福酒店餐厅 · 自助早餐",
      "zh-TW": "豪福飯店餐廳 · 自助早餐",
      "vi": "Nhà hàng tại Hào Phúc Hotel · Buffet sáng",
      "en": "Hào Phúc Hotel restaurant · Breakfast buffet"
    },
    "summary": {
      "zh-CN": "住在豪福，早上可以先在酒店吃自助餐。Trip.com 列出的每日 07:00–10:00 和成人价仅适用于早餐。",
      "zh-TW": "住在豪福，早上可以先在飯店吃自助餐。Trip.com 列出的每日 07:00–10:00 和成人費用僅適用於早餐。",
      "vi": "Khách lưu trú tại Hào Phúc có thể ăn sáng ngay tại khách sạn. Khung giờ 07:00–10:00 hằng ngày và giá người lớn trên Trip.com chỉ áp dụng cho buffet sáng.",
      "en": "Staying at Hào Phúc? You can have breakfast at the hotel. Trip.com lists daily hours of 07:00–10:00 and an adult price for the breakfast buffet only."
    },
    "mustTry": {
      "zh-CN": "自助早餐有中式、西式和当地风味可选。",
      "zh-TW": "自助早餐有中式、西式和在地風味可選。",
      "vi": "Buffet sáng gồm món Trung Hoa, món Tây và món địa phương.",
      "en": "Choose from Chinese, Western and local dishes at breakfast."
    },
    "inspectorNote": {
      "zh-CN": "地图导航到豪福酒店。请向前台确认餐厅入口、房费是否含早。非住客或想吃午晚餐，先问能否用餐和当天价格。",
      "zh-TW": "地圖會導到豪福飯店。請先向櫃檯確認餐廳入口和房價是否含早餐。沒住宿或想吃午、晚餐，建議先問能否用餐及當天費用。",
      "vi": "Bản đồ dẫn đến khách sạn Hào Phúc. Hỏi lễ tân lối vào nhà hàng và giá phòng có bao gồm bữa sáng không. Nếu không lưu trú hoặc muốn ăn trưa, tối, hãy hỏi trước về phục vụ và giá trong ngày.",
      "en": "Directions lead to Hào Phúc Hotel. Ask reception where to enter and whether your room includes breakfast. For visitors, lunch or dinner, check availability and prices first."
    },
    "tags": {
      "zh-CN": ["豪福酒店", "自助早餐"],
      "zh-TW": ["豪福飯店", "自助早餐"],
      "vi": ["Khách sạn Hào Phúc", "Buffet sáng"],
      "en": ["Hào Phúc Hotel", "Breakfast buffet"]
    },
    "image": "/images/dining_michelin_spread.webp",
    "verifiedAt": "2026-12-29",
    "sources": [
      "https://vn.trip.com/hotels/haiphong-hotel-detail-130863526/hao-phuc-hotel/",
      "https://www.trivago.sg/en-SG/oar/serviced-apartment-h%C3%A0o-ph%C3%BAc-hotel-h%E1%BA%A3i-ph%C3%B2ng?search=100-47642204"
    ]
  },
  {
    "id": "huong-sen-vsip",
    "googlePlaceId": "ChIJ1T9ALeB7SjERtBZBOBnJaF8",
    "name": "Nhà hàng Hương Sen",
    "category": "dining",
    "zone": "haophuc_vsip",
    "tier": 2,
    "rating": 4.4,
    "reviews": 17,
    "lat": 20.9035763,
    "lng": 106.6865734,
    "verifiedWalkMinFromDorm": 38,
    "driveMinFromDorm": 8,
    "address": "Đường 9C, VSIP Hải Phòng (gần Hào Phúc Hotel)",
    "hours": "24/7",
    "phone": "",
    "priceRangeVnd": "150k–300k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "viet"
    ],
    "displayName": {
      "zh-CN": "香莲餐厅 · Hương Sen（豪福旁 24h）",
      "zh-TW": "香蓮餐廳 · Hương Sen（豪福旁 24h）",
      "vi": "Nhà hàng Hương Sen (VSIP 9C)",
      "en": "Hương Sen Restaurant (24h · Near Hào Phúc)"
    },
    "summary": {
      "zh-CN": "豪福酒店步行仅 4 分钟！全天候 24 小时营业，24 小时营业，下班聚餐、早到或夜宵都非常方便。",
      "zh-TW": "豪福飯店步行只要 4 分鐘！24 小時全年無休，24 小時營業，下班聚餐或宵夜都很方便。",
      "vi": "Chỉ cách khách sạn Hào Phúc 4 phút đi bộ, mở cửa 24/24 ngay mặt đường 9C VSIP.",
      "en": "Just 4 minutes on foot from Hào Phúc Hotel and open 24/7—effortless option for late shifts or group meals."
    },
    "mustTry": {
      "zh-CN": "越式合菜、海鲜热炒、清晨热汤粉",
      "zh-TW": "越式合菜、現炒海鮮、早晚熱湯河粉",
      "vi": "Món cơm Việt, hải sản xào, phở đêm",
      "en": "Vietnamese banquet dishes, wok seafood, 24h noodle soup"
    },
    "inspectorNote": {
      "zh-CN": "若从俊鲜宿舍出发约 8 分钟车程（步行 38 分钟）；适合与入住豪福酒店的同仁汇合用餐。",
      "zh-TW": "從俊鮮宿舍開車約 8 分鐘；適合與入住豪福飯店的同仁會合用餐。",
      "vi": "Tối ưu nhất khi đi cùng đồng nghiệp ở khu Hào Phúc.",
      "en": "Best used when meeting colleagues staying at Hào Phúc (8-min drive / 38-min walk from Tuân Tươi)."
    },
    "tags": {
      "zh-CN": [
        "豪福 4 分",
        "24 小时",
        "聚餐便利"
      ],
      "zh-TW": [
        "豪福4分",
        "24小時",
        "聚餐方便"
      ],
      "vi": [
        "Sát Hào Phúc",
        "Mở 24/7",
        "Đường 9C"
      ],
      "en": [
        "4m Hào Phúc",
        "Open 24/7",
        "Hosting"
      ]
    },
    "image": "/images/dining_michelin_spread.webp"
  },
  {
    "id": "happy-beer-garden",
    "googlePlaceId": "ChIJG2-j0Yt7SjERLIEbLUNedNY",
    "name": "Happy Beer Garden & The King Beer Garden",
    "category": "dining",
    "zone": "haophuc_vsip",
    "tier": 2,
    "rating": 4.9,
    "reviews": 40,
    "lat": 20.9066544,
    "lng": 106.6795683,
    "verifiedWalkMinFromDorm": 24,
    "driveMinFromDorm": 6,
    "address": "TDP Thủy Sơn 1 / 68B Trần Hưng Đạo, Thủy Nguyên, Hải Phòng",
    "hours": "17:00–02:00",
    "phone": "",
    "priceRangeVnd": "180k–350k₫",
    "payment": [
      "cash",
      "vietqr"
    ],
    "moods": [
      "bbq"
    ],
    "displayName": {
      "zh-CN": "Happy / The King 精酿啤酒花园",
      "zh-TW": "Happy / The King 露天啤酒花園",
      "vi": "Happy Beer Garden & The King",
      "en": "Happy & The King Beer Gardens"
    },
    "summary": {
      "zh-CN": "豪福酒店步行 6 分钟的夜生活聚点！Happy（4.9★/19）与隔壁 The King（4.6★/21）营业至凌晨 02:00。",
      "zh-TW": "豪福飯店步行 6 分鐘的夜晚小酌好去處！兩家合計 40 則高分評價，營業至凌晨 02:00。",
      "vi": "Tụ điểm bia sân vườn mở tới 2h sáng gần khách sạn Hào Phúc (6 phút đi bộ), rất hợp liên hoan nhóm.",
      "en": "Open-air nightspots 6 min from Hào Phúc (and walkable in 24 min from Tuân Tươi), open till 2 AM for team drinks."
    },
    "mustTry": {
      "zh-CN": "冰镇扎啤塔、烤鱿鱼、椒盐蛙腿/烧烤下酒菜",
      "zh-TW": "冰啤酒塔、烤魷魚、炭烤串燒與下酒熱炒",
      "vi": "Tháp bia lạnh, mực nướng, đồ nhắm Hải Phòng",
      "en": "Chilled beer towers, grilled squid, charcoal skewers"
    },
    "inspectorNote": {
      "zh-CN": "从俊鲜宿舍也能直接步行 24 分钟到达，但喝完酒强烈建议直接叫 Grab 汽车或骑手代驾回宿舍。",
      "zh-TW": "從俊鮮宿舍步行 24 分鐘也能到，小酌後建議叫 Grab 平安回宿舍。",
      "vi": "Uống bia xong nhớ gọi Grab về KTX an toàn.",
      "en": "Walkable from both anchors, but always book a quick Grab home after drinks."
    },
    "tags": {
      "zh-CN": [
        "凌晨 02:00",
        "精酿小酌",
        "豪福 6 分"
      ],
      "zh-TW": [
        "開到02:00",
        "下班小酌",
        "豪福6分"
      ],
      "vi": [
        "Bia sân vườn",
        "Tới 02:00",
        "Liên hoan"
      ],
      "en": [
        "Until 2 AM",
        "Beer Garden",
        "Team Night"
      ]
    },
    "image": "/images/cat_viet_bbq.webp"
  },
  {
    "id": "vincom-vu-yen",
    "googlePlaceId": "ChIJKaknT417SjERAy4DnlVcT_4",
    "name": "Vincom Mega Mall Royal Island (Vũ Yên)",
    "category": "grocery_mall",
    "zone": "excursion",
    "tier": 3,
    "rating": 4.4,
    "reviews": 849,
    "lat": 20.8778237,
    "lng": 106.7179933,
    "driveMinFromDorm": 21,
    "address": "Lô CCĐT-01 Đảo Vũ Yên, Thủy Nguyên, Hải Phòng",
    "hours": "10:00–22:00",
    "phone": "",
    "priceRangeVnd": "200k–600k₫",
    "payment": [
      "cash",
      "vietqr",
      "card",
      "nfc"
    ],
    "moods": [
      "bbq",
      "chinese",
      "cafe"
    ],
    "displayName": {
      "zh-CN": "武安岛 Vincom 巨无霸 Mall（+天龙火锅）",
      "zh-TW": "武安島 Vincom 大型商場（+天龍火鍋）",
      "vi": "Vincom Mega Mall Royal Island (Vũ Yên)",
      "en": "Vincom Mega Mall Royal Island"
    },
    "summary": {
      "zh-CN": "水原最顶级的现代购物中心（849 条评价）！内设天龙火锅（Tian Long 4.8★/338）、Phê La 网红茶饮与 K-Park 河滨步道。",
      "zh-TW": "水原最頂級的現代購物中心（849 則評價）！必吃天龍火鍋（4.8★/338）、Phê La 茶飲，還能逛 K-Park 河濱公園。",
      "vi": "Đại trung tâm thương mại hiện đại nhất Hải Phòng mới: có lẩu Tian Long (4.8★), Phê La và phố đi bộ K-Park.",
      "en": "The flagship modern mall on Vũ Yên Island (849 reviews). Home to Tian Long hotpot (4.8★/338), Phê La tea, and K-Park riverside walk."
    },
    "mustTry": {
      "zh-CN": "天龙火锅（Tian Long）、Phê La 乌龙鲜奶茶、全楼刷卡买品牌服饰",
      "zh-TW": "天龍火鍋（Tian Long）、Phê La 烏龍鮮奶茶、品牌專櫃吹冷氣",
      "vi": "Lẩu bò tươi Tian Long, trà ô long Phê La, mua sắm & dạo K-Park",
      "en": "Tian Long hotpot, Phê La oolong tea, full card-friendly retail"
    },
    "inspectorNote": {
      "zh-CN": "距宿舍 8.1 km / 驾车 21 分钟，超出步行圈；强烈建议周末约同事拼 Grab 或以后买了电瓶车来此消磨半天。",
      "zh-TW": "距宿舍 8.1 km／車程 21 分鐘，超出步行圈；週末揪同事叫 Grab 或日後騎電動機車來玩半天最過癮！",
      "vi": "Cách KTX 8,1 km / 21 phút lái xe. Lý tưởng khi đi Grab nhóm hoặc có xe máy điện.",
      "en": "8.1 km / 21-min drive—save for Grab weekends or once you get an e-bike."
    },
    "tags": {
      "zh-CN": [
        "现代大 Mall",
        "天龙火锅",
        "打车 21 分"
      ],
      "zh-TW": [
        "大型商場",
        "天龍火鍋",
        "車程21分"
      ],
      "vi": [
        "Mega Mall",
        "Lẩu Tian Long",
        "Vũ Yên"
      ],
      "en": [
        "Mega Mall",
        "Hotpot & Tea",
        "21-Min Drive"
      ]
    },
    "image": "/images/hero_haiphong_thuynguyen.webp"
  },
  {
    "id": "bac-song-cam",
    "googlePlaceId": "ChIJjfzSbgB7SjERLhJeztlU74Y",
    "name": "Trung tâm Chính trị - Hành chính Bắc Sông Cấm",
    "category": "leisure_health",
    "zone": "excursion",
    "tier": 2,
    "rating": 4.7,
    "reviews": 104,
    "lat": 20.8821839,
    "lng": 106.6790562,
    "driveMinFromDorm": 9,
    "address": "VMJH+VJF KĐT Bắc Sông Cấm, Thủy Nguyên, Hải Phòng",
    "hours": "24/7 (Open Plaza)",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "免费散步",
      "zh-TW": "免費散步",
      "vi": "Tham quan miễn phí",
      "en": "Free open plaza"
    },
    "payment": [
      "cash"
    ],
    "moods": [],
    "displayName": {
      "zh-CN": "北禁江海防新行政中心广场",
      "zh-TW": "北禁江海防新市政中心廣場",
      "vi": "Trung tâm Chính trị - Hành chính Bắc Sông Cấm",
      "en": "Bắc Sông Cấm Civic Plaza"
    },
    "summary": {
      "zh-CN": "海防市全新地标建筑群（4.7★ / 104），傍晚灯光绝美、广场开阔凉爽，非常适合未来骑车夜逛或拍照打卡。",
      "zh-TW": "海防市全新地標建築群（4.7★ / 104），傍晚點燈氣勢磅礴、廣場開闊涼風吹拂，拍照散步超舒服。",
      "vi": "Biểu tượng kiến trúc mới của Hải Phòng, quảng trường rộng thoáng, lên đèn buổi tối cực đẹp.",
      "en": "Hải Phòng’s sweeping new civic complex (4.7★/104)—airy illuminated plaza ideal for sunset strolls and photos."
    },
    "mustTry": {
      "zh-CN": "日落 17:30–19:30 拍照打卡、广场吹风散步",
      "zh-TW": "夕陽 17:30–19:30 拍照打卡、廣場吹風散步",
      "vi": "Dạo mát hoàng hôn và chụp ảnh kiến trúc mới",
      "en": "Golden-hour architecture photos & evening promenade"
    },
    "inspectorNote": {
      "zh-CN": "距宿舍 4.9 km / 驾车 9 分钟（步行需 1 小时+）。可作为去武安岛 Vincom 前顺路停留的免费景点。",
      "zh-TW": "距宿舍 4.9 km／車程 9 分鐘。很適合排在前往武安島 Vincom 之前順路拍照。",
      "vi": "Cách KTX 4,9 km / 9 phút lái xe; tiện ghép lịch đi Vincom Vũ Yên.",
      "en": "4.9 km / 9-min drive from dorm—easy warm-up stop on the way to Vũ Yên Mega Mall."
    },
    "tags": {
      "zh-CN": [
        "新地标",
        "车程 9 分",
        "免费拍照"
      ],
      "zh-TW": [
        "新地標",
        "車程9分",
        "免費散步"
      ],
      "vi": [
        "Check-in",
        "Quảng trường",
        "9 phút xe"
      ],
      "en": [
        "Landmark",
        "9-Min Drive",
        "Free Walk"
      ]
    },
    "image": "/images/stock_hoang_van_thu_bridge.webp"
  },
  {
    "id": "hien-minh-68",
    "googlePlaceId": null,
    "name": "Nhà Hàng Hiển Minh 68",
    "category": "dining",
    "zone": "walk30",
    "tier": 1,
    "rating": 4.1,
    "reviews": 214,
    "lat": 20.9097254,
    "lng": 106.6727073,
    "address": "Đường 25 tháng 10, Tổ dân phố 1, Phường Thủy Nguyên, Thành phố Hải Phòng",
    "hours": "08:30–22:00",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "以店内菜单为准",
      "zh-TW": "請看店內菜單",
      "vi": "Xem thực đơn tại quán",
      "en": "See menu at the venue"
    },
    "payment": [],
    "moods": [
      "viet"
    ],
    "displayName": {
      "zh-CN": "Hiển Minh 68 越南餐厅",
      "zh-TW": "Hiển Minh 68 越南餐廳",
      "vi": "Nhà hàng Hiển Minh 68",
      "en": "Hiển Minh 68 Vietnamese restaurant"
    },
    "summary": {
      "zh-CN": "想约几个人吃越南菜，可以来兰芝超市附近的 Hiển Minh 68。店里有包间，也能坐在户外。",
      "zh-TW": "想約朋友吃越南菜，可以到蘭芝超市附近的 Hiển Minh 68。店裡有包廂，也有戶外座位。",
      "vi": "Gần siêu thị Lan Chi, Hiển Minh 68 phục vụ món Việt, có phòng ăn riêng và chỗ ngồi ngoài trời.",
      "en": "Near Lan Chi supermarket, Hiển Minh 68 serves Vietnamese food and offers private rooms and outdoor seating."
    },
    "mustTry": {
      "zh-CN": "多人聚餐可以先问包间，赶时间也能打包。",
      "zh-TW": "聚餐可以先問包廂，趕時間也能外帶。",
      "vi": "Đi theo nhóm có thể hỏi phòng riêng. Quán cũng có bán mang đi.",
      "en": "Ask about a private room for a group meal. Takeaway is available too."
    },
    "inspectorNote": {
      "zh-CN": "饭后想找地方聊天，18 Coffee 就在约 100 米外。",
      "zh-TW": "飯後想找地方聊天，18 Coffee 就在約 100 公尺外。",
      "vi": "Sau bữa ăn có thể ghé 18 Coffee, cách quán khoảng 100 m.",
      "en": "For coffee after your meal, 18 Coffee is about 100 m away."
    },
    "tags": {
      "zh-CN": [
        "越南菜",
        "包间",
        "外带"
      ],
      "zh-TW": [
        "越南菜",
        "包廂",
        "外帶"
      ],
      "vi": [
        "Món Việt",
        "Phòng riêng",
        "Mang đi"
      ],
      "en": [
        "Vietnamese",
        "Private rooms",
        "Takeaway"
      ]
    },
    "image": "/images/dining_michelin_spread.webp",
    "verifiedAt": "2026-12-29",
    "sources": [
      "https://tripmap.vn/restaurant-nha_hang_hien_minh_68-41fbb531-phuong_thuy_nguyen.html"
    ]
  },
  {
    "id": "18-coffee",
    "googlePlaceId": null,
    "name": "18 Coffee",
    "category": "cafe",
    "zone": "walk30",
    "tier": 1,
    "rating": 4.3,
    "reviews": 197,
    "lat": 20.908945,
    "lng": 106.6729227,
    "address": "Đường 25 tháng 10, Tổ dân phố 1, Phường Thủy Nguyên, Thành phố Hải Phòng",
    "hours": "06:00–23:00",
    "phone": "",
    "priceRangeVnd": {
      "zh-CN": "以店内菜单为准",
      "zh-TW": "請看店內菜單",
      "vi": "Xem thực đơn tại quán",
      "en": "See menu at the venue"
    },
    "payment": [],
    "moods": [
      "cafe"
    ],
    "displayName": {
      "zh-CN": "18 Coffee 咖啡和茶",
      "zh-TW": "18 Coffee 咖啡與茶",
      "vi": "18 Coffee",
      "en": "18 Coffee"
    },
    "summary": {
      "zh-CN": "在兰芝超市附近，早上 6 点就能喝咖啡。也有茶和甜点，可以坐在户外。",
      "zh-TW": "在蘭芝超市附近，早上 6 點就能喝咖啡。也有茶和甜點，可以坐在戶外。",
      "vi": "Quán gần siêu thị Lan Chi, mở từ 6 giờ sáng. Ngoài cà phê còn có trà, món tráng miệng và chỗ ngồi ngoài trời.",
      "en": "This café near Lan Chi supermarket opens at 6 am. It serves coffee, tea and desserts, with seats outside."
    },
    "mustTry": {
      "zh-CN": "坐下来喝杯咖啡配甜点，赶着出门也能外带。",
      "zh-TW": "坐下來喝杯咖啡配甜點，趕時間也可以外帶。",
      "vi": "Dùng cà phê với món tráng miệng tại quán hoặc mua mang đi.",
      "en": "Pair coffee with dessert or pick up a drink to go."
    },
    "inspectorNote": {
      "zh-CN": "和 KFC 水原店相距约 100 米，适合买完东西在这里碰面。",
      "zh-TW": "離 KFC 水原店約 100 公尺，採買完可以約在這裡碰面。",
      "vi": "Cách KFC Thủy Nguyên khoảng 100 m, tiện hẹn gặp sau khi mua sắm.",
      "en": "About 100 m from KFC Thủy Nguyên, it’s an easy meeting point after shopping."
    },
    "tags": {
      "zh-CN": [
        "咖啡",
        "茶和甜点",
        "户外座位"
      ],
      "zh-TW": [
        "咖啡",
        "茶與甜點",
        "戶外座位"
      ],
      "vi": [
        "Cà phê",
        "Trà và món ngọt",
        "Ngoài trời"
      ],
      "en": [
        "Coffee",
        "Tea and desserts",
        "Outdoor seating"
      ]
    },
    "image": "/images/cat_cafe_vietnam.webp",
    "verifiedAt": "2026-12-29",
    "sources": [
      "https://tripmap.vn/cafe-18_coffee-53e39994-phuong_thuy_nguyen.html"
    ]
  }
];
