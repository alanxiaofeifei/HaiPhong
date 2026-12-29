import { distance, sortedPlaces } from '../lib/distance.js';
import { translator } from '../lib/format.js';

const FAV_STORAGE_KEY = 'hp-guide-favorites';
export const page = JSON.parse(document.getElementById('guide-data').textContent);
export const { anchors = [], places = [], categories = [] } = page;
export const t = translator(page.labels);
export const anchorById = new Map(anchors.map((anchor) => [anchor.id, anchor]));
export const placeById = new Map(places.map((place) => [place.id, place]));

export const state = {
  lang: document.documentElement.lang,
  anchor: 'dorm',
  radius: 'all',
  category: 'all',
  savedOnly: false,
  search: '',
  pickerMood: 'any',
  pickerRange: 'walk30',
  pickedPlaceId: null,
  favorites: readFavorites(),
};

export function readFavorites() {
  try {
    const parsed = JSON.parse(localStorage.getItem(FAV_STORAGE_KEY) || '[]');
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function saveFavorites() {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...state.favorites]));
  } catch {
    // 禁用浏览器存储时仍可在本页使用收藏。
  }
}

export function travel(place) {
  return distance(place, anchorById.get(state.anchor), t);
}

export function inRadius(place, radius = state.radius) {
  if (radius === 'all' || radius === 'any') return true;
  if (radius === 'walk10' || radius === 'walk30') {
    if (state.anchor === 'dorm') {
      return place.zone === 'walk10' || (radius === 'walk30' && place.zone === 'walk30');
    }
    const dist = travel(place);
    return dist.mode === 'walk' && dist.minutes <= (radius === 'walk10' ? 10 : 30);
  }
  return place.zone === radius;
}

export function getFilteredPlaces() {
  const query = state.search.trim().toLowerCase();
  const selected = places.filter((place) =>
    (!state.savedOnly || state.favorites.has(place.id)) &&
    (state.category === 'all' || state.category === place.category) &&
    inRadius(place) && (!query || place.search.includes(query))
  );
  return sortedPlaces(selected, anchorById.get(state.anchor), t, (p) => p.photo);
}
