/** @jsxImportSource preact */
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { roles, mealDate } from '../../lib/canteen.js';

export const copy = JSON.parse(document.getElementById('kitchen-copy').textContent);
export const L = copy.labels;
export const dishName = key => copy.catalog[key] ?? key.slice(1);
export const dateLabel = day => new Date(day).toLocaleDateString(document.documentElement.lang,
  { month: 'short', day: 'numeric', timeZone: 'UTC' });
export const money = value => value.toLocaleString(document.documentElement.lang) + ' ₫';

export function toggle(items, key) {
  return items.includes(key) ? items.filter(item => item !== key) : [...items, key];
}

export function mealTitle(week, slot) {
  return dateLabel(mealDate(week, slot)) + ' · ' + copy.days[Math.floor(slot / 3)] + ' · ' + copy.meals[slot % 3];
}

export function Popup({ title, session, children }) {
  const ref = useRef(null);
  const { busy, close, problem } = session;
  useLayoutEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  useLayoutEffect(() => {
    if (problem) ref.current.querySelector('[role=alert]')?.focus();
  }, [problem]);
  return <dialog class="meal-dialog" ref={ref} aria-labelledby="action-title"
    onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
    <div class="dialog-header"><h2 id="action-title">{title}</h2>
      <button type="button" aria-label={L.close} disabled={busy} onClick={close}>×</button></div>
    <div class="action-detail">
      {problem && <p class="failure" role="alert" tabIndex="-1">{problem}</p>}
      <fieldset class="action-body" disabled={busy}>{children}</fieldset>
    </div>
  </dialog>;
}

export function Team({ team }) {
  const tasks = roles.map(key => [key, team.filter(row => row.roles.includes(key)).map(row => row.nickname)]);
  const gaps = tasks.filter(([key, names]) => key !== 'flex' && !names.length).map(([key]) => L[key]);
  return <details class="team">
    <summary>{L.team} · {team.length}</summary>
    {!!gaps.length && <p class="needed">{L.needs} · {gaps.join(' / ')}</p>}
    {tasks.map(([key, names]) => names.length > 0 &&
      <p key={key}><b>{L[key]}</b> · {names.join(' / ')}</p>)}
  </details>;
}

export function DishList({ list, onChange, more = [], max = 40 }) {
  const [drag, setDrag] = useState(null);
  const start = useRef(null);
  const choices = [...new Set([...more.filter(item => item.startsWith('+')), ...Object.keys(copy.catalog)])];
  const move = (from, to) => {
    if (from === to || to < 0 || to >= list.length) return;
    const next = [...list];
    next.splice(to, 0, next.splice(from, 1)[0]);
    onChange(next);
  };
  function endDrag(event, drop) {
    if (start.current === null) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-rank]');
    if (drop && target) move(start.current, Number(target.dataset.rank));
    start.current = null;
    setDrag(null);
  }
  return <div class="picker-list">
    <p class="note">{L.pickHelp}</p>
    {list.length > 0 && <ol class="rank">
      {list.map((key, i) => <li key={key} data-rank={i} class={drag === i ? 'over' : ''}>
        <span class="grip" aria-hidden="true"
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = i;
            setDrag(i);
          }}
          onPointerMove={e => {
            if (start.current === null) return;
            const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-rank]');
            if (el) setDrag(Number(el.dataset.rank));
          }}
          onPointerUp={e => endDrag(e, true)} onPointerCancel={e => endDrag(e, false)}>⠿</span>
        <span>{i + 1}. {dishName(key)}</span>
        <button type="button" onClick={() => move(i, i - 1)} disabled={!i} aria-label={L.up + ' ' + dishName(key)}>↑</button>
        <button type="button" onClick={() => move(i, i + 1)} disabled={i === list.length - 1} aria-label={L.down + ' ' + dishName(key)}>↓</button>
        <button type="button" onClick={() => onChange(toggle(list, key))} aria-label={L.remove + ' ' + dishName(key)}>×</button>
      </li>)}
    </ol>}
    <details class="chooser">
      <summary>{L.allDishes} · {list.length}</summary>
      <div class="ticks">
        {choices.map(key => <label key={key}>
          <input type="checkbox" value={key} checked={list.includes(key)}
            disabled={list.length >= max && !list.includes(key)} onChange={() => onChange(toggle(list, key))} />
          {dishName(key)}
        </label>)}
      </div>
    </details>
  </div>;
}
