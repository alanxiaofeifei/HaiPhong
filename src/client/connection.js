import { state, t } from './model.js';
import { bindDialogBackdropFallback, showToast } from './ui.js';

export function setupOffline() {
  const menu = document.getElementById('offline-open');
  const nav = document.getElementById('primary-nav');
  const banner = document.getElementById('offline-banner');
  const message = document.getElementById('offline-message');
  const blocked = document.getElementById('offline-alert');
  const map = document.querySelector('.map-shell');
  const saved = Number(document.documentElement.dataset.savedAt);
  let connected = !saved && navigator.onLine;

  bindDialogBackdropFallback(blocked);
  function status() {
    banner.hidden = !saved && connected;
    message.textContent = saved ? t('offlineSaved', {
      date: new Date(saved).toLocaleDateString(state.lang),
    }) : t('offlineDisconnected');
    banner.querySelector('button').hidden = !saved || !navigator.onLine;
    if (map) {
      map.hidden = !connected;
      document.getElementById('offline-map').hidden = connected;
    }
  }
  status();
  window.addEventListener('offline', () => { connected = false; status(); });
  window.addEventListener('online', () => { connected = true; status(); });
  banner.querySelector('button').addEventListener('click', () => location.reload());
  menu.addEventListener('click', () => {
    if (nav.matches(':popover-open')) nav.hidePopover();
    import('./offline/offline.js').then(({ openOffline }) => openOffline())
      .catch(() => showToast(t('offlineError')));
  });

  // 原图、地图和外站不能离线打开。提示放在对话框顶层，详情和本机计划中也看得见。
  document.addEventListener('click', (event) => {
    if (connected) return;
    const link = event.target.closest('a[href]');
    if (!event.target.closest('[data-open-lightbox], [data-locate-place], [data-feedback], [data-online-only], #ask-open') &&
      !(link && /^https?:$/.test(link.protocol) && link.origin !== location.origin)) return;
    event.preventDefault();
    event.stopPropagation();
    if (nav.matches(':popover-open')) nav.hidePopover();
    blocked.showModal();
  }, true);
}
