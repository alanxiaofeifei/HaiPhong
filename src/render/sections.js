import { ANCHORS, LODGINGS } from '../data/anchors.js';
import { ITINERARIES } from '../data/itineraries.js';
import { CATEGORY_META, PLACES } from '../data/places.js';
import { esc } from '../lib/format.js';

export function picker({ t, loc, placeUrl }) {
  return `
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
                aria-pressed="${a.id === 'dorm'}"
              >
                <div class="anchor-card-top">
                  <span class="anchor-name">${esc(loc(a.label))}</span>
                  <span class="anchor-badge" style="background:${a.color}">${esc(a.shortCode)}</span>
                </div>
                <span class="anchor-note">${esc(loc(a.roleNote))}</span>
              </button>`,
            ).join('')}
          </div>

          <p class="anchor-alert" id="anchor-alert">${esc(loc(ANCHORS[0].mapNote))}</p>

          ${LODGINGS.map((a) => `
            <nav data-nearby="${a.id}" aria-label="${esc(t('nearbyPicks'))}"${a.id === 'dorm' ? '' : ' hidden'}>
              <div class="radius-row">
                <span class="radius-label">${esc(t('nearbyPicks'))}</span>
                ${a.nearby.map(({ placeId, title }) => `
                  <a class="btn btn-secondary btn-sm" href="${placeUrl(placeId)}" data-open-place="${placeId}">${esc(loc(title))} →</a>`).join('')}
              </div>
            </nav>`).join('')}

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
                  aria-pressed="${val === 'all'}"
                >${esc(label)}</button>`,
              )
              .join('')}
            <button
              type="button"
              class="chip-btn"
              id="saved-only-btn"
              aria-pressed="false"
            >♥ ${esc(t('savedOnly'))} (<span id="saved-count">0</span>)</button>
          </div>
        </div>

        <aside class="picker-card" aria-labelledby="picker-heading">
          <p class="section-eyebrow">${esc(t('pickerEyebrow'))}</p>
          <h2 class="picker-title" id="picker-heading">${esc(t('pickerTitle'))}</h2>
          <div class="picker-controls">
            <div class="field">
              <label for="picker-mood">${esc(t('pickerMoodLabel'))}</label>
              <select id="picker-mood">
                <option value="any" selected>${esc(t('pickerMoodAny'))}</option>
                <option value="viet">${esc(t('pickerMoodViet'))}</option>
                <option value="chinese">${esc(t('pickerMoodChinese'))}</option>
                <option value="bbq">${esc(t('pickerMoodBbq'))}</option>
                <option value="cafe">${esc(t('pickerMoodCafe'))}</option>
              </select>
            </div>
            <div class="field">
              <label for="picker-range">${esc(t('pickerRangeLabel'))}</label>
              <select id="picker-range">
                <option value="walk10">${esc(t('pickerRangeWalk10'))}</option>
                <option value="walk30" selected>${esc(t('pickerRangeWalk30'))}</option>
                <option value="any">${esc(t('pickerRangeAny'))}</option>
              </select>
            </div>
          </div>
          <div id="picker-result-slot"></div>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" id="picker-roll-btn">
              ${esc(t('pickerRollBtn'))}
            </button>
          </div>
        </aside>
      </div>
    </section>`;
}

export function mapSection({ t }) {
  return `
    <section class="section reveal" id="map-section">
      <div class="container">
        <div class="section-header">
          <p class="section-eyebrow">${esc(t('mapEyebrow'))}</p>
          <h2 class="section-title">${esc(t('mapTitle'))}</h2>
          <p class="section-subtitle">${esc(t('mapSubtitle'))}</p>
        </div>
        <p id="offline-map" hidden>${esc(t('offlineLimits'))}</p>
        <div class="map-shell">
          <div id="leaflet-map" class="map-frame" aria-label="${esc(t('mapTitle'))}"></div>
          <div class="map-legend">
            <span class="legend-item"><span class="legend-dot" style="background:${ANCHORS[0].color}"></span>${esc(t('mapLegendAnchor'))}</span>
            <span class="legend-item"><span class="legend-ring"></span>${esc(t('mapLegendCircle'))}</span>
            ${CATEGORY_META.filter((c) => c.id !== 'all')
              .map(
                (c) => `<span class="legend-item"><span class="legend-dot" style="background:${c.color}"></span>${esc(t(c.labelKey))}</span>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>`;
}

export function weekends({ t, loc, placeUrl, image }) {
  const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));
  return `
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
                ${image('/images/dining_michelin_spread.webp', '(min-width: 960px) min(34vw, 27rem), 94vw')}
                alt="${esc(t('weekendAlt'))}"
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
                          <a class="step-btn" href="${placeUrl(p.id)}" data-open-place="${esc(p.id)}">
                            ${esc(t('weekendStepLabel', { n: idx + 1 }))} · ${esc(loc(p.displayName))}
                          </a>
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
    </section>`;
}
