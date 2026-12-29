export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getMapsUrl(place) {
  const base = 'https://www.google.com/maps/search/?api=1&query=';
  if (place.googlePlaceId === null) return base + encodeURIComponent(`${place.lat},${place.lng}`);
  const query = `${place.name ?? place.label.vi}, ${place.address}`;
  return `${base}${encodeURIComponent(query)}&query_place_id=${place.googlePlaceId}`;
}

export function heartSvg(filled) {
  return filled
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
}

export function translator(labels) {
  return (key, vars = {}) => {
    if (!Object.hasOwn(labels, key)) throw new Error(`找不到文字 ${key}`);
    return labels[key].replace(/\{(\w+)\}/g, (_, name) => vars[name]);
  };
}

export function rating(place, t) {
  if (typeof place.rating === 'number') return `${place.rating.toFixed(1)}★ (${place.reviews})`;
  return place.atAnchor ? t('noRating') : t('colleaguePickTag');
}

export function tierInfo(tier) {
  return { stars: '★'.repeat(tier), cls: 'tier-' + tier };
}

export function deliveryAddress(anchor, room = '', name = '') {
  return [anchor.baseDeliveryAddress, room.trim() && `Phòng ${room.trim()}`, name.trim(), 'Gửi lễ tân giúp mình']
    .filter(Boolean).join(' · ');
}

export function imageCredit(credit, t) {
  if (!credit) return '';
  return `<a class="image-credit" href="${esc(credit.url)}" target="_blank" rel="noopener noreferrer">${esc(t('imageCredit'))}: ${esc(credit.author)} · ${esc(credit.license)}</a>`;
}
