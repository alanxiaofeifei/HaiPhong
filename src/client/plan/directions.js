import { haversineMeters } from '../../lib/distance.js';

// 与指南已有的步行估时采用相同速度。路线直接累加相邻站点的直线距离。
export function estimate(start, stops, lang, say) {
  const meters = stops.reduce((sum, stop, i) => sum + haversineMeters(stops[i - 1] ?? start, stop), 0);
  const km = (meters / 1000).toLocaleString(lang, { maximumFractionDigits: 2 });
  return say('planTotal', { km, min: meters === 0 ? 0 : Math.max(1, Math.round(meters / 78)) });
}

function directions(start, stops) {
  const url = new URL('https://www.google.com/maps/dir/');
  const set = (name, value) => url.searchParams.set(name, value);
  set('api', '1');
  set('travelmode', 'walking');
  set('dir_action', 'navigate');
  const name = (place) => place.googlePlaceId ? place.name : `${place.lat},${place.lng}`;
  for (const [param, point] of [['origin', start], ['destination', stops.at(-1)]]) {
    set(param, name(point));
    if (point.googlePlaceId) set(param + '_place_id', point.googlePlaceId);
  }
  const via = stops.slice(0, -1);
  if (via.length) {
    set('waypoints', via.map(name).join('|'));
    if (via.every((p) => p.googlePlaceId)) set('waypoint_place_ids', via.map((p) => p.googlePlaceId).join('|'));
  }
  return url.href;
}

// https://developers.google.com/maps/documentation/urls/get-started
// 手机浏览器最多 3 个途经点，其他平台最多 9 个。每段包含一个终点。
export function navigationLegs(start, stops, mobile) {
  const legs = [];
  let i = 0;
  while (i < stops.length) {
    const origin = stops[i - 1] ?? start;
    let end = Math.min(i + (mobile ? 4 : 10), stops.length);
    let href = directions(origin, stops.slice(i, end));
    while (href.length > 2048 && end > i + 1) {
      end -= 1;
      href = directions(origin, stops.slice(i, end));
    }
    legs.push({ href, from: i + 1, to: end });
    i = end;
  }
  return legs;
}
