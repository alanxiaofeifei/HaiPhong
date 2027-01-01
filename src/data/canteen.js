// 只在构建时展开四语，网页只收到所选语言。
export function four(line) {
  const words = line.split('|');
  if (words.length !== 4 || words.some((word) => !word.trim())) throw new Error(`食堂译文不全：${line}`);
  return Object.fromEntries(['zh-CN', 'zh-TW', 'vi', 'en'].map((lang, i) => [lang, words[i]]));
}

export const canteenTitle = four('俊鲜宿舍周末食堂|俊鮮宿舍週末食堂|Bếp cuối tuần · Ký túc xá Tuân Tươi|Tuân Tươi Dorm Weekend Kitchen');

export const mealNames = [
  four('早餐|早餐|Bữa sáng|Breakfast'),
  four('午餐|午餐|Bữa trưa|Lunch'),
  four('晚餐|晚餐|Bữa tối|Dinner'),
];

export const mealTimes = ['07:00–08:00', '12:00–13:00', '17:00–18:00'];
export const dayNames = [four('周六|週六|Thứ Bảy|Saturday'), four('周日|週日|Chủ nhật|Sunday')];

// 按越南时间从周六早上到周日晚上。示范菜单不代表当周有报名或已经开火。
export const sampleMenu = [
  ['egg-noodles'],
  ['pepper-chicken', 'water-spinach', 'rice'],
  ['cabbage-tofu', 'cucumber-pork', 'rice'],
  ['pumpkin-congee', 'chive-eggs'],
  ['pork-tofu', 'cabbage', 'rice'],
  ['potato-chicken', 'greens', 'rice'],
];

export const courses = {
  staple: four('主食|主食|Món no|Staples'),
  main: four('荤菜|肉類|Món thịt|Meat'),
  side: four('蔬菜豆蛋|時蔬、豆腐與蛋|Rau, đậu và trứng|Veg, tofu & eggs'),
  soup: four('汤|湯品|Canh|Soup'),
};
