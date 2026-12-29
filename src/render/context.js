import { ANCHORS } from '../data/anchors.js';
import { FX_RATES } from '../data/banks.js';
import { IMAGES } from '../data/images.js';
import { CATEGORY_META, PLACES } from '../data/places.js';
import { UI } from '../data/i18n.js';
import { esc, getMapsUrl, translator } from '../lib/format.js';

export function pathFor(lang, id) {
  const prefix = lang === 'zh-CN' ? '/' : `/${lang.toLowerCase()}/`;
  return id ? `${prefix}p/${id}/` : prefix;
}

export function context(lang, sources) {
  const t = translator(UI[lang]);
  const loc = (value) => typeof value === 'string' ? value : value[lang];
  const home = pathFor(lang);
  const placeUrl = (id) => pathFor(lang, id);
  const imageTag = (src) => {
    const kind = IMAGES[src].kind;
    if (kind === 'photo') return t('realPhotoTag');
    if (kind === 'official') return t('officialPhotoTag');
    return t('illustrationTag');
  };
  const image = (src, sizes) => {
    const srcset = sources?.get(src);
    const responsive = srcset ? ` srcset="${esc(srcset)}" sizes="${esc(sizes)}"` : '';
    return `src="${esc(src)}"${responsive}`;
  };
  return { lang, t, loc, home, placeUrl, imageTag, image };
}

// 仅传交互所需的当前语言数据。详情正文留在对应店铺页。
export function pageData({ lang, home, loc }, place) {
  const keys = [
    'noRating', 'onSite',
    'switchToLight', 'switchToDark', 'savedToast', 'unsavedToast', 'savePlace', 'unsavePlace',
    'copiedToast', 'dialogClose', 'imageCredit', 'fromAnchor', 'walkLabel', 'driveLabel', 'colleaguePickTag', 'planLoadFailed',
    'offlineMenu', 'offlineReady', 'offlineEmpty', 'offlineFetch', 'offlineUpdate', 'offlineError', 'offlineQuota',
    'offlineConfirm', 'offlineRemoved', 'offlineEarlier', 'offlineUnsupported', 'offlineSaved', 'offlineDisconnected',
    'offlineProgress', 'offlineDownload', 'feedbackLoad', 'askLoad',
  ];
  keys.push('reelPrev', 'reelNext', 'reelSlideOf');
  if (!place) keys.push('btnDetails', 'btnLocate', 'btnDirections', 'resultCount', 'noResults');
  const labels = Object.fromEntries(keys.map((key) => [key, UI[lang][key]]));
  const credits = Object.fromEntries(Object.entries(IMAGES)
    .filter(([src, item]) => item.credit && (!place || src === place.image || src === place.menuImage?.src))
    .map(([src, item]) => [src, item.credit]));
  const anchors = ANCHORS.map((a) => ({
    id: a.id, lat: a.lat, lng: a.lng, shortLabel: loc(a.shortLabel),
    ...(!place && {
      label: loc(a.label), roleNote: loc(a.roleNote), mapNote: loc(a.mapNote), color: a.color,
      shortCode: a.shortCode, baseDeliveryAddress: a.baseDeliveryAddress,
      mapHref: a.landmark?.url ?? getMapsUrl(a), usesLandmark: Boolean(a.landmark),
    }),
  }));
  const places = (place ? [place] : PLACES).map((p) => ({
    id: p.id, atAnchor: p.atAnchor, lat: p.lat, lng: p.lng, displayName: loc(p.displayName),
    verifiedWalkMinFromDorm: p.verifiedWalkMinFromDorm, driveMinFromDorm: p.driveMinFromDorm,
    ...(!place && {
      category: p.category, tier: p.tier, zone: p.zone, moods: p.moods, rating: p.rating, reviews: p.reviews,
      image: p.image, photo: IMAGES[p.image].kind === 'photo', priceRangeVnd: loc(p.priceRangeVnd),
      search: [p.name, p.address, loc(p.mustTry), ...loc(p.tags)].join(' '),
    }),
  }));
  const data = { home, labels, credits, anchors, places };
  if (place) return { ...data, id: place.id };
  return { ...data, categories: CATEGORY_META, rates: FX_RATES };
}
