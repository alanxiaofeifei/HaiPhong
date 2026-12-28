import { heartSvg } from '../lib/format.js';
import { placeById, saveFavorites, state, t } from './model.js';
import { showToast } from './ui.js';

export function updateFavorites(root = document) {
  for (const button of root.querySelectorAll('[data-toggle-fav]')) {
    const id = button.dataset.toggleFav;
    const saved = state.favorites.has(id);
    if (button.getAttribute('aria-pressed') === String(saved)) continue;
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `${saved ? t('unsavePlace') : t('savePlace')}: ${placeById.get(id).displayName}`);
    button.innerHTML = heartSvg(saved);
  }
  const count = document.getElementById('saved-count');
  if (count) count.textContent = String(state.favorites.size);
}

export function toggleFavorite(id) {
  const added = !state.favorites.has(id);
  if (added) state.favorites.add(id);
  else state.favorites.delete(id);
  saveFavorites();
  updateFavorites();
  showToast(added ? t('savedToast') : t('unsavedToast'));
}
