import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';

import { ANCHORS, ANCHOR_BY_ID } from './data/anchors.js';
import { LANGUAGES, UI } from './data/i18n.js';
import { CATEGORY_META, PLACES } from './data/places.js';
import { BANKS, FX_RATES } from './data/banks.js';
import { ITINERARIES } from './data/itineraries.js';
import { GALLERY_ITEMS } from './data/gallery.js';
import { IMAGES } from './data/images.js';

const REPO_URL = 'https://github.com/alanxiaofeifei/HaiPhong';
const FAV_STORAGE_KEY = 'hp-guide-favorites';

const state = {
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

let L = null; // Leaflet，地图快滚到时才下载
let leafletPromise = null;
let mapObserver = null;
let mapInstance = null;
let mapLayerGroup = null;
let mapMarkersById = new Map();
let navResizeObserver = null;
let toastTimer = null;
let revealObserver = null;
let reelCleanup = null;
let shuffleTimer = null;
let headerScrollBound = false;

const supportsScrollTimeline = window.CSS?.supports?.('animation-timeline: scroll()');

const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));
const categoryColorById = Object.fromEntries(CATEGORY_META.map((c) => [c.id, c.color]));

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

function saveFavorites() {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...state.favorites]));
  } catch {
    /* ignore */
  }
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function withViewTransition(updateFn) {
  if (document.startViewTransition && !prefersReducedMotion()) {
    try {
      document.startViewTransition(updateFn);
      return;
    } catch {
      /* fall through */
    }
  }
  updateFn();
}

function t(key, vars = {}) {
  const dict = UI[state.lang] || UI['zh-CN'];
  let str = dict[key] ?? UI.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function loc(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[state.lang] ?? value['zh-CN'] ?? value.en ?? '';
}

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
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

function computeDistanceInfo(place, anchorId = state.anchor) {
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

function getRatingSummary(place) {
  if (typeof place.rating === 'number') {
    return `${place.rating.toFixed(1)}★ (${place.reviews})`;
  }
  return t('colleaguePickTag');
}

function getDeliveryOutput() {
  const anchor = ANCHOR_BY_ID[state.deliveryAnchor] || ANCHOR_BY_ID.dorm;
  const room = state.deliveryRoom.trim();
  const name = state.deliveryName.trim();
  const parts = [anchor.baseDeliveryAddress];
  if (room) parts.push(`Phòng ${room}`);
  if (name) parts.push(name);
  parts.push('Gửi lễ tân giúp mình');
  return parts.join(' · ');
}

function getFilteredPlaces() {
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

function getPickerCandidates() {
  return PLACES.filter((place) => {
    if (state.pickerMood === 'any') {
      if (place.category !== 'dining' && place.category !== 'chinese_intl' && place.category !== 'cafe') {
        return false;
      }
    } else if (!place.moods?.includes(state.pickerMood)) {
      return false;
    }
    if (state.pickerRange === 'walk10' && place.zone !== 'walk10') return false;
    if (
      state.pickerRange === 'walk30' &&
      place.zone !== 'walk10' &&
      place.zone !== 'walk30'
    ) {
      return false;
    }
    return true;
  });
}

function pickRandomPlace() {
  const candidates = getPickerCandidates();
  if (!candidates.length) {
    state.pickedPlaceId = null;
    return;
  }
  const pool =
    candidates.length > 1
      ? candidates.filter((c) => c.id !== state.pickedPlaceId)
      : candidates;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  state.pickedPlaceId = pick.id;
}

function spinPickerWithAnimation() {
  clearInterval(shuffleTimer);
  const candidates = getPickerCandidates();
  if (!candidates.length) {
    state.pickedPlaceId = null;
    renderPickerResult();
    return;
  }
  if (prefersReducedMotion() || candidates.length === 1) {
    pickRandomPlace();
    renderPickerResult();
    return;
  }
  let ticks = 0;
  const maxTicks = 5;
  shuffleTimer = setInterval(() => {
    ticks += 1;
    const temp = candidates[Math.floor(Math.random() * candidates.length)];
    state.pickedPlaceId = temp.id;
    renderPickerResult(ticks < maxTicks);
    if (ticks >= maxTicks) {
      clearInterval(shuffleTimer);
      shuffleTimer = null;
      pickRandomPlace();
      renderPickerResult(false);
    }
  }, 80);
}

function isRealPhoto(src) {
  return IMAGES[src]?.kind === 'photo';
}

function imageTag(src) {
  const kind = IMAGES[src]?.kind;
  if (kind === 'photo') return t('realPhotoTag');
  if (kind === 'official') return t('officialPhotoTag');
  return t('illustrationTag');
}

function imageCredit(src) {
  const credit = IMAGES[src]?.credit;
  if (!credit) return '';
  return `<a class="image-credit" href="${esc(credit.url)}" target="_blank" rel="noopener noreferrer">${esc(t('imageCredit'))}: ${esc(credit.author)} · ${esc(credit.license)}</a>`;
}

function getTierInfo(tier) {
  if (tier === 3) return { stars: '★★★', label: t('tierSignature'), cls: 'tier-3' };
  if (tier === 2) return { stars: '★★', label: t('tierChoice'), cls: 'tier-2' };
  return { stars: '★', label: t('tierEssential'), cls: 'tier-1' };
}

function getMapsUrl(place) {
  const base = 'https://www.google.com/maps/search/?api=1&query=';
  if (place.googlePlaceId === null) return base + encodeURIComponent(`${place.lat},${place.lng}`);
  const query = `${place.name ?? place.label.vi}, ${place.address}`;
  return `${base}${encodeURIComponent(query)}&query_place_id=${place.googlePlaceId}`;
}

function getCurrentColorScheme() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = meta?.getAttribute('content') || 'light dark';
  if (content === 'dark') return 'dark';
  if (content === 'light') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function toggleColorScheme() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) return;
  const current = getCurrentColorScheme();
  const next = current === 'dark' ? 'light' : 'dark';
  const osMatchesNext =
    (next === 'dark') === window.matchMedia('(prefers-color-scheme: dark)').matches;
  try {
    if (osMatchesNext) {
      meta.setAttribute('content', 'light dark');
      localStorage.removeItem('color-scheme');
    } else {
      meta.setAttribute('content', next);
      localStorage.setItem('color-scheme', next);
    }
  } catch {
    meta.setAttribute('content', next);
  }
  updateThemeButton();
}

function updateThemeButton() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isDark = getCurrentColorScheme() === 'dark';
  btn.setAttribute('aria-label', isDark ? t('switchToLight') : t('switchToDark'));
  btn.setAttribute('title', isDark ? t('switchToLight') : t('switchToDark'));
  btn.innerHTML = isDark
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
}

function showToast(message) {
  const toast = document.getElementById('app-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(t('copiedToast'));
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    showToast(t('copiedToast'));
  }
}

function formatPaymentLabel(key) {
  if (key === 'cash') return t('payCash');
  if (key === 'vietqr') return t('payVietqr');
  if (key === 'card') return t('payCard');
  if (key === 'nfc') return t('payNfc');
  return key;
}

function formatFx(num, maxDecimals = 0) {
  return new Intl.NumberFormat(state.lang === 'vi' ? 'vi-VN' : 'en-US', {
    maximumFractionDigits: maxDecimals,
  }).format(num);
}

