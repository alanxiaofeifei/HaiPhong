import { t } from './model.js';

let navResizeObserver = null;
let toastTimer = null;
let revealObserver = null;
let headerScrollBound = false;

const supportsScrollTimeline = window.CSS?.supports?.('animation-timeline: scroll()');

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function withViewTransition(updateFn) {
  if (document.startViewTransition && !prefersReducedMotion()) {
    try {
      document.startViewTransition(updateFn);
      return;
    } catch {
      /* fall through */
    }
  }
  updateFn();
}

function getCurrentColorScheme() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = meta?.getAttribute('content') || 'light dark';
  if (content === 'dark') return 'dark';
  if (content === 'light') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function toggleColorScheme() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) return;
  const current = getCurrentColorScheme();
  const next = current === 'dark' ? 'light' : 'dark';
  const osMatchesNext =
    (next === 'dark') === window.matchMedia('(prefers-color-scheme: dark)').matches;
  try {
    if (osMatchesNext) {
      meta.setAttribute('content', 'light dark');
      localStorage.removeItem('color-scheme');
    } else {
      meta.setAttribute('content', next);
      localStorage.setItem('color-scheme', next);
    }
  } catch {
    meta.setAttribute('content', next);
  }
  updateThemeButton();
}

export function updateThemeButton() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isDark = getCurrentColorScheme() === 'dark';
  btn.setAttribute('aria-label', isDark ? t('switchToLight') : t('switchToDark'));
  btn.setAttribute('title', isDark ? t('switchToLight') : t('switchToDark'));
  btn.innerHTML = isDark
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
}

export function showToast(message) {
  const toast = document.getElementById('app-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(t('copiedToast'));
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    showToast(t('copiedToast'));
  }
}

// 监听只绑定一次，而切换语言会重建页头，所以每次都要重新取元素
function updateScrollUI() {
  document.getElementById('site-header')?.classList.toggle('is-scrolled', window.scrollY > 12);
  if (supportsScrollTimeline || prefersReducedMotion()) return;
  const progress = document.getElementById('scroll-progress');
  if (!progress) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  progress.style.transform = `scaleX(${pct})`;
}

export function setupScrollEnhancements() {
  const supportsViewTimeline =
    window.CSS?.supports?.('(animation-timeline: view()) and (animation-range: entry)');

  if (!headerScrollBound) {
    window.addEventListener('scroll', updateScrollUI, { passive: true });
    headerScrollBound = true;
  }
  updateScrollUI();

  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  if (!supportsViewTimeline && !prefersReducedMotion()) {
    const items = document.querySelectorAll('.reveal');
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('io-revealed');
            revealObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 },
    );
    items.forEach((el) => {
      el.classList.add('io-pending');
      revealObserver.observe(el);
    });
  }
}

export function setupResponsiveNav() {
  const header = document.getElementById('site-header');
  const nav = document.getElementById('primary-nav');
  if (!header || !nav) return;

  if (navResizeObserver) navResizeObserver.disconnect();

  const updateLayout = () => {
    const isDesktop = header.getBoundingClientRect().width >= 960;
    if (isDesktop) {
      if (nav.matches(':popover-open')) nav.hidePopover();
      nav.removeAttribute('popover');
      nav.classList.add('is-inline');
      header.classList.add('is-wide');
    } else {
      nav.setAttribute('popover', '');
      nav.classList.remove('is-inline');
      header.classList.remove('is-wide');
    }
  };

  updateLayout();
  navResizeObserver = new ResizeObserver(updateLayout);
  navResizeObserver.observe(header);

  nav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      if (nav.hasAttribute('popover') && nav.matches(':popover-open')) nav.hidePopover();
    });
  });

  const menuBtn = document.getElementById('menu-toggle');
  if (menuBtn) {
    nav.addEventListener('toggle', (e) => {
      menuBtn.setAttribute('aria-expanded', String(e.newState === 'open'));
    });
  }
}

export function bindDialogBackdropFallback(dialog) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
  let downOnBackdrop = false;
  dialog.addEventListener('pointerdown', (e) => {
    downOnBackdrop = e.target === dialog;
  });
  dialog.addEventListener('pointerup', (e) => {
    if (downOnBackdrop && e.target === dialog) dialog.close();
    downOnBackdrop = false;
  });
}
