import { anchorById, page, placeById, state, t, travel } from './model.js';
import { bindDialogBackdropFallback } from './ui.js';
import { updateFavorites } from './favorites.js';
import { placeLink } from './filters.js';
import { esc, imageCredit } from '../lib/format.js';

function setDistance(root, place) {
  const anchor = anchorById.get(state.anchor).shortLabel;
  const { minutes, label } = travel(place);
  root.querySelector('[data-distance]').textContent = minutes ? `${t('fromAnchor', { anchor })} ${label}` : label;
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
    if (history.state?.place) return open(history.state.place, false);
    if (!dialog.open && !returning) return;

    // 原页面一直在弹窗下方。仅这次返回阻止浏览器再次滚向分区标题，
    // 下一帧恢复默认行为，不覆盖用户刚做的新滚动。
    if (location.hash && history.scrollRestoration === 'auto') {
      history.scrollRestoration = 'manual';
      requestAnimationFrame(() => { history.scrollRestoration = 'auto'; });
    }
    if (dialog.open) dialog.close();
    else {
      returning = false;
      restoreFocus();
    }
  });
}

export function setupLightbox() {
  const dialog = document.getElementById('lightbox-dialog');
  const content = document.getElementById('lightbox-content');
  bindDialogBackdropFallback(dialog);
  let touch;
  let photos = [];
  let current = 0;

  function show(index) {
    current = (index + photos.length) % photos.length;
    const { src, title, alt, caption, credit } = photos[current];
    content.querySelector('h2').textContent = title;
    const img = content.querySelector('img');
    img.alt = alt;
    img.src = src;
    const note = content.querySelector('.lightbox-caption');
    note.hidden = !caption && !credit;
    note.innerHTML = `${esc(caption)} ${imageCredit(credit, t)}`;
    if (photos.length > 1) {
      content.querySelector('[role=status]').textContent = t('reelSlideOf', { i: current + 1, n: photos.length });
    }
  }

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    photos = [];
    touch = null;
  });
  dialog.addEventListener('keydown', (event) => {
    if (photos.length < 2 || event.metaKey || event.altKey || event.ctrlKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  function horizontal(point) {
    if (!touch || window.visualViewport?.scale > 1) return 0;
    const x = point.clientX - touch.clientX;
    const y = point.clientY - touch.clientY;
    return Math.abs(x) > Math.abs(y) * 1.5 ? x : 0;
  }
  dialog.addEventListener('touchstart', (event) => {
    touch = photos.length > 1 && event.touches.length === 1 && event.target.closest('.lightbox-img-wrap')
      ? event.touches[0] : null;
  }, { passive: true });
  // 横向手势由相册处理，避免浏览器惯性滚动吞掉紧接着的轻点。保留纵向滚动和双指缩放。
  dialog.addEventListener('touchmove', (event) => {
    if (event.cancelable && event.touches.length === 1 && Math.abs(horizontal(event.touches[0])) > 8) {
      event.preventDefault();
    }
  }, { passive: false });
  dialog.addEventListener('touchcancel', () => { touch = null; });
  dialog.addEventListener('touchend', (event) => {
    const x = horizontal(event.changedTouches[0]);
    touch = null;
    if (Math.abs(x) > 40) show(current + (x < 0 ? 1 : -1));
  }, { passive: true });
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-lightbox]')) return dialog.close();
    const step = event.target.closest('[data-photo-step]');
    if (step && dialog.open) return show(current + Number(step.dataset.photoStep));
    const trigger = event.target.closest('[data-open-lightbox]');
    if (!trigger) return;
    const { openLightbox: src, lightboxTitle: title, lightboxCaption: caption } = trigger.dataset;
    const set = trigger.closest('#place-dialog-content')?.querySelector('[data-photo-set]');
    photos = set ? JSON.parse(set.dataset.photoSet) : [{ src, title, alt: title, caption, credit: page.credits[src] }];
    content.innerHTML = `
      <div class="lightbox-top">
        <h2 id="lightbox-title" style="font-size:1.05rem;color:#fcfdfb"></h2>
        <button type="button" class="icon-btn" style="background:#1d2922;color:#fcfdfb;border-color:rgba(255,255,255,0.22)" data-close-lightbox aria-label="${esc(t('dialogClose'))}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <div class="lightbox-img-wrap"><img alt="" /></div>
      ${photos.length > 1 ? `<div class="lightbox-top photo-steps">
        <button type="button" class="icon-btn" data-photo-step="-1" aria-label="${esc(t('reelPrev'))}">←</button>
        <span role="status" aria-atomic="true"></span>
        <button type="button" class="icon-btn" data-photo-step="1" aria-label="${esc(t('reelNext'))}">→</button>
      </div>` : ''}
      <p class="lightbox-caption"></p>`;
    show(photos.findIndex((photo) => photo.src === src));
    // 让原生对话框记住实际入口。异步 close 事件再聚焦会抢走用户刚移到摘要上的焦点。
    trigger.focus({ preventScroll: true });
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
