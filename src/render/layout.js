import { LANGUAGES } from '../data/i18n.js';
import { esc } from '../lib/format.js';
import { pathFor } from './context.js';

const REPO_URL = 'https://github.com/alanxiaofeifei/HaiPhong';

export function header({ lang, home, t }, id, missing) {
  return `
    <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
    <a class="skip-link" href="#main-content">${esc(t('skipToContent'))}</a>

    <header class="site-header" id="site-header">
      <div class="header-inner">
        <a href="${home}#top" class="brand">
          <span class="brand-mark" aria-hidden="true">HP</span>
          <span class="brand-text">
            <span class="brand-title">${esc(t('brandTitle'))}</span>
            <span class="brand-subtitle">${esc(t('brandSubtitle'))}</span>
          </span>
        </a>

        <nav class="site-nav" id="primary-nav" popover aria-label="${esc(t('primaryNav'))}">
          <ul class="site-nav-list">
            <li><a class="site-nav-link" href="${home}#photo-reel">${esc(t('navReel'))}</a></li>
            <li><a class="site-nav-link" href="${home}#directory">${esc(t('navDirectory'))}</a></li>
            <li><a class="site-nav-link" href="${home}#map-section">${esc(t('navMap'))}</a></li>
            <li><a class="site-nav-link" href="${home}#banking">${esc(t('navBanking'))}</a></li>
            <li><a class="site-nav-link" href="${home}#weekends">${esc(t('navWeekends'))}</a></li>
            ${missing ? '' : `<li><button type="button" id="ask-open" class="site-nav-link nav-tool"
              aria-haspopup="dialog" title="${esc(t('askMenu'))}" aria-label="${esc(t('askMenu'))}">
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
                <path d="M8 3q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Zm7-2q.5 3.5 4 4-3.5.5-4 4-.5-3.5-4-4 3.5-.5 4-4Z"/>
              </svg>
              <span>${esc(t('askMenu'))}</span></button></li>
            <li><button type="button" id="feedback-open" data-feedback class="site-nav-link nav-tool"
              aria-haspopup="dialog" title="${esc(t('feedbackMenu'))}" aria-label="${esc(t('feedbackMenu'))}">
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 3h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-5l-5 3v-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 7h6M7 10h3"/>
              </svg>
              <span>${esc(t('feedbackMenu'))}</span></button></li>
            <li><button type="button" id="offline-open" class="site-nav-link nav-tool" aria-haspopup="dialog"
              aria-controls="offline-dialog" title="${esc(t('offlineMenu'))}" aria-label="${esc(t('offlineMenu'))}">
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 2v10m-4-4 4 4 4-4M3 13v4h14v-4"/>
              </svg>
              <span>${esc(t('offlineMenu'))}</span></button></li>`}
          </ul>
        </nav>

        <div class="header-controls">
          <div class="lang-switcher" role="group" aria-label="${esc(t('chooseLanguage'))}">
            ${LANGUAGES.map(
              (l) => `
              <a
                class="lang-btn" href="${pathFor(l.code, id)}" hreflang="${l.htmlLang}"
                data-lang="${l.code}"
                aria-current="${lang === l.code ? 'page' : 'false'}"
              >${esc(l.label)}</a>`,
            ).join('')}
          </div>
          <button type="button" class="icon-btn" id="theme-toggle" aria-label="${esc(t('switchToDark'))}"></button>
          <button
            type="button"
            class="menu-toggle"
            id="menu-toggle"
            popovertarget="primary-nav"
            aria-controls="primary-nav"
            aria-expanded="false"
            aria-label="${esc(t('menu'))}"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
            <span class="menu-toggle-label">${esc(t('menu'))}</span>
          </button>
        </div>
      </div>
    </header>`;
}

export function footer({ t }) {
  return `
    <div class="ink-scene" aria-hidden="true">
      <canvas data-layer="paint"></canvas>
      <canvas data-layer="boat"></canvas>
      <i class="ink-lamp"></i>
    </div>
    <footer class="site-footer">
      <div class="container footer-inner">
        <p>${esc(t('footerNote'))}</p>
        <div class="footer-meta">
          <span>${esc(t('footerUpdated'))}</span>
          <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${esc(t('footerRepo'))} ↗</a>
        </div>
      </div>
    </footer>`;
}

export function offline({ t }) {
  return `<aside id="offline-banner" class="container" role="status" hidden>
      <span id="offline-message"></span>
      <button type="button">${esc(t('offlineReload'))}</button>
    </aside>
    <dialog id="offline-dialog" closedby="any" aria-labelledby="offline-heading">
      <form method="dialog" class="offline-heading">
        <h2 id="offline-heading">${esc(t('offlineTitle'))}</h2>
        <button class="icon-btn" aria-label="${esc(t('dialogClose'))}">×</button>
      </form>
      <div class="offline-body">
        <p>${esc(t('offlineExplanation'))}</p>
        <p>${esc(t('offlineLimits'))}</p>
        <p id="offline-status" role="status"></p>
        <progress hidden aria-label="${esc(t('offlineMenu'))}"></progress>
        <p id="offline-feedback" role="status"></p>
      </div>
      <div class="offline-actions">
        <button class="btn btn-secondary" id="offline-remove" type="button" hidden>${esc(t('offlineRemove'))}</button>
        <button class="btn btn-primary" id="offline-save" type="button" disabled>${esc(t('offlineMenu'))}</button>
      </div>
    </dialog>
    <dialog id="offline-alert" closedby="any" aria-labelledby="offline-reason">
      <p id="offline-reason">${esc(t('offlineLimits'))}</p>
      <form method="dialog"><button class="btn btn-primary">${esc(t('dialogClose'))}</button></form>
    </dialog>`;
}

export function planner({ t }) {
  return `<button type="button" class="btn btn-primary" id="plan-open" data-plan aria-haspopup="dialog" aria-controls="plan-panel">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 3h14a2 2 0 0 1 2 2v10l-6 6H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M15 21v-6h6 M8 8h8 M8 12h4"/>
      </svg>
      ${esc(t('planLabel'))}
    </button>
    <dialog id="plan-panel" closedby="any" aria-label="${esc(t('planHeading'))}"></dialog>`;
}

export function lightbox() {
  return `
    <dialog class="lightbox-dialog" id="lightbox-dialog" closedby="any" aria-labelledby="lightbox-title">
      <div class="lightbox-inner" id="lightbox-content"></div>
    </dialog>

    <div class="toast" id="app-toast" aria-live="polite"></div>`;
}
