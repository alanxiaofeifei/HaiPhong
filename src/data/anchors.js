// 链接用短标题说明用途，避免把从俊鲜出发的旧步行时间带到其他住宿点。
function pick(placeId, cn, tw, vi, en) {
  return { placeId, title: { 'zh-CN': cn, 'zh-TW': tw, vi, en } };
}

export const ANCHORS = [
  {
    id: 'dorm',
    nearby: [
      pick('banh-mi-sai-gon', '早餐 · 西贡法棍', '早餐 · 西貢法國麵包', 'Ăn sáng · Bánh Mì Sài Gòn', 'Breakfast · Bánh Mì Sài Gòn'),
      pick('nguyen-coffee', '咖啡 · Nguyên', '咖啡 · Nguyên', 'Cà phê · Nguyên', 'Coffee · Nguyên'),
      pick('fpt-long-chau-58', '买药 · FPT Long Châu', '買藥 · FPT Long Châu', 'Nhà thuốc · FPT Long Châu', 'Pharmacy · FPT Long Châu'),
      pick('bidv-bach-dang', '取现 · BIDV', '提款 · BIDV', 'Rút tiền · BIDV', 'ATM · BIDV'),
    ],
    googlePlaceId: 'ChIJk59ejep7SjERmljpVnZJcBQ',
    lat: 20.9201102,
    lng: 106.6773051,
    color: '#1c392c',
    shortCode: 'A1',
    plusCode: 'WMCG+2W',
    phone: '+84 987 676 678',
    address: 'Số 8 Phố Lê Hoàn (Nhà nghỉ Tuân Tươi, TDP Bạch Đằng 2, gần dốc Núi Đèo), Phường Thủy Nguyên, Hải Phòng',
    baseDeliveryAddress: 'Số 8 Phố Lê Hoàn (Nhà nghỉ Tuân Tươi, TDP Bạch Đằng 2, gần dốc Núi Đèo), Phường Thủy Nguyên, Hải Phòng',
    label: {
      'zh-CN': '俊鲜宿舍（Nhà nghỉ Tuân Tươi）',
      'zh-TW': '俊鮮宿舍（Nhà nghỉ Tuân Tươi）',
      vi: 'Nhà nghỉ Tuân Tươi',
      en: 'Tuân Tươi Residence',
    },
    shortLabel: {
      'zh-CN': '俊鲜宿舍',
      'zh-TW': '俊鮮宿舍',
      vi: 'Tuân Tươi',
      en: 'Tuân Tươi',
    },
    roleNote: {
      'zh-CN': '同仁住宿点 · Núi Đèo 坡道旁，步行 2–8 分钟即达白藤街商圈与银行',
      'zh-TW': '同仁住宿點 · Núi Đèo 坡道旁，步行 2–8 分鐘即達白藤街商圈與銀行',
      vi: 'Khu lưu trú · Sát dốc Núi Đèo, đi bộ 2–8 phút ra phố Bạch Đằng & ngân hàng',
      en: 'Residence hub · Steps from Núi Đèo slope, Bạch Đằng strip & banks',
    },
    mapNote: {
      'zh-CN': 'Google 地图的图钉与常用入口有偏差。叫车前，请核对实际上车点或坐标。',
      'zh-TW': 'Google 地圖的圖釘位置和常用入口有落差。叫車前，請確認實際上車地點或座標。',
      vi: 'Vị trí ghim trên Google Maps lệch so với lối vào thường dùng. Trước khi đặt xe, hãy kiểm tra lại điểm đón hoặc tọa độ.',
      en: 'The Google Maps pin is offset from the usual entrance. Check the pickup point or coordinates before booking a ride.',
    },
  },
  {
    id: 'ngocphuong',
    nearby: [
      pick('hien-minh-68', '越餐聚会 · Hiển Minh 68', '越式聚餐 · Hiển Minh 68', 'Món Việt · Hiển Minh 68', 'Group meals · Hiển Minh 68'),
      pick('18-coffee', '早咖啡 · 18 Coffee', '早晨咖啡 · 18 Coffee', 'Cà phê sáng · 18 Coffee', 'Early coffee · 18 Coffee'),
      pick('lan-chi-dt359', '日用品 · 兰芝超市', '日用品 · 蘭芝超市', 'Mua sắm · Siêu thị Lan Chi', 'Groceries · Lan Chi'),
      pick('vpbank-dt359', '取现 · VPBank', '提款 · VPBank', 'Rút tiền · VPBank', 'ATM · VPBank'),
    ],
    googlePlaceId: null,
    // 坐标和短码仅代表第 4 居民组。外部导航使用维护者确认的相邻商店。
    lat: 20.9111777,
    lng: 106.6701056,
    plusCode: 'WM6C+F2',
    landmark: {
      name: 'Shop For Teen',
      // 分享链接 ftid 0x314a7b8933fcfd97:0xf824008fbaf7f843 对应的商店编号。
      googlePlaceId: 'ChIJl_38M4l7SjERQ_j3uo8AJPg',
      url: 'https://maps.app.goo.gl/Ps4mXHoc1PprtDbb6',
      areaSource: 'https://www.openstreetmap.org/node/12330714897',
      verifiedAt: '2026-12-29',
    },
    color: '#814025',
    shortCode: 'A2',
    phone: '',
    address: 'Nhà nghỉ Ngọc Phượng, Tổ dân phố 4, Thuỷ Sơn, Thuỷ Nguyên, Hải Phòng',
    baseDeliveryAddress: 'Nhà nghỉ Ngọc Phượng, Tổ dân phố 4, Thuỷ Sơn, Thuỷ Nguyên, Hải Phòng (cạnh Shop For Teen)',
    label: {
      'zh-CN': '玉凤旅馆（Nhà nghỉ Ngọc Phượng）',
      'zh-TW': '玉鳳旅館（Nhà nghỉ Ngọc Phượng）',
      vi: 'Nhà nghỉ Ngọc Phượng',
      en: 'Ngọc Phượng Guesthouse',
    },
    shortLabel: {
      'zh-CN': '玉凤旅馆（按第 4 居民组估算）',
      'zh-TW': '玉鳳旅館（以第 4 居民組估算）',
      vi: 'Ngọc Phượng (ước tính từ TDP 4)',
      en: 'Ngọc Phượng (est. from TDP 4)',
    },
    roleNote: {
      'zh-CN': '站内按第 4 居民组估算，导航至旅馆旁的 Shop For Teen。',
      'zh-TW': '站內以第 4 居民組估算，導航到旅館旁的 Shop For Teen。',
      vi: 'Ước tính từ tổ dân phố 4. Chỉ đường đến Shop For Teen cạnh nhà nghỉ.',
      en: 'Estimates use residential group 4. Directions lead to Shop For Teen next door.',
    },
    mapNote: {
      'zh-CN': '站内地图和距离按第 4 居民组估算。Google 地图指向隔壁的 Shop For Teen，旅馆入口和上车点请现场核对。',
      'zh-TW': '站內地圖和距離以第 4 居民組估算。Google 地圖會導到隔壁的 Shop For Teen，請在現場確認旅館入口和上車地點。',
      vi: 'Bản đồ và khoảng cách trên trang lấy tổ dân phố 4 làm mốc. Google Maps dẫn đến Shop For Teen bên cạnh. Hãy kiểm tra lối vào nhà nghỉ và điểm đón.',
      en: 'The map and distances here use residential group 4 (TDP 4). Google Maps leads to Shop For Teen next door. Check the guesthouse entrance and pickup point.',
    },
  },
  {
    id: 'haophuc',
    nearby: [
      pick('hao-phuc-restaurant', '自助早餐 · 豪福酒店餐厅', '自助早餐 · 豪福飯店餐廳', 'Buffet sáng · Hào Phúc', 'Breakfast buffet · Hào Phúc'),
      pick('huong-sen-vsip', '夜宵 · 香莲餐厅', '宵夜 · 香蓮餐廳', 'Ăn khuya · Hương Sen', 'Late meal · Hương Sen'),
      pick('bun-ca-cay-thang-bom', '辣鱼粉 · Thằng Bờm', '辣魚米線 · Thằng Bờm', 'Bún cá cay · Thằng Bờm', 'Fish noodles · Thằng Bờm'),
      pick('happy-beer-garden', '小聚 · Happy Beer Garden', '小聚 · Happy Beer Garden', 'Gặp bạn · Happy Beer Garden', 'Drinks · Happy Beer Garden'),
    ],
    googlePlaceId: 'ChIJE4M4DNF7SjERHCb74ir2Bl4',
    lat: 20.9031883,
    lng: 106.6834714,
    color: '#2e5056',
    shortCode: 'A3',
    plusCode: 'WM3M+79',
    phone: '+84 928 089 333',
    address: 'Hào Phúc Hotel, Lô 103–104 Thôn Bấc Vang, Dương Quan, Phường Thủy Nguyên, Hải Phòng',
    baseDeliveryAddress: 'Hào Phúc Hotel, Lô 103–104 Thôn Bấc Vang, Dương Quan, Phường Thủy Nguyên, Hải Phòng',
    label: {
      'zh-CN': '豪福酒店（Hào Phúc Hotel）',
      'zh-TW': '豪福飯店（Hào Phúc Hotel）',
      vi: 'Khách sạn Hào Phúc',
      en: 'Hào Phúc Hotel',
    },
    shortLabel: {
      'zh-CN': '豪福酒店',
      'zh-TW': '豪福飯店',
      vi: 'Hào Phúc',
      en: 'Hào Phúc',
    },
    roleNote: {
      'zh-CN': '4.9★ (25) · 距俊鲜宿舍步行 34 分钟 / 驾车 6 分钟 · 紧邻 9C 街与啤酒花园',
      'zh-TW': '4.9★ (25) · 距俊鮮宿舍步行 34 分鐘 / 開車 6 分鐘 · 緊鄰 9C 街與啤酒花園',
      vi: '4.9★ (25) · Cách Tuân Tươi 34 phút đi bộ / 6 phút lái xe · Sát đường 9C',
      en: '4.9★ (25) · 34 min walk / 6 min drive from Tuân Tươi · Next to Road 9C',
    },
    mapNote: {
      'zh-CN': '酒店官网 haophuchotel.com，入住时间 14:00，适合入住豪福的同仁日常出行与周末聚餐。',
      'zh-TW': '飯店官網 haophuchotel.com，入住時間 14:00，方便入住豪福的同仁日常出行與週末聚餐。',
      vi: 'Website haophuchotel.com · Nhận phòng 14:00 · Tiện sinh hoạt & ăn uống cuối tuần cho đồng nghiệp.',
      en: 'haophuchotel.com · Check-in 2:00 PM · Convenient base for colleagues staying at Hào Phúc.',
    },
  },
  {
    id: 'vsip',
    googlePlaceId: 'ChIJFU29T017SjERrwQjFr0ladE',
    lat: 20.9099854,
    lng: 106.7226552,
    color: '#414963',
    shortCode: 'A4',
    image: '/images/photo_yageo_chilisin.webp',
    plusCode: 'WP5F+X3',
    phone: '',
    address: 'No. 143–145, Road 10, VSIP HaiPhong Industrial Park, Nam Trieu Ward, HaiPhong City, Viet Nam',
    baseDeliveryAddress: 'Yageo · Chilisin · Pulse, Số 143–145 Đường số 10, KCN VSIP Hải Phòng, Phường Nam Triệu, Hải Phòng',
    label: {
      'zh-CN': '奇力新公司（Yageo · Chilisin · Pulse）',
      'zh-TW': '奇力新公司（Yageo · Chilisin · Pulse）',
      vi: 'Công ty Chilisin (Yageo · Pulse)',
      en: 'Yageo · Chilisin · Pulse',
    },
    shortLabel: {
      'zh-CN': '奇力新公司',
      'zh-TW': '奇力新公司',
      vi: 'Chilisin',
      en: 'Yageo · Chilisin',
    },
    roleNote: {
      'zh-CN': '距俊鲜宿舍 7.1 km / 驾车 13 分钟 · 距豪福酒店 4.9 km / 驾车 9 分钟',
      'zh-TW': '距俊鮮宿舍 7.1 km / 開車 13 分鐘 · 距豪福飯店 4.9 km / 開車 9 分鐘',
      vi: 'Cách Tuân Tươi 7,1 km / 13 phút lái xe · Cách Hào Phúc 4,9 km / 9 phút',
      en: '7.1 km / 13 min drive from Tuân Tươi · 4.9 km / 9 min from Hào Phúc',
    },
    mapNote: {
      'zh-CN': '说明：VSIP 为所在海防工业园区名称，公司为奇力新电子（Yageo Group · Pulse · Chilisin）。周末饮食采购建议前往园区西门外（Phố Mới）或 Núi Đèo 商圈。',
      'zh-TW': '說明：VSIP 為所在海防工業園區名稱，公司為奇力新電子（Yageo Group · Pulse · Chilisin）。週末採買用餐建議前往園區西門外（Phố Mới）或 Núi Đèo 商圈。',
      vi: 'Lưu ý: VSIP là tên khu công nghiệp; công ty là Chilisin (thuộc Yageo · Pulse). Cuối tuần ăn uống nên ra Cổng Tây hoặc Núi Đèo.',
      en: 'Note: VSIP is the industrial park name; our campus is Yageo · Pulse · Chilisin. Head to the West Gate or Núi Đèo for weekend dining.',
    },
  },
];

export const ANCHOR_BY_ID = Object.fromEntries(ANCHORS.map((a) => [a.id, a]));
export const LODGINGS = ANCHORS.filter((a) => a.id !== 'vsip');

// 收件地址、站内距离的参照点和外部导航的目的地可以不同。
export function mapTarget(place) {
  const point = place.atAnchor ? ANCHOR_BY_ID[place.atAnchor] : place;
  return point.landmark ?? point;
}

export const INDUSTRIAL_PARK_WEST_GATE = {
  lat: 20.9054714,
  lng: 106.6731406,
  address: '297 Phố Mới, Thủy Nguyên, Hải Phòng',
};
