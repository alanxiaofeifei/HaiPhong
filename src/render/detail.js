import { ANCHORS, mapTarget } from '../data/anchors.js';
import { gymTitle } from '../data/gym.js';
import { gymId } from '../lib/gym.js';
import { IMAGES } from '../data/images.js';
import { distance } from '../lib/distance.js';
import { reviews } from './reviews.js';
import { esc, getMapsUrl, heartSvg, imageCredit, rating, tierInfo } from '../lib/format.js';

function formatPaymentLabel(key, t) {
  if (key === 'cash') return t('payCash');
  if (key === 'vietqr') return t('payVietqr');
  if (key === 'card') return t('payCard');
  if (key === 'nfc') return t('payNfc');
  return key;
}

// 补充照片随详情传递，只有切换到该张大图才请求文件。
function photoSet(place, { t, loc, imageTag }) {
  const name = loc(place.displayName);
  function make(src, title, description) {
    const { kind, credit } = IMAGES[src];
    const label = kind === 'photo' && !credit ? t('teamPhotoCredit') : imageTag(src);
    return {
      src, title, credit,
      alt: `${title} · ${imageTag(src)}`,
      caption: [label, description].filter(Boolean).join(' · '),
    };
  }
  const photos = [make(place.image, name, loc(place.mustTry))];
  for (const { src, alt } of place.photos ?? []) {
    photos.push(make(src, `${name} · ${loc(alt)}`));
  }
  if (place.menuImage) {
    const { src, type } = place.menuImage;
    const label = t(type === 'prices' ? 'pricesPhoto' : 'menuPhoto');
    photos.push(make(src, `${label} · ${name}`));
  }
  return photos;
}

function menuPhoto(place, t, loc, image) {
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
        <img ${image(src, '6rem')} alt="" width="96" height="72" loading="lazy" decoding="async" />
        <span>${esc(label)}</span>
        <span class="menu-photo-zoom">${esc(t('viewFullPhoto'))} ↗</span>
      </button>`;
}

export function detail(ctx, place) {
  const { t, loc, imageTag, home, image } = ctx;
  const photos = photoSet(place, ctx);
  const zoom = photos.length > 1 ? t('photoSetCount', { n: photos.length }) : t('viewFullPhoto');
  const tier = tierInfo(place.tier);
  const tierLabel = place.tier === 3 ? t('tierSignature') : place.tier === 2 ? t('tierChoice') : t('tierEssential');
  const dist = distance(place, ANCHORS[0], t);
  const payments = place.payment.map((key) => formatPaymentLabel(key, t)).join(' · ');
  const publicListing = IMAGES[place.image].kind !== 'photo' && place.sources?.[0];
  return `
    <button
      type="button"
      class="dialog-hero-media"
      data-open-lightbox="${esc(place.image)}"
      data-photo-set="${esc(JSON.stringify(photos))}"
      aria-label="${esc(zoom)} · ${esc(photos[0].alt)}"
    >
      <img ${image(place.image, 'min(94vw, 39rem)')} alt="${esc(photos[0].alt)}" />
      <span class="dialog-zoom-chip">${esc(zoom)} ↗</span>
    </button>

    <div class="dialog-header">
      <div style="display:grid;gap:.25rem">
        <span class="tier-pill ${tier.cls}" style="width:fit-content">${tier.stars} · ${esc(tierLabel)} · ${esc(imageTag(place.image))}</span>
        <h1 id="dialog-title" style="font-size:1.3rem">${esc(loc(place.displayName))}</h1>
        <span style="font-size:.8rem;color:var(--text-subtle)">
          ${esc(rating(place, t))} · <span data-distance>${esc(t('fromAnchor', { anchor: loc(ANCHORS[0].shortLabel) }))} ${esc(dist.label)}</span>
        </span>
      </div>
      <div style="display:flex;gap:.4rem;align-items:center">
        <button type="button" class="icon-btn" data-toggle-fav="${esc(place.id)}" aria-pressed="false" aria-label="${esc(t('savePlace'))}">
          ${heartSvg(false)}
        </button>
        <a class="icon-btn" href="${home}#directory" data-close-dialog aria-label="${esc(t('dialogClose'))}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </a>
      </div>
    </div>

    <div class="dialog-body">
      ${imageCredit(IMAGES[place.image].credit, t)}
      <p style="color:var(--text-muted);font-size:.92rem">${esc(loc(place.summary))}</p>
      ${publicListing ? `<a class="step-btn" href="${esc(publicListing)}" target="_blank" rel="noopener noreferrer">${esc(t('reviewSourceLink'))} · ${esc(new URL(publicListing).hostname)} ↗</a>` : ''}
      ${place.id === gymId ? `<a class="step-btn" href="${home}gym/" data-gym data-online-only>${esc(loc(gymTitle))} ↗</a>` : ''}
      ${menuPhoto(place, t, loc, image)}
      ${reviews(ctx, place)}

      <div class="inspector-box">
        <span class="fact-label" style="color:var(--accent)">${esc(publicListing ? t('visitNote') : t('dialogInspector'))}</span>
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
      <button type="button" class="btn btn-ghost btn-sm" data-feedback="${esc(place.id)}" aria-haspopup="dialog">${esc(t('feedbackCorrect'))}</button>
    </div>

    <div class="dialog-footer">
      <button type="button" class="btn btn-secondary btn-sm" data-copy-addr="${esc(place.address)}">${esc(t('btnCopyAddr'))}</button>
      <button type="button" class="btn btn-secondary btn-sm" data-plan="${esc(place.id)}" aria-haspopup="dialog">${esc(t('planAdd'))}</button>
      <a class="btn btn-primary btn-sm" href="${esc(getMapsUrl(mapTarget(place)))}" target="_blank" rel="noopener noreferrer">${esc(t('btnDirections'))} ↗</a>
    </div>`;
}