function computeFxValues() {
  const amount = Math.max(0, Number(state.calcAmount) || 0);
  let vnd = amount;
  if (state.calcCurrency === 'CNY') vnd = amount * FX_RATES.VND_PER_CNY;
  else if (state.calcCurrency === 'TWD') vnd = amount * FX_RATES.VND_PER_TWD;
  else if (state.calcCurrency === 'USD') vnd = amount * FX_RATES.VND_PER_USD;
  return {
    VND: `${formatFx(vnd, 0)}₫`,
    CNY: `¥${formatFx(vnd / FX_RATES.VND_PER_CNY, 1)}`,
    TWD: `NT$${formatFx(vnd / FX_RATES.VND_PER_TWD, 0)}`,
    USD: `$${formatFx(vnd / FX_RATES.VND_PER_USD, 2)}`,
  };
}

function heartSvg(filled) {
  return filled
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
}

function renderShell() {
  const meta = LANGUAGES.find((l) => l.code === state.lang) || LANGUAGES[0];
  document.documentElement.lang = meta.htmlLang;
  document.title = meta.title;

  const activeAnchor = ANCHOR_BY_ID[state.anchor] || ANCHORS[0];
  const deliveryAnchorObj = ANCHOR_BY_ID[state.deliveryAnchor] || ANCHOR_BY_ID.dorm;

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
    <a class="skip-link" href="#main-content">${esc(t('skipToContent'))}</a>

    <header class="site-header" id="site-header">
      <div class="header-inner">
        <a href="#top" class="brand">
          <span class="brand-mark" aria-hidden="true">HP</span>
          <span class="brand-text">
            <span class="brand-title">${esc(t('brandTitle'))}</span>
            <span class="brand-subtitle">${esc(t('brandSubtitle'))}</span>
          </span>
        </a>

        <nav class="site-nav" id="primary-nav" popover aria-label="Primary navigation">
          <ul class="site-nav-list">
            <li><a class="site-nav-link" href="#photo-reel">${esc(t('navReel'))}</a></li>
            <li><a class="site-nav-link" href="#directory">${esc(t('navDirectory'))}</a></li>
            <li><a class="site-nav-link" href="#map-section">${esc(t('navMap'))}</a></li>
            <li><a class="site-nav-link" href="#banking">${esc(t('navBanking'))}</a></li>
            <li><a class="site-nav-link" href="#weekends">${esc(t('navWeekends'))}</a></li>
          </ul>
        </nav>

        <div class="header-controls">
          <div class="lang-switcher" role="group" aria-label="Language switcher">
            ${LANGUAGES.map(
              (l) => `
              <button
                type="button"
                class="lang-btn"
                data-lang="${l.code}"
                aria-pressed="${state.lang === l.code}"
              >${esc(l.label)}</button>`,
            ).join('')}
          </div>
          <button type="button" class="icon-btn" id="theme-toggle"></button>
          <button
            type="button"
            class="menu-toggle"
            id="menu-toggle"
            popovertarget="primary-nav"
            aria-controls="primary-nav"
            aria-expanded="false"
            aria-label="${esc(t('menu'))}"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
            <span class="menu-toggle-label">${esc(t('menu'))}</span>
          </button>
        </div>
      </div>
    </header>

    <main id="main-content">
      <!-- Hero with Visual Mosaic -->
      <section class="hero" id="top">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-copy">
              <p class="section-eyebrow">${esc(t('heroEyebrow'))}</p>
              <h1 class="hero-title">${esc(t('heroTitle'))}</h1>
              <p class="hero-lead">${esc(t('heroLead'))}</p>
              <div class="hero-actions">
                <a class="btn btn-primary" href="#directory">${esc(t('heroCtaExplore'))}</a>
                <a class="btn btn-secondary" href="#weekend-picker">${esc(t('heroCtaDecide'))}</a>
              </div>
              <div class="hero-stats">
                <div class="stat-item">
                  <span class="stat-value mono">${PLACES.length}</span>
                  <span class="stat-label">${esc(t('heroStatPlaces'))}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value mono">${GALLERY_ITEMS.length}</span>
                  <span class="stat-label">${esc(t('heroStatPhotos'))}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value mono">${BANKS.length}</span>
                  <span class="stat-label">${esc(t('heroStatBanks'))}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value mono">4</span>
                  <span class="stat-label">${esc(t('heroStatLangs'))}</span>
                </div>
              </div>
            </div>

            <div class="hero-mosaic" aria-label="Thủy Nguyên featured highlights">
              <button type="button" class="mosaic-tile mosaic-tile-main" data-open-lightbox="/images/hero_haiphong_thuynguyen.webp" data-lightbox-title="Thủy Nguyên · ${esc(t('illustrationTag'))}">
                <img src="/images/hero_haiphong_thuynguyen.webp" alt="${esc(t('illustrationTag'))}: Thủy Nguyên" width="1280" height="720" fetchpriority="high" />
                <span class="mosaic-caption">Thủy Nguyên · ${esc(t('illustrationTag'))}</span>
              </button>
              <button type="button" class="mosaic-tile" data-open-place="jollibee-bach-dang">
                <img src="/images/photo_jollibee.webp" alt="Jollibee fried chicken meal at 151 Bạch Đằng" width="1100" height="1100" />
                <span class="mosaic-caption">Jollibee · 4.8★</span>
              </button>
              <button type="button" class="mosaic-tile" data-open-lightbox="/images/photo_yageo_chilisin.webp" data-lightbox-title="${esc(loc(ANCHOR_BY_ID.vsip.label))}" data-lightbox-caption="${esc(ANCHOR_BY_ID.vsip.address)}">
                <img src="/images/photo_yageo_chilisin.webp" alt="Yageo Pulse Chilisin Hải Phòng campus" width="1200" height="669" />
                <span class="mosaic-caption">Yageo · Chilisin</span>
              </button>
            </div>
          </div>

          <!-- Generic Colleague Delivery Address Helper -->
          <div class="delivery-strip">
            <span class="section-eyebrow" style="margin:0">${esc(t('deliveryEyebrow'))}</span>
            <div class="delivery-form">
              <div class="field">
                <label for="delivery-anchor">${esc(t('deliveryPlaceLabel'))}</label>
                <select id="delivery-anchor">
                  <option value="dorm" ${state.deliveryAnchor === 'dorm' ? 'selected' : ''}>${esc(loc(ANCHOR_BY_ID.dorm.label))}</option>
                  <option value="haophuc" ${state.deliveryAnchor === 'haophuc' ? 'selected' : ''}>${esc(loc(ANCHOR_BY_ID.haophuc.label))}</option>
                </select>
              </div>
              <div class="field">
                <label for="delivery-room">${esc(t('deliveryRoomLabel'))}</label>
                <input id="delivery-room" type="text" maxlength="20" placeholder="${esc(t('deliveryRoomPlaceholder'))}" value="${esc(state.deliveryRoom)}" />
              </div>
              <div class="field">
                <label for="delivery-name">${esc(t('deliveryNameLabel'))}</label>
                <input id="delivery-name" type="text" maxlength="32" placeholder="${esc(t('deliveryNamePlaceholder'))}" value="${esc(state.deliveryName)}" />
              </div>
            </div>
            <div class="delivery-output-row">
              <span class="delivery-address" id="delivery-preview">${esc(getDeliveryOutput())}</span>
              <div class="delivery-actions">
                <button type="button" class="btn btn-primary btn-sm" id="copy-delivery-addr">${esc(t('deliveryCopyBtn'))}</button>
                <a class="btn btn-secondary btn-sm" id="delivery-map-link" href="${esc(getMapsUrl(deliveryAnchorObj))}" target="_blank" rel="noopener noreferrer">${esc(t('deliveryOpenMap'))}</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Swipeable Real Photo Reel Carousel (MWG carousel pattern) -->
      <section class="reel-section reveal" id="photo-reel">
        <div class="container">
          <div class="carousel" role="region" aria-roledescription="carousel" aria-label="${esc(t('reelTitle'))}">
            <div class="reel-head-row">
              <div style="display:grid;gap:.35rem;max-inline-size:42rem">
                <p class="section-eyebrow">${esc(t('reelEyebrow'))}</p>
                <h2 class="section-title">${esc(t('reelTitle'))}</h2>
                <p class="section-subtitle">${esc(t('reelSubtitle'))}</p>
              </div>
              <div class="carousel-controls">
                <button type="button" class="icon-btn" id="reel-prev" aria-label="${esc(t('reelPrev'))}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
                </button>
                <button type="button" class="icon-btn" id="reel-next" aria-label="${esc(t('reelNext'))}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
                </button>
              </div>
            </div>

            <div class="carousel-track" id="reel-track" tabindex="0" role="group" aria-label="${esc(t('reelTitle'))}">
              ${GALLERY_ITEMS.map(
                (item, idx) => `
                <article
                  class="reel-slide"
                  role="group"
                  aria-roledescription="slide"
                  aria-label="${esc(t('reelSlideOf', { i: idx + 1, n: GALLERY_ITEMS.length }))}"
                  data-slide-index="${idx}"
                >
                  <button
                    type="button"
                    class="reel-photo-btn"
                    data-open-lightbox="${esc(item.image)}"
                    data-lightbox-title="${esc(loc(item.title))}"
                    data-lightbox-caption="${esc(loc(item.caption))}"
                    aria-label="${esc(t('reelZoomPhoto'))}: ${esc(loc(item.title))}"
                  >
                    <img src="${esc(item.image)}" alt="${esc(loc(item.title))}" width="1200" height="900" loading="lazy" decoding="async" />
                    <span class="reel-badge">${esc(loc(item.badge))}</span>
                  </button>
                  <div class="reel-body">
                    <div>
                      <h3 class="reel-title">${esc(loc(item.title))}</h3>
                      <p class="reel-caption">${esc(loc(item.caption))}</p>
                    </div>
                    <div class="reel-footer">
                      ${
                        item.placeId
                          ? `<button type="button" class="step-btn" style="font-size:.76rem" data-open-place="${esc(item.placeId)}">${esc(t('reelOpenDetail'))} →</button>`
                          : `<button type="button" class="step-btn" style="font-size:.76rem" data-open-lightbox="${esc(item.image)}" data-lightbox-title="${esc(loc(item.title))}" data-lightbox-caption="${esc(loc(item.caption))}">${esc(t('reelZoomPhoto'))} ↗</button>`
                      }
                    </div>
                  </div>
                </article>`,
              ).join('')}
            </div>

            <p class="sr-only" id="reel-status" role="status" aria-live="polite"></p>
            <nav class="carousel-markers" id="reel-markers" aria-label="Choose a photo slide">
              ${GALLERY_ITEMS.map(
                (item, idx) => `
                <button
                  type="button"
                  class="carousel-marker"
                  data-goto-slide="${idx}"
                  aria-current="${idx === 0 ? 'true' : 'false'}"
                  aria-label="${esc(t('reelSlideOf', { i: idx + 1, n: GALLERY_ITEMS.length }))}: ${esc(loc(item.title))}"
                ></button>`,
              ).join('')}
            </nav>
          </div>
        </div>
      </section>

      <!-- Anchors, Radius & Instant Picker -->
      <section class="control-band reveal" id="weekend-picker">
        <div class="container control-grid">
          <div class="anchor-panel">
            <div>
              <p class="section-eyebrow">${esc(t('anchorEyebrow'))}</p>
              <h2 class="section-title" style="font-size:clamp(1.25rem,2.3vw,1.6rem);margin-top:.18rem">${esc(t('anchorHeading'))}</h2>
            </div>

            <div class="anchor-cards" id="anchor-cards">
              ${ANCHORS.map(
                (a) => `
                <button
                  type="button"
                  class="anchor-card"
                  data-anchor="${a.id}"
                  aria-pressed="${state.anchor === a.id}"
                >
                  <div class="anchor-card-top">
                    <span class="anchor-name">${esc(loc(a.label))}</span>
                    <span class="anchor-badge" style="background:${a.color}">${esc(a.shortCode)}</span>
                  </div>
                  <span class="anchor-note">${esc(loc(a.roleNote))}</span>
                </button>`,
              ).join('')}
            </div>

            <p class="anchor-alert" id="anchor-alert">${esc(loc(activeAnchor.mapNote))}</p>

            <div class="radius-row" role="group" aria-label="${esc(t('radiusLabel'))}">
              <span class="radius-label">${esc(t('radiusLabel'))}:</span>
              ${[
                ['all', t('radiusAll')],
                ['walk10', t('radiusWalk10')],
                ['walk30', t('radiusWalk30')],
                ['haophuc_vsip', t('radiusHaophuc')],
                ['excursion', t('radiusExcursion')],
              ]
                .map(
                  ([val, label]) => `
                  <button
                    type="button"
                    class="chip-btn"
                    data-radius="${val}"
                    aria-pressed="${state.radius === val}"
                  >${esc(label)}</button>`,
                )
                .join('')}
              <button
                type="button"
                class="chip-btn"
                id="saved-only-btn"
                aria-pressed="${state.savedOnly}"
              >♥ ${esc(t('savedOnly'))} (<span id="saved-count">${state.favorites.size}</span>)</button>
            </div>
          </div>

          <aside class="picker-card" aria-labelledby="picker-heading">
            <p class="section-eyebrow">${esc(t('pickerEyebrow'))}</p>
            <h2 class="picker-title" id="picker-heading">${esc(t('pickerTitle'))}</h2>
            <div class="picker-controls">
              <div class="field">
                <label for="picker-mood">${esc(t('pickerMoodLabel'))}</label>
                <select id="picker-mood">
                  <option value="any" ${state.pickerMood === 'any' ? 'selected' : ''}>${esc(t('pickerMoodAny'))}</option>
                  <option value="viet" ${state.pickerMood === 'viet' ? 'selected' : ''}>${esc(t('pickerMoodViet'))}</option>
                  <option value="chinese" ${state.pickerMood === 'chinese' ? 'selected' : ''}>${esc(t('pickerMoodChinese'))}</option>
                  <option value="bbq" ${state.pickerMood === 'bbq' ? 'selected' : ''}>${esc(t('pickerMoodBbq'))}</option>
                  <option value="cafe" ${state.pickerMood === 'cafe' ? 'selected' : ''}>${esc(t('pickerMoodCafe'))}</option>
                </select>
              </div>
              <div class="field">
                <label for="picker-range">${esc(t('pickerRangeLabel'))}</label>
                <select id="picker-range">
                  <option value="walk10" ${state.pickerRange === 'walk10' ? 'selected' : ''}>${esc(t('pickerRangeWalk10'))}</option>
                  <option value="walk30" ${state.pickerRange === 'walk30' ? 'selected' : ''}>${esc(t('pickerRangeWalk30'))}</option>
                  <option value="any" ${state.pickerRange === 'any' ? 'selected' : ''}>${esc(t('pickerRangeAny'))}</option>
                </select>
              </div>
            </div>
            <div id="picker-result-slot"></div>
            <div style="display:flex;gap:.5rem;flex-wrap:wrap">
              <button type="button" class="btn btn-primary btn-sm" id="picker-roll-btn">
                ${esc(state.pickedPlaceId ? t('pickerRollAgain') : t('pickerRollBtn'))}
              </button>
            </div>
          </aside>
        </div>
      </section>

      <!-- Visual-First Directory -->
      <section class="section" id="directory">
        <div class="container">
          <div class="directory-toolbar">
            <div class="tablist-wrap">
              <div class="tablist" role="tablist" aria-label="Categories" id="category-tabs"></div>
            </div>
            <div class="search-row">
              <div class="search-box">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <label for="directory-search" class="sr-only">${esc(t('searchPlaceholder'))}</label>
                <input
                  id="directory-search"
                  type="search"
                  placeholder="${esc(t('searchPlaceholder'))}"
                  value="${esc(state.search)}"
                />
              </div>
              <span class="result-count" id="result-count"></span>
            </div>
          </div>

          <div id="places-grid" class="places-grid"></div>
        </div>
      </section>

      <!-- Interactive Map -->
      <section class="section reveal" id="map-section">
        <div class="container">
          <div class="section-header">
            <p class="section-eyebrow">${esc(t('mapEyebrow'))}</p>
            <h2 class="section-title">${esc(t('mapTitle'))}</h2>
            <p class="section-subtitle">${esc(t('mapSubtitle'))}</p>
          </div>
          <div class="map-shell">
            <div id="leaflet-map" class="map-frame" aria-label="Interactive map of Thủy Nguyên venues"></div>
            <div class="map-legend">
              <span class="legend-item"><span class="legend-dot" style="background:#9E1B24"></span>${esc(t('mapLegendAnchor'))}</span>
              <span class="legend-item"><span class="legend-ring"></span>${esc(t('mapLegendCircle'))}</span>
              ${CATEGORY_META.filter((c) => c.id !== 'all')
                .map(
                  (c) => `<span class="legend-item"><span class="legend-dot" style="background:${c.color}"></span>${esc(t(c.labelKey))}</span>`,
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Banking & UnionPay Matrix -->
      <section class="section reveal" id="banking">
        <div class="container">
          <div class="section-header">
            <p class="section-eyebrow">${esc(t('bankEyebrow'))}</p>
            <h2 class="section-title">${esc(t('bankTitle'))}</h2>
            <p class="section-subtitle">${esc(t('bankSubtitle'))}</p>
          </div>

          <div class="bank-top-grid">
            <div class="bank-rules-card">
              <h3 class="bank-rules-title">${esc(t('bankWarnTitle'))}</h3>
              <ul class="bank-rule-list">
                <li>${esc(t('bankRule1'))}</li>
                <li>${esc(t('bankRule2'))}</li>
                <li>${esc(t('bankRule3'))}</li>
              </ul>
            </div>
            <figure class="bank-visual">
              <img
                src="/images/banking_lifestyle_guide.webp"
                alt="Vietnamese Dong banknotes, bank card, and café table"
                width="960"
                height="720"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>

          <div class="bank-tabs" role="tablist" aria-label="Bank card network">
            <button
              type="button"
              class="chip-btn"
              role="tab"
              data-card-type="unionpay"
              aria-selected="${state.bankCardType === 'unionpay'}"
              aria-pressed="${state.bankCardType === 'unionpay'}"
            >${esc(t('bankTabUnionPay'))}</button>
            <button
              type="button"
              class="chip-btn"
              role="tab"
              data-card-type="visa"
              aria-selected="${state.bankCardType === 'visa'}"
              aria-pressed="${state.bankCardType === 'visa'}"
            >${esc(t('bankTabVisa'))}</button>
          </div>

          <div class="table-scroll" id="bank-table-wrap"></div>
          <p class="bank-footnote">${esc(t('bankFootNote'))}</p>

          <div class="tools-grid">
            <div class="tool-card">
              <h3>${esc(t('calcTitle'))}</h3>
              <p style="font-size:.82rem;color:var(--text-muted)">${esc(t('calcSubtitle'))}</p>
              <div class="calc-inputs">
                <div class="field">
                  <label for="calc-amount">${esc(t('calcAmountLabel'))}</label>
                  <input id="calc-amount" type="number" min="0" step="any" value="${esc(state.calcAmount)}" />
                </div>
                <div class="field">
                  <label for="calc-currency">${esc(t('calcCurrencyLabel'))}</label>
                  <select id="calc-currency">
                    <option value="VND" ${state.calcCurrency === 'VND' ? 'selected' : ''}>VND (₫)</option>
                    <option value="CNY" ${state.calcCurrency === 'CNY' ? 'selected' : ''}>CNY (¥)</option>
                    <option value="TWD" ${state.calcCurrency === 'TWD' ? 'selected' : ''}>TWD (NT$)</option>
                    <option value="USD" ${state.calcCurrency === 'USD' ? 'selected' : ''}>USD ($)</option>
                  </select>
                </div>
              </div>
              <div class="calc-outputs" id="calc-outputs"></div>
              <p style="font-size:.76rem;color:var(--text-subtle)">${esc(t('calcTipLabel'))}</p>
            </div>

            <div class="tool-card">
              <h3>${esc(t('billTrapTitle'))}</h3>
              <div class="bill-swatches">
                <div class="bill-pair">
                  <span class="swatch-pair" aria-hidden="true">
                    <span class="swatch" style="background:#1c7d88"></span>
                    <span class="swatch" style="background:#7db8e8"></span>
                  </span>
                  <span>${esc(t('billTrap1'))}</span>
                </div>
                <div class="bill-pair">
                  <span class="swatch-pair" aria-hidden="true">
                    <span class="swatch" style="background:#2d8b65"></span>
                    <span class="swatch" style="background:#b49c64"></span>
                  </span>
                  <span>${esc(t('billTrap2'))}</span>
                </div>
              </div>
              <h3 style="margin-top:.3rem">${esc(t('vietqrTitle'))}</h3>
              <p style="font-size:.82rem;color:var(--text-muted)">${esc(t('vietqrBody'))}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Weekend Itineraries -->
      <section class="section reveal" id="weekends">
        <div class="container">
          <div class="section-header">
            <p class="section-eyebrow">${esc(t('weekendEyebrow'))}</p>
            <h2 class="section-title">${esc(t('weekendTitle'))}</h2>
            <p class="section-subtitle">${esc(t('weekendSubtitle'))}</p>
          </div>
          <div class="weekends-layout">
            <div class="weekend-editorial">
              <figure class="weekend-photo">
                <img
                  src="/images/dining_michelin_spread.webp"
                  alt="Editorial spread of Vietnamese claypot rice, grilled skewers, and iced coffee"
                  width="960"
                  height="720"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
            <div class="itineraries-grid">
              ${ITINERARIES.map(
                (it) => `
                <article class="itinerary-card">
                  <div class="itinerary-meta">
                    <span>${esc(loc(it.mode))}</span>
                    <span>${esc(it.duration)}</span>
                  </div>
                  <h3 class="itinerary-title">${esc(loc(it.title))}</h3>
                  <p class="itinerary-desc">${esc(loc(it.desc))}</p>
                  <ol class="itinerary-steps">
                    ${it.stops
                      .map((stop, idx) => {
                        const p = placeById[stop.placeId];
                        if (!p) return '';
                        return `
                          <li class="itinerary-step">
                            <button type="button" class="step-btn" data-open-place="${esc(p.id)}">
                              ${esc(t('weekendStepLabel', { n: idx + 1 }))} · ${esc(loc(p.displayName))}
                            </button>
                            <span class="step-note">${esc(loc(stop.note))}</span>
                          </li>`;
                      })
                      .join('')}
                  </ol>
                </article>`,
              ).join('')}
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <p>${esc(t('footerNote'))}</p>
        <div class="footer-meta">
          <span>${esc(t('footerUpdated'))}</span>
          <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${esc(t('footerRepo'))} ↗</a>
        </div>
      </div>
    </footer>

    <!-- Native modal dialog: Place Details -->
    <dialog class="place-dialog" id="place-dialog" closedby="any" aria-labelledby="dialog-title">
      <div id="place-dialog-content"></div>
    </dialog>

    <!-- Native modal dialog: Full Photo Lightbox -->
    <dialog class="lightbox-dialog" id="lightbox-dialog" closedby="any" aria-labelledby="lightbox-title">
      <div class="lightbox-inner" id="lightbox-content"></div>
    </dialog>

    <div class="toast" id="app-toast" aria-live="polite"></div>
  `;

  updateThemeButton();
  renderCategoryTabs();
  renderPickerResult();
  renderPlacesGrid();
  renderBankTable();
  renderFxOutputs();
  bindEvents();
  setupResponsiveNav();
  setupPhotoCarousel();
  setupScrollEnhancements();
  setupLazyMap();
}

function renderCategoryTabs() {
  const wrap = document.getElementById('category-tabs');
  if (!wrap) return;
  wrap.innerHTML = CATEGORY_META.map((cat) => {
    const count =
      cat.id === 'all' ? PLACES.length : PLACES.filter((p) => p.category === cat.id).length;
    const selected = state.category === cat.id;
    return `
      <button
        type="button"
        class="tab-btn"
        role="tab"
        data-category="${cat.id}"
        aria-selected="${selected}"
      >${esc(t(cat.labelKey))}<span class="tab-count">${count}</span></button>`;
  }).join('');
}

function renderPickerResult(shuffling = false) {
  const slot = document.getElementById('picker-result-slot');
  if (!slot) return;
  if (!state.pickedPlaceId) {
    pickRandomPlace();
  }
  const place = placeById[state.pickedPlaceId];
  if (!place) {
    slot.innerHTML = `<p class="picker-result-meta">${esc(t('noResults'))}</p>`;
    return;
  }
  const tier = getTierInfo(place.tier);
  const dist = computeDistanceInfo(place, state.anchor);
  slot.innerHTML = `
    <div class="picker-result${shuffling ? ' is-shuffling' : ''}">
      <img class="picker-thumb" src="${esc(place.image)}" alt="${esc(loc(place.displayName))}" width="88" height="72" loading="lazy" decoding="async" />
      <div class="picker-result-info">
        <div class="picker-result-head">
          <span class="picker-result-title">${esc(loc(place.displayName))}</span>
          <span class="tier-pill ${tier.cls}">${tier.stars}</span>
        </div>
        <div class="picker-result-meta">
          ${esc(getRatingSummary(place))} · ${esc(dist.label)} · ${esc(loc(place.priceRangeVnd))}
        </div>
        <div class="picker-result-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-open-place="${esc(place.id)}">${esc(t('btnDetails'))}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-locate-place="${esc(place.id)}">${esc(t('btnLocate'))}</button>
        </div>
      </div>
    </div>`;
}

function renderPlacesGrid() {
  const grid = document.getElementById('places-grid');
  const countEl = document.getElementById('result-count');
  if (!grid || !countEl) return;

  const list = getFilteredPlaces();
  countEl.textContent = t('resultCount', { n: list.length });

  if (!list.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1">
        <p>${esc(t('noResults'))}</p>
        <button type="button" class="btn btn-secondary btn-sm" id="reset-filters-btn">${esc(t('resetFilters'))}</button>
      </div>`;
    document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
      withViewTransition(() => {
        state.radius = 'all';
        state.category = 'all';
        state.savedOnly = false;
        state.search = '';
        const input = document.getElementById('directory-search');
        if (input) input.value = '';
        renderCategoryTabs();
        updateRadiusChips();
        renderPlacesGrid();
        updateMap();
      });
    });
    return;
  }

  grid.innerHTML = list
    .map((p) => {
      const tier = getTierInfo(p.tier);
      const dist = computeDistanceInfo(p, state.anchor);
      const tags = (p.tags?.[state.lang] || p.tags?.en || []).slice(0, 3);
      const hi = state.highlightedPlaceId === p.id ? ' is-highlighted' : '';
      const isFav = state.favorites.has(p.id);
      return `
        <article
          class="place-card${hi}"
          style="view-transition-name: place-${esc(p.id)}"
          data-place-card="${esc(p.id)}"
        >
          <div class="card-media">
            <button
              type="button"
              class="card-media-btn"
              data-open-place="${esc(p.id)}"
              aria-label="${esc(t('btnDetails'))}: ${esc(loc(p.displayName))}"
            >
              <img src="${esc(p.image)}" alt="${esc(loc(p.displayName))}" width="800" height="500" loading="lazy" decoding="async" />
            </button>
            <span class="media-tier ${tier.cls}">${tier.stars}</span>
            <span class="media-distance">${esc(dist.label)}</span>
            <span class="media-kind-badge${isRealPhoto(p.image) ? ' is-photo' : ''}">${esc(imageTag(p.image))}</span>
            <button
              type="button"
              class="fav-btn"
              data-toggle-fav="${esc(p.id)}"
              aria-pressed="${isFav}"
              aria-label="${esc(isFav ? t('unsavePlace') : t('savePlace'))}: ${esc(loc(p.displayName))}"
            >${heartSvg(isFav)}</button>
          </div>

          <div class="card-head">
            <h3 class="card-title">${esc(loc(p.displayName))}</h3>
            <span class="card-rating">
              ${esc(getRatingSummary(p))}
              <span style="color:var(--text-subtle);font-weight:500">· ${esc(loc(p.priceRangeVnd))}</span>
            </span>
          </div>

          <div class="card-body">
            <p class="card-summary">${esc(loc(p.summary))}</p>
            <div class="tag-row">
              ${tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}
            </div>
          </div>

          <div class="card-footer">
            <button type="button" class="btn btn-primary btn-sm" data-open-place="${esc(p.id)}">${esc(t('btnDetails'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-locate-place="${esc(p.id)}">${esc(t('btnLocate'))}</button>
          </div>
        </article>`;
    })
    .join('');
}

