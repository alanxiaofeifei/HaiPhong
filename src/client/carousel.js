import { t } from './model.js';
import { prefersReducedMotion } from './ui.js';

let reelCleanup = null;

export function setupPhotoCarousel() {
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
