import { LANGUAGES } from '../data/i18n.js';
import { PLACES } from '../data/places.js';
import { esc } from '../lib/format.js';
import { context, pageData, pathFor } from './context.js';
import { header, footer, lightbox, planner, offline } from './layout.js';
import { gallery, hero } from './photos.js';
import { mapSection, picker, weekends } from './sections.js';
import { directory } from './directory.js';
import { banking } from './banking.js';
import { detail } from './detail.js';

const site = 'https://haiphong.alanzhu.dev';

function metadata(ctx, language, place, missing) {
  const { loc, t } = ctx;
  const label = missing ? t('notFound') : place && loc(place.displayName);
  const title = label ? `${label} · ${language.title}` : language.title;
  const description = missing ? t('notFound') : place ? loc(place.summary) : t('pageDescription');
  const image = place?.image ?? '/images/hero_haiphong_thuynguyen.webp';
  const url = (lang) => site + pathFor(lang, place?.id) + (missing ? '404.html' : '');
  const canonical = url(ctx.lang);
  return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${canonical}" />
    ${LANGUAGES.map((l) => `<link rel="alternate" hreflang="${l.htmlLang}" href="${url(l.code)}" />`).join('\n    ')}
    <link rel="alternate" hreflang="x-default" href="${url('zh-CN')}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${site}${esc(image)}" />
    <meta property="og:url" content="${canonical}" />${missing ? '\n    <meta name="robots" content="noindex" />' : ''}`;
}

function guide(ctx) {
  return `<main id="main-content">
    ${hero(ctx)}
    ${gallery(ctx)}
    ${picker(ctx)}
    ${directory(ctx)}
    ${mapSection(ctx)}
    ${banking(ctx)}
    ${weekends(ctx)}
  </main>
  <dialog class="place-dialog" id="place-dialog" closedby="any" aria-labelledby="dialog-title"></dialog>`;
}

function placePage(ctx, place) {
  return `<main class="place-page" id="main-content">
    <a class="back-link" href="${ctx.home}#directory" data-directory>← ${esc(ctx.t('navDirectory'))}</a>
    <article id="place-dialog-content" data-place="${place.id}">${detail(ctx, place)}</article>
  </main>`;
}

function notFound({ home, t }) {
  return `<main class="container section" id="main-content">
    <p class="section-eyebrow">404</p>
    <h1 class="section-title">${esc(t('notFound'))}</h1>
    <a class="back-link" href="${home}">← ${esc(t('returnHome'))}</a>
  </main>`;
}

// 生成目录页、详情页和每个语言目录下的 404。开发和构建使用同一份模板。
export function* pages(sources) {
  for (const language of LANGUAGES) {
    const ctx = context(language.code, sources);
    const make = (place, missing = false) => {
      const file = pathFor(ctx.lang, place?.id).slice(1) + (missing ? '404.html' : 'index.html');
      return [file, (template) => {
        const body = missing ? notFound(ctx) : place ? placePage(ctx, place) : guide(ctx);
        const data = missing ? { home: ctx.home, labels: { switchToDark: ctx.t('switchToDark'), switchToLight: ctx.t('switchToLight') } }
          : pageData(ctx, place);
        const json = JSON.stringify(data).replaceAll('<', '\\u003c');
        return template
          .replace('<html lang="zh-CN">', `<html lang="${language.htmlLang}">`)
          .replace(/<meta name="guide-page"\s*\/?>/, () => metadata(ctx, language, place, missing))
          .replace('<div id="app"></div>', () => `<div id="app">
            <aside role="alert" id="entry-notice" hidden style="padding:1rem;background:var(--accent-soft,#e4ebe2);color:var(--text,#212b28)">
              ${esc(ctx.t('entryFailed'))}
              <button type="button" style="font:inherit;background:transparent;color:inherit;text-decoration:underline;cursor:pointer;border:0">${esc(ctx.t('entryReload'))}</button>
            </aside>
            ${header(ctx, place?.id, missing)}
            ${missing ? '' : offline(ctx)}
            ${body}
            ${footer(ctx)}
            ${missing ? '' : planner(ctx)}
            ${lightbox()}
          </div>
          <script type="application/json" id="guide-data">${json}</script>`);
      }];
    };
    yield make();
    for (const place of PLACES) yield make(place);
    yield make(null, true);
  }
}