function renderBankTable() {
  const wrap = document.getElementById('bank-table-wrap');
  if (!wrap) return;
  const network = state.bankCardType;
  wrap.innerHTML = `
    <table class="bank-table">
      <thead>
        <tr>
          <th>${esc(t('bankColBank'))}</th>
          <th>${esc(t('bankColWalk'))}</th>
          <th>${esc(t('bankColFee'))}</th>
          <th>${esc(t('bankColLimit'))}</th>
          <th>${esc(t('bankColLang'))}</th>
          <th>${esc(t('bankColVerdict'))}</th>
        </tr>
      </thead>
      <tbody>
        ${BANKS.map((b) => {
          const info = b[network];
          const nameCell = b.placeId
            ? `<button type="button" class="step-btn" data-open-place="${esc(b.placeId)}">${esc(b.name)}</button>`
            : `<strong>${esc(b.name)}</strong>`;
          return `
            <tr>
              <td>
                <div class="bank-name-cell">
                  ${nameCell}
                  <span class="bank-branch">${esc(b.branch)}</span>
                </div>
              </td>
              <td class="mono" style="white-space:nowrap">${esc(loc(b.walkLabel))}</td>
              <td>${esc(loc(info.fee))}</td>
              <td class="mono" style="white-space:nowrap">${esc(info.limit)}</td>
              <td style="white-space:nowrap">${esc(loc(b.lang))}</td>
              <td><span class="verdict-pill verdict-${info.verdictTier}">${esc(loc(info.verdict))}</span></td>
            </tr>`;
        }).join('')}
      </tbody>
    </table>`;
}

