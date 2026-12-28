// 只记录可以在本站展示的内容。日期指来源发布日期，核对短评不改变店铺的营业信息核实日期。
// 匿名化的实拍摘要可指回本站原图。其他平台要同时登记公开出处和许可，无法转载时只提供地点链接。
function photoNotes(id, file, items) {
  return {
    id,
    verifiedAt: '2026-12-28',
    sources: [{
      kind: 'photo',
      publishedAt: '2026-12-27',
      url: 'https://haiphong.alanzhu.dev/images/photo_' + file + '.webp',
      items,
    }],
  };
}

export const REVIEWS = [
  photoNotes('banh-mi-sai-gon', 'banh_mi', [
    {
      'zh-CN': '想吃鱼饼就指「Chả Cá Nóng」，香肠看「Xúc Xích」。两种法棍在上排都有配图。',
      'zh-TW': '想吃魚餅就指「Chả Cá Nóng」，香腸則看「Xúc Xích」。上排有這兩款法國麵包的照片。',
      vi: 'Hàng ảnh phía trên có cả bánh mì chả cá nóng và bánh mì xúc xích. Có thể chỉ vào ảnh để gọi món.',
      en: 'Point to “Chả Cá Nóng” for a hot fish cake roll or “Xúc Xích” for sausage. Both are pictured across the top.',
    },
    {
      'zh-CN': '左侧黄牌把法棍和汉堡列在一起，点单时看清每行开头的「Bánh Mì」或「Hamburger」。',
      'zh-TW': '左側黃底菜單把法國麵包和漢堡列在一起，點餐前先看每行開頭的「Bánh Mì」或「Hamburger」。',
      vi: 'Bảng vàng bên trái liệt kê cả bánh mì và hamburger. Xem chữ đầu mỗi dòng để chọn đúng loại bánh.',
      en: 'The yellow menu on the left lists both rolls and burgers. Check whether the line starts with “Bánh Mì” or “Hamburger”.',
    },
  ]),
  photoNotes('jollibee-bach-dang', 'jollibee', [
    {
      'zh-CN': '照片里的鸡肉已经裹上红酱。怕辣的话先问酱汁的辣度，光看颜色分辨不出。',
      'zh-TW': '照片中的雞肉已裹上紅醬。怕辣的話，點餐前先問辣度，單看顏色很難判斷。',
      vi: 'Gà trong ảnh đã phủ sốt đỏ. Nếu ăn ít cay, nên hỏi độ cay trước khi gọi vì màu sốt không nói lên độ cay.',
      en: 'The chicken in the photo comes coated in red sauce. If you avoid spicy food, ask about the heat before ordering.',
    },
    {
      'zh-CN': '鸡肉配白饭、黄瓜和番茄。桌上还有汤和饮料，点套餐时可先确认是否都包含。',
      'zh-TW': '雞肉搭配白飯、小黃瓜和番茄。桌上也有湯和飲料，點套餐時記得確認有沒有附。',
      vi: 'Đĩa gà có cơm trắng, dưa leo và cà chua. Trên bàn còn có súp và nước uống, nên hỏi xem phần ăn có kèm cả hai không.',
      en: 'The plate has rice, cucumber and tomato with the chicken. Soup and a drink are also on the table. Check whether your combo includes them.',
    },
  ]),
  photoNotes('the-pizza-company', 'pizza_company', [
    {
      'zh-CN': '实拍这款的饼边厚、烤色深。喜欢薄脆饼底，可以点单时先问能否换底。',
      'zh-TW': '照片裡這款披薩的餅邊厚，烤色較深。喜歡薄脆口感，可以先問能不能換餅皮。',
      vi: 'Pizza trong ảnh có viền dày, nướng vàng đậm. Nếu thích đế mỏng giòn, hãy hỏi xem có thể đổi đế không.',
      en: 'This pizza has a thick, well-browned rim. If you prefer a thin, crisp crust, ask about crust options when ordering.',
    },
    {
      'zh-CN': '西兰花是整朵铺在芝士上的，想吃蔬菜口感明显的披萨，可以给店员看这张图。',
      'zh-TW': '青花菜是整朵鋪在起司上的。想吃得到蔬菜口感，可以拿這張照片給店員看。',
      vi: 'Trên lớp phô mai có những bông súp lơ xanh khá lớn. Nếu thích kiểu này, bạn có thể đưa ảnh cho nhân viên xem.',
      en: 'The cheese is topped with large broccoli florets. Show the photo to the staff if you like a chunky vegetable topping.',
    },
  ]),
  photoNotes('kfc-thuy-nguyen', 'kfc', [
    {
      'zh-CN': '取餐认准柜台上方的红色「PICK-UP」吊牌，箭头指向取餐台。',
      'zh-TW': '取餐時找櫃檯上方紅色的「PICK-UP」吊牌，跟著箭頭走。',
      vi: 'Khi nhận món, tìm biển đỏ “PICK-UP” treo phía trên quầy và nhìn theo mũi tên.',
      en: 'Look for the red “PICK-UP” sign above the counter. The arrow points to the collection area.',
    },
    {
      'zh-CN': '柜台上方有一排带图菜单。越南语不熟时，可以先看图选好套餐再排队。',
      'zh-TW': '櫃檯上方有一排附圖菜單。越南文不熟的話，可以先看照片選好套餐再排隊。',
      vi: 'Phía trên quầy có dãy bảng thực đơn kèm ảnh. Có thể xem hình và chọn phần ăn trước khi xếp hàng.',
      en: 'Picture menus run across the wall above the counter. You can pick a combo from the photos before joining the queue.',
    },
  ]),
  photoNotes('lan-chi-dt359', 'lanchi_mart', [
    {
      'zh-CN': '从路边认一整排红色门楣和白色「LANCHI MART」大字，招牌上的 LANCHI 连着写。',
      'zh-TW': '從路邊找紅底白字的「LANCHI MART」長招牌。招牌上的 LANCHI 中間沒有空格。',
      vi: 'Từ ngoài đường, tìm dải biển đỏ với chữ trắng “LANCHI MART”. Trên biển, chữ LANCHI được viết liền.',
      en: 'Look for the long red fascia with white “LANCHI MART” lettering. On the sign, LANCHI is written as one word.',
    },
    {
      'zh-CN': '门面前有一排棕榈树。约好健身后一起购物，可以在红招牌下碰头。',
      'zh-TW': '店面前有一排棕櫚樹。和朋友約好運動後採買，可以約在紅色招牌下碰面。',
      vi: 'Trước mặt tiền có hàng cây họ cau. Nếu hẹn nhau mua đồ sau khi tập, có thể lấy biển đỏ làm điểm hẹn.',
      en: 'There are palms along the storefront. The red sign makes a useful meeting point if you plan to shop together after a workout.',
    },
  ]),
  photoNotes('den-pho-ma', 'den_pho_ma', [
    {
      'zh-CN': '入口左侧有蓝底「56」门牌，拱门上方的两层屋檐向上翘，傍晚也容易认。',
      'zh-TW': '入口左邊有藍底的「56」號門牌，拱門上方有兩層翹起的屋簷，傍晚也好認。',
      vi: 'Biển số 56 nền xanh nằm bên trái cổng vòm. Hai tầng mái cong giúp nhận ra cổng lúc chiều tối.',
      en: 'Look for the blue number 56 to the left of the arch. Two tiers of upturned eaves make the gate easy to spot at dusk.',
    },
    {
      'zh-CN': '拍照时铁门是关着的。路过能看到门楼，想进庙的话先确认开放时间。',
      'zh-TW': '拍照時鐵門關著。從路邊就能欣賞門樓，想入廟參拜請先確認開放時間。',
      vi: 'Cửa sắt đóng khi chụp ảnh. Có thể ngắm cổng từ ngoài đường, nhưng nên hỏi giờ mở cửa nếu muốn vào đền.',
      en: 'The metal gate was closed when the photo was taken. You can see the gatehouse from the street. Check opening times before planning a visit inside.',
    },
  ]),
  photoNotes('gym-anh-tu-cs2', 'gym_anh_tu', [
    {
      'zh-CN': '只练一次看「Tập ngày」。价目牌把上午和下午分开列，中午去之前要核对时段。',
      'zh-TW': '單次入場看「Tập ngày」。價目表分成上午、下午兩個時段，中午要去的話先確認開放時間。',
      vi: 'Muốn tập một buổi, xem dòng “Tập ngày”. Bảng chia ca sáng và ca chiều, nên kiểm tra giờ trước khi đến vào giữa trưa.',
      en: 'For a single visit, look for “Tập ngày”. The board lists separate morning and afternoon sessions. Check the times if you plan to go at midday.',
    },
    {
      'zh-CN': '牌子下方写着办卡后不退款、不能暂停。排班经常变动的话，先试单次更灵活。',
      'zh-TW': '告示下方寫明辦卡後不退費，也不能暫停會籍。輪班時間常變動的話，先買單次票比較有彈性。',
      vi: 'Lưu ý cuối bảng ghi không hoàn tiền và không bảo lưu. Nếu lịch làm thay đổi thường xuyên, vé ngày sẽ linh hoạt hơn.',
      en: 'The notice at the bottom says memberships cannot be refunded or put on hold. A day pass may work better for changing shifts.',
    },
  ]),
];

// #10 已核对组合条目的地点编号。仅引导访客查看该编号对应的第一家店。
export const REVIEW_TARGETS = {
  'bach-dang-retail': 'Xiaomi Store',
  'fpt-long-chau-58': 'FPT Long Châu',
  'happy-beer-garden': 'Happy Beer Garden',
};
