import { ANCHORS } from '../../src/data/anchors.js';
import { BANKS } from '../../src/data/banks.js';
import { GALLERY_ITEMS } from '../../src/data/gallery.js';
import { UI } from '../../src/data/i18n.js';
import { ITINERARIES } from '../../src/data/itineraries.js';
import { PLACES } from '../../src/data/places.js';
import { REVIEWS } from '../../src/data/reviews.js';
import { distance } from '../../src/lib/distance.js';
import { rating, translator } from '../../src/lib/format.js';

const guides = new Map();
const places = new Map(PLACES.map(place => [place.id, place]));

// 每种语言只生成一次。模型挑选条目和字段，页面上的事实、店名和卡片都取自原始资料。
// 不传递出发地的地址、电话、坐标或任何访客填写的内容。
export function guide(lang) {
  if (guides.has(lang)) return guides.get(lang);
  const labels = UI[lang];
  const t = translator(labels);
  const loc = value => typeof value === 'string' ? value : value[lang];
  const entries = new Map();
  const add = (id, title, facts, ids = []) => {
    entries.set(id, { title, facts, ids });
  };

  for (const p of PLACES) {
    const notes = REVIEWS.find(item => item.id === p.id)?.sources.flatMap(source => source.items.map(loc));
    const gallery = GALLERY_ITEMS.find(item => item.placeId === p.id);
    const payment = p.payment.map(key => t('pay' + key[0].toUpperCase() + key.slice(1))).join(' · ');
    add(p.id, loc(p.displayName), {
      name: p.name, summary: loc(p.summary), try: t('dialogMustTry') + ' · ' + loc(p.mustTry),
      tip: loc(p.inspectorNote), tags: loc(p.tags).join(' · '),
      hours: t('dialogHours') + ' · ' + p.hours,
      price: t('dialogPrice') + ' · ' + loc(p.priceRangeVnd),
      ...(payment && { payment: t('dialogPayment') + ' · ' + payment }),
      ...(!p.atAnchor && { address: p.address }),
      ...(p.phone && { phone: t('dialogPhone') + ' · ' + p.phone }),
      travel: ANCHORS.map(anchor => t('fromAnchor', { anchor: loc(anchor.shortLabel) }) + ' ' +
        distance(p, anchor, t).label).join(' · '),
      rating: rating(p, t),
      ...(notes && { reviews: notes.join(' ') }),
      ...(gallery && { photo: loc(gallery.caption) }),
    }, [p.id]);
  }

  for (const bank of BANKS) {
    const terms = (label, card) => [label, loc(card.fee), t('bankColLimit') + ' ' + card.limit,
      loc(card.verdict)].join(' · ');
    const id = bank.placeId ?? 'bank-' + bank.id;
    if (!entries.has(id)) add(id, bank.name, {});
    Object.assign(entries.get(id).facts, {
      branch: [bank.branch, loc(bank.walkLabel), t('bankColLang') + ' ' + loc(bank.lang)].join(' · '),
      unionpay: terms(t('bankTabUnionPay'), bank.unionpay),
      visa: terms(t('bankTabVisa'), bank.visa),
    });
  }
  add('money', t('bankTitle'), {
    fees: t('bankSubtitle') + ' ' + t('bankFootNote'), dcc: t('bankRule1'),
    changes: t('bankRule2'), annual: t('bankRule3'), exchange: t('calcSubtitle'),
    estimate: t('calcTipLabel'), bills: t('billTrap1') + ' ' + t('billTrap2'), qr: t('vietqrBody'),
  });

  for (const route of ITINERARIES) {
    const stops = route.stops.map(({ placeId, note }, i) => [
      t('weekendStepLabel', { n: i + 1 }), loc(places.get(placeId).displayName), loc(note),
    ].join(' · '));
    add(route.id, loc(route.title), {
      overview: [loc(route.mode), route.duration, loc(route.desc)].join(' · '),
      stops: stops.join('\n'),
    }, route.stops.map(stop => stop.placeId));
  }
  for (const shot of GALLERY_ITEMS.filter(item => !item.placeId)) {
    add(shot.id, loc(shot.title), { photo: loc(shot.caption) });
  }
  add('guide', t('brandTitle'), {
    offline: t('offlineExplanation') + ' ' + t('offlineLimits'),
    notes: t('planPrivacy'), delivery: t('deliveryReceptionNote'), map: t('mapSubtitle'),
  });

  const lines = Array.from(entries, ([id, { title, facts }]) => JSON.stringify({ id, title, ...facts }));
  const index = {
    entries, lang, source: lines.join('\n'), ids: [...entries.keys()],
    fields: [...new Set([...entries.values()].flatMap(entry => Object.keys(entry.facts)))],
  };
  guides.set(lang, index);
  return index;
}

export function validMatches(index, matches) {
  return Array.isArray(matches) && matches.length <= 4 && matches.every(item => {
    const entry = index.entries.get(item?.id);
    return entry && Object.keys(item).length === 2 && Array.isArray(item.fields) && item.fields.length > 0 && item.fields.length <= 4 &&
      item.fields.every(name => typeof name === 'string' && Object.hasOwn(entry.facts, name));
  });
}

export function answers(index, matches) {
  const shown = new Set();
  return matches.map(({ id, fields }) => {
    const { title, facts, ids } = index.entries.get(id);
    const cards = [];
    for (const placeId of ids) {
      const place = places.get(placeId);
      if (!place || shown.has(placeId)) continue;
      shown.add(placeId);
      cards.push({ id: place.id, name: place.displayName[index.lang] });
    }
    return { title, lines: [...new Set(fields)].map(field => facts[field]), cards };
  });
}