function renderFxOutputs() {
  const wrap = document.getElementById('calc-outputs');
  if (!wrap) return;
  const vals = computeFxValues();
  wrap.innerHTML = Object.entries(vals)
    .map(
      ([code, val]) => `
      <div class="calc-out-box">
        <span class="calc-out-label">${code}</span>
        <span class="calc-out-value">${esc(val)}</span>
      </div>`,
    )
    .join('');
}

function openLightbox(src, title, caption) {
  const dialog = document.getElementById('lightbox-dialog');
  const content = document.getElementById('lightbox-content');
  if (!dialog || !content || !src) return;
  content.innerHTML = `
    <div class="lightbox-top">
      <h2 id="lightbox-title" style="font-size:1.05rem;color:#FAF8F4">${esc(title || '')}</h2>
      <button type="button" class="icon-btn" style="background:#24211E;color:#FAF8F4;border-color:rgba(255,255,255,0.22)" data-close-lightbox aria-label="${esc(t('dialogClose'))}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="lightbox-img-wrap">
      <img src="${esc(src)}" alt="${esc(title || '')}" />
    </div>
    ${caption || IMAGES[src]?.credit ? `<p class="lightbox-caption">${esc(caption || '')} ${imageCredit(src)}</p>` : ''}
  `;
  if (!dialog.open) dialog.showModal();
}

