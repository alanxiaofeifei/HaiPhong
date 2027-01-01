// 使用越南当地日历日期，避免访客所在时区改变周末或报名截止时间。
export const roles = ['shop', 'prep', 'cook', 'clean', 'flex'];
export const mealTimes = ['07:00–08:00', '12:00–13:00', '17:00–18:00'];
export const dayMs = 86_400_000;

export function isDate(day) {
  if (typeof day !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(day)) return false;
  const t = Date.parse(day);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === day;
}

export function shift(day, count) {
  return new Date(Date.parse(day) + count * dayMs).toISOString().slice(0, 10);
}

export function weekend(day) {
  const weekday = new Date(day).getUTCDay() || 7;
  return shift(day, 6 - weekday);
}

export function validWeek(week) {
  return isDate(week) && new Date(week).getUTCDay() === 6;
}

export function mealDate(week, slot) {
  return shift(week, slot < 3 ? 0 : 1);
}

export function finished(week, slot, now) {
  const end = mealTimes[slot % 3].slice(-5);
  return now >= Date.parse(`${mealDate(week, slot)}T${end}:00+07:00`);
}

// 以越南盾为单位，不取小数。余数按稳定顺序每人多分摊一盾。
export function splitCost(total, count) {
  if (!Number.isSafeInteger(total) || total < 0 || total > 1e9 ||
      !Number.isInteger(count) || count < 1 || count > 500) return null;
  const base = Math.floor(total / count);
  return Array.from({ length: count }, (_, i) => base + (i < total % count ? 1 : 0));
}
