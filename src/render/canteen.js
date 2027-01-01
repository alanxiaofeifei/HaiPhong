import { LANGUAGES } from '../data/i18n.js';
import { canteenTitle, courses, dayNames, mealNames, mealTimes, sampleMenu } from '../data/canteen.js';
import { ingredients, unit } from '../data/ingredients.js';
import { guides, lessons } from '../data/lessons.js';
import { kitchen } from '../data/kitchen.js';
import { recipes } from '../data/recipes.js';
import { esc } from '../lib/format.js';
import { context, pathFor } from './context.js';
import { management, portal } from './participation.js';
import { bowl } from './kitchen-art.js';

const site = 'https://haiphong.alanzhu.dev';
const path = (lang) => pathFor(lang) + 'canteen/';
const dish = new Map(recipes.map((recipe) => [recipe.id, recipe]));
const outside = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span></a>`;
const lessonLink = (item, loc) => outside(item.href, item.author + ' · ' + loc(item.caption));

function head({ lang, loc }) {
  const title = esc(loc(canteenTitle));
  const description = esc(loc(kitchen.lead));
  return `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${site}${path(lang)}" />
    ${LANGUAGES.map((l) => `<link rel="alternate" hreflang="${l.htmlLang}" href="${site}${path(l.code)}" />`).join('\n    ')}
    <link rel="alternate" hreflang="x-default" href="${site}/canteen/" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${site}${path(lang)}" />`;
}

function sample({ loc }) {
  return `<section id="sample" aria-labelledby="sample-title">
    <div class="section-head"><h2 id="sample-title">${loc(kitchen.example)}</h2>
      <span class="zone">${loc(kitchen.time)} · UTC+7</span>
    </div>
    <p class="note">${loc(kitchen.note)}</p>
    <div class="days">${dayNames.map((day, i) =>
      `<article class="day"><h3>${loc(day)}</h3>
        ${mealTimes.map((time, j) =>
          `<section class="meal">
            <h4>${loc(mealNames[j])}<small>${time}</small></h4>
            <div>${sampleMenu[3 * i + j].map((id) =>
              `<a class="dish" data-dish="${id}" href="#recipe-${id}">${esc(loc(dish.get(id).name))}</a>`).join('')}</div>
          </section>`).join('')}
      </article>`).join('')}</div>
  </section>`;
}

function recipeCard({ loc }, item) {
  const { id, name, course, amounts, steps, source, lesson, minutes } = item;
  return `<details id="recipe-${id}" class="recipe" data-course="${course}">
    <summary data-dish="${id}">
      <span class="recipe-name">${esc(loc(name))}</span>
      <span class="note">${loc(courses[course])} · ${minutes} ${loc(kitchen.minutes)}</span>
    </summary>
    <div class="directions">
      <h3>${loc(kitchen.prep)}</h3>
      <ul>${Object.entries(amounts).map(([key, count]) =>
        `<li>${loc(ingredients[key])} <b><span data-amount="${count}"${unit[key] ? ' data-whole' : ''}>${count}</span> ${loc(unit[key] ?? (key === 'water' ? unit.ml : unit.g))}</b></li>`).join('')}</ul>
      <h3>${loc(kitchen.method)}</h3>
      <ol>${steps.map((step) => `<li>${esc(loc(step))}</li>`).join('')}</ol>
      ${lesson ? lessonLink(lessons[lesson], loc) : ''}
      ${source ? outside(source.href, loc(source.name)) : ''}
    </div>
  </details>`;
}

function cookbook(ctx) {
  const { loc, t } = ctx;
  return `<section id="recipes">
    <div class="section-head">
      <h2>${loc(kitchen.cookbook)} <small>${recipes.length}</small></h2>
      <label class="portions" hidden>${loc(kitchen.servings)}
        <select id="servings">${Array.from({ length: 12 }, (_, i) => `<option${i === 5 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
      </label>
    </div>
    <p class="note">${esc(loc(kitchen.basics))}</p>
    <div class="filters" role="group" aria-label="${loc(kitchen.cookbook)}" hidden>
      ${Object.entries({ all: kitchen.all, ...courses }).map(([key, title]) =>
        `<button type="button" data-course="${key}" aria-pressed="${key === 'all'}">${loc(title)}</button>`).join('')}
    </div>
    <div class="recipes">${recipes.map((recipe) => recipeCard(ctx, recipe)).join('')}</div>
    <p class="note hygiene">${esc(loc(kitchen.hygiene))}</p>
    <dialog id="instructions" aria-labelledby="recipe-heading" closedby="any">
      <div class="dialog-header"><h2 id="recipe-heading"></h2>
        <form method="dialog"><button type="submit" aria-label="${esc(t('dialogClose'))}" autofocus>×</button></form></div>
      <div class="dialog-detail"></div>
    </dialog>
  </section>`;
}

function learn({ loc, lang }) {
  return `<section id="learn">
    <h2>${loc(kitchen.learn)}</h2>
    <p class="note">${esc(loc(kitchen.credit))}</p>
    <div class="reading">
      <ul>${Object.values(lessons).map((item) => {
        const a = item.archive;
        return `<li>${lessonLink(item, loc)}${a ? `<small>${outside(a.href, `${a.date} · ${a.views.toLocaleString(lang)} ${loc(kitchen.views)}`)}</small>` : ''}</li>`;
      }).join('')}</ul>
      <div><h3>${loc(kitchen.reads)}</h3>
        <ul>${guides.map((item) => `<li>${outside(item.href, loc(item.caption))}</li>`).join('')}</ul>
      </div>
    </div>
  </section>`;
}

function body(ctx) {
  const { loc, home, lang, t } = ctx;
  return `<a class="skip" href="#main-content">${esc(t('skipToContent'))}</a>
  <header>
    <a class="guide" href="${home}" aria-label="${esc(t('returnHome'))}"><span aria-hidden="true">←</span> ${loc(kitchen.back)}</a>
    <nav aria-label="${esc(t('chooseLanguage'))}">${LANGUAGES.map((l) =>
      `<a data-lang="${l.code}" lang="${l.htmlLang}" href="${path(l.code)}" hreflang="${l.htmlLang}" aria-current="${lang === l.code ? 'page' : 'false'}">${esc(l.label)}</a>`).join('')}</nav>
    <button type="button" id="theme-toggle" data-dark="${esc(t('switchToDark'))}" data-light="${esc(t('switchToLight'))}" hidden></button>
  </header>
  <main id="main-content">
    <div class="intro">
      ${bowl}
      <h1>${esc(loc(canteenTitle))}</h1>
      <p>${esc(loc(kitchen.lead))}</p>
      <div class="intro-actions">
        <a href="#recipes">${loc(kitchen.cookbook)} ↓</a>
        <a href="#learn">${loc(kitchen.learn)} ↓</a>
      </div>
    </div>
    ${portal(ctx)}
    ${sample(ctx)}
    ${cookbook(ctx)}
    ${learn(ctx)}
  </main>
  <footer><a class="guide" href="${home}">← ${esc(t('returnHome'))}</a></footer>`;
}

export function* canteenPages(template) {
  for (const { code, htmlLang } of LANGUAGES) {
    const ctx = context(code);
    yield [`admin/canteen/${code.toLowerCase()}/index.html`, management(ctx, template)];
    yield [path(code).slice(1) + 'index.html', template
      .replace('<html lang="zh-CN">', `<html lang="${htmlLang}">`)
      .replace(/<meta name="guide-page"\s*\/?>/, () => head(ctx))
      .replace('<div id="app"></div>', () => body(ctx))];
  }
}
