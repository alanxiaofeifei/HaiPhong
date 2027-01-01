import { visiblePhoto } from './photo.mjs';
import { finished, mealDate, splitCost, validWeek, weekend } from '../../src/lib/canteen.js';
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
    // 列表仅读小字段。实际 JPEG 按需单独请求。
    DB.prepare(`SELECT m.slot, m.state, m.revision, m.menu, p.version, p.kind, p.credit${member || admin ? ', m.settlement' : ''}
      FROM canteen_meals m LEFT JOIN canteen_photos p USING(week, slot) WHERE m.week = ? ORDER BY m.slot`).bind(week),
    DB.prepare(`SELECT m.week, m.slot FROM canteen_meals m LEFT JOIN canteen_photos p USING(week, slot)
      WHERE m.week <= ? AND m.state <> 'cancelled' AND (m.state = 'settled' OR p.kind = 'real')
      ORDER BY m.week DESC, m.slot DESC LIMIT 36`).bind(current),
  ];
  if (member || admin) {
    queries.push(DB.prepare(`SELECT s.*, m.nickname FROM canteen_signups s
      JOIN community_members m ON s.member = m.id WHERE week = ? ORDER BY m.nickname, m.id`).bind(week));
    queries.push(DB.prepare(`SELECT r.slot, r.liked, r.member, r.revision, m.nickname,
      CASE WHEN ? = 1 OR r.member = ? THEN r.note END AS note
      FROM canteen_reviews r JOIN community_members m ON m.id = r.member
      WHERE r.week = ? ORDER BY m.nickname, m.id`).bind(Number(admin), member?.id ?? '', week));
  }
  if (admin) {
    queries.push(DB.prepare('SELECT generation FROM community_invite WHERE id = 1'));
    queries.push(DB.prepare('SELECT id, nickname FROM community_members ORDER BY nickname, id'));
  }
  const [meals, recent, signups, reviews, invite, members] = await DB.batch(queries);
  const archive = [...new Set(recent.results.filter(r => finished(r.week, r.slot, now))
    .map(r => mealDate(r.week, r.slot)))].slice(0, 8);
  const result = { week, current, today, archive, meals: [] };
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
    if (row.version && (admin || visiblePhoto(row, meal.ended))) {
      meal.photo = { version: row.version, kind: row.kind, credit: row.credit };
    }
    result.meals.push(meal);
    if (!member && !admin) continue;
    meal.revision = row.revision;
    const group = signups.results.filter(s => s.slot === slot);
    const settlement = settlementView(JSON.parse(row.settlement));
    if (settlement && meal.ended) {
      const present = new Set(settlement.attendees);
      const feedback = reviews.results.filter(r => r.slot === slot && present.has(r.member));
      meal.likes = feedback.reduce((total, r) => total + r.liked, 0);
      if (admin) {
        meal.reviews = feedback.filter(r => r.note).map(r => ({ nickname: r.nickname, note: r.note }));
      } else if (present.has(member.id)) {
        const mine = feedback.find(r => r.member === member.id);
        meal.review = mine ? { revision: mine.revision, liked: Boolean(mine.liked), note: mine.note } : null;
      }
    }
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
