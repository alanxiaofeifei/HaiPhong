/** @jsxImportSource preact */
import { render } from 'preact';
import { useState, useRef } from 'preact/hooks';
import { labels, points } from 'virtual:guide-plan';
import { state, t } from '../model.js';
import { bindDialogBackdropFallback } from '../ui.js';
import { translator } from '../../lib/format.js';
import { download, loadPlans, parseBackup, periods, persist } from './storage.js';
import { Route } from './route.jsx';
import { SaveImage } from './save-image.jsx';
import './panel.css';

const say = translator(labels[state.lang]);
const periodLabel = (id) => say('plan' + id[0].toUpperCase() + id.slice(1));
const panel = document.getElementById('plan-panel');
bindDialogBackdropFallback(panel);

function Checklist({ items, onEdit }) {
  const task = useRef(null);
  function add(event) {
    event.preventDefault();
    const text = task.current.value.trim();
    if (!text) return;
    onEdit([...items, { text, done: false }]);
    task.current.value = '';
    task.current.focus();
  }
  return <section class="plan-group">
    <div class="plan-line">
      <label for="plan-task">{say('planChecklist')}</label>
      {items.length > 0 && <small>{items.filter((item) => item.done).length} / {items.length}</small>}
    </div>
    {items.length > 0 && <ul class="plan-list">
      {items.map(({ text, done }, i) => <li key={i} class="plan-line">
        <label class="plan-check">
          <input type="checkbox" checked={done} onChange={() => onEdit(items.with(i, { text, done: !done }))} />
          <span>{text}</span>
        </label>
        <button class="plan-tool" type="button" aria-label={say('planDelete', { n: i + 1 })}
          onClick={() => onEdit(items.filter((_, index) => i !== index))}>×</button>
      </li>)}
    </ul>}
    <form class="plan-line" onSubmit={add} autocomplete="off">
      <input id="plan-task" type="text" ref={task} placeholder={say('planTask')} required />
      <button class="btn btn-secondary" type="submit">{say('planAddItem')}</button>
    </form>
  </section>;
}

function Planner({ initial, notice }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [message, setMessage] = useState('');
  const [added, setAdded] = useState(notice);
  const input = useRef(null);
  const { data, warning } = snapshot;
  const { active, notes } = data;
  const note = notes[active];

  function save(next) {
    setMessage('');
    setAdded('');
    setSnapshot(persist(next, snapshot));
  }
  function edit(fields) {
    save({ ...data, notes: { ...notes, [active]: { ...note, ...fields } } });
  }
  function backup() {
    download(new Blob([JSON.stringify(data)], { type: 'application/json' }), 'haiphong-plans.json');
  }
  async function restore(event) {
    const file = event.currentTarget.files[0];
    event.currentTarget.value = '';
    if (!file) return;
    let imported;
    try {
      if (file.size > 16 * 1024 * 1024) throw new Error('File too large');
      imported = parseBackup(await file.text());
    } catch {
      setMessage('planInvalid');
      return;
    }
    if (!window.confirm(say('planConfirm'))) return;
    const result = persist(imported, snapshot, true);
    setAdded('');
    setSnapshot(result);
    setMessage(result.failed ? 'planSaveFailed' : 'planRecovered');
  }

  return <div class="plan-shell">
    <header class="plan-line">
      <strong>{say('planHeading')}</strong>
      <SaveImage note={note} period={periodLabel(active)} say={say} />
      <button class="icon-btn" type="button" onClick={() => panel.close()} aria-label={t('dialogClose')}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <path d="m4 4 10 10M14 4 4 14" />
        </svg>
      </button>
    </header>
    <div class="plan-periods" role="group" aria-label={say('planPeriod')}>
      {periods.map((id) => <button type="button" key={id} data-period={id}
        aria-pressed={id === active} onClick={() => save({ ...data, active: id })}>{periodLabel(id)}</button>)}
    </div>
    {warning && <p class="plan-warning" role="alert">{say(warning)}</p>}
    <div class="plan-body">
      <label class="plan-group">{say('planTitle')}
        <input type="text" id="plan-title" autocomplete="off" value={note.title}
          placeholder={periodLabel(active)} onInput={(e) => edit({ title: e.currentTarget.value })} />
      </label>
      <Route key={'route-' + active} note={note} say={say} notice={added} onEdit={(route) => edit({ route })} />
      <Checklist key={active} items={note.items} onEdit={(items) => edit({ items })} />
      <label class="plan-group">{say('planMemo')}
        <textarea id="plan-memo" rows="3" autocomplete="off" value={note.memo} placeholder={say('planMemoHint')}
          onInput={(e) => edit({ memo: e.currentTarget.value })} />
      </label>
      <div class="plan-group plan-files">
        <p>{say('planPrivacy')}</p>
        <div class="plan-line">
          <button type="button" class="btn btn-secondary btn-sm" id="plan-backup" onClick={backup}>{say('planBackup')}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="plan-restore" onClick={() => input.current.click()}>{say('planRestore')}</button>
          <input type="file" hidden ref={input} accept=".json,application/json" onChange={restore} />
        </div>
        {message && <p role="status">{say(message)}</p>}
      </div>
    </div>
  </div>;
}

export function openPlan(trigger) {
  if (panel.open || !trigger.isConnected) return;
  const id = trigger.dataset.plan;
  let initial = loadPlans();
  let notice = '';
  if (id && Object.hasOwn(points, id) && !points[id].origin) {
    const { data } = initial;
    const { notes, active } = data;
    const note = notes[active];
    const ids = note.route?.ids ?? [];
    const exists = ids.includes(id);
    if (!exists) {
      const route = { origin: ids.length ? note.route.origin : state.anchor, ids: [...ids, id] };
      initial = persist({ ...data, notes: { ...notes, [active]: { ...note, route } } }, initial);
    }
    notice = say(exists ? 'planAlready' : 'planAdded', { day: periodLabel(active) });
  }
  render(<Planner initial={initial} notice={notice} />, panel);
  panel.addEventListener('close', () => {
    render(null, panel);
    trigger.focus({ preventScroll: true });
  }, { once: true });
  panel.showModal();
  if (id) panel.querySelector('.plan-route')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}
