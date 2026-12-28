import { ANCHORS, ANCHOR_BY_ID } from '../data/anchors.js';
import { UI } from '../data/i18n.js';
import { PLACES } from '../data/places.js';
import { IMAGES } from '../data/images.js';
import { esc } from '../lib/format.js';

const FAV_STORAGE_KEY = 'hp-guide-favorites';

export const state = {
  lang: readInitialLang(),
  anchor: 'dorm',
  radius: 'all', // all | walk10 | walk30 | haophuc_vsip | excursion
  category: 'all',
  savedOnly: false,
  search: '',
  bankCardType: 'unionpay',
  pickerMood: 'any',
  pickerRange: 'walk30',
  pickedPlaceId: null,
  highlightedPlaceId: null,
  calcAmount: 200000,
  calcCurrency: 'VND',
  deliveryAnchor: 'dorm',
  deliveryRoom: '',
  deliveryName: '',
  favorites: readFavorites(),
};

export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));

function readInitialLang() {
  try {
    const saved = localStorage.getItem('guide-lang');
    if (saved && UI[saved]) return saved;
  } catch {
    /* ignore */
  }
  const htmlLang = document.documentElement.lang;
  if (UI[htmlLang]) return htmlLang;
  return 'zh-CN';
}

function readFavorites() {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function saveFavorites() {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...state.favorites]));
  } catch {
    /* ignore */
  }
}

export function t(key, vars = {}) {
  const dict = UI[state.lang] || UI['zh-CN'];
  let str = dict[key] ?? UI.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

export function loc(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[state.lang] ?? value['zh-CN'] ?? value.en ?? '';
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function computeDistanceInfo(place, anchorId = state.anchor) {
  const anchor = ANCHOR_BY_ID[anchorId] || ANCHORS[0];
  if (anchorId === 'dorm') {
    if (typeof place.verifiedWalkMinFromDorm === 'number' && place.verifiedWalkMinFromDorm <= 30) {
      return {
        mode: 'walk',
        minutes: place.verifiedWalkMinFromDorm,
        verified: true,
        label: t('walkLabel', { m: place.verifiedWalkMinFromDorm }),
        meters: Math.round(place.verifiedWalkMinFromDorm * 78),
      };
    }
    if (typeof place.driveMinFromDorm === 'number') {
      return {
        mode: 'drive',
        minutes: place.driveMinFromDorm,
        verified: true,
        label: t('driveLabel', { m: place.driveMinFromDorm }),
        meters: Math.round(haversineMeters(anchor.lat, anchor.lng, place.lat, place.lng) * 1.32),
      };
    }
    if (typeof place.verifiedWalkMinFromDorm === 'number') {
      return {
        mode: 'walk',
        minutes: place.verifiedWalkMinFromDorm,
        verified: true,
        label: t('walkLabel', { m: place.verifiedWalkMinFromDorm }),
        meters: Math.round(place.verifiedWalkMinFromDorm * 78),
      };
    }
  }
  const roadMeters = haversineMeters(anchor.lat, anchor.lng, place.lat, place.lng) * 1.32;
  const walkMin = Math.max(1, Math.round(roadMeters / 78));
  if (walkMin <= 35) {
    return {
      mode: 'walk',
      minutes: walkMin,
      verified: false,
      label: t('walkLabel', { m: walkMin }),
      meters: Math.round(roadMeters),
    };
  }
  const driveMin = Math.max(4, Math.round((roadMeters / 1000 / 28) * 60));
  return {
    mode: 'drive',
    minutes: driveMin,
    verified: false,
    label: t('driveLabel', { m: driveMin }),
    meters: Math.round(roadMeters),
  };
}

export function getRatingSummary(place) {
  if (typeof place.rating === 'number') {
    return `${place.rating.toFixed(1)}★ (${place.reviews})`;
  }
  return t('colleaguePickTag');
}

export function getFilteredPlaces() {
  const q = state.search.trim().toLowerCase();
  return PLACES.filter((place) => {
    if (state.savedOnly && !state.favorites.has(place.id)) return false;
    if (state.category !== 'all' && place.category !== state.category) return false;
    if (state.radius !== 'all') {
      if (state.anchor === 'dorm') {
        if (state.radius === 'walk10' && place.zone !== 'walk10') return false;
        if (state.radius === 'walk30' && place.zone !== 'walk10' && place.zone !== 'walk30') {
          return false;
        }
        if (state.radius === 'haophuc_vsip' && place.zone !== 'haophuc_vsip') return false;
        if (state.radius === 'excursion' && place.zone !== 'excursion') return false;
      } else {
        const dist = computeDistanceInfo(place, state.anchor);
        if (state.radius === 'walk10' && (dist.mode !== 'walk' || dist.minutes > 10)) return false;
        if (state.radius === 'walk30' && (dist.mode !== 'walk' || dist.minutes > 30)) return false;
        if (state.radius === 'haophuc_vsip' && place.zone !== 'haophuc_vsip') return false;
        if (state.radius === 'excursion' && place.zone !== 'excursion') return false;
      }
    }
    if (q) {
      const hay = [
        place.name,
        loc(place.displayName),
        loc(place.summary),
        loc(place.mustTry),
        place.address,
        ...(place.tags?.[state.lang] || []),
        ...(place.tags?.en || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    const da = computeDistanceInfo(a, state.anchor);
    const db = computeDistanceInfo(b, state.anchor);
    const photoFirst = Number(isRealPhoto(b.image)) - Number(isRealPhoto(a.image));
    if (photoFirst) return photoFirst;
    if (da.mode !== db.mode) return da.mode === 'walk' ? -1 : 1;
    if (b.tier !== a.tier) return b.tier - a.tier;
    return da.minutes - db.minutes;
  });
}

export function isRealPhoto(src) {
  return IMAGES[src]?.kind === 'photo';
}

export function imageTag(src) {
  const kind = IMAGES[src]?.kind;
  if (kind === 'photo') return t('realPhotoTag');
  if (kind === 'official') return t('officialPhotoTag');
  return t('illustrationTag');
}

export function imageCredit(src) {
  const credit = IMAGES[src]?.credit;
  if (!credit) return '';
  return `<a class="image-credit" href="${esc(credit.url)}" target="_blank" rel="noopener noreferrer">${esc(t('imageCredit'))}: ${esc(credit.author)} · ${esc(credit.license)}</a>`;
}

export function getTierInfo(tier) {
  if (tier === 3) return { stars: '★★★', label: t('tierSignature'), cls: 'tier-3' };
  if (tier === 2) return { stars: '★★', label: t('tierChoice'), cls: 'tier-2' };
  return { stars: '★', label: t('tierEssential'), cls: 'tier-1' };
}
