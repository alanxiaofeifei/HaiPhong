import { four } from './canteen.js';

// 用量按 6 人、每餐搭配两道菜估算。水用毫升，鸡蛋、玉米和面包用整数，其余用克。
export const ingredients = {
  rice: four('大米|白米|Gạo|Uncooked rice'),
  cooked: four('熟米饭|白飯|Cơm chín|Cooked rice'),
  noodles: four('干面条|乾麵條|Mì khô|Dried noodles'),
  water: four('水|水|Nước|Water'),
  eggs: four('鸡蛋|雞蛋|Trứng gà|Eggs'),
  corn: four('甜玉米|甜玉米|Bắp ngọt|Sweetcorn'),
  bread: four('小法棍|小法國麵包|Bánh mì nhỏ|Small baguettes'),
  scallions: four('葱|青蔥|Hành lá|Scallions'),
  garlic: four('蒜|蒜頭|Tỏi|Garlic'),
  ginger: four('姜|薑|Gừng|Ginger'),
  onion: four('洋葱|洋蔥|Hành tây|Onions'),
  tomato: four('番茄|番茄|Cà chua|Tomatoes'),
  pumpkin: four('南瓜|南瓜|Bí đỏ|Pumpkin'),
  cucumber: four('黄瓜|小黃瓜|Dưa chuột|Cucumbers'),
  peppers: four('青甜椒|青椒|Ớt chuông xanh|Green bell peppers'),
  spinach: four('空心菜|空心菜|Rau muống|Water spinach'),
  cabbage: four('包菜|高麗菜|Bắp cải|Green cabbage'),
  napa: four('大白菜|大白菜|Cải thảo|Napa cabbage'),
  greens: four('小白菜|小白菜|Cải thìa|Bok choy'),
  chives: four('韭菜|韭菜|Hẹ|Garlic chives'),
  potatoes: four('土豆|馬鈴薯|Khoai tây|Potatoes'),
  melon: four('冬瓜|冬瓜|Bí đao|Winter melon'),
  radish: four('白萝卜|白蘿蔔|Củ cải trắng|Daikon'),
  tofu: four('老豆腐|板豆腐|Đậu phụ chắc|Firm tofu'),
  soft: four('嫩豆腐|嫩豆腐|Đậu phụ non|Soft tofu'),
  chicken: four('鸡胸肉|雞胸肉|Ức gà|Chicken breast'),
  thigh: four('去骨鸡腿肉|去骨雞腿肉|Thịt đùi gà rút xương|Boneless chicken thighs'),
  pork: four('猪瘦肉|豬瘦肉|Thịt lợn nạc|Lean pork'),
  mince: four('猪肉末|豬絞肉|Thịt lợn băm|Minced pork'),
};

export const unit = {
  g: four('克|公克|g|g'),
  ml: four('毫升|毫升|ml|ml'),
  eggs: four('个|顆|quả|pcs'),
  corn: four('根|支|bắp|cobs'),
  bread: four('条|條|ổ|pcs'),
};
