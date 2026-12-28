import { anchorById, page, state } from './model.js';

// 只分享筛选条件。收藏的店铺、外卖输入框和无关网址参数不传给其他页面。
function query() {
  const params = new URLSearchParams();
  if (state.anchor !== 'dorm') params.set('anchor', state.anchor);
  if (state.radius !== 'all') params.set('radius', state.radius);
  if (state.category !== 'all') params.set('category', state.category);
  if (state.search) params.set('q', state.search);
  if (state.savedOnly) params.set('saved', '1');
  return params;
}

export function placeLink(id) {
  const search = query().toString();
  return `${page.home}p/${id}/${search ? '?' + search : ''}`;
}

export function updateLinks() {
  const search = query().toString();
  for (const link of document.querySelectorAll('.brand, a.site-nav-link, [data-lang], [data-directory], [data-close-dialog], a[data-open-place]')) {
    if (link.search.slice(1) !== search) link.search = search;
    if (link.hasAttribute('data-lang')) link.hash = location.hash;
  }
}

export function readFilters() {
  const params = new URLSearchParams(location.search);
  const anchor = params.get('anchor');
  state.anchor = anchorById.has(anchor) ? anchor : 'dorm';
  for (const key of ['category', 'radius']) {
    const value = params.get(key);
    // 详情页只转交条件，目录页按实际按钮校验，忽略已失效的筛选。
    const buttons = document.querySelectorAll(`[data-${key}]`);
    const valid = page.id || Array.from(buttons).some((b) => b.dataset[key] === value);
    state[key] = valid && value ? value : 'all';
  }
  state.savedOnly = params.get('saved') === '1';
  state.search = params.get('q') || '';
  updateLinks();
}

export function syncFilters() {
  const url = new URL(location.href);
  const params = query();
  for (const key of ['anchor', 'radius', 'category', 'q', 'saved']) {
    if (params.has(key)) url.searchParams.set(key, params.get(key));
    else url.searchParams.delete(key);
  }
  // 筛选和输入不增加浏览器历史，返回键可直接回到打开详情之前的位置。
  if (url.href !== location.href) history.replaceState(history.state, '', url);
  updateLinks();
}
