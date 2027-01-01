import { recipes } from '../../src/data/recipes.js';
import { finished, roles, splitCost, validWeek, weekend } from '../../src/lib/canteen.js';
import { activeMember, textField } from '../community.mjs';
import { error, json, vietnamDay } from '../http.mjs';

const catalog = new Set(recipes.map(recipe => recipe.id));
const uniqueList = (items, max) => Array.isArray(items) && items.length <= max && new Set(items).size === items.length;
export const id = value => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value);
const stale = () => error('stale', 409);
const success = (statement) => statement.meta.changes ? json({ ok: true }) : stale();

function validMenu(menu) {
  return uniqueList(menu, 10) && menu.length > 0 && menu.every(item =>
    catalog.has(item) || (textField(item, 51) && item.startsWith('+') && item.slice(1).trim().length > 0 &&
      item.slice(1).trim() === item.slice(1) && !item.includes('\n')));
}

export function validSlot(data) {
  return validWeek(data.week) && Number.isInteger(data.slot) && data.slot >= 0 && data.slot < 6;
}

export async function editSignup(db, member, data, now) {
  const { week, slot, revision, own, action } = data;
  if (!validSlot(data) || !id(revision) || !(own === '' || id(own))) return error('invalid');
  if (finished(week, slot, now)) return error('closed', 409);
  const meal = await db.prepare('SELECT menu, state, revision FROM canteen_meals WHERE week = ? AND slot = ?')
    .bind(week, slot).first();
  if (!meal || meal.state !== 'open') return error('closed', 409);
  if (meal.revision !== revision) return stale();

  const allowed = `EXISTS (SELECT 1 FROM canteen_meals WHERE week = ? AND slot = ?
    AND state = 'open' AND revision = ?) AND ${activeMember}`;
  const guard = [week, slot, revision, member.id, member.device_tag, now];
  if (action === 'cancel') {
    return success(await db.prepare(`DELETE FROM canteen_signups
      WHERE week = ? AND slot = ? AND member = ? AND revision = ? AND ${allowed}`)
      .bind(week, slot, member.id, own, ...guard).run());
  }
  const { roles: tasks, choices, suggestion, note } = data;
  const menu = JSON.parse(meal.menu);
  if (!uniqueList(tasks, roles.length) || !tasks.length || !tasks.every(t => roles.includes(t)) ||
    !uniqueList(choices, catalog.size + menu.length) || !choices.every(c => catalog.has(c) || menu.includes(c)) ||
    !textField(suggestion, 50) || !textField(note, 200)) return error('invalid');

  // 不同成员可同时报名。同一成员多窗口提交时，只接受所见的版本，取消后的旧页面不能恢复报名。
  const fields = [crypto.randomUUID(), JSON.stringify(tasks), JSON.stringify(choices), suggestion.trim(), note.trim()];
  if (!own) {
    return success(await db.prepare(`INSERT OR IGNORE INTO canteen_signups
      (week, slot, member, revision, roles, choices, suggestion, note)
      SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE ${allowed}`)
      .bind(week, slot, member.id, ...fields, ...guard).run());
  }
  return success(await db.prepare(`UPDATE canteen_signups SET revision = ?, roles = ?, choices = ?, suggestion = ?, note = ?
    WHERE week = ? AND slot = ? AND member = ? AND revision = ? AND ${allowed}`)
    .bind(...fields, week, slot, member.id, own, ...guard).run());
}

export async function publish(db, data, now) {
  const { week, menus } = data;
  if (!validWeek(week) || week < weekend(vietnamDay(now)) || !Array.isArray(menus) ||
      menus.length !== 6 || !menus.every(validMenu)) return error('invalid');
  // 六条用同一条语句写入。若已有任一餐，整周均保持原状。
  const result = await db.prepare(`WITH slots(slot, menu, revision) AS (VALUES ${menus.map(() => '(?, ?, ?)').join(', ')})
    INSERT INTO canteen_meals (week, slot, state, menu, revision)
    SELECT ?, slot, 'open', menu, revision FROM slots
    WHERE NOT EXISTS (SELECT 1 FROM canteen_meals WHERE week = ?)`)
    .bind(...menus.flatMap((m, i) => [i, JSON.stringify(m), crypto.randomUUID()]), week, week).run();
  return result.meta.changes === 6 ? json({ ok: true }, 201) : stale();
}

