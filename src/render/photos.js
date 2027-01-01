import { ANCHOR_BY_ID, LODGINGS } from '../data/anchors.js';
import { BANKS } from '../data/banks.js';
import { GALLERY_ITEMS } from '../data/gallery.js';
import { gymTitle } from '../data/gym.js';
import { canteenTitle } from '../data/canteen.js';
import { PLACES } from '../data/places.js';
import { deliveryAddress, esc, getMapsUrl } from '../lib/format.js';

export function hero({ t, loc, home, placeUrl, image }) {
  return `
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
              <a class="btn btn-secondary" href="${home}canteen/" data-canteen data-online-only style="white-space:normal">${esc(loc(canteenTitle))} <span aria-hidden="true">↗</span></a>
              <a class="btn btn-secondary" href="${home}gym/" data-gym data-online-only style="white-space:normal">${esc(loc(gymTitle))} <span aria-hidden="true">↗</span></a>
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

          <div class="hero-mosaic" aria-label="${esc(t('heroTitle'))}">
            <button type="button" class="mosaic-tile mosaic-tile-main" data-open-lightbox="/images/hero_haiphong_thuynguyen.webp" data-lightbox-title="Thủy Nguyên · ${esc(t('illustrationTag'))}">
              <img ${image('/images/hero_haiphong_thuynguyen.webp', '(min-width: 920px) min(26vw, 21rem), 54vw')} alt="${esc(t('illustrationTag'))}: Thủy Nguyên" width="1280" height="720" fetchpriority="high" />
              <span class="mosaic-caption">Thủy Nguyên · ${esc(t('illustrationTag'))}</span>
            </button>
            <a class="mosaic-tile" href="${placeUrl('jollibee-bach-dang')}" data-open-place="jollibee-bach-dang">
              <img ${image('/images/photo_jollibee.webp', '(min-width: 920px) min(19vw, 16rem), 39vw')} alt="${esc(t('jollibeeAlt'))}" width="1100" height="1100" />
              <span class="mosaic-caption">Jollibee · 4.8★</span>
            </a>
            <button type="button" class="mosaic-tile" data-open-lightbox="/images/photo_yageo_chilisin.webp" data-lightbox-title="${esc(loc(ANCHOR_BY_ID.vsip.label))}" data-lightbox-caption="${esc(ANCHOR_BY_ID.vsip.address)}">
              <img ${image('/images/photo_yageo_chilisin.webp', '(min-width: 920px) min(19vw, 16rem), 39vw')} alt="${esc(loc(ANCHOR_BY_ID.vsip.label))}" width="1200" height="669" />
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
                ${LODGINGS.map((a) => `<option value="${a.id}">${esc(loc(a.label))}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="delivery-room">${esc(t('deliveryRoomLabel'))}</label>
              <input id="delivery-room" type="text" maxlength="20" placeholder="${esc(t('deliveryRoomPlaceholder'))}" />
            </div>
            <div class="field">
              <label for="delivery-name">${esc(t('deliveryNameLabel'))}</label>
              <input id="delivery-name" type="text" maxlength="32" placeholder="${esc(t('deliveryNamePlaceholder'))}" />
            </div>
          </div>
          <p class="anchor-alert" id="delivery-map-note" role="status" hidden></p>
          <div class="delivery-output-row">
            <span class="delivery-address" id="delivery-preview">${esc(deliveryAddress(ANCHOR_BY_ID.dorm))}</span>
            <div class="delivery-actions">
              <button type="button" class="btn btn-primary btn-sm" id="copy-delivery-addr">${esc(t('deliveryCopyBtn'))}</button>
              <a class="btn btn-secondary btn-sm" id="delivery-map-link" href="${esc(getMapsUrl(ANCHOR_BY_ID.dorm))}" target="_blank" rel="noopener noreferrer">${esc(t('deliveryOpenMap'))}</a>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

export function gallery({ t, loc, placeUrl, image }) {
  return `
    <section class="reel-section reveal" id="photo-reel">
      <div class="container">
        <div class="carousel" role="region" aria-roledescription="${esc(t('carouselLabel'))}" aria-label="${esc(t('reelTitle'))}">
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
                aria-roledescription="${esc(t('slideLabel'))}"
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
                  <img ${image(item.image, '(min-width: 760px) min(29vw, 23rem), min(77vw, 22rem)')} alt="${esc(loc(item.title))}" width="1200" height="900" loading="lazy" decoding="async" />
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
                        ? `<a class="step-btn" style="font-size:.76rem" href="${placeUrl(item.placeId)}" data-open-place="${esc(item.placeId)}">${esc(t('reelOpenDetail'))} →</a>`
                        : `<button type="button" class="step-btn" style="font-size:.76rem" data-open-lightbox="${esc(item.image)}" data-lightbox-title="${esc(loc(item.title))}" data-lightbox-caption="${esc(loc(item.caption))}">${esc(t('reelZoomPhoto'))} ↗</button>`
                    }
                  </div>
                </div>
              </article>`,
            ).join('')}
          </div>

          <p class="sr-only" id="reel-status" role="status" aria-live="polite"></p>
          <nav class="carousel-markers" id="reel-markers" aria-label="${esc(t('choosePhoto'))}">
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
    </section>`;
}
