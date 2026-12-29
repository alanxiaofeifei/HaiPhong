import { anchorById, getFilteredPlaces, places, state, t, travel } from './model.js';
import { centerOnAnchor, updateMap } from './map.js';
import { renderPickerResult } from './picker.js';
import { withViewTransition } from './ui.js';
import { updateFavorites } from './favorites.js';
import { readFilters, syncFilters, updateLinks } from './filters.js';

// 保留静态卡片和触发按钮。筛选只移动已有节点，避免重新解析整份 HTML。
const cards = new Map(Array.from(document.querySelectorAll('[data-place-card]'), (card) => [card.dataset.placeCard, card]));
let lastSearch;

// 旧版支持用英语标签搜店。其他语言只在需要时才取这个索引。
let aliasesRequested = false;
function loadSearchAliases() {
  if (aliasesRequested || state.lang === 'en' || !/[a-z]/i.test(state.search)) return;
  aliasesRequested = true;
  import('virtual:guide-search-aliases').then(({ default: aliases }) => {
    for (const p of places) p.search += ' ' + aliases[p.id];
    renderDirectory();
  }).catch(() => {
    // 网络中断时仍能搜索本页的店名、地址和本地化说明。
    aliasesRequested = false;
  });
}

export function renderDirectory() {
  const grid = document.getElementById('places-grid');
  if (!grid) return;
  loadSearchAliases();
  const list = getFilteredPlaces();
  const nodes = list.map((p) => {
    const card = cards.get(p.id);
    card.querySelector('.media-distance').textContent = travel(p).label;
    return card;
  });
  if (nodes.length !== grid.childElementCount || nodes.some((node, i) => node !== grid.children[i])) {
    grid.replaceChildren(...nodes);
  }
  document.getElementById('empty-results').hidden = list.length !== 0;
  document.getElementById('result-count').textContent = t('resultCount', { n: list.length });
  document.getElementById('anchor-alert').textContent = anchorById.get(state.anchor).mapNote;
  for (const group of document.querySelectorAll('[data-nearby]')) {
    group.hidden = group.dataset.nearby !== state.anchor;
  }
  document.getElementById('saved-only-btn').setAttribute('aria-pressed', String(state.savedOnly));
  for (const key of ['anchor', 'radius', 'category']) {
    for (const button of document.querySelectorAll(`[data-${key}]`)) {
      button.setAttribute(key === 'category' ? 'aria-selected' : 'aria-pressed', String(button.dataset[key] === state[key]));
    }
  }
  updateFavorites(grid);
  if (!history.state?.place) {
    syncFilters();
    lastSearch = location.search;
  }
  updateMap();
}

export function setupDirectory() {
  const input = document.getElementById('directory-search');
  input.value = state.search;
  window.addEventListener('popstate', () => {
    if (history.state?.place) return;
    if (location.search === lastSearch) return updateLinks();
    const anchor = state.anchor;
    readFilters();
    input.value = state.search;
    renderDirectory();
    if (anchor !== state.anchor) {
      renderPickerResult();
      centerOnAnchor();
    }
  });
  for (const place of places) {
    const card = cards.get(place.id);
    const summary = card.querySelector('.card-summary').textContent;
    place.srcset = card.querySelector('img').srcset;
    place.search = [place.search, place.displayName, summary].join(' ').toLowerCase();
  }

  for (const key of ['anchor', 'radius', 'category']) {
    for (const button of document.querySelectorAll(`[data-${key}]`)) {
      button.addEventListener('click', () => withViewTransition(() => {
        state[key] = button.dataset[key];
        renderDirectory();
        if (key === 'anchor') {
          renderPickerResult();
          centerOnAnchor();
        }
      }));
    }
  }
  document.getElementById('saved-only-btn').addEventListener('click', () => withViewTransition(() => {
    state.savedOnly = !state.savedOnly;
    renderDirectory();
  }));
  input.addEventListener('input', () => {
    state.search = input.value;
    renderDirectory();
  });
  document.getElementById('reset-filters-btn').addEventListener('click', () => withViewTransition(() => {
    Object.assign(state, { radius: 'all', category: 'all', savedOnly: false, search: '' });
    input.value = '';
    renderDirectory();
    input.focus();
  }));
  renderDirectory();
}
