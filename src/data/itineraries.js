export const ITINERARIES = [
  {
    id: 'saturday-foodie-walk',
    mode: {
      'zh-CN': '步行 · 轻松半日',
      'zh-TW': '步行 · 輕鬆半日',
      vi: 'Đi bộ · Nửa ngày',
      en: 'Walk · Half-day',
    },
    duration: '3.5h',
    title: {
      'zh-CN': '周六不踩雷美食与咖啡慢走',
      'zh-TW': '週六不踩雷美食與咖啡散步',
      vi: 'Thứ Bảy ăn ngon & cà phê thư giãn',
      en: 'Saturday Foodie & Café Walk',
    },
    desc: {
      'zh-CN': '全部控制在俊鲜宿舍半小时步行圈内，从海防辣鱼粉、高分咖啡馆到同沟砂锅饭与古庙打卡。',
      'zh-TW': '全部都在俊鮮宿舍半小時步行圈內，從海防辣魚米線、高評價咖啡廳到砂鍋飯與古廟散步。',
      vi: 'Trọn vẹn trong vòng 30 phút đi bộ quanh Núi Đèo: từ bún cá cay đến cà phê chill và cơm niêu buổi tối.',
      en: 'All within a 30-minute walk from Tuân Tươi: spicy fish noodles, the top-rated café in town, heritage temple stroll, and claypot rice.',
    },
    stops: [
      {
        placeId: 'banh-mi-sai-gon',
        note: {
          'zh-CN': '出门 3 分钟带一份现烤西贡法棍垫肚子',
          'zh-TW': '出門 3 分鐘外帶現烤西貢法國麵包',
          vi: 'Mua bánh mì nóng giòn cách 3 phút đi bộ',
          en: 'Grab a fresh toasted bánh mì 3 min away',
        },
      },
      {
        placeId: 'house-of-luck-coffee',
        note: {
          'zh-CN': '410 条高分咖啡馆，吹空调发呆处理杂事',
          'zh-TW': '410 則高評價質感咖啡廳，吹冷氣放空看書',
          vi: 'Quán cà phê 4.8★ (410 đánh giá), ngồi cực thoáng',
          en: 'Top-rated 4.8★ (410 reviews) café for AC & reading',
        },
      },
      {
        placeId: 'den-pho-ma',
        note: {
          'zh-CN': '傍晚散步回白藤街顺路看陈朝古庙',
          'zh-TW': '傍晚散步回白藤街順路看陳朝古廟',
          vi: 'Ghé thăm di tích Đền Phò Mã ngay sát khu ở',
          en: 'Quick cultural stop at historic Đền Phò Mã',
        },
      },
      {
        placeId: 'com-nieu-dong-cau',
        note: {
          'zh-CN': '晚餐吃三星砂锅饭，距宿舍仅 5 分钟',
          'zh-TW': '晚餐吃三星砂鍋飯，距宿舍只要 5 分鐘',
          vi: 'Bữa tối cơm niêu 3 sao cách Tuân Tươi 5 phút',
          en: 'Dinner at our 3-star claypot rice spot, 5 min away',
        },
      },
    ],
  },
  {
    id: 'fitness-errands-loop',
    mode: {
      'zh-CN': '步行 · 健身采购线',
      'zh-TW': '步行 · 健身採買線',
      vi: 'Đi bộ · Gym & mua sắm',
      en: 'Walk · Gym & Errands',
    },
    duration: '2.5h',
    title: {
      'zh-CN': '健身 + 银联取现 + 生鲜采购一趟搞定',
      'zh-TW': '健身 + 銀聯提款 + 生鮮採買一次搞定',
      vi: 'Tập gym, rút tiền & đi siêu thị trong một vòng',
      en: 'Workout, Cash & Weekly Groceries',
    },
    desc: {
      'zh-CN': '同仁高频周末节奏：先去常去的 Gym Anh Tú CS2 练 1 小时，顺路提现补药、买水果与吃顿炸鸡披萨。',
      'zh-TW': '同仁最常走的週末節奏：先去 Gym Anh Tú CS2 運動 1 小時，順路提款備藥、買水果與吃頓炸雞或披薩。',
      vi: 'Lịch trình quen thuộc của đồng nghiệp: tập gym, rút ATM rõ phí, mua thuốc và bổ sung đồ ăn cả tuần.',
      en: 'Popular colleague loop: hit Gym Anh Tú CS2, stop at a low-fee ATM, stock groceries, and reward yourself nearby.',
    },
    stops: [
      {
        placeId: 'gym-anh-tu-cs2',
        note: {
          'zh-CN': '步行 5 分钟，单次 40k₫（周日公休，周六记得早去）',
          'zh-TW': '步行 5 分鐘，單次 40k₫（週日公休，週六記得早去）',
          vi: 'Đi bộ 5 phút, vé lẻ 40k₫ (nghỉ Chủ nhật)',
          en: '5-min walk, 40k₫ drop-in (Closed Sundays)',
        },
      },
      {
        placeId: 'bidv-bach-dang',
        note: {
          'zh-CN': '银联卡首选（中文界面）；Visa/MC 改走 VPBank',
          'zh-TW': '銀聯卡首選（中文介面）；國外 Visa/MC 改去 VPBank',
          vi: 'Ưu tiên rút UnionPay tại BIDV (Visa/MC sang VPBank)',
          en: 'Top nearby UnionPay ATM (use VPBank for Visa/MC)',
        },
      },
      {
        placeId: 'fpt-long-chau-58',
        note: {
          'zh-CN': '连锁药局补充维C、防蚊液与常备药',
          'zh-TW': '連鎖藥局補維他命、防蚊液與常備藥',
          vi: 'Bổ sung vitamin, xịt muỗi, đồ y tế cơ bản',
          en: 'Stock up on vitamins, repellent & essentials',
        },
      },
      {
        placeId: 'jollibee-bach-dang',
        note: {
          'zh-CN': '练完去 151 Bạch Đằng 吹空调吃顿快乐炸鸡',
          'zh-TW': '練完去 151 Bạch Đằng 吹冷氣吃頓炸雞',
          vi: 'Thưởng bữa gà rán mát lạnh ngay 151 Bạch Đằng',
          en: 'Cool down with AC fried chicken at 151 Bạch Đằng',
        },
      },
    ],
  },
  {
    id: 'colleague-park-dinner',
    mode: {
      'zh-CN': '豪福 / 园区周边',
      'zh-TW': '豪福 / 園區周邊',
      vi: 'Quanh Hào Phúc / KCN',
      en: 'Hào Phúc / Industrial Park',
    },
    duration: '3h',
    title: {
      'zh-CN': '同仁下班聚餐 & 周末小酌动线',
      'zh-TW': '同仁下班聚餐 & 週末小酌路線',
      vi: 'Tụ họp đồng nghiệp quanh Hào Phúc & Cổng Tây',
      en: 'Team Dinner & Night Out',
    },
    desc: {
      'zh-CN': '串联豪福酒店、工业区西门中餐群与新开披萨/烧烤店，适合三五同事下班聚餐聊天。',
      'zh-TW': '串聯豪福飯店、園區西門中餐聚落與新開披薩/燒烤店，適合三五同仁下班聚餐聊天。',
      vi: 'Kết nối khu Hào Phúc, cụm quán Hoa cổng Tây KCN và các quán nướng/bia sân vườn rộng rãi.',
      en: 'Links Hào Phúc Hotel, the West Gate Chinese food strip, pizza, and open-air beer gardens.',
    },
    stops: [
      {
        placeId: 'the-pizza-company',
        note: {
          'zh-CN': '25/10 公园对面新开门店，多人拼披萨很合适',
          'zh-TW': '25/10 公園對面新開門市，多人合點披薩很適合',
          vi: 'Quán mới mở đối diện công viên 25/10',
          en: 'Newly opened opposite 25/10 Park—great for sharing',
        },
      },
      {
        placeId: 'tuong-ngo-chinese',
        note: {
          'zh-CN': '想念家常中餐时首推，工业区西门旁',
          'zh-TW': '想吃家鄉味首選，就在園區西門旁',
          vi: 'Quán Hoa 4.8★ ngay sát cổng Tây KCN',
          en: '4.8★ comfort Chinese right by the West Gate',
        },
      },
      {
        placeId: 'lao-tru-bbq',
        note: {
          'zh-CN': 'Gò Gai 新区高口碑海鲜烧烤自助',
          'zh-TW': 'Gò Gai 新區高評價海鮮燒肉吃到飽',
          vi: 'Buffet hải sản nướng đông khách khu Gò Gai',
          en: 'Top-rated seafood BBQ buffet in Gò Gai',
        },
      },
      {
        placeId: 'happy-beer-garden',
        note: {
          'zh-CN': '夜间喝精酿吹风聊近况，营业至 02:00',
          'zh-TW': '晚上吹風喝啤酒聊天，開到凌晨 02:00',
          vi: 'Bia sân vườn thoáng mát mở đến 02:00 sáng',
          en: 'Open-air beer garden until 2:00 AM',
        },
      },
    ],
  },
  {
    id: 'future-ebike-vuyen',
    mode: {
      'zh-CN': '电瓶车 / 打车',
      'zh-TW': '電動機車 / 叫車',
      vi: 'Xe máy điện / Grab',
      en: 'E-Bike / Grab',
    },
    duration: '4–5h',
    title: {
      'zh-CN': '武安岛大型 Mall & 北禁江地标半日游',
      'zh-TW': '武安島大型商場 & 北禁江地標半日遊',
      vi: 'Nửa ngày đảo Vũ Yên & Bắc Sông Cấm',
      en: 'Vũ Yên Mega Mall & New City Half-Day',
    },
    desc: {
      'zh-CN': '突破步行圈后的热门去处：跨桥逛最新 Vincom 超级商场，吃天龙火锅打卡夜景。',
      'zh-TW': '騎電動機車或叫 Grab 後的首選半日遊！跨橋去最新大型 Vincom 商場吃天龍火鍋看夜景。',
      vi: 'Điểm đến lý tưởng khi đặt Grab nhóm hoặc có xe máy điện: sang đảo Vũ Yên mua sắm & ăn lẩu.',
      en: 'Cross the bridge by Grab or e-bike for Hải Phòng’s flagship island mega mall and illuminated civic plaza.',
    },
    stops: [
      {
        placeId: 'bac-song-cam',
        note: {
          'zh-CN': '距俊鲜宿舍 9 分钟车程，新行政中心广场散步拍照',
          'zh-TW': '距俊鮮宿舍車程 9 分鐘，新市政中心廣場拍照',
          vi: 'Quảng trường hành chính mới cách 9 phút lái xe',
          en: '9-min drive to the monumental new civic plaza',
        },
      },
      {
        placeId: 'vincom-vu-yen',
        note: {
          'zh-CN': '距俊鲜宿舍 21 分钟车程，天龙火锅、Phê La 与 K-Park',
          'zh-TW': '距俊鮮宿舍車程 21 分鐘，天龍火鍋、Phê La 與河濱公園',
          vi: 'Vincom Royal Island: lẩu Tian Long, Phê La & K-Park',
          en: '21-min drive for Tian Long hotpot, Phê La tea & K-Park',
        },
      },
      {
        placeId: 'madame-thu',
        note: {
          'zh-CN': '回程意犹未尽，宿舍旁 3 分钟吃宵夜到 23:00',
          'zh-TW': '回程還餓的話，宿舍旁 3 分鐘吃宵夜到 23:00',
          vi: 'Về gần Tuân Tươi làm nồi lẩu khuya đến 23:00',
          en: 'Back near Tuân Tươi? Late hotpot buffet until 11 PM',
        },
      },
    ],
  },
];
