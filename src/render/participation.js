import { memories, archiveLabels, photoLabels } from '../data/memories.js';
import { common, manager, participant } from '../data/participation.js';
import { canteenTitle, dayNames, mealNames, sampleMenu } from '../data/canteen.js';
import { recipes } from '../data/recipes.js';
import { LANGUAGES } from '../data/i18n.js';
import { esc } from '../lib/format.js';

export function portal({ loc, t }, admin = false) {
  const labels = { ...common, ...memories, ...(admin ? manager : participant), ...(admin ? photoLabels : archiveLabels) };
  const data = {
    admin,
    labels: { ...Object.fromEntries(Object.entries(labels).map(([key, value]) => [key, loc(value)])), close: t('dialogClose') },
    days: dayNames.map(loc), meals: mealNames.map(loc),
    catalog: Object.fromEntries(recipes.map(item => [item.id, loc(item.name)])),
    sample: admin ? sampleMenu : undefined,
  };
  return `<section id="kitchen-app"><p class="note">${loc(common.loading)}</p></section>
    <script id="kitchen-copy" type="application/json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;
}

export function management(ctx, template) {
  const { lang, loc, home, t } = ctx;
  const title = esc(loc(manager.title));
  const body = `<header>
    <a class="guide" href="/admin/?lang=${lang}">← ${esc(t('feedbackMenu'))}</a>
    <nav aria-label="${esc(t('chooseLanguage'))}">${LANGUAGES.map((l) =>
      `<a data-lang="${l.code}" lang="${l.htmlLang}" href="/admin/canteen/?lang=${l.code}" aria-current="${lang === l.code ? 'page' : 'false'}">${esc(l.label)}</a>`).join('')}</nav>
    <button type="button" id="theme-toggle" data-dark="${esc(t('switchToDark'))}" data-light="${esc(t('switchToLight'))}" hidden></button>
  </header>
  <main id="main-content" class="management">
    <h1>${title}</h1>
    <a href="${home}canteen/">${esc(loc(manager.public))} · ${esc(loc(canteenTitle))}</a>
    ${portal(ctx, true)}
  </main>`;
  return template.replace('<html lang="zh-CN">', `<html lang="${lang}">`)
    .replace(/<meta name="guide-page"\s*\/?>/, `<title>${title}</title><meta name="robots" content="noindex,nofollow" />`)
    .replace(/<script>[\s\S]*?<\/script>/, '')
    .replace('<div id="app"></div>', () => body);
}