function menuPhoto(place) {
  if (!place.menuImage) return '';
  const { src, type } = place.menuImage;
  const label = t(type === 'prices' ? 'pricesPhoto' : 'menuPhoto');
  return `
      <button
        type="button"
        class="menu-photo-btn"
        data-open-lightbox="${esc(src)}"
        data-lightbox-title="${esc(`${label} · ${loc(place.displayName)}`)}"
      >
        <img src="${esc(src)}" alt="" width="96" height="72" loading="lazy" decoding="async" />
        <span>${esc(label)}</span>
        <span class="menu-photo-zoom">${esc(t('viewFullPhoto'))} ↗</span>
      </button>`;
}

function openPlaceDialog(placeId) {
  const place = placeById[placeId];
  const dialog = document.getElementById('place-dialog');
  const content = document.getElementById('place-dialog-content');
  if (!place || !dialog || !content) return;

  const tier = getTierInfo(place.tier);
  const dist = computeDistanceInfo(place, state.anchor);
  const activeAnchor = ANCHOR_BY_ID[state.anchor] || ANCHORS[0];
  const payments = (place.payment || []).map(formatPaymentLabel).join(' · ');
  const isFav = state.favorites.has(place.id);

  content.innerHTML = `
    <button
      type="button"
      class="dialog-hero-media"
      data-open-lightbox="${esc(place.image)}"
      data-lightbox-title="${esc(loc(place.displayName))}"
      data-lightbox-caption="${esc(loc(place.mustTry))}"
      aria-label="${esc(t('viewFullPhoto'))}"
    >
      <img src="${esc(place.image)}" alt="${esc(loc(place.displayName))}" />
      <span class="dialog-zoom-chip">${esc(t('viewFullPhoto'))} ↗</span>
    </button>

    <div class="dialog-header">
      <div style="display:grid;gap:.25rem">
        <span class="tier-pill ${tier.cls}" style="width:fit-content">${tier.stars} · ${esc(tier.label)} · ${esc(imageTag(place.image))}</span>
        <h2 id="dialog-title" style="font-size:1.3rem">${esc(loc(place.displayName))}</h2>
        <span style="font-size:.8rem;color:var(--text-subtle)">
          ${esc(getRatingSummary(place))} · ${esc(t('fromAnchor', { anchor: loc(activeAnchor.shortLabel) }))} ${esc(dist.label)}
        </span>
      </div>
      <div style="display:flex;gap:.4rem;align-items:center">
        <button type="button" class="icon-btn" data-toggle-fav="${esc(place.id)}" aria-pressed="${isFav}" aria-label="${esc(isFav ? t('unsavePlace') : t('savePlace'))}">
          ${heartSvg(isFav)}
        </button>
        <button type="button" class="icon-btn" data-close-dialog aria-label="${esc(t('dialogClose'))}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
    </div>

    <div class="dialog-body">
      ${imageCredit(place.image)}
      <p style="color:var(--text-muted);font-size:.92rem">${esc(loc(place.summary))}</p>
      ${menuPhoto(place)}

      <div class="inspector-box">
        <span class="fact-label" style="color:var(--accent)">${esc(t('dialogInspector'))}</span>
        <p style="font-size:.86rem;color:var(--text)">${esc(loc(place.inspectorNote))}</p>
      </div>

      <div class="dialog-facts">
        <div class="fact-box is-wide">
          <span class="fact-label">${esc(t('dialogMustTry'))}</span>
          <span class="fact-value">${esc(loc(place.mustTry))}</span>
        </div>
        <div class="fact-box is-wide">
          <span class="fact-label">${esc(t('dialogAddress'))}</span>
          <span class="fact-value mono" style="font-size:.8rem">${esc(place.address)}</span>
        </div>
        <div class="fact-box">
          <span class="fact-label">${esc(t('dialogHours'))}</span>
          <span class="fact-value">${esc(place.hours)}</span>
        </div>
        <div class="fact-box">
          <span class="fact-label">${esc(t('dialogPrice'))}</span>
          <span class="fact-value">${esc(loc(place.priceRangeVnd))}</span>
        </div>
        <div class="fact-box">
          <span class="fact-label">${esc(t('dialogPayment'))}</span>
          <span class="fact-value">${esc(payments || '—')}</span>
        </div>
        <div class="fact-box">
          <span class="fact-label">${esc(t('dialogPhone'))}</span>
          <span class="fact-value mono">${place.phone ? `<a href="tel:${esc(place.phone.replace(/\s+/g, ''))}">${esc(place.phone)}</a>` : '—'}</span>
        </div>
      </div>
    </div>

    <div class="dialog-footer">
      <button type="button" class="btn btn-secondary btn-sm" data-copy-addr="${esc(place.address)}">${esc(t('btnCopyAddr'))}</button>
      <a class="btn btn-primary btn-sm" href="${esc(getMapsUrl(place))}" target="_blank" rel="noopener noreferrer">${esc(t('btnDirections'))} ↗</a>
    </div>
  `;

  if (!dialog.open) {
    dialog.showModal();
  }
}

