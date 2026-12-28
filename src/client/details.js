import { anchorById, page, placeById, state, t, travel } from './model.js';
import { bindDialogBackdropFallback } from './ui.js';
import { updateFavorites } from './favorites.js';
import { placeLink } from './filters.js';
import { esc, imageCredit } from '../lib/format.js';

function setDistance(root, place) {
  const anchor = anchorById.get(state.anchor).shortLabel;
  root.querySelector('[data-distance]').textContent = `${t('fromAnchor', { anchor })} ${travel(place).label}`;
}

// 直接访问展示独立页面。列表打开同一页面的正文，沿用原生对话框。
export function setupDetails() {
  if (page.id) {
    setDistance(document, placeById.get(page.id));
    return;
  }
  const dialog = document.getElementById('place-dialog');
  if (!dialog) return;
  bindDialogBackdropFallback(dialog);
  const selector = 'title, meta[name="description"], meta[property^="og:"], link[rel="canonical"], link[hreflang]';
  const homeMeta = [...document.head.querySelectorAll(selector)];
  let opener;
  let pending;
  let returning = false;

  function restoreFocus() {
    // 浏览器在 popstate 之后还会恢复锚点和滚动位置，等它完成再聚焦。
    requestAnimationFrame(() => {
      if (dialog.open) return;
      const target = opener?.isConnected ? opener : document.getElementById('directory-search');
      target.focus({ preventScroll: true });
    });
  }

  function replaceMeta(nodes) {
    document.head.querySelectorAll(selector).forEach((el) => el.remove());
    document.head.append(...nodes);
  }

  async function open(id, navigate) {
    const place = placeById.get(id);
    if (!place) return;
    const path = `${page.home}p/${id}/`;
    pending?.abort();
    const request = new AbortController();
    pending = request;
    try {
      const response = await fetch(path, { signal: request.signal, headers: { Accept: 'text/html' } });
      if (!response.ok) throw new Error(String(response.status));
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const article = doc.getElementById('place-dialog-content');
      if (article?.dataset.place !== id) throw new Error('详情与链接不符');
      if (request.signal.aborted) return;
      if (navigate) history.pushState({ place: id }, '', placeLink(id));
      replaceMeta(doc.head.querySelectorAll(selector));
      dialog.replaceChildren(article);
      setDistance(dialog, place);
      updateFavorites(dialog);
      dialog.showModal();
      dialog.scrollTop = 0;
    } catch {
      // 请求中断可重试；站点更新时仍能按普通链接打开完整页面。
      if (!request.signal.aborted) location.assign(placeLink(id));
    }
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-open-place]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    open(link.dataset.openPlace, true);
  });
  dialog.addEventListener('click', (event) => {
    if (!event.target.closest('[data-close-dialog]')) return;
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    replaceMeta(homeMeta);
    if (history.state?.place) {
      returning = true;
      history.back();
    } else restoreFocus();
  });
  window.addEventListener('popstate', () => {
    pending?.abort();
    if (history.state?.place) open(history.state.place, false);
    else if (dialog.open) dialog.close();
    else if (returning) {
      returning = false;
      restoreFocus();
    }
  });
}

export function setupLightbox() {
  const dialog = document.getElementById('lightbox-dialog');
  const content = document.getElementById('lightbox-content');
  bindDialogBackdropFallback(dialog);
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-lightbox]')) dialog.close();
    const trigger = event.target.closest('[data-open-lightbox]');
    if (!trigger) return;
    const { openLightbox: src, lightboxTitle: title, lightboxCaption: caption } = trigger.dataset;
    const credit = page.credits[src];
    content.innerHTML = `
      <div class="lightbox-top">
        <h2 id="lightbox-title" style="font-size:1.05rem;color:#fcfdfb">${esc(title)}</h2>
        <button type="button" class="icon-btn" style="background:#1d2922;color:#fcfdfb;border-color:rgba(255,255,255,0.22)" data-close-lightbox aria-label="${esc(t('dialogClose'))}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <div class="lightbox-img-wrap">
        <img src="${esc(src)}" alt="${esc(title)}" />
      </div>
      ${caption || credit ? `<p class="lightbox-caption">${esc(caption)} ${imageCredit(credit, t)}</p>` : ''}`;
    dialog.showModal();
  });
}
