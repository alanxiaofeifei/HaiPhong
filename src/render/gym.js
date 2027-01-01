import { LANGUAGES } from '../data/i18n.js';
import { PLACES } from '../data/places.js';
import { gymTitle, coachTitle, gymAdmin, gymLabels, gymPage, gymStops } from '../data/gym.js';
import { kitchen } from '../data/kitchen.js';
import { common, participant } from '../data/participation.js';
import { distance } from '../lib/distance.js';
import { getMapsUrl, esc } from '../lib/format.js';
import { gymId, openHours } from '../lib/gym.js';
import { context, pathFor } from './context.js';
import { gymArt, stopIcon } from './gym-art.js';

const venue = PLACES.find(p => p.id === gymId);
const path = (code, admin) => admin ? '/admin/gym/?lang=' + code : pathFor(code) + 'gym/';
const base = 'https://haiphong.alanzhu.dev';
const name = 'Gym Anh Tú CS2';

function header({ t, loc, home, lang }, admin) {
  return `<a class="skip" href="#main-content">${esc(t('skipToContent'))}</a>
  <header class="gym-header">
    <a class="guide" href="${admin ? '/admin/?lang=' + lang : home}"><span aria-hidden="true">←</span>
      ${esc(admin ? t('feedbackMenu') : loc(kitchen.back))}</a>
    <nav aria-label="${esc(t('chooseLanguage'))}">${LANGUAGES.map(l =>
      `<a data-lang="${l.code}" lang="${l.htmlLang}" href="${path(l.code, admin)}" aria-current="${lang === l.code ? 'page' : 'false'}">${esc(l.label)}</a>`).join('')}</nav>
    <button type="button" id="theme-toggle" data-dark="${esc(t('switchToDark'))}" data-light="${esc(t('switchToLight'))}" hidden></button>
  </header>`;
}

function club({ loc, t, placeUrl }) {
  return `<section class="venue" aria-labelledby="venue-title">
    <p class="eyebrow">${esc(loc(gymPage.walk).replace('{m}', venue.verifiedWalkMinFromDorm))}</p>
    <h2 id="venue-title">${name}</h2>
    <p class="street">${esc(venue.address)}</p>
    <p class="hours">${hours(loc)}</p>
    <p>${esc(loc(venue.priceRangeVnd))}</p>
    <p class="muted">${esc(loc(gymPage.check))}</p>
    <div class="club-links">
      <a class="action" data-gym-map href="${esc(getMapsUrl(venue))}" target="_blank" rel="noopener noreferrer">${esc(t('btnDirections'))} ↗</a>
      <a data-gym-detail href="${placeUrl(gymId)}">${esc(loc(gymPage.details))} →</a>
    </div>
  </section>`;
}

function hours(loc) {
  return `${esc(loc(gymPage.days))} · ${esc(loc(gymPage.rest))}<br><bdi>${openHours.map(r => r.join('–')).join(' / ')}</bdi>`;
}

function nearby({ t, loc, placeUrl }) {
  return `<section class="nearby" aria-labelledby="nearby-title">
    <h2 id="nearby-title">${esc(loc(gymPage.nearby))}</h2>
    <p class="muted">${esc(loc(gymPage.estimate))}</p>
    <div class="shop-list">${gymStops.map(({ id, icon, reason }) => {
      const place = PLACES.find(p => p.id === id);
      return `<a data-nearby="${id}" href="${placeUrl(id)}">
        <span class="shop-icon">${stopIcon(icon)}</span>
        <span><b>${esc(place.name)} ↗</b><small>${esc(loc(reason))}</small></span>
        <span class="walk">${esc(distance(place, venue, t).label)}</span>
      </a>`;
    }).join('')}</div>
  </section>`;
}

function group({ loc, t }, admin) {
  const fields = ['saved', 'failed', 'refresh', 'stale', 'unauthorized', 'limit', 'cancelled'];
  const identity = ['enter', 'nickname', 'nameHint', 'code', 'enterButton', 'invite', 'taken', 'device', 'exit', 'warnExit'];
  const labels = { ...gymLabels, ...(admin && gymAdmin) };
  for (const key of fields) labels[key] = common[key];
  if (!admin) for (const key of identity) labels[key] = participant[key];
  const data = { admin, labels: {
    ...Object.fromEntries(Object.entries(labels).map(([key, value]) => [key, loc(value)])), close: t('dialogClose'),
  } };
  return `<section id="workouts">
    <div class="line">
      <h2>${esc(loc(admin ? gymAdmin.create : gymLabels.heading))}</h2>
      <span class="zone">${esc(loc(kitchen.time))} · UTC+7</span>
    </div>
    <p class="meeting">${esc(loc(gymPage.meet))}</p>
    ${admin ? `<p class="muted">${esc(loc(gymAdmin.explain))}</p><p class="hours">${hours(loc)}</p>` : ''}
    <div id="gym-app"></div>
    <noscript>${esc(loc(gymLabels.unavailable))}</noscript>
    <script type="application/json" id="gym-copy">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
  </section>`;
}

function render(template, ctx, admin) {
  const { loc, lang, home, t } = ctx;
  const title = esc(loc(admin ? coachTitle : gymTitle));
  const description = esc(loc(gymPage.lead));
  const metadata = admin
    ? `<title>${title}</title><meta name="robots" content="noindex,nofollow" />`
    : `<title>${title} · ${name}</title>
      <meta name="description" content="${description}" />
      <meta property="og:title" content="${title} · ${name}" />
      <meta property="og:description" content="${description}" />
      <meta property="og:url" content="${base + path(lang)}" />
      <link rel="canonical" href="${base + path(lang)}" />
      ${LANGUAGES.map(l => `<link rel="alternate" hreflang="${l.htmlLang}" href="${base + path(l.code)}" />`).join('\n')}
      <link rel="alternate" hreflang="x-default" href="${base}/gym/" />`;
  const main = admin ? `<main id="main-content" class="gym-admin">
    <h1>${title}</h1>
    <div class="club-links"><a href="${home}gym/">${esc(loc(gymPage.public))} ↗</a>
      <a href="/admin/canteen/?lang=${lang}">${esc(loc(gymPage.groupCode))} →</a></div>
    ${group(ctx, true)}
  </main>` : `<main id="main-content">
    <section class="gym-hero">
      ${gymArt}
      <p class="eyebrow">Núi Đèo · Hải Phòng</p>
      <h1>${title}</h1>
      <p class="slogan">${esc(loc(gymPage.slogan))}</p>
      <p>${description}</p>
    </section>
    <div class="training">${group(ctx, false)}${club(ctx)}</div>
    ${nearby(ctx)}
    <p class="motto">${esc(loc(gymPage.caption))}</p>
  </main>
  <footer><a class="guide" href="${home}">← ${esc(t('returnHome'))}</a></footer>`;
  const shell = admin ? template.replace(/<script>[\s\S]*?<\/script>/, '') : template;
  return shell.replace('<html lang="zh-CN">', `<html lang="${lang}">`)
    .replace(/<meta name="guide-page"\s*\/?>/, () => metadata)
    .replace('<div id="app"></div>', () => header(ctx, admin) + main);
}

export function* gymPages(template) {
  for (const { code } of LANGUAGES) {
    const ctx = context(code);
    yield [path(code).slice(1) + 'index.html', render(template, ctx, false)];
    yield [`admin/gym/${code.toLowerCase()}/index.html`, render(template, ctx, true)];
  }
}
