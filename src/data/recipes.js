import { four } from './canteen.js';

function cookbook(path) {
  return { href: 'https://github.com/Anduin2017/HowToCook/blob/master/dishes/' + path + '.md', name: four('HowToCook 参考做法|HowToCook 參考食譜|Tham khảo HowToCook|HowToCook recipe') };
}
function community(path) {
  return { href: 'https://github.com/Gar-b-age/CookLikeHOC/blob/main/' + path + '.md', name: four('CookLikeHOC 社区菜谱|CookLikeHOC 社群食譜|Công thức cộng đồng CookLikeHOC|CookLikeHOC community recipe') };
}

// 这些是适合宿舍单锅操作的简化搭配，参考链接供对照，分量和步骤按本地食材重写。
function dish(id, course, title, minutes, amounts, source, steps, lesson) {
  return { id, course, name: four(title), minutes, amounts, source, steps: steps.map(four), lesson };
}

export const recipes = [
  dish('egg-noodles', 'staple', '番茄鸡蛋面|番茄蛋花麵|Mì trứng cà chua|Tomato egg noodles', 20,
    { noodles: 480, tomato: 600, eggs: 6, scallions: 24, water: 2400 }, community('主食/番茄鸡蛋面'), [
      '番茄切丁，鸡蛋打散。中火少油炒番茄，加一小撮盐，炒到出汁。|番茄切丁，蛋打勻。用少許油以中火炒番茄，加點鹽炒出汁。|Thái hạt lựu cà chua, đánh trứng. Xào cà chua với ít dầu và muối ở lửa vừa cho ra nước.|Dice tomatoes and beat the eggs. Soften tomatoes with a little oil and salt over medium heat until juicy.',
      '加水烧开，下面条搅散。按包装时间煮至没有硬芯。|加水煮滾，下麵條拌開。依包裝時間煮到麵心熟透。|Thêm nước, đun sôi rồi thả mì và khuấy tơi. Nấu theo hướng dẫn trên gói đến khi chín.|Bring the water to a boil. Stir in noodles and cook through following the packet.',
      '转小火，沿锅边淋蛋液。蛋花全凝固后撒葱，尝过再补盐。|轉小火，沿鍋邊淋入蛋液。等蛋花完全凝固再撒蔥，試味後補鹽。|Hạ lửa, rót trứng quanh thành chảo. Khi trứng chín hẳn, rắc hành rồi nêm lại.|Lower heat, drizzle in the egg and let it set fully. Finish with scallions and check the salt.',
    ]),
  dish('pumpkin-congee', 'staple', '南瓜白粥|南瓜稀飯|Cháo bí đỏ|Pumpkin rice porridge', 40,
    { rice: 240, pumpkin: 480, water: 2400 }, cookbook('soup/米粥'), [
      '大米淘好，南瓜去皮去籽切小丁。水烧开下米，搅到不粘底。|白米洗淨，南瓜去皮去籽切小丁。水滾後下米，攪拌防黏鍋。|Vo gạo, gọt vỏ bí, bỏ hạt và thái hạt lựu. Cho gạo vào nước sôi, khuấy cho khỏi dính đáy.|Rinse rice. Peel, seed and dice pumpkin. Stir rice into boiling water so it does not stick.',
      '中小火留缝煮 15 分钟，下南瓜再煮约 15 分钟，间或搅底。|鍋蓋留縫，以中小火煮 15 分鐘，放南瓜再煮約 15 分鐘，偶爾攪拌鍋底。|Hé nắp, nấu lửa vừa nhỏ 15 phút. Thêm bí, nấu khoảng 15 phút nữa, thỉnh thoảng khuấy đáy.|Simmer partly covered for 15 min. Add pumpkin and cook about 15 min more, stirring the bottom occasionally.',
      '米粒开花、南瓜能压碎就关火。太稠加开水调开，不必放糖。|米粒煮開、南瓜一壓就散便熄火。太濃就加熱水，不必加糖。|Tắt bếp khi gạo nở và bí mềm nhừ. Thêm nước sôi nếu quá đặc, không cần đường.|Stop when the rice blooms and the pumpkin mashes easily. Thin with boiling water if needed. No sugar required.',
    ]),
  dish('rice', 'staple', '铁锅焖饭|鐵鍋煮白飯|Cơm nấu bằng chảo có nắp|Covered wok rice', 35,
    { rice: 480, water: 660 }, cookbook('staple/米饭/煮锅蒸米饭'), [
      '淘米沥干，铺平加水。按米袋建议微调水量，米先泡 10 分钟。|洗米瀝乾，鋪平加水。依米袋說明調整水量，先浸泡 10 分鐘。|Vo và để ráo gạo, dàn đều, cho nước theo loại gạo trên bao bì rồi ngâm 10 phút.|Rinse and drain. Level the rice, add water adjusted to the packet and soak for 10 min.',
      '中火煮开，轻搅一次，加盖转最小火约 15 分钟。关火焖 8 分钟。|中火煮滾，輕拌一次，蓋鍋轉最小火約 15 分鐘。熄火燜 8 分鐘。|Đun sôi lửa vừa, đảo nhẹ một lần, đậy nắp và để lửa nhỏ nhất khoảng 15 phút. Tắt bếp, ủ 8 phút.|Bring to a boil over medium heat. Stir once, cover and cook on the lowest heat for about 15 min. Rest off heat for 8 min.',
      '米心熟透后翻松盛出，腾锅炒菜。没有合适的锅盖就直接买白饭。|確認米心熟透，拌鬆盛起，空出鍋子炒菜。沒有合適的鍋蓋就買白飯。|Kiểm tra hạt đã chín mềm, xới ra để lấy chảo xào rau. Nếu thiếu nắp vừa chảo, mua cơm trắng.|Check the grains are tender. Fluff and serve to free up the wok. Buy plain rice if you lack a fitting lid.',
    ]),
  dish('fried-rice', 'staple', '葱花蛋炒饭|蔥花蛋炒飯|Cơm rang trứng hành|Egg fried rice', 15,
    { cooked: 1080, eggs: 6, scallions: 36 }, cookbook('staple/蛋炒饭'), [
      '用刚煮好稍晾松的饭，鸡蛋打散，葱切末。一次炒两人份。|用現煮稍微散熱的白飯，雞蛋打勻，蔥切末。一次炒兩人份。|Xới tơi cơm vừa nấu cho bớt hơi, đánh trứng và thái hành. Mỗi mẻ làm hai suất.|Fluff freshly cooked rice and let the steam escape. Beat eggs and chop scallions. Cook two portions at a time.',
      '中火热油炒蛋，完全凝固后用铲子划成小块，盛出。|中火熱油炒蛋，完全凝固後用鍋鏟切小塊，先起鍋。|Đảo trứng với dầu ở lửa vừa đến chín hẳn, cắt nhỏ bằng xẻng rồi lấy ra.|Scramble eggs in oil on medium heat until set. Break up with the spatula and remove.',
      '转中大火把饭压散炒热，倒回鸡蛋，撒盐和葱花翻匀。|轉中大火炒鬆白飯，熱透後放回蛋，撒鹽和蔥花拌勻。|Tăng lửa vừa lớn, đảo cơm tơi và nóng đều. Cho trứng trở lại, thêm muối và hành.|Use medium-high heat to break up the rice and heat through. Return eggs, season with salt and toss with scallions.',
    ]),
  dish('corn', 'staple', '水煮甜玉米|水煮甜玉米|Bắp ngọt luộc|Boiled sweetcorn', 20,
    { corn: 6 }, cookbook('breakfast/水煮玉米'), [
      '剥掉外皮和玉米须，洗净掰成两段，加水没过玉米。|剝掉外葉和玉米鬚，洗淨折成兩段，加水蓋過玉米。|Bóc vỏ và râu, rửa sạch, bẻ đôi rồi đổ nước ngập bắp.|Husk, remove silk and rinse the cobs. Break them in half and cover with water.',
      '大火煮开，中火煮约 10 分钟。试一粒，软嫩就捞出，老玉米多煮几分钟。|大火煮滾，轉中火煮約 10 分鐘。試吃一粒，軟嫩就撈起，較老的玉米多煮幾分鐘。|Đun sôi lửa lớn, hạ vừa khoảng 10 phút. Thử một hạt, vớt khi mềm. Bắp già cần lâu hơn.|Bring to a boil on high, then cook on medium for about 10 min. Test a kernel for tenderness. Older corn needs longer.',
    ]),
  dish('egg-bread', 'staple', '煎蛋小法棍|煎蛋法國麵包|Bánh mì trứng ốp chín|Egg bánh mì', 15,
    { bread: 6, eggs: 6, cucumber: 300 }, cookbook('breakfast/鸡蛋三明治'), [
      '黄瓜洗净切薄片，法棍从侧面切开。用干净的刀板处理即食食材。|小黃瓜洗淨切薄片，麵包從側面剖開。即食食材用乾淨的刀和砧板。|Rửa và thái mỏng dưa chuột, rạch dọc bánh mì. Dùng dao thớt sạch cho đồ ăn liền.|Use a clean board and knife to slice washed cucumber and split the baguettes.',
      '中小火薄油煎蛋，翻面煎到蛋黄蛋白都凝固。加少许盐，和黄瓜夹进面包。|以少許油中小火煎蛋，翻面煎到蛋黃、蛋白全熟。撒點鹽，跟小黃瓜一起夾進麵包。|Rán trứng với ít dầu ở lửa vừa nhỏ, lật cho cả lòng đỏ và trắng chín hẳn. Rắc muối, kẹp bánh với dưa chuột.|Fry eggs in a film of oil on medium-low. Flip and cook until yolks and whites set fully. Salt lightly and tuck into bread with cucumber.',
    ]),
  dish('pepper-chicken', 'main', '青椒炒鸡丁|青椒炒雞丁|Ức gà xào ớt chuông|Bell pepper chicken', 20,
    { chicken: 600, peppers: 420, garlic: 18 }, community('炒菜/小炒鸡丁'), [
      '先切甜椒和蒜，再用生肉刀板把鸡胸切 1.5 厘米丁，加盐和一点水抓匀。|先切青椒和蒜，再用生肉專用砧板把雞胸切成 1.5 公分丁，加鹽和少許水拌勻。|Thái ớt và tỏi trước. Dùng thớt riêng cắt ức gà hạt lựu 1,5 cm, bóp với muối và chút nước.|Cut peppers and garlic first. On a separate board dice chicken into 1.5 cm cubes and mix with salt and a splash of water.',
      '中大火热油，鸡丁单层铺开，底面变白再翻炒。锅小就分批。|中大火熱油，雞丁鋪一層，底面變白再翻炒。鍋小就分批炒。|Đun dầu lửa vừa lớn, dàn gà một lớp, chờ mặt dưới chuyển trắng rồi đảo. Chia mẻ nếu cần.|Heat oil on medium-high. Spread chicken in one layer. Stir once the bottom turns white. Work in batches.',
      '加蒜和青椒炒到断生，鸡丁中心全熟后调盐。|加蒜和青椒炒熟，雞丁中心熟透後用鹽調味。|Thêm tỏi và ớt, xào vừa chín. Khi gà chín kỹ tới giữa mới nêm muối.|Add garlic and peppers. Cook until tender-crisp and chicken is cooked through, then season.',
    ], 'chicken'),
  dish('cucumber-pork', 'main', '黄瓜炒肉片|小黃瓜炒肉片|Thịt lợn xào dưa chuột|Pork with cucumber', 20,
    { pork: 480, cucumber: 600, ginger: 12 }, cookbook('meat_dish/黄瓜炒肉'), [
      '黄瓜对半切斜片，姜切丝。猪肉逆纹切薄片，加少许盐拌匀。|小黃瓜剖半斜切，薑切絲。豬肉逆紋切薄片，用少許鹽抓勻。|Bổ đôi dưa chuột rồi thái xéo, thái chỉ gừng. Thái thịt mỏng ngang thớ, trộn chút muối.|Halve cucumbers and slice on the diagonal. Shred ginger. Thinly slice pork across the grain and salt lightly.',
      '中大火加油，姜丝炒香后下肉片划散，炒到肉片全熟。|中大火用油爆香薑絲，放肉片炒散至熟透。|Phi gừng với dầu lửa vừa lớn. Cho thịt vào đảo tơi đến khi chín kỹ.|Fry ginger in oil on medium-high. Separate pork slices in the wok and cook through.',
      '倒入黄瓜，大火翻炒约 1 分钟，尝味补盐，趁脆出锅。|加入小黃瓜，大火快炒約 1 分鐘，試味補鹽，趁爽脆起鍋。|Cho dưa chuột vào đảo lửa lớn khoảng 1 phút, nêm lại và trút ra khi còn giòn.|Toss in cucumber over high heat for about 1 minute. Adjust salt and serve while crisp.',
    ]),
  dish('pork-tofu', 'main', '肉末嫩豆腐|肉末燒嫩豆腐|Đậu non sốt thịt băm|Soft tofu with minced pork', 20,
    { mince: 360, soft: 720, garlic: 12, scallions: 18, water: 180 }, null, [
      '豆腐切大块，蒜切末，葱切花。先把水备好，免得炒肉时手忙脚乱。|嫩豆腐切大塊，蒜切末，蔥切花。先量好水再開火。|Cắt đậu miếng lớn, băm tỏi, thái hành. Đong sẵn nước trước khi bật bếp.|Cut tofu in large cubes. Mince garlic, slice scallions and measure water before starting.',
      '中火少油把肉末压散炒熟，加蒜炒香。加水和盐，烧开后轻轻滑入豆腐。|中火用少許油把絞肉炒散炒熟，加蒜爆香。加水和鹽煮滾，輕輕滑入豆腐。|Đảo tơi thịt băm với ít dầu lửa vừa cho chín kỹ. Thêm tỏi, nước và muối, đun sôi rồi thả đậu nhẹ tay.|Brown and cook the mince thoroughly with a little oil on medium. Add garlic, then water and salt. Bring to a boil and slide in tofu.',
      '小火煨约 5 分钟，晃锅代替翻炒，热透后撒葱。|小火煨約 5 分鐘，輕晃鍋子避免弄碎，熱透後撒蔥。|Om lửa nhỏ khoảng 5 phút, lắc nhẹ chảo thay vì đảo. Khi nóng đều thì rắc hành.|Simmer about 5 min. Rock the wok instead of stirring. Finish with scallions when hot throughout.',
    ], 'mince'),
  dish('potato-chicken', 'main', '土豆焖鸡|馬鈴薯燜雞|Gà om khoai tây|Chicken braised with potatoes', 35,
    { thigh: 720, potatoes: 600, ginger: 18, water: 480 }, cookbook('meat_dish/黄焖鸡'), [
      '土豆去皮切 2 厘米块，姜切片。鸡腿肉另板切成大小相近的块。|馬鈴薯削皮切成 2 公分塊，薑切片。換砧板把去骨雞腿肉切成相近大小。|Gọt khoai, cắt miếng 2 cm, thái gừng. Dùng thớt khác cắt thịt gà cỡ tương tự.|Peel potatoes and cut into 2 cm chunks. Slice ginger. On a separate board cut chicken into similar pieces.',
      '中火用油煎香姜片和鸡肉，表面微黄后下土豆，倒水煮开，加盐。|中火用油煎香薑片和雞肉，表面微黃後加馬鈴薯和水，煮滾加鹽。|Áp chảo gừng và gà với dầu lửa vừa. Khi vàng nhẹ cho khoai và nước, đun sôi rồi thêm muối.|Brown ginger and chicken lightly in oil on medium. Add potatoes and water, bring to a boil and salt lightly.',
      '小火加盖焖约 18 分钟，中途看水量。土豆能戳透且鸡肉熟透后开盖收汁。|蓋鍋小火燜約 18 分鐘，中途留意水量。馬鈴薯鬆軟、雞肉熟透後開蓋收汁。|Đậy nắp om lửa nhỏ khoảng 18 phút, kiểm tra nước giữa chừng. Khi khoai mềm và gà chín kỹ thì mở vung cô nước.|Cover, simmer for about 18 min and check liquid halfway. Once potatoes are fork-tender and chicken is fully cooked, uncover and reduce.',
    ]),
  dish('onion-pork', 'main', '洋葱炒肉丝|洋蔥炒肉絲|Thịt lợn xào hành tây|Pork strips with onions', 20,
    { pork: 480, onion: 540, ginger: 12 }, cookbook('meat_dish/洋葱炒猪肉'), [
      '洋葱顺纹切丝，姜切细丝。猪肉切细条，加盐和少量水抓匀。|洋蔥順紋切絲，薑切細絲。豬肉切條，用鹽和少許水抓勻。|Thái hành tây theo thớ, gừng thái chỉ. Thái thịt sợi, trộn với muối và chút nước.|Slice onions lengthwise and shred ginger. Cut pork into thin strips and mix with salt and a splash of water.',
      '中大火热油炒姜和肉，把肉丝拨散，炒熟后盛到干净盘子里。|中大火熱油炒薑和肉，肉絲撥散炒熟，盛到乾淨的盤子。|Đun dầu lửa vừa lớn, xào gừng và thịt, đảo tơi đến chín kỹ rồi cho ra đĩa sạch.|Heat oil on medium-high. Fry ginger and pork, separating the strips. Once cooked through, transfer to a clean plate.',
      '原锅炒洋葱至边缘透明，倒回肉丝，加盐炒匀。|原鍋炒洋蔥至邊緣半透明，放回肉絲，加鹽拌炒。|Xào hành tây tới khi rìa trong lại, cho thịt trở vào, thêm muối và đảo đều.|Soften onions in the same wok until translucent at the edges. Return pork and toss with salt.',
    ]),
  dish('ginger-chicken', 'main', '姜葱炒鸡|薑蔥炒雞|Gà xào gừng hành|Ginger scallion chicken', 25,
    { thigh: 720, ginger: 36, scallions: 60, water: 90 }, cookbook('meat_dish/姜炒鸡/姜炒鸡'), [
      '嫩姜切丝，葱白和葱绿分开切段，鸡腿肉切小块加盐。|嫩薑切絲，蔥白、蔥綠分開切段，雞腿肉切小塊加鹽。|Thái gừng sợi, cắt riêng đầu hành và lá hành. Cắt thịt gà miếng nhỏ rồi ướp muối.|Shred ginger and cut scallions, keeping whites and greens separate. Cut chicken into small bites and salt.',
      '中火热油炒姜丝、葱白，加鸡肉铺平，略煎再翻面。|中火熱油爆香薑絲、蔥白，雞肉鋪平，稍煎再翻面。|Phi gừng và đầu hành ở lửa vừa. Dàn đều thịt gà, áp chảo rồi lật.|Fry ginger and scallion whites in oil over medium heat. Add chicken in a single layer, sear and turn.',
      '添水小火焖至鸡肉全熟。开大火收汁，最后下葱绿炒香。|加水小火燜到雞肉熟透。轉大火收汁，最後拌入蔥綠。|Thêm nước, om lửa nhỏ tới khi gà chín kỹ. Tăng lửa cho cạn bớt, thêm lá hành và đảo thơm.|Add water and simmer gently until chicken is cooked through. Reduce on high, then toss in the greens.',
    ]),
  dish('water-spinach', 'side', '蒜蓉空心菜|蒜炒空心菜|Rau muống xào tỏi|Garlic water spinach', 12,
    { spinach: 720, garlic: 24 }, cookbook('vegetable_dish/蒜蓉空心菜/蒜蓉空心菜'), [
      '摘掉老梗，洗净沥干。嫩梗和叶子分开放，蒜拍碎。|摘除老梗，洗淨瀝乾。嫩梗、葉片分開放，蒜拍碎。|Nhặt bỏ cọng già, rửa sạch để ráo. Để riêng cọng non và lá, đập dập tỏi.|Discard tough stems. Rinse, drain and separate tender stems from leaves. Crush garlic.',
      '中火用油炒香一半蒜，转大火先炒梗，变色后下叶子。|中火用油爆香一半的蒜，轉大火先炒梗，變色後下葉片。|Phi nửa số tỏi với dầu lửa vừa. Tăng lửa, xào cọng tới khi đổi màu rồi cho lá.|Fry half the garlic in oil on medium. Turn up high. Stir-fry stems until bright, then add leaves.',
      '菜叶熟透就加盐和剩下的蒜，再翻几下出锅，别盖盖子。|葉子熟透就加鹽和剩下的蒜，再拌炒幾下起鍋，不加蓋。|Khi lá chín, thêm muối và tỏi còn lại, đảo thơm rồi trút ra. Không đậy nắp.|Once leaves are cooked, add salt and remaining garlic. Toss briefly and serve. Keep uncovered.',
    ]),
  dish('cabbage-tofu', 'side', '白菜炖豆腐|大白菜燉豆腐|Cải thảo om đậu phụ|Napa cabbage with tofu', 25,
    { napa: 720, tofu: 540, ginger: 12, water: 240 }, community('炖菜/白菜炖豆腐'), [
      '菜帮和菜叶分开切，豆腐切厚片，姜切丝。|菜梗與葉片分開切，豆腐切厚片，薑切絲。|Thái riêng bẹ và lá cải thảo. Cắt đậu miếng dày, thái gừng sợi.|Cut cabbage ribs and leaves separately. Slice tofu thickly and shred ginger.',
      '中火少油炒香姜丝，下菜帮炒软，加水和豆腐煮开。|中火用少許油爆香薑絲，下菜梗炒軟，加水和豆腐煮滾。|Phi gừng với ít dầu lửa vừa, xào mềm bẹ cải, thêm nước và đậu rồi đun sôi.|Fry ginger with a little oil on medium. Soften ribs, then add water and tofu and bring to a boil.',
      '铺上菜叶，小火炖约 8 分钟。菜软豆腐热透，加盐出锅。|鋪上葉子，小火燉約 8 分鐘。白菜軟、豆腐熱透，加鹽起鍋。|Phủ lá lên trên, om lửa nhỏ khoảng 8 phút. Khi rau mềm và đậu nóng đều, nêm muối.|Lay leaves on top and simmer about 8 min. Salt when cabbage is soft and tofu is hot throughout.',
    ]),
  dish('chive-eggs', 'side', '韭菜炒鸡蛋|韭菜炒蛋|Hẹ xào trứng|Garlic chive eggs', 12,
    { chives: 240, eggs: 6 }, cookbook('vegetable_dish/韭菜炒蛋/韭菜炒蛋'), [
      '韭菜洗净晾干切短段，鸡蛋加少许盐打散。买不到韭菜可用少量葱花。|韭菜洗淨瀝乾切小段，雞蛋加點鹽打勻。沒買到韭菜就用少量蔥花。|Rửa hẹ, để ráo, cắt khúc ngắn. Đánh trứng với ít muối. Có thể thay hẹ bằng ít hành lá.|Wash, drain and chop chives. Beat eggs with a little salt. A small handful of scallions works too.',
      '中火热油，先炒韭菜根部，再下嫩叶，炒香后倒入蛋液。|中火熱油先炒韭菜較硬的部分，再放嫩葉，炒香後倒入蛋液。|Làm nóng dầu lửa vừa, xào phần gốc rồi đến lá. Khi thơm thì đổ trứng vào.|Heat oil on medium. Stir-fry the firmer ends first, then the leaves. Pour in eggs once fragrant.',
      '蛋液边缘凝固后从外向里推，分成大块，完全熟透就盛出。|蛋液邊緣凝固後由外往內推，分成大塊，熟透即起鍋。|Khi mép trứng se lại, đẩy từ ngoài vào trong thành miếng lớn. Trút ra khi trứng chín hẳn.|Once edges set, push inwards to make large curds. Serve when fully set.',
    ], 'chives'),
  dish('cabbage', 'side', '蒜香手撕包菜|蒜炒手撕高麗菜|Bắp cải xé xào tỏi|Torn cabbage with garlic', 15,
    { cabbage: 780, garlic: 18 }, cookbook('vegetable_dish/手撕包菜/手撕包菜'), [
      '包菜撕成小片，厚梗切薄，洗净甩干，蒜切片。|高麗菜撕小片，厚梗切薄，洗淨甩乾，蒜切片。|Xé bắp cải miếng nhỏ, thái mỏng phần cọng, rửa để ráo. Thái lát tỏi.|Tear cabbage into bite-sized pieces, thinly slice the ribs, wash and drain. Slice garlic.',
      '中火用油炒香蒜片，大火先炒梗再炒叶。每次只炒半锅。|中火用油爆香蒜片，大火先炒梗再炒葉。每批不超過半鍋。|Phi tỏi lửa vừa, tăng lửa xào cọng trước rồi đến lá. Mỗi mẻ chỉ nửa chảo.|Fry garlic in oil over medium heat. On high, stir-fry ribs before leaves. Fill only half the wok per batch.',
      '叶片发亮、边缘微焦时加盐，翻匀盛出。|葉片油亮、邊緣微焦時加鹽，拌勻起鍋。|Khi lá bóng và mép hơi xém, nêm muối rồi đảo đều và trút ra.|When leaves glisten and the edges just begin to char, salt, toss and serve.',
    ], 'wok'),
  dish('greens', 'side', '清炒小白菜|清炒小白菜|Cải thìa xào tỏi|Stir-fried bok choy', 12,
    { greens: 780, garlic: 18, water: 60 }, cookbook('vegetable_dish/炒青菜'), [
      '小白菜掰开洗净，粗梗对半切。没有小白菜可换当地嫩青菜。|小白菜剝開洗淨，粗梗對切。也可以換成當地的嫩葉菜。|Tách bẹ, rửa kỹ, chẻ đôi cọng lớn. Có thể dùng rau cải non khác.|Separate and wash leaves well. Halve thick stalks. Other tender local greens work too.',
      '中大火热油，下蒜末和菜梗。炒软再下菜叶，沿锅边添水。|中大火熱油下蒜末、菜梗。炒軟再下菜葉，沿鍋邊加水。|Phi tỏi băm lửa vừa lớn rồi xào cọng. Khi mềm thì cho lá và rưới nước quanh mép chảo.|Fry minced garlic and stalks on medium-high. Once softened, add leaves and splash water around the rim.',
      '翻炒到梗熟叶软，加盐拌匀，沥去多余汤水。|快炒到梗熟葉軟，加鹽拌勻，瀝掉多餘湯汁。|Đảo đến khi cọng chín và lá mềm, thêm muối, chắt bớt nước.|Toss until stalks are cooked and leaves tender. Season and drain excess liquid.',
    ]),
  dish('tomato-eggs', 'side', '番茄炒蛋|番茄炒蛋|Trứng xào cà chua|Tomato and scrambled eggs', 15,
    { tomato: 720, eggs: 6, scallions: 18 }, cookbook('vegetable_dish/西红柿炒鸡蛋'), [
      '番茄切块，留一个切小丁做汁。鸡蛋打散，加一小撮盐。|番茄切塊，留一顆切丁炒醬汁。雞蛋打勻，加一小撮鹽。|Bổ múi cà chua, dành một quả thái hạt lựu làm sốt. Đánh trứng với chút muối.|Wedge tomatoes, dicing one for the sauce. Beat eggs with a pinch of salt.',
      '中火热油把鸡蛋炒成大块，凝固后盛出。原锅下番茄丁炒出汁再加番茄块。|中火熱油將蛋炒成大塊，凝固後起鍋。原鍋先炒番茄丁出汁，再加番茄塊。|Đảo trứng thành miếng lớn ở lửa vừa, lấy ra khi chín. Xào cà chua thái hạt lựu ra nước rồi thêm phần còn lại.|Scramble eggs into large curds in oil over medium heat and remove once set. Cook diced tomatoes until juicy, then add wedges.',
      '番茄变软后倒回鸡蛋，炒到热透，撒葱花，尝味加盐。|番茄變軟後放回蛋，炒到熱透，撒蔥花，試味補鹽。|Khi cà chua mềm, cho trứng trở lại, đảo nóng đều, rắc hành và nêm muối.|Return eggs once the tomatoes soften. Heat through and finish with scallions and salt to taste.',
    ], 'eggs'),
  dish('scallion-tofu', 'side', '葱煎豆腐|香蔥煎豆腐|Đậu phụ áp chảo hành lá|Pan-fried scallion tofu', 18,
    { tofu: 720, scallions: 48, water: 90 }, cookbook('vegetable_dish/葱煎豆腐'), [
      '板豆腐切一指厚，沥干表面水分。葱白拍一下，葱叶切花。|板豆腐切約一指厚，瀝乾表面水分。蔥白拍扁，蔥綠切蔥花。|Cắt đậu dày một đốt ngón tay, thấm khô. Đập dập đầu hành và thái nhỏ lá.|Slice firm tofu a finger thick and pat dry. Crush scallion whites and chop the greens.',
      '中火热锅下油，豆腐铺一层，底面金黄再翻。两面煎好后加葱白。|中火熱鍋放油，豆腐鋪一層，底部金黃再翻。兩面煎好後加蔥白。|Làm nóng chảo với dầu ở lửa vừa, xếp một lớp đậu. Lật khi vàng đáy, vàng cả hai mặt thì thêm đầu hành.|Heat oil on medium. Fry a single layer, turning only when golden underneath. Add scallion whites when both sides are golden.',
      '沿锅边淋淡盐水，小火煨至入味，撒葱花。|沿鍋邊淋入淡鹽水，小火煨到入味，撒上蔥花。|Rưới nước pha chút muối quanh thành chảo, om lửa nhỏ cho thấm rồi rắc hành.|Pour lightly salted water around the edge. Simmer until absorbed and finish with greens.',
    ]),
  dish('melon', 'side', '家常焖冬瓜|家常燜冬瓜|Bí đao om tỏi|Braised winter melon', 20,
    { melon: 900, garlic: 12, scallions: 18, water: 150 }, community('炖菜/红烧冬瓜'), [
      '冬瓜去皮去瓤，切 1 厘米厚的片。蒜拍碎，葱切末。|冬瓜去皮去籽，切成 1 公分厚片。蒜拍碎，蔥切末。|Gọt vỏ và bỏ ruột bí đao, thái lát dày 1 cm. Đập tỏi và thái hành.|Peel and seed the melon. Slice 1 cm thick. Crush garlic and chop scallions.',
      '中火热油炒蒜，下冬瓜，两面略煎。加水、盐，喜欢颜色深的可加少许酱油。|中火用油爆香蒜，放冬瓜略煎兩面。加水和鹽，想增色可加少許醬油。|Phi tỏi với dầu lửa vừa, áp hai mặt bí. Thêm nước và muối, có thể thêm chút xì dầu tạo màu.|Sizzle garlic in oil on medium and lightly sear both sides of the melon. Add water and salt. A dash of soy sauce for color is optional.',
      '小火焖到冬瓜半透明、能轻松戳透，开盖收汁撒葱。|小火燜到冬瓜半透明、一戳就透，開蓋收汁撒蔥。|Om lửa nhỏ đến khi bí trong và mềm, mở nắp cô nước rồi rắc hành.|Simmer until translucent and fork-tender. Uncover, reduce the liquid and scatter scallions over it.',
    ]),
  dish('potato', 'side', '清炒土豆丝|清炒馬鈴薯絲|Khoai tây sợi xào tỏi|Shredded potatoes with garlic', 18,
    { potatoes: 780, garlic: 18, water: 60 }, cookbook('vegetable_dish/酸辣土豆丝'), [
      '土豆削皮，切薄片再切均匀细丝。清水洗掉表面淀粉，沥干。|馬鈴薯削皮切薄片，再切成均勻細絲。用清水沖掉澱粉，瀝乾。|Gọt khoai, thái lát mỏng rồi thái sợi đều. Rửa bớt tinh bột và để ráo.|Peel and slice potatoes thinly, then cut into even strips. Rinse away surface starch and drain.',
      '中大火热油炒香蒜片，土豆丝下锅翻散。淋少许水，炒到全熟没有硬芯。|中大火用油爆香蒜片，馬鈴薯絲下鍋炒散。加點水，炒到熟透沒有硬芯。|Phi tỏi thái lát lửa vừa lớn. Đảo tơi khoai, thêm ít nước và xào tới khi chín đều, không còn lõi sống.|Fry garlic in oil over medium-high. Toss in potatoes, separating the strips. Splash in water and cook through with no raw center.',
      '加盐出锅。想吃酸口可关火后挤一点青柠，不用专门买醋。|加鹽起鍋。喜歡微酸可熄火後擠點萊姆汁，不必另外買醋。|Nêm muối rồi tắt bếp. Nếu thích vị chua, vắt ít chanh thay cho giấm.|Season and turn off the heat. For tang squeeze over a little lime instead of vinegar.',
    ], 'knife'),
  dish('radish-soup', 'soup', '白萝卜丝清汤|蘿蔔絲清湯|Canh củ cải trắng|Clear daikon soup', 20,
    { radish: 600, ginger: 12, scallions: 18, water: 1500 }, cookbook('soup/白萝卜丝清汤'), [
      '萝卜去皮切丝，姜切薄片，葱切花。水和姜一起大火烧开。|白蘿蔔削皮切絲，薑切片，蔥切花。水加薑大火煮滾。|Gọt củ cải, thái sợi, thái lát gừng và cắt nhỏ hành. Đun sôi nước với gừng trên lửa lớn.|Peel and shred daikon. Slice ginger and chop scallions. Bring the water and ginger to a boil on high.',
      '下萝卜丝，转中火煮约 8 分钟。萝卜丝变透明、入口软甜后加盐撒葱。|加蘿蔔絲，轉中火煮約 8 分鐘。蘿蔔絲透明軟甜後加鹽、撒蔥。|Cho củ cải vào, nấu lửa vừa khoảng 8 phút. Khi sợi trong, mềm ngọt thì thêm muối và hành.|Add daikon and cook on medium for about 8 min. Once tender, sweet and translucent, salt and add scallions.',
    ]),
  dish('egg-soup', 'soup', '番茄蛋花汤|番茄蛋花湯|Canh trứng cà chua|Tomato egg drop soup', 15,
    { tomato: 480, eggs: 3, scallions: 18, water: 1500 }, cookbook('soup/西红柿鸡蛋汤'), [
      '番茄切小块，中火少油加盐炒软。加水煮开，转小火煮 5 分钟。|番茄切小塊，中火用少許油和鹽炒軟。加水煮滾後轉小火煮 5 分鐘。|Thái nhỏ cà chua, xào mềm với ít dầu và muối lửa vừa. Thêm nước, đun sôi rồi hạ nhỏ 5 phút.|Chop tomatoes. Soften with oil and salt over medium heat. Add water, bring to a boil and simmer 5 min.',
      '鸡蛋打匀，保持汤面微滚，细细淋入蛋液。等蛋花熟透再轻推，撒葱。|蛋打勻，保持湯面微滾，慢慢淋入蛋液。蛋花熟透再輕推，撒蔥花。|Đánh trứng, rót thành dòng nhỏ khi canh sôi lăn tăn. Đợi trứng chín hẳn rồi khuấy nhẹ và rắc hành.|Beat eggs and pour in a thin stream while the soup bubbles gently. Let the ribbons cook through before stirring lightly and adding scallions.',
    ]),
  dish('tofu-soup', 'soup', '番茄豆腐汤|番茄豆腐湯|Canh cà chua đậu phụ|Tomato tofu soup', 18,
    { tomato: 480, soft: 420, scallions: 18, water: 1320 }, cookbook('vegetable_dish/西红柿豆腐汤羹/西红柿豆腐汤羹'), [
      '番茄切丁，嫩豆腐切小块。中火少油把番茄炒成浓汁。|番茄切丁，嫩豆腐切小塊。中火用少許油把番茄炒成濃汁。|Thái nhỏ cà chua và đậu non. Xào cà chua với ít dầu lửa vừa đến khi sánh.|Dice tomatoes and cube soft tofu. Cook tomatoes with a little oil over medium heat until saucy.',
      '加水大火煮开，滑入豆腐。小火煮约 5 分钟，豆腐热透后加盐和葱。|加水大火煮滾，輕放豆腐。小火煮約 5 分鐘，豆腐熱透後加鹽和蔥。|Thêm nước đun sôi lửa lớn rồi thả đậu. Nấu lửa nhỏ khoảng 5 phút đến nóng đều, nêm muối và hành.|Add water and bring to a boil on high. Slide in tofu. Simmer for about 5 min until heated through. Add salt and scallions.',
    ]),
];
