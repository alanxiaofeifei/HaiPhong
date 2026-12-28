import { ANCHORS } from '../data/anchors.js';
import { IMAGES } from '../data/images.js';
import { CATEGORY_META, PLACES } from '../data/places.js';
import { distance, sortedPlaces } from '../lib/distance.js';
import { esc, heartSvg, rating, tierInfo } from '../lib/format.js';

const isPhoto = (place) => IMAGES[place.image].kind === 'photo';

function categories(t) {
  return CATEGORY_META.map((cat) => {
    const count =
      cat.id === 'all' ? PLACES.length : PLACES.filter((p) => p.category === cat.id).length;
    const selected = cat.id === 'all';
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

function card({ t, loc, placeUrl, imageTag, image }, p) {
  const tier = tierInfo(p.tier);
  const dist = distance(p, ANCHORS[0], t);
  const tags = loc(p.tags).slice(0, 3);
  return `
    <article
      class="place-card"
      style="view-transition-name: place-${esc(p.id)}"
      data-place-card="${esc(p.id)}"
    >
      <div class="card-media">
        <a
          class="card-media-btn"
          href="${placeUrl(p.id)}" data-open-place="${esc(p.id)}"
          aria-label="${esc(t('btnDetails'))}: ${esc(loc(p.displayName))}"
        >
          <img ${image(p.image, '(min-width: 1024px) min(31vw, 25rem), (min-width: 676px) 46vw, 94vw')} alt="${esc(loc(p.displayName))}" width="800" height="500" loading="lazy" decoding="async" />
        </a>
        <span class="media-tier ${tier.cls}">${tier.stars}</span>
        <span class="media-distance">${esc(dist.label)}</span>
        <span class="media-kind-badge${isPhoto(p) ? ' is-photo' : ''}">${esc(imageTag(p.image))}</span>
        <button
          type="button"
          class="fav-btn"
          data-toggle-fav="${esc(p.id)}"
          aria-pressed="false"
          aria-label="${esc(t('savePlace'))}: ${esc(loc(p.displayName))}"
        >${heartSvg(false)}</button>
      </div>

      <div class="card-head">
        <h3 class="card-title"><a href="${placeUrl(p.id)}" data-open-place="${p.id}">${esc(loc(p.displayName))}</a></h3>
        <span class="card-rating">
          ${esc(rating(p, t))}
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
        <a class="btn btn-primary btn-sm" href="${placeUrl(p.id)}" data-open-place="${esc(p.id)}">${esc(t('btnDetails'))}</a>
        <button type="button" class="btn btn-secondary btn-sm" data-locate-place="${esc(p.id)}">${esc(t('btnLocate'))}</button>
        <button type="button" class="btn btn-secondary btn-sm" data-plan="${esc(p.id)}" aria-haspopup="dialog">${esc(t('planAdd'))}</button>
      </div>
    </article>`;
}

export function directory(ctx) {
  const { t } = ctx;
  const list = sortedPlaces(PLACES, ANCHORS[0], t, isPhoto);
  return `
    <section class="section" id="directory">
      <div class="container">
        <div class="directory-toolbar">
          <div class="tablist-wrap">
            <div class="tablist" role="tablist" aria-label="${esc(t('categories'))}" id="category-tabs">${categories(t)}</div>
          </div>
          <div class="search-row">
            <div class="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <label for="directory-search" class="sr-only">${esc(t('searchPlaceholder'))}</label>
              <input
                id="directory-search"
                type="search"
                placeholder="${esc(t('searchPlaceholder'))}"
              />
            </div>
            <span class="result-count" id="result-count" aria-live="polite">${esc(t('resultCount', { n: list.length }))}</span>
          </div>
        </div>

        <div id="places-grid" class="places-grid">${list.map((p) => card(ctx, p)).join('')}</div>
        <div id="empty-results" class="empty-state" hidden>
          <p>${esc(t('noResults'))}</p>
          <button type="button" class="btn btn-secondary btn-sm" id="reset-filters-btn">${esc(t('resetFilters'))}</button>
        </div>
      </div>
    </section>`;
}
