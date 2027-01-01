import { isDate, shift } from './canteen.js';

export const gymId = 'gym-anh-tu-cs2';
// 与场馆页显示的时段同步，由构建检查核对。
export const openHours = [['05:00', '11:00'], ['14:00', '20:30']];
const time = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const sunday = day => new Date(day).getUTCDay() === 0;

export function firstDay({ today, clock }) {
  const start = clock >= openHours[1][1] ? shift(today, 1) : today;
  return sunday(start) ? shift(start, 1) : start;
}

export function sessionError({ day, starts, ends }, { today, clock }) {
  if (!isDate(day) || !time(starts) || !time(ends) || starts >= ends) return 'invalid';
  if (day < today || (day === today && starts <= clock)) return 'past';
  if (sunday(day)) return 'sunday';
  if (!openHours.some(([from, to]) => starts >= from && ends <= to)) return 'hoursError';
  return '';
}
