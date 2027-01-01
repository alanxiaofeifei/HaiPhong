import { four } from './canteen.js';

// 在线原作只提供跳转。播放量沿用当日存档，不做实时排行。
function video(author, id, caption, archive) {
  return { author, href: `https://www.bilibili.com/video/${id}/`, caption: four(caption), archive };
}

export const lessons = {
  eggs: video('美食作家王刚', 'BV1Py4y1S7EF', '番茄炒蛋的六种做法|番茄炒蛋的六種做法|Sáu cách xào trứng với cà chua|Six ways to cook eggs with tomatoes'),
  chicken: video('美食作家王刚', 'BV1Wp4y1F74e', '炒鸡胸肉|炒雞胸肉|Xào ức gà|Stir-frying chicken breast', {
    date: '2023-10-12', views: 758745,
    href: 'https://github.com/HadeonYu/BiliPopular-DailyInfo/blob/main/dailyData/2023/10/12/detail.md',
  }),
  knife: video('灶台阿连', 'BV1YiLqz7E3X', '刀工入门|基礎刀工|Kỹ năng dùng dao|Basic knife skills'),
  chives: video('灶台阿连', 'BV1LhEczdEww', '韭菜炒蛋|韭菜炒蛋|Hẹ xào trứng|Scrambling eggs with garlic chives'),
  wok: video('万能工具人阿伟', 'BV1d9uyz4EBo', '炒菜技巧|快炒技巧|Mẹo xào món ăn|Stir-frying tips'),
  mince: video('万能工具人阿伟', 'BV16N4y117WX', '肉末的六种做法|絞肉的六種做法|Sáu cách nấu thịt băm|Six ways with minced pork'),
  set: video('阿蔡美食雕刻', 'BV1Lr421J7js', '四菜一汤的搭配|四菜一湯的搭配|Bốn món và một món canh|Planning four dishes and a soup'),
};

export const guides = [
  { href: 'https://github.com/Anduin2017/HowToCook', caption: four('HowToCook 开源家常菜谱|HowToCook 開源家常食譜|Sách nấu ăn mở HowToCook|HowToCook open cookbook') },
  { href: 'https://www.lxjchina.com.cn/product.php?class_id=108', caption: four('老乡鸡官方菜单|老鄉雞官方菜單|Thực đơn chính thức của Laoxiangji|Laoxiangji’s menu') },
  { href: 'https://www.lxjchina.com.cn/info.php?class_id=102106', caption: four('老乡鸡菜品溯源报告|老鄉雞餐點溯源報告|Báo cáo nguồn gốc món ăn của Laoxiangji|Laoxiangji’s food sourcing report') },
  { href: 'https://github.com/Gar-b-age/CookLikeHOC', caption: four('CookLikeHOC 社区整理版|CookLikeHOC 社群整理版|CookLikeHOC do cộng đồng tổng hợp|CookLikeHOC community collection') },
];