export async function editMeal(db, data) {
  const { week, slot, revision, menu, state } = data;
  if (!validSlot(data) || !id(revision) || !validMenu(menu)) return error('invalid');
  const next = crypto.randomUUID();
  if (data.action === 'update') {
    if (!['open', 'closed', 'cancelled'].includes(state)) return error('invalid');
    return success(await db.prepare(`UPDATE canteen_meals SET menu = ?, state = ?, revision = ?
      WHERE week = ? AND slot = ? AND revision = ? AND state <> 'settled'`)
      .bind(JSON.stringify(menu), state, next, week, slot, revision).run());
  }

  const { attendees, extra, total } = data;
  if (!uniqueList(attendees, 500) || !attendees.every(id) ||
      !Number.isInteger(extra) || extra < 0 || !splitCost(total, attendees.length + extra)) return error('invalid');
  // 只允许截止后的点名。补录有群身份的临时来客也能看到自己的分摊，未使用手机的来客仅记人数。
  const ordered = [...attendees].sort();
  const settlement = JSON.stringify({ total, attendees: ordered, extra });
  const present = JSON.stringify(ordered);
  const [saved] = await db.batch([
    db.prepare(`UPDATE canteen_meals SET menu = ?, settlement = ?, state = 'settled', revision = ?
      WHERE week = ? AND slot = ? AND revision = ? AND state IN ('closed', 'settled')
      AND NOT EXISTS (SELECT 1 FROM json_each(?) a LEFT JOIN community_members m ON m.id = a.value WHERE m.id IS NULL)`)
      .bind(JSON.stringify(menu), settlement, next, week, slot, revision, present),
    // 点名更正与评价资格同时生效。前一条版本不匹配时，不触及任何评价。
    db.prepare(`DELETE FROM canteen_reviews WHERE week = ? AND slot = ?
      AND EXISTS (SELECT 1 FROM canteen_meals WHERE week = ? AND slot = ? AND revision = ?)
      AND member NOT IN (SELECT value FROM json_each(?))`).bind(week, slot, week, slot, next, present),
  ]);
  return success(saved);
}

export async function editReview(db, member, data, now) {
  const { week, slot, revision, own, liked, note } = data;
  if (!validSlot(data) || !id(revision) || !(own === '' || id(own)) ||
      typeof liked !== 'boolean' || !textField(note, 300)) return error('invalid');
  if (!finished(week, slot, now)) return error('closed', 409);
  const condition = `EXISTS (SELECT 1 FROM canteen_meals m, json_each(m.settlement, '$.attendees') a
      WHERE m.week = ? AND m.slot = ? AND m.state = 'settled' AND m.revision = ? AND a.value = ?)
    AND ${activeMember}`;
  const keys = [week, slot, member.id];
  const guard = [week, slot, revision, member.id, member.id, member.device_tag, now];
  const values = [crypto.randomUUID(), Number(liked), note.trim()];
  if (!own) {
    if (!liked && !note.trim()) return error('invalid');
    return success(await db.prepare(`INSERT OR IGNORE INTO canteen_reviews
      (week, slot, member, revision, liked, note) SELECT ?, ?, ?, ?, ?, ? WHERE ${condition}`)
      .bind(...keys, ...values, ...guard).run());
  }
  const where = `week = ? AND slot = ? AND member = ? AND revision = ? AND ${condition}`;
  if (!liked && !note.trim()) {
    return success(await db.prepare('DELETE FROM canteen_reviews WHERE ' + where).bind(...keys, own, ...guard).run());
  }
  return success(await db.prepare('UPDATE canteen_reviews SET revision = ?, liked = ?, note = ? WHERE ' + where)
    .bind(...values, ...keys, own, ...guard).run());
}
