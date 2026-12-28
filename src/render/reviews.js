import { REVIEWS, REVIEW_TARGETS } from '../data/reviews.js';
import { esc, getMapsUrl } from '../lib/format.js';

const byId = new Map(REVIEWS.map((entry) => [entry.id, entry.sources]));

function sourceBlock(source, { loc, t }) {
  const photo = source.kind === 'photo';
  const label = photo
    ? t('reviewFromPhoto')
    : `${source.platform} · ${t(source.kind === 'translation' ? 'reviewTranslation' : 'reviewSummary')}`;
  const link = photo
    ? `<button type="button" class="step-btn" data-open-lightbox="${esc(new URL(source.url).pathname)}">${esc(t('reviewPhotoLink'))} ↗</button>`
    : `<a class="step-btn" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(t('reviewSourceLink'))} ↗</a>`;
  return `<div class="review-source">
    <p class="step-note">${esc(label)} · ${esc(t('reviewPublished', { date: source.publishedAt }))}</p>
    <ul>${source.items.map((item) => `<li>${esc(loc(item))}</li>`).join('')}</ul>
    ${link}
  </div>`;
}

// 使用原生 details，目录和店铺页都不需要额外脚本或第三方组件。
export function reviews(ctx, place, sources = byId.get(place.id) ?? []) {
  const { t } = ctx;
  const maps = place.googlePlaceId && place.reviews > 0;
  if (!sources.length && !maps) return '';
  const hasPhotos = sources.some((s) => s.kind === 'photo');
  const title = hasPhotos ? (maps ? 'reviewPhotoAndMaps' : 'reviewPhotoOnly') : 'reviewPanel';
  const target = REVIEW_TARGETS[place.id];
  const point = target ? { ...place, name: target, address: 'Thủy Nguyên, Hải Phòng' } : place;
  return `<div class="fact-box">
    <details class="place-reviews fact-value">
      <summary class="step-btn">${esc(t(title))}</summary>
      ${sources.map((source) => sourceBlock(source, ctx)).join('')}
      ${maps ? `<div class="review-maps">
        ${target ? `<p>${esc(t('reviewTarget', { name: target }))}</p>` : ''}
        <p>${esc(t('reviewGoogleHelp'))}</p>
        <a class="step-btn" href="${esc(getMapsUrl(point))}" target="_blank" rel="noopener noreferrer">${esc(t('reviewGoogleLink'))} ↗</a>
      </div>` : ''}
    </details>
  </div>`;
}
