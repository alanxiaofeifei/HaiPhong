import { finished, splitCost, validWeek, weekend } from '../../src/lib/canteen.js';
import { error, json, vietnamDay } from '../http.mjs';

function registration(row) {
  return {
    revision: row.revision, roles: JSON.parse(row.roles), choices: JSON.parse(row.choices),
    suggestion: row.suggestion, note: row.note,
  };
}

export function settlementView(settlement) {
  if (!settlement) return null;
  const { attendees, extra, total } = settlement;
  const shares = splitCost(total, attendees.length + extra);
  return { total, extra, attendees, shares };
}

// 访客、群成员和组织者共享同一餐的版本。按角色逐项选字段，不把私有记录交给前端隐藏。
export async function readWeek(env, url, now, member, admin = false) {
  const today = vietnamDay(now);
  const current = weekend(today);
  const week = url.searchParams.get('week') ?? current;
  if (!validWeek(week) || [...url.searchParams.keys()].some(k => k !== 'week')) return error('invalid');
  const { DB } = env;
  const queries = [
    DB.prepare(`SELECT slot, state, revision, menu${member || admin ? ', settlement' : ''}
      FROM canteen_meals WHERE week = ? ORDER BY slot`).bind(week),
  ];
  if (member || admin) {
    queries.push(DB.prepare(`SELECT s.*, m.nickname FROM canteen_signups s
      JOIN community_members m ON s.member = m.id WHERE week = ? ORDER BY m.nickname, m.id`).bind(week));
  }
  if (admin) {
    queries.push(DB.prepare('SELECT generation FROM community_invite WHERE id = 1'));
    queries.push(DB.prepare('SELECT id, nickname FROM community_members ORDER BY nickname, id'));
  }
  const [meals, signups, invite, members] = await DB.batch(queries);
  const result = { week, current, today, meals: [] };
  if (admin) {
    result.generation = invite.results[0]?.generation ?? '';
    result.members = members.results;
  }
  if (member) {
    result.nickname = member.nickname;
    result.weekTotal = 0;
  }

  for (const row of meals.results) {
    const { slot, state } = row;
    const meal = { slot, state, menu: JSON.parse(row.menu), ended: finished(week, slot, now) };
    result.meals.push(meal);
    if (!member && !admin) continue;
    meal.revision = row.revision;
    const group = signups.results.filter(s => s.slot === slot);
    const settlement = settlementView(JSON.parse(row.settlement));
    if (admin) {
      meal.registrations = group.map(s => ({ id: s.member, nickname: s.nickname, ...registration(s) }));
      meal.settlement = settlement;
    } else {
      meal.team = group.map(s => ({ nickname: s.nickname, roles: JSON.parse(s.roles) }));
      const own = group.find(s => s.member === member.id);
      meal.own = own ? registration(own) : null;
      const index = settlement?.attendees.indexOf(member.id) ?? -1;
      if (index >= 0) {
        meal.share = settlement.shares[index];
        result.weekTotal += meal.share;
      }
    }
  }
  return json(result);
}
