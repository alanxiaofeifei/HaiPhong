import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';

import { ANCHORS, ANCHOR_BY_ID } from './data/anchors.js';
import { LANGUAGES, UI } from './data/i18n.js';
import { CATEGORY_META, PLACES } from './data/places.js';
import { BANKS } from './data/banks.js';
import { ITINERARIES } from './data/itineraries.js';
import { GALLERY_ITEMS } from './data/gallery.js';
import { IMAGES } from './data/images.js';
import { esc, getMapsUrl, heartSvg } from './lib/format.js';
import {
  state, placeById, saveFavorites, t, loc, computeDistanceInfo, getRatingSummary, getFilteredPlaces,
  isRealPhoto, imageTag, imageCredit, getTierInfo,
} from './client/model.js';
import {
  withViewTransition, toggleColorScheme, updateThemeButton, showToast, copyText, setupScrollEnhancements,
  setupResponsiveNav, bindDialogBackdropFallback,
} from './client/ui.js';
import { setupPhotoCarousel } from './client/carousel.js';
import { setupPicker, renderPickerResult } from './client/picker.js';
import { setupLazyMap, updateMap, focusPlaceOnMap, centerOnAnchor } from './client/map.js';
import { setupBanking, renderBankTable, renderFxOutputs } from './client/banking.js';
import { setupDelivery, getDeliveryOutput } from './client/delivery.js';

const REPO_URL = 'https://github.com/alanxiaofeifei/HaiPhong';

function formatPaymentLabel(key) {
  if (key === 'cash') return t('payCash');
  if (key === 'vietqr') return t('payVietqr');
  if (key === 'card') return t('payCard');
  if (key === 'nfc') return t('payNfc');
  return key;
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
  setupDelivery();
  setupPicker();
  setupBanking();

  // Anchor selector
  document.querySelectorAll('[data-anchor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      withViewTransition(() => {
        state.anchor = btn.dataset.anchor;
        updateAnchorCards();
        renderPickerResult();
        renderPlacesGrid();
        updateMap();
        centerOnAnchor();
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
      renderPlacesGrid();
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
