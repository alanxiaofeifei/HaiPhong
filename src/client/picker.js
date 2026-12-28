import { PLACES } from '../data/places.js';
import { esc } from '../lib/format.js';
import { state, placeById, t, loc, computeDistanceInfo, getRatingSummary, getTierInfo } from './model.js';
import { prefersReducedMotion } from './ui.js';

let shuffleTimer = null;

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

export function renderPickerResult(shuffling = false) {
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

export function setupPicker() {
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
