import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/ink.css';

import { page, readFavorites, state, t } from './client/model.js';
import { toggleColorScheme, updateThemeButton, copyText, setupScrollEnhancements, setupResponsiveNav, setupHarbour, showToast } from './client/ui.js';
import { setupPhotoCarousel } from './client/carousel.js';
import { setupPicker } from './client/picker.js';
import { setupLazyMap, focusPlaceOnMap } from './client/map.js';
import { setupBanking } from './client/banking.js';
import { setupDelivery } from './client/delivery.js';
import { renderDirectory, setupDirectory } from './client/directory.js';
import { toggleFavorite, updateFavorites } from './client/favorites.js';
import { setupDetails, setupLightbox } from './client/details.js';
import { readFilters } from './client/filters.js';
import { setupOffline } from './client/connection.js';

document.querySelectorAll('[data-lang]').forEach((link) => {
  link.addEventListener('click', () => {
    try {
      localStorage.setItem('guide-lang', link.dataset.lang);
    } catch {
      // 没有存储权限时，直接按链接切换语言。
    }
  });
});

document.getElementById('theme-toggle').addEventListener('click', toggleColorScheme);
updateThemeButton();
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateThemeButton);
setupHarbour();
setupResponsiveNav();
setupScrollEnhancements();

if (page.places) {
  setupOffline();
  document.getElementById('ask-open').addEventListener('click', () => {
    document.querySelector('#primary-nav:popover-open')?.hidePopover();
    import('./client/ask/ask.jsx')
      .then(({ openAsk }) => openAsk())
      .catch(() => showToast(t('askLoad')));
  });
  readFilters();
  setupDetails();
  setupLightbox();
  updateFavorites();
  if (!page.id) {
    setupDelivery();
    setupPhotoCarousel();
    setupDirectory();
    setupPicker();
    setupBanking();
    setupLazyMap();
  }
  document.addEventListener('click', (event) => {
    const feedback = event.target.closest('[data-feedback]');
    if (feedback) {
      document.querySelector('#primary-nav:popover-open')?.hidePopover();
      import('./client/feedback/form.js')
        .then(({ openFeedback }) => openFeedback(feedback.dataset.feedback))
        .catch(() => showToast(t('feedbackLoad')));
      return;
    }
    const plan = event.target.closest('[data-plan]');
    if (plan) {
      import('./client/plan/panel.jsx')
        .then(({ openPlan }) => openPlan(plan))
        .catch(() => showToast(t('planLoadFailed')));
      return;
    }
    const button = event.target.closest('[data-toggle-fav], [data-copy-addr], [data-locate-place]');
    if (!button) return;
    const { toggleFav, copyAddr, locatePlace } = button.dataset;
    if (toggleFav) {
      toggleFavorite(toggleFav);
      if (state.savedOnly) renderDirectory();
    }
    if (locatePlace) focusPlaceOnMap(locatePlace);
    if (copyAddr) copyText(copyAddr);
  });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    state.favorites = readFavorites();
    updateFavorites();
    if (state.savedOnly) renderDirectory();
  });
}
