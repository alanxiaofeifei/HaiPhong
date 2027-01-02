# 图片来源与授权

每张图的类型和署名以 `src/data/images.js` 为准，页面上的“实拍 / 示意图”标签和署名都从那里生成。这里记录来源说明和还没决定的事。

仓库的 MIT 许可只覆盖代码，不覆盖图片。

## 规则

1. 优先用自己人在现场拍的照片。拍得乱可以裁剪，但不要改内容。
2. 图库图只用授权明确的（CC0、CC BY、CC BY-SA，或图库自己写明可免费使用），并填好 `credit`。
3. 商家官网和社交媒体的图默认保留所有权利。没有书面许可或明确的转载条款，就不放上网站，先列到下面的待定表。
4. 图库图和插画会自动标“示意图”。不要把它们标成实拍，也不要用明显不符的图。
5. 有人脸、车牌、二维码、房号、票据的照片，先裁掉或打码。
6. 菜单和价目表放进店铺的 `menuImage`，在详情里显示，不当封面。

## 正在使用

| 文件 | 来源 | 说明 |
| --- | --- | --- |
| `share_zh_cn.jpg` | 本项目用 AI 生成的楼顶聚餐插画，配原创图标和本地生成的二维码 | [群聊海报](POSTER.md)，人物和场景均为示意，三个码只含站内公开网址 |
| `photo_*.webp` | 同事现场拍摄 | 不对外授权转载 |
| `photo_lanchi_mart.webp` | 同上 | 2026-12-27 裁掉前景的围栏和施工架 |
| `photo_pizza_company.webp` | 同上 | 2026-12-27 裁掉桌面水渍 |
| `photo_banh_mi_cover.webp` | 同上 | 从 `photo_banh_mi.webp` 裁出，原图作菜单 |
| `stock_gym.webp` | [Scott Webb](https://commons.wikimedia.org/wiki/File:Strength_training_(Unsplash).jpg)，CC0 | Gym Anh Tú，裁剪 |
| `stock_gym_equipment.webp` | [Shixart1985](https://commons.wikimedia.org/wiki/File:Design_and_equipment_in_modern_gym.jpg)，CC BY 2.0 | 97 GYM，裁剪 |
| `stock_pool_table.webp` | [Gina Zee](https://commons.wikimedia.org/wiki/File:Gina_Zee_2016_(Unsplash).jpg)，CC0 | 裁剪 |
| `stock_hoang_van_thu_bridge.webp` | [HP1992](https://commons.wikimedia.org/wiki/File:Cau-hoang-van-thu-hai-phong.jpg)，CC BY-SA 4.0 | 黄文树桥，裁剪；裁剪后的图同样按 CC BY-SA 4.0 提供 |
| `cat_*`、`hero_*`、`dining_*`、`banking_*` | v2 上线时加入的通用插画，没有留下来源记录 | 画的不是真实店铺，一律标“示意图”；请 Alan 补来源 |

## 店铺详情多图

2026-12-28 确认继续公开访问，优先用获准转载的商家官网图和有权公开的现场实拍。无合适授权时保留原图。Google 街景和地图用户照片仅保留合规链接，不复制到网站。

- `image` 是唯一列表封面。`photos` 可选，每项填 `src` 与四语 `alt`，写明门头、环境或菜品中实际可见的内容。补照片时同步填店铺的 `verifiedAt` 和 `sources`。分店、拍摄地点与许可依据先核实，不能把别家或通用图库图放进本店补充照片。
- 实拍在 `src/data/images.js` 登记为 `photo`，统一署名“同事实拍”，仅本站展示。商家图登记为 `official`，`credit.author`、`credit.url`、`credit.license` 分别记录有权署名的商家、公开出处和许可依据。授权原件、姓名和联系方式不进仓库。
- 菜单或价目表仍只写 `menuImage`，保留详情中的独立按钮，也可以从封面大图切换过去。法棍摊的封面和完整菜单来自同一张实拍。Gym Anh Tú CS2 的封面是图库示意图，价目表是本店实拍。

## 等 Alan 决定

官方图都没有放上网站。下面是 2026-12-27 查到的情况：

| 店铺 | 现在的图 | 官方来源 | 查到的情况 |
| --- | --- | --- | --- |
| The Pizza Company | 裁剪后的实拍 | [thepizzacompany.vn](https://thepizzacompany.vn/) | 有清晰的菜品图；页脚写明保留版权 |
| Vincom 武安岛 | 街景插画 | [使用条款第 13 条](https://vincom.com.vn/dieu-khoan-su-dung) | 2026-12-28 复查，使用或复制官网图片必须取得书面许可 |
| KFC | 实拍 | [kfcvietnam.com.vn](https://www.kfcvietnam.com.vn/) | 能打开，没找到图片转载条款 |
| WinMart+ | 超市插画 | [winmart.vn](https://winmart.vn/) | 能打开，没找到使用条款 |
| Jollibee、Highlands Coffee、FPT Long Châu | 实拍 / 插画 / 水疗插画 | 各自官网 | 官网拒绝自动访问，需要人工打开看 |
| Bách Hóa Xanh | 插画 | 官网 | 连接失败，需要人工打开看 |
| HC 电器 | 街景插画 | [网站使用规则](https://hc.com.vn/ords/info/dieu-khoan) | 2026-12-28 复查，网站保留内容版权，未找到公开转载许可 |
| Lan Chi、Gym Anh Tú | 裁剪后的实拍 / 图库图 | 没找到官方网站 | 建议现场补拍 |

2026-12-28 补查 [Wikimedia Commons 水原分类](https://commons.wikimedia.org/wiki/Category:Thuy_Nguyen) 和门店附近的地理标记。未找到能同时核实具体分店和转载权的下列五处照片。附近的桥梁、其他商场和其他药店不能替代。

| 优先地点 | 仍需补拍或取得授权的内容 |
| --- | --- |
| FPT Long Châu | 58 Bạch Đằng 门头。与同条目内的 Phú Vinh 区分 |
| Gym Anh Tú CS2 | Bác Mật 楼内的门头或器材区。现有实拍只有价目表 |
| HC 电器 | 1 Bạch Đằng 门店外观 |
| 水原商业中心 | 52 ĐT359 入口 |
| Vincom 武安岛 | Royal Island 的商场入口或室内，不混用其他 Vincom 分店 |

三种处理办法，推荐第一种：

1. **路过时补拍一张。** 横着拍，避开人脸，没有版权问题，也最真实。最需要的是：FPT Long Châu（现在配的是水疗插画）、Gym Anh Tú 内景、HC 电器、水原商业中心、Vincom 武安岛。
2. 写邮件或私信问商家能不能用，把答复截图存好，`credit.license` 写“商家许可 + 日期”。
3. 保持示意图。
