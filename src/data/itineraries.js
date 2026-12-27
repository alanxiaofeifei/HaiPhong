export const ITINERARIES = [
  {
    id: 'saturday-foodie-walk',
    mode: {
      'zh-CN': '步行 · 往返约 1 小时',
      'zh-TW': '步行 · 來回約 1 小時',
      vi: 'Đi bộ · ~1 giờ khứ hồi',
      en: 'Walk · ~1 hr round-trip',
    },
    duration: '3.5h',
    title: {
      'zh-CN': '周六不踩雷美食与咖啡慢走',
      'zh-TW': '週六不踩雷美食與咖啡散步',
      vi: 'Thứ Bảy ăn ngon & cà phê thư giãn',
      en: 'Saturday Foodie & Café Walk',
    },
    desc: {
      'zh-CN': '全部控制在宿舍半小时步行圈内，从海防特色鱼粉吃到人气咖啡馆，傍晚回白藤街或同沟街吃顿正餐。',
      'zh-TW': '全部都在宿舍半小時步行圈內，從海防特色魚米線吃到質感咖啡廳，傍晚走回白藤街或同溝街吃頓好料。',
      vi: 'Trọn vẹn trong bán kính 30 phút đi bộ quanh Núi Đèo: từ bún cá cay sáng sớm đến quán cà phê đông khách nhất vùng.',
      en: 'All within a 30-minute walk from your dorm: local spicy fish noodles, the highest-rated café in town, and claypot rice for dinner.',
    },
    stops: [
      {
        placeId: 'bun-ca-cay-thang-bom',
        note: {
          'zh-CN': '上午出发，点一碗海防招牌辣鱼粉',
          'zh-TW': '早上出發，來一碗海防招牌辣魚米線',
          vi: 'Khởi đầu với đặc sản bún cá cay Hải Phòng',
          en: 'Start with Hai Phong’s signature spicy fish noodle bowl',
        },
      },
      {
        placeId: 'house-of-luck-coffee',
        note: {
          'zh-CN': '410 条高分评价咖啡馆，吹空调发呆处理杂事',
          'zh-TW': '410 則高評價質感咖啡廳，吹冷氣放空看書',
          vi: 'Quán cà phê 4.8★ (410 đánh giá), ngồi làm việc cực thoải mái',
          en: 'Top-rated 4.8★ (410 reviews) café for AC & reading',
        },
      },
      {
        placeId: 'happy-house-cafe',
        note: {
          'zh-CN': '下午散步回 Núi Đèo，换一家买冰椰奶咖啡',
          'zh-TW': '下午走回 Núi Đèo，順路買杯椰奶冰咖啡',
          vi: 'Chiều dạo về Núi Đèo ghé làm ly cốt dừa',
          en: 'Afternoon stroll back toward Núi Đèo for coconut coffee',
        },
      },
      {
        placeId: 'com-nieu-dong-cau',
        note: {
          'zh-CN': '晚上必吃三星砂锅饭，距宿舍仅 5 分钟',
          'zh-TW': '晚餐必吃三星砂鍋飯，距宿舍只要 5 分鐘',
          vi: 'Chốt bữa tối cơm niêu 3 sao, cách KTX 5 phút',
          en: 'Dinner at our 3-star claypot rice anchor, 5 min from home',
        },
      },
    ],
  },
  {
    id: 'errands-cash-grocery',
    mode: {
      'zh-CN': '步行 · 办事采购线',
      'zh-TW': '步行 · 辦事採買線',
      vi: 'Đi bộ · Rút tiền & mua sắm',
      en: 'Walk · Cash & Grocery Run',
    },
    duration: '2h',
    title: {
      'zh-CN': '周末提现 + 生鲜日用大采购',
      'zh-TW': '週末領錢 + 生鮮日用品採買',
      vi: 'Cuối tuần rút tiền & đi chợ siêu thị',
      en: 'Cash, Pharmacy & Weekly Groceries',
    },
    desc: {
      'zh-CN': '一次搞定银联取现、买药、补水买水果与日常消耗品，顺带逛一下早市和兰芝超市。',
      'zh-TW': '一次搞定銀聯提款、備藥、補水買水果與生活消耗品，順路逛傳統市場與蘭芝超市。',
      vi: 'Hoàn tất rút tiền miễn/thấp phí, mua thuốc, rau củ và nhu yếu phẩm cho cả tuần chỉ trong một vòng đi bộ.',
      en: 'Batch your weekly errands in one loop: low-fee ATM withdrawal, toiletries, fresh fruit, and stocked pharmacy supplies.',
    },
    stops: [
      {
        placeId: 'bidv-bach-dang',
        note: {
          'zh-CN': '银联卡首选（中文界面，离宿舍 3 分钟）；Visa/MC 改走 VPBank',
          'zh-TW': '銀聯卡首選（中文介面，距宿舍 3 分鐘）；國外 Visa/MC 改去 VPBank',
          vi: 'Rút tiền thẻ UnionPay (ưu tiên) hoặc ghé Techcombank hỏi mở TK',
          en: 'Best nearby UnionPay ATM (Chinese UI); use VPBank for Visa/MC',
        },
      },
      {
        placeId: 'fpt-long-chau-58',
        note: {
          'zh-CN': '连锁药局补充维C、防蚊喷雾、创可贴等',
          'zh-TW': '連鎖藥局補維他命、防蚊液、腸胃藥與 OK 繃',
          vi: 'Mua thuốc thiết yếu, vitamin, băng cá nhân',
          en: 'Chain pharmacy for essentials, vitamins, and first aid',
        },
      },
      {
        placeId: 'cho-nui-deo',
        note: {
          'zh-CN': '距宿舍 4 分钟早市，热带水果性价比最高',
          'zh-TW': '距宿舍 4 分鐘傳統市場，買熱帶水果最划算',
          vi: 'Chợ truyền thống cách 4 phút, trái cây tươi giá tốt',
          en: 'Morning market 4 min away for fresh tropical fruit',
        },
      },
      {
        placeId: 'bach-hoa-xanh-nui-deo',
        note: {
          'zh-CN': '明码标价买牛奶、面包、饮料和纸巾',
          'zh-TW': '標價清楚，補齊牛奶、吐司、飲料與衛生紙',
          vi: 'Mua sữa, đồ khô, nước uống niêm yết giá rõ ràng',
          en: 'Fixed-price groceries, dairy, snacks, and drinks',
        },
      },
    ],
  },
  {
    id: 'colleague-vsip-dinner',
    mode: {
      'zh-CN': '豪福 / VSIP 周边',
      'zh-TW': '豪福 / VSIP 周邊',
      vi: 'Quanh Hào Phúc / VSIP',
      en: 'Hào Phúc / VSIP Area',
    },
    duration: '3h',
    title: {
      'zh-CN': '同事聚餐 & 领导接待动线',
      'zh-TW': '同事聚餐 & 主管接待路線',
      vi: 'Tụ họp đồng nghiệp & tiếp khách VSIP',
      en: 'Colleague Dinner & Exec Hosting',
    },
    desc: {
      'zh-CN': '围绕豪福酒店与 VSIP 西门，适合下班小酌、部门庆功或接待来访中国同事。',
      'zh-TW': '圍繞豪福飯店與 VSIP 西門，適合下班小酌、部門聚餐或招待來訪主管同事。',
      vi: 'Các điểm ăn uống rộng rãi, dễ gọi Grab quanh khách sạn Hào Phúc và Cổng Tây VSIP.',
      en: 'Group-friendly dining around Hào Phúc Hotel and VSIP West Gate for hosting visiting colleagues.',
    },
    stops: [
      {
        placeId: 'tuong-ngo-chinese',
        note: {
          'zh-CN': '想念家常中餐时首推，VSIP 西门旁',
          'zh-TW': '想吃家鄉味首選，就在 VSIP 西門旁邊',
          vi: 'Quán Hoa 4.8★ ngay sát cổng VSIP',
          en: 'Comfort Chinese dishes right by VSIP West Gate (4.8★)',
        },
      },
      {
        placeId: 'lao-tru-bbq',
        note: {
          'zh-CN': 'Gò Gai 新区高口碑海鲜烧烤自助，环境体面',
          'zh-TW': 'Gò Gai 新區高評價海鮮燒肉吃到飽，適合多人',
          vi: 'Buffet hải sản nướng đông khách nhất khu Gò Gai',
          en: 'Spacious seafood BBQ buffet in Gò Gai New Urban Area',
        },
      },
      {
        placeId: 'huong-sen-vsip',
        note: {
          'zh-CN': '豪福酒店步行 4 分钟，24 小时营业接待方便',
          'zh-TW': '豪福飯店步行 4 分鐘，24 小時營業隨時可去',
          vi: 'Cách Hào Phúc 4 phút đi bộ, mở cửa 24/24',
          en: '24-hour dining 4 min on foot from Hào Phúc Hotel',
        },
      },
      {
        placeId: 'happy-beer-garden',
        note: {
          'zh-CN': '夜间喝精酿吹风聊工作，营业到凌晨 02:00',
          'zh-TW': '晚上吹風喝啤酒聊天，營業到凌晨 02:00',
          vi: 'Uống bia chill buổi tối, mở đến 2 giờ sáng',
          en: 'Open-air beer garden vibe until 2:00 AM',
        },
      },
    ],
  },
  {
    id: 'future-ebike-vuyen',
    mode: {
      'zh-CN': '未来电瓶车 / Grab',
      'zh-TW': '未來電動機車 / 叫車',
      vi: 'Xe máy điện / Grab',
      en: 'Future E-Bike / Grab',
    },
    duration: '4–5h',
    title: {
      'zh-CN': '武安岛大型 Mall & 北禁江地标半日游',
      'zh-TW': '武安島大型商場 & 北禁江地標半日遊',
      vi: 'Nửa ngày đảo Vũ Yên & Bắc Sông Cấm',
      en: 'Vũ Yên Mega Mall & New City Half-Day',
    },
    desc: {
      'zh-CN': '突破步行圈后的最强周末去处！跨桥逛 2025–2026 海防最新 Vincom 超级商场，吃天龙火锅打卡夜景。',
      'zh-TW': '有電動機車或叫 Grab 後的首選半日遊！跨橋去海防最新大型 Vincom 商場吹冷氣吃天龍火鍋看夜景。',
      vi: 'Lịch trình lý tưởng khi có xe máy điện hoặc đặt Grab: qua cầu sang siêu trung tâm thương mại Vincom Vũ Yên.',
      en: 'Once you have an e-bike or take a quick Grab, cross the bridge to Hải Phòng’s flagship island mega mall and new civic skyline.',
    },
    stops: [
      {
        placeId: 'bac-song-cam',
        note: {
          'zh-CN': '距宿舍 9 分钟车程，海防新行政中心广场散步拍照',
          'zh-TW': '距宿舍車程約 9 分鐘，新市政中心廣場散步拍照',
          vi: 'Quảng trường Trung tâm hành chính mới cách 9 phút xe',
          en: '9-min drive to Hải Phòng’s monumental new civic plaza',
        },
      },
      {
        placeId: 'vincom-vu-yen',
        note: {
          'zh-CN': '距宿舍 21 分钟车程，内含天龙火锅、Phê La 与 K-Park 河滨步道',
          'zh-TW': '距宿舍車程 21 分鐘，內有天龍火鍋、Phê La 與河濱公園',
          vi: 'Tổ hợp Vincom Mega Mall Royal Island, ăn lẩu Tian Long & dạo K-Park',
          en: '21-min drive for Tian Long hotpot, Phê La tea, mall AC, and K-Park',
        },
      },
      {
        placeId: 'madame-thu',
        note: {
          'zh-CN': '回程若意犹未尽，宿舍旁 3 分钟吃火锅宵夜到 23:00',
          'zh-TW': '回程還餓的話，宿舍旁 3 分鐘吃火鍋宵夜到 23:00',
          vi: 'Về gần KTX làm nồi lẩu khuya đến 23:00',
          en: 'Back home by dorm? Late hotpot buffet open until 11 PM',
        },
      },
    ],
  },
];