async function ensureMap() {
  if (!L) {
    leafletPromise ??= Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]);
    try {
      const [mod] = await leafletPromise;
      L = mod.default ?? mod;
    } catch (err) {
      leafletPromise = null; // 网络中断时允许下次重试
      throw err;
    }
  }
  // 已经画好就不再重画，重画会关掉刚打开的气泡
  if (mapInstance?.getContainer() !== document.getElementById('leaflet-map')) updateMap();
}

function setupLazyMap() {
  mapObserver?.disconnect();
  mapObserver = null;
  const el = document.getElementById('leaflet-map');
  if (!el) return;
  if (L) {
    updateMap();
    return;
  }
  mapObserver = new IntersectionObserver(
    (entries, observer) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      ensureMap().then(() => observer.disconnect(), console.warn);
    },
    { rootMargin: '600px 0px' },
  );
  mapObserver.observe(el);
}

// 按当前筛选重画地图；Leaflet 还没下载时什么都不做
function updateMap() {
  const el = document.getElementById('leaflet-map');
  if (!L || !el) return;

  if (!mapInstance || mapInstance._container !== el) {
    if (mapInstance) mapInstance.remove();
    const active = ANCHOR_BY_ID[state.anchor] || ANCHORS[0];
    mapInstance = L.map(el, { scrollWheelZoom: false }).setView([active.lat, active.lng], 14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(mapInstance);
    mapLayerGroup = L.layerGroup().addTo(mapInstance);
  }

  mapLayerGroup.clearLayers();
  mapMarkersById = new Map();

  const activeAnchor = ANCHOR_BY_ID[state.anchor] || ANCHORS[0];

  L.circle([activeAnchor.lat, activeAnchor.lng], {
    radius: 2000,
    color: '#9E1B24',
    weight: 2,
    dashArray: '7 7',
    fillColor: '#9E1B24',
    fillOpacity: 0.05,
  }).addTo(mapLayerGroup);

  for (const a of ANCHORS) {
    const isCurrent = a.id === activeAnchor.id;
    const size = isCurrent ? 32 : 24;
    const icon = L.divIcon({
      className: '',
      html: `<div class="hp-marker${isCurrent ? ' hp-marker-anchor' : ''}" style="width:${size}px;height:${size}px;background:${a.color}">${esc(a.shortCode)}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
    const m = L.marker([a.lat, a.lng], { icon, zIndexOffset: isCurrent ? 1000 : 400 }).addTo(
      mapLayerGroup,
    );
    m.bindPopup(`
      <div class="map-popup">
        <span class="map-popup-title">${esc(loc(a.label))}</span>
        <span class="map-popup-meta">${esc(loc(a.roleNote))}</span>
        <a class="map-popup-link" href="${esc(getMapsUrl(a))}" target="_blank" rel="noopener noreferrer">${esc(t('btnDirections'))} ↗</a>
      </div>`);
  }

  const visible = getFilteredPlaces();
  for (const p of visible) {
    const color = categoryColorById[p.category] || '#9E1B24';
    const size = p.tier === 3 ? 22 : 18;
    const label = p.tier === 3 ? '3' : p.tier === 2 ? '2' : '1';
    const icon = L.divIcon({
      className: '',
      html: `<div class="hp-marker" style="width:${size}px;height:${size}px;background:${color}">${label}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
    const dist = computeDistanceInfo(p, state.anchor);
    const marker = L.marker([p.lat, p.lng], { icon }).addTo(mapLayerGroup);
    marker.bindPopup(`
      <div class="map-popup">
        <span class="map-popup-title">${esc(loc(p.displayName))}</span>
        <span class="map-popup-meta">${esc(getRatingSummary(p))} · ${esc(dist.label)}</span>
        <button type="button" class="map-popup-link" data-open-place="${esc(p.id)}">${esc(t('btnDetails'))} →</button>
      </div>`);
    mapMarkersById.set(p.id, marker);
  }

  setTimeout(() => mapInstance?.invalidateSize(), 120);
}

function focusPlaceOnMap(placeId) {
  const place = placeById[placeId];
  if (!place) return;
  state.highlightedPlaceId = placeId;
  document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const scrolled = new Promise((resolve) => setTimeout(resolve, 350));
  Promise.all([ensureMap(), scrolled]).then(() => {
    mapInstance.setView([place.lat, place.lng], 16, { animate: true });
    mapMarkersById.get(placeId)?.openPopup();
  }, console.warn);
  renderPlacesGrid();
}

function updateRadiusChips() {
  document.querySelectorAll('[data-radius]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.radius === state.radius));
  });
  const favChip = document.getElementById('saved-only-btn');
  if (favChip) favChip.setAttribute('aria-pressed', String(state.savedOnly));
  const favCount = document.getElementById('saved-count');
  if (favCount) favCount.textContent = String(state.favorites.size);
}

function updateAnchorCards() {
  document.querySelectorAll('[data-anchor]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.anchor === state.anchor));
  });
  const activeAnchor = ANCHOR_BY_ID[state.anchor] || ANCHORS[0];
  const alertEl = document.getElementById('anchor-alert');
  if (alertEl) alertEl.textContent = loc(activeAnchor.mapNote);
}

function setupPhotoCarousel() {
  if (reelCleanup) {
    reelCleanup();
    reelCleanup = null;
  }
  const track = document.getElementById('reel-track');
  const prevBtn = document.getElementById('reel-prev');
  const nextBtn = document.getElementById('reel-next');
  const markersWrap = document.getElementById('reel-markers');
  const statusEl = document.getElementById('reel-status');
  if (!track || !markersWrap) return;

  const slides = [...track.querySelectorAll('.reel-slide')];
  const markers = [...markersWrap.querySelectorAll('.carousel-marker')];
  let settledIndex = 0;
  let rafId = null;
  let debounceTimer = null;

  const nearestIndex = () => {
    const left = track.scrollLeft;
    let best = 0;
    let bestDist = Infinity;
    slides.forEach((s, i) => {
      const dist = Math.abs(s.offsetLeft - left - track.offsetLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  };

  const syncMarkers = (idx) => {
    markers.forEach((m, i) => m.setAttribute('aria-current', String(i === idx)));
  };

  const goTo = (idx) => {
    const count = slides.length;
    const clamped = ((idx % count) + count) % count;
    const target = slides[clamped];
    if (!target) return;
    syncMarkers(clamped);
    track.scrollTo({
      left: target.offsetLeft - track.offsetLeft,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const onSettle = () => {
    const idx = nearestIndex();
    if (idx !== settledIndex) {
      settledIndex = idx;
      syncMarkers(idx);
      if (statusEl) {
        statusEl.textContent = t('reelSlideOf', { i: idx + 1, n: slides.length });
      }
    }
  };

  const onScroll = () => {
    if (rafId == null) {
      rafId = requestAnimationFrame(() => {
        syncMarkers(nearestIndex());
        rafId = null;
      });
    }
    if (!('onscrollend' in window)) {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(onSettle, 140);
    }
  };

  const onPrev = () => goTo(nearestIndex() - 1);
  const onNext = () => goTo(nearestIndex() + 1);
  const onMarker = (e) => {
    const btn = e.target.closest('[data-goto-slide]');
    if (btn) goTo(Number(btn.dataset.gotoSlide));
  };

  track.addEventListener('scroll', onScroll, { passive: true });
  if ('onscrollend' in window) track.addEventListener('scrollend', onSettle, { passive: true });
  prevBtn?.addEventListener('click', onPrev);
  nextBtn?.addEventListener('click', onNext);
  markersWrap.addEventListener('click', onMarker);

  reelCleanup = () => {
    track.removeEventListener('scroll', onScroll);
    if ('onscrollend' in window) track.removeEventListener('scrollend', onSettle);
    prevBtn?.removeEventListener('click', onPrev);
    nextBtn?.removeEventListener('click', onNext);
    markersWrap.removeEventListener('click', onMarker);
    cancelAnimationFrame(rafId);
    clearTimeout(debounceTimer);
  };
}

// 监听只绑定一次，而切换语言会重建页头，所以每次都要重新取元素
function updateScrollUI() {
  document.getElementById('site-header')?.classList.toggle('is-scrolled', window.scrollY > 12);
  if (supportsScrollTimeline || prefersReducedMotion()) return;
  const progress = document.getElementById('scroll-progress');
  if (!progress) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  progress.style.transform = `scaleX(${pct})`;
}

function setupScrollEnhancements() {
  const supportsViewTimeline =
    window.CSS?.supports?.('(animation-timeline: view()) and (animation-range: entry)');

  if (!headerScrollBound) {
    window.addEventListener('scroll', updateScrollUI, { passive: true });
    headerScrollBound = true;
  }
  updateScrollUI();

  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  if (!supportsViewTimeline && !prefersReducedMotion()) {
    const items = document.querySelectorAll('.reveal');
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('io-revealed');
            revealObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 },
    );
    items.forEach((el) => {
      el.classList.add('io-pending');
      revealObserver.observe(el);
    });
  }
}

function setupResponsiveNav() {
  const header = document.getElementById('site-header');
  const nav = document.getElementById('primary-nav');
  if (!header || !nav) return;

  if (navResizeObserver) navResizeObserver.disconnect();

  const updateLayout = () => {
    const isDesktop = header.getBoundingClientRect().width >= 960;
    if (isDesktop) {
      if (nav.matches(':popover-open')) nav.hidePopover();
      nav.removeAttribute('popover');
      nav.classList.add('is-inline');
      header.classList.add('is-wide');
    } else {
      nav.setAttribute('popover', '');
      nav.classList.remove('is-inline');
      header.classList.remove('is-wide');
    }
  };

  updateLayout();
  navResizeObserver = new ResizeObserver(updateLayout);
  navResizeObserver.observe(header);

  nav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      if (nav.hasAttribute('popover') && nav.matches(':popover-open')) nav.hidePopover();
    });
  });

  const menuBtn = document.getElementById('menu-toggle');
  if (menuBtn) {
    nav.addEventListener('toggle', (e) => {
      menuBtn.setAttribute('aria-expanded', String(e.newState === 'open'));
    });
  }
}

function bindDialogBackdropFallback(dialog) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
  let downOnBackdrop = false;
  dialog.addEventListener('pointerdown', (e) => {
    downOnBackdrop = e.target === dialog;
  });
  dialog.addEventListener('pointerup', (e) => {
    if (downOnBackdrop && e.target === dialog) dialog.close();
    downOnBackdrop = false;
  });
}

