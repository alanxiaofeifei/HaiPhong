import { esc, rating, tierInfo } from '../lib/format.js';
import { places, placeById, state, t, travel } from './model.js';
import { placeLink } from './filters.js';
import { prefersReducedMotion } from './ui.js';

let shuffleTimer = null;

function getPickerCandidates() {
  return places.filter((place) => {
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

export function renderPickerResult(shuffling = false) {
  const slot = document.getElementById('picker-result-slot');
  if (!slot) return;
  if (!state.pickedPlaceId) {
    pickRandomPlace();
  }
  const place = placeById.get(state.pickedPlaceId);
  if (!place) {
    slot.innerHTML = `<p class="picker-result-meta">${esc(t('noResults'))}</p>`;
    return;
  }
  const tier = tierInfo(place.tier);
  const dist = travel(place);
  slot.innerHTML = `
    <div class="picker-result${shuffling ? ' is-shuffling' : ''}">
      <img class="picker-thumb" src="${esc(place.image)}" srcset="${esc(place.srcset)}" sizes="5.5rem" alt="${esc(place.displayName)}" width="88" height="72" loading="lazy" decoding="async" />
      <div class="picker-result-info">
        <div class="picker-result-head">
          <span class="picker-result-title">${esc(place.displayName)}</span>
          <span class="tier-pill ${tier.cls}">${tier.stars}</span>
        </div>
        <div class="picker-result-meta">
          ${esc(rating(place, t))} · ${esc(dist.label)} · ${esc(place.priceRangeVnd)}
        </div>
        <div class="picker-result-actions">
          <a class="btn btn-secondary btn-sm" href="${esc(placeLink(place.id))}" data-open-place="${esc(place.id)}">${esc(t('btnDetails'))}</a>
          <button type="button" class="btn btn-ghost btn-sm" data-locate-place="${esc(place.id)}">${esc(t('btnLocate'))}</button>
        </div>
      </div>
    </div>`;
}

export function setupPicker() {
  renderPickerResult();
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
}
