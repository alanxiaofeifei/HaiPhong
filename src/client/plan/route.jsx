/** @jsxImportSource preact */
import { useRef, useState } from 'preact/hooks';
import { points } from 'virtual:guide-plan';
import { anchors, state } from '../model.js';
import { estimate, navigationLegs } from './directions.js';

export function routeSummary(note, say) {
  const start = points[note.route?.origin ?? state.anchor];
  const stops = (note.route?.ids ?? []).map((id) => points[id]);
  const name = (point) => point.labels[state.lang];
  const total = stops.length ? estimate(start, stops, state.lang, say) : '';
  return { start, stops, name, total };
}

export function Route({ note, onEdit, say, notice }) {
  const { start, stops, name, total } = routeSummary(note, say);
  const list = useRef(null);
  const [drag, setDrag] = useState(null);
  const [status, setStatus] = useState('');
  if (!stops.length) return <section class="plan-group plan-route">
    <span>{say('planRoute')}</span>
    <small>{say('planEmpty')}</small>
  </section>;

  const { ids, origin } = note.route;
  const links = navigationLegs(start, stops, matchMedia('(pointer: coarse), (max-width: 767px)').matches);

  function move(from, to, keyboard = false) {
    if (from === to || to < 0 || to >= ids.length) return;
    const order = [...ids];
    order.splice(to, 0, ...order.splice(from, 1));
    onEdit({ origin, ids: order });
    setStatus(say('planOrder', { place: name(stops[from]), n: to + 1 }));
    if (keyboard) requestAnimationFrame(() => {
      // 到边界时原来的按钮变为禁用，焦点转到同一站可用的另一个方向。
      const row = list.current?.children[to];
      const button = row?.querySelector(to > from ? '[data-down]' : '[data-up]');
      (button?.disabled ? row.querySelector('button:enabled') : button)?.focus();
    });
  }

  function begin(event, from) {
    if (!event.isPrimary || event.button !== 0 || ids.length === 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ from, to: from, pointer: event.pointerId });
  }
  function position(y) {
    const rows = [...list.current.children];
    const index = rows.findIndex((row) => row.getBoundingClientRect().bottom >= y);
    return index < 0 ? ids.length - 1 : index;
  }
  function over(event) {
    if (drag?.pointer !== event.pointerId) return;
    const scroller = list.current.closest('.plan-body');
    const box = scroller.getBoundingClientRect();
    if (event.clientY < box.top + 35) scroller.scrollTop -= 12;
    if (event.clientY > box.bottom - 35) scroller.scrollTop += 12;
    const to = position(event.clientY);
    if (to !== drag.to) setDrag({ ...drag, to });
  }
  function end(event) {
    if (drag?.pointer !== event.pointerId) return;
    move(drag.from, position(event.clientY));
    setDrag(null);
  }

  return <section class="plan-group plan-route">
    <div class="plan-line">
      <span>{say('planRoute')}</span>
      <small role="status">{status || notice}</small>
    </div>
    <label class="plan-line plan-origin">{say('planStart')}
      <select value={origin} onChange={(e) => onEdit({ origin: e.currentTarget.value, ids })}>
        {anchors.map((a) => <option key={a.id} value={a.id}>{a.shortLabel}</option>)}
      </select>
    </label>
    {start.landmarkNote && <small>{start.landmarkNote[state.lang]}</small>}
    {ids.length > 1 && <small>{say('planDrag')}</small>}
    <ol class="plan-list" ref={list}>
      {stops.map((stop, i) => {
        const place = name(stop);
        return <li key={stop.id} data-stop={stop.id}
          class={drag?.to === i ? 'plan-target' : drag?.from === i ? 'plan-dragging' : ''}>
          <span class="plan-grip" aria-hidden="true"
            onPointerDown={(e) => begin(e, i)} onPointerMove={over} onPointerUp={end}
            onPointerCancel={() => setDrag(null)} onLostPointerCapture={() => setDrag(null)}>
            <svg width="14" height="20" viewBox="0 0 14 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3">
              <path d="M4 4h.1M10 4h.1M4 10h.1M10 10h.1M4 16h.1M10 16h.1" />
            </svg>
          </span>
          <span class="plan-stop-name">{i + 1}. {place}</span>
          <button class="plan-tool" type="button" data-up="" disabled={i === 0}
            aria-label={say('planUp', { place })} onClick={() => move(i, i - 1, true)}>↑</button>
          <button class="plan-tool" type="button" data-down="" disabled={i === ids.length - 1}
            aria-label={say('planDown', { place })} onClick={() => move(i, i + 1, true)}>↓</button>
          <button class="plan-tool" type="button" data-remove-stop="" aria-label={say('planRemove', { place })}
            onClick={() => { setStatus(''); onEdit({ origin, ids: ids.filter((id) => id !== stop.id) }); }}>×</button>
        </li>;
      })}
    </ol>
    <p class="plan-estimate">{total}</p>
    {links.length > 1 && <small>{say('planSplit')}</small>}
    {links.map(({ from, to, href }) =>
      <a class="btn btn-primary" key={from} href={href} target="_blank" rel="noopener noreferrer">
        {links.length === 1 ? say('planNavigate') : say('planRange', { from, to })} ↗
      </a>)}
  </section>;
}