function toggleFavorite(placeId) {
  const added = !state.favorites.has(placeId);
  if (added) state.favorites.add(placeId);
  else state.favorites.delete(placeId);
  saveFavorites();
  showToast(added ? t('savedToast') : t('unsavedToast'));
  updateRadiusChips();
  renderPlacesGrid();
  const dialog = document.getElementById('place-dialog');
  if (dialog?.open) openPlaceDialog(placeId);
}

function bindEvents() {
  // Language switcher
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.lang;
      if (!UI[next] || next === state.lang) return;
      state.lang = next;
      try {
        localStorage.setItem('guide-lang', next);
      } catch {
        /* ignore */
      }
      renderShell();
    });
  });

  document.getElementById('theme-toggle')?.addEventListener('click', toggleColorScheme);

  // Generic Delivery Address Builder
  const syncDelivery = () => {
    const preview = document.getElementById('delivery-preview');
    const link = document.getElementById('delivery-map-link');
    if (preview) preview.textContent = getDeliveryOutput();
    const a = ANCHOR_BY_ID[state.deliveryAnchor] || ANCHOR_BY_ID.dorm;
    if (link) link.href = getMapsUrl(a);
  };
  document.getElementById('delivery-anchor')?.addEventListener('change', (e) => {
    state.deliveryAnchor = e.target.value;
    syncDelivery();
  });
  document.getElementById('delivery-room')?.addEventListener('input', (e) => {
    state.deliveryRoom = e.target.value;
    syncDelivery();
  });
  document.getElementById('delivery-name')?.addEventListener('input', (e) => {
    state.deliveryName = e.target.value;
    syncDelivery();
  });
  document.getElementById('copy-delivery-addr')?.addEventListener('click', () => {
    copyText(getDeliveryOutput());
  });

  // Anchor selector
  document.querySelectorAll('[data-anchor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      withViewTransition(() => {
        state.anchor = btn.dataset.anchor;
        updateAnchorCards();
        renderPickerResult();
        renderPlacesGrid();
        updateMap();
        const a = ANCHOR_BY_ID[state.anchor];
        if (a && mapInstance) {
          mapInstance.setView([a.lat, a.lng], state.anchor === 'vsip' ? 13 : 14, { animate: true });
        }
      });
    });
  });

  // Radius chips
  document.querySelectorAll('[data-radius]').forEach((btn) => {
    btn.addEventListener('click', () => {
      withViewTransition(() => {
        state.radius = btn.dataset.radius;
        updateRadiusChips();
        renderPlacesGrid();
        updateMap();
      });
    });
  });

  // Favorites filter toggle
  document.getElementById('saved-only-btn')?.addEventListener('click', () => {
    withViewTransition(() => {
      state.savedOnly = !state.savedOnly;
      updateRadiusChips();
      renderPlacesGrid();
      updateMap();
    });
  });

  // Picker controls with shuffle animation
  document.getElementById('picker-mood')?.addEventListener('change', (e) => {
    state.pickerMood = e.target.value;
    pickRandomPlace();
    renderPickerResult();
  });
  document.getElementById('picker-range')?.addEventListener('change', (e) => {
    state.pickerRange = e.target.value;
    pickRandomPlace();
    renderPickerResult();
  });
  document.getElementById('picker-roll-btn')?.addEventListener('click', spinPickerWithAnimation);

  // Category tabs
  document.getElementById('category-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    withViewTransition(() => {
      state.category = btn.dataset.category;
      renderCategoryTabs();
      renderPlacesGrid();
      updateMap();
    });
  });

  // Search
  document.getElementById('directory-search')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderPlacesGrid();
    updateMap();
  });

  // Bank card network switcher
  document.querySelectorAll('[data-card-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.bankCardType = btn.dataset.cardType;
      document.querySelectorAll('[data-card-type]').forEach((el) => {
        const active = el.dataset.cardType === state.bankCardType;
        el.setAttribute('aria-selected', String(active));
        el.setAttribute('aria-pressed', String(active));
      });
      renderBankTable();
    });
  });

  // FX converter
  document.getElementById('calc-amount')?.addEventListener('input', (e) => {
    state.calcAmount = e.target.value;
    renderFxOutputs();
  });
  document.getElementById('calc-currency')?.addEventListener('change', (e) => {
    state.calcCurrency = e.target.value;
    renderFxOutputs();
  });

  // Delegated clicks across app
  const app = document.getElementById('app');
  app.onclick = (e) => {
    const favBtn = e.target.closest('[data-toggle-fav]');
    if (favBtn) {
      e.stopPropagation();
      toggleFavorite(favBtn.dataset.toggleFav);
      return;
    }
    const lbBtn = e.target.closest('[data-open-lightbox]');
    if (lbBtn) {
      openLightbox(
        lbBtn.dataset.openLightbox,
        lbBtn.dataset.lightboxTitle,
        lbBtn.dataset.lightboxCaption,
      );
      return;
    }
    const openBtn = e.target.closest('[data-open-place]');
    if (openBtn) {
      openPlaceDialog(openBtn.dataset.openPlace);
      return;
    }
    const locateBtn = e.target.closest('[data-locate-place]');
    if (locateBtn) {
      focusPlaceOnMap(locateBtn.dataset.locatePlace);
      return;
    }
    const copyBtn = e.target.closest('[data-copy-addr]');
    if (copyBtn) {
      copyText(copyBtn.dataset.copyAddr);
      return;
    }
    if (e.target.closest('[data-close-dialog]')) {
      document.getElementById('place-dialog')?.close();
      return;
    }
    if (e.target.closest('[data-close-lightbox]')) {
      document.getElementById('lightbox-dialog')?.close();
    }
  };

  bindDialogBackdropFallback(document.getElementById('place-dialog'));
  bindDialogBackdropFallback(document.getElementById('lightbox-dialog'));
}

renderShell();
