const t = JSON.parse(document.querySelector('#labels').textContent);
const statusLine = document.querySelector('[role=status]');
const list = document.querySelector('main');
const copy = document.querySelector('#copy');
const manual = document.querySelector('textarea');
const more = document.querySelector('#more');
const time = new Intl.DateTimeFormat(document.documentElement.lang, {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});
let next;

async function api(path, method = 'GET') {
  const response = await fetch('/admin/api/' + path, { method, cache: 'no-store', redirect: 'error' });
  if (!response.ok) throw new Error();
  return response.json();
}

async function run(button, action) {
  button.disabled = true;
  statusLine.textContent = t.loading;
  manual.hidden = true;
  manual.value = '';
  try {
    const notice = await action();
    statusLine.textContent = notice || (list.childElementCount ? '' : t.empty);
  } catch {
    statusLine.textContent = t.failed;
  } finally {
    button.disabled = false;
  }
}

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function entry(item) {
  const card = document.createElement('article');
  const info = [t[item.kind], item.place_id, item.nickname, time.format(item.created_at)].filter(Boolean);
  const actions = document.createElement('footer');
  const remove = element('button', t.remove);
  remove.addEventListener('click', () => {
    if (confirm(t.confirm)) run(remove, async () => {
      await api('feedback/' + item.id, 'DELETE');
      card.remove();
    });
  });
  const done = element('small', t.handled);
  if (!item.handled_at) {
    const handle = element('button', t.handle);
    handle.addEventListener('click', () => run(handle, async () => {
      await api('feedback/' + item.id, 'PATCH');
      handle.replaceWith(done);
    }));
    actions.append(handle);
  } else actions.append(done);
  actions.append(remove);
  card.append(element('small', info.join(' · ')), element('p', item.content), actions);
  return card;
}

function load() {
  return run(more, async () => {
    const data = await api('feedback' + (next ? '?before=' + next : ''));
    list.append(...data.items.map(entry));
    next = data.next;
    more.hidden = !next;
  });
}

more.addEventListener('click', load);
copy.addEventListener('click', () => run(copy, async () => {
  let cursor;
  const rows = [];
  do {
    const data = await api('week' + (cursor ? '?before=' + cursor : ''));
    for (const item of data.items) {
      rows.push([t[item.kind], item.place_id, item.content].filter(Boolean).join(' · '));
    }
    cursor = data.next;
  } while (cursor);
  if (!rows.length) return t.noWeek;
  const text = rows.join('\n\n');
  try {
    await navigator.clipboard.writeText(text);
    return t.copied;
  } catch {
    manual.value = text;
    manual.hidden = false;
    manual.select();
    return t.manual;
  }
}));

load();
