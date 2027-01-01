/** @jsxImportSource preact */
import { render } from 'preact';
import { useEffect, useState, useRef } from 'preact/hooks';
import { shift, validWeek, mealDate, mealTimes, weekend } from '../../lib/canteen.js';
import { copy, L, dishName, dateLabel } from './shared.jsx';
import { Membership, MyMeal, SignIn, Signup } from './participant.jsx';
import { Controls, EditMenu, ManageMeal, Settle } from './manager.jsx';
import './kitchen.css';
import { Calendar, Photo, Feedback, ReviewForm, Zoom, recorded, weekendDay } from './memories.jsx';
import { PhotoEditor } from './upload.jsx';

const { admin } = copy;
const endpoint = admin ? '/admin/api/canteen' : '/api/canteen';

async function request(week, data) {
  const photo = admin && (data?.action === 'upload' || data?.action === 'remove');
  const path = photo ? '/photo' : (data || !week ? '' : '?week=' + week);
  const response = await fetch(endpoint + path, {
    method: data ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
    referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(photo ? 30000 : 12000),
    ...(data && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function initialDate() {
  const date = new URL(location.href).searchParams.get('date');
  return !admin && weekendDay(date) ? date : '';
}

function initialWeek() {
  if (initialDate()) return weekend(initialDate());
  const param = new URL(location.href).searchParams.get('week');
  return validWeek(param) ? param : '';
}

function syncWeek(week, day) {
  function update(href) {
    const url = new URL(href);
    url.searchParams.delete('date');
    url.searchParams.delete('week');
    if (day) url.searchParams.set('date', day);
    else if (week) url.searchParams.set('week', week);
    return url.href;
  }
  history.replaceState(null, '', update(location.href));
  document.querySelectorAll('nav [data-lang]').forEach(link => { link.href = update(link.href); });
}

function Meal({ session, meal }) {
  const i = meal.slot % 3;
  const state = meal.ended && meal.state === 'open' && !admin ? 'closed' : meal.state;
  return <section class="live-meal" data-slot={meal.slot}>
    <div class="section-head">
      <h4>{copy.meals[i]} <small>{mealTimes[i]}</small></h4>
      <span class={'badge ' + state}>{L[state]}</span>
    </div>
    {!admin && recorded(meal) && <b class="recorded">{L.recorded}</b>}
    <div class="dish-row">
      {meal.menu.map(key => (admin || key.startsWith('+'))
        ? <span key={key}>{dishName(key)}</span>
        : <a key={key} class="dish" data-dish={key} href={'#recipe-' + key}>{dishName(key)}</a>)}
    </div>
    <Photo session={session} meal={meal} />
    {admin ? <ManageMeal session={session} meal={meal} /> : <MyMeal session={session} meal={meal} />}
    <Feedback session={session} meal={meal} />
  </section>;
}

function Kitchen() {
  const [data, setData] = useState(null);
  const [date, setDate] = useState(initialDate);
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(true);
  const [problem, setProblem] = useState('');
  const [message, setMessage] = useState('');
  const [code, setCode] = useState('');
  const [menus, setMenus] = useState(copy.sample);
  const running = useRef(false);
  const open = (kind, slot) => { setMessage(''); setProblem(''); setModal({ kind, slot }); };
  const close = () => { setModal(null); setProblem(''); };
  function replaceMenu(slot, menu) {
    setMenus(menus.map((old, i) => i === slot ? menu : old));
    close();
  }

  async function load(week, change, resume, day = '') {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setProblem('');
    setMessage('');
    try {
      const changed = change && await request('', change);
      if (changed?.code) setCode(changed.code);
      const result = await request(week);
      if (change?.action === 'enter' && !result.nickname) throw new Error('unauthorized');
      if (result.week !== data?.week) setMenus(copy.sample);
      setData(result);
      setDate(day);
      const sample = document.querySelector('#sample');
      if (sample) sample.hidden = !!day || !!result.meals.length;
      if (change) {
        setMessage(L.saved);
        if (resume != null && result.meals[resume]?.state === 'open' && !result.meals[resume].ended) open('signup', resume);
        else close();
      }
      syncWeek(week, day);
      return true;
    } catch (e) {
      const label = e.message === 'nickname' ? 'nameHint' : e.message;
      const reason = Object.hasOwn(L, label) && L[label];
      setProblem(reason || (!data && !admin ? L.noService : L.failed));
    } finally {
      setBusy(false);
      running.current = false;
    }
  }
  const start = () => load(initialWeek(), null, null, initialDate());
  useEffect(() => { start(); }, []);
  if (!data) return busy ? <p class="note">{L.loading}</p> :
    <p class="note" role="status">{problem} <button type="button" onClick={start}>{L.refresh}</button></p>;

  const { week, current, meals } = data;
  const draft = admin && !meals.length && week >= current;
  const shown = draft ? menus.map((menu, slot) => ({ menu, slot, state: 'draft' })) : meals;
  const save = (change, resume) => load(week, change, resume, date);
  const session = {
    data, busy, code, problem, save, open, close, replaceMenu,
    photo: entry => request('', entry), refreshPhotos: () => load(week),
  };
  const visible = date ? shown.filter(meal => recorded(meal) && mealDate(week, meal.slot) === date) : shown;
  const selected = modal && shown[modal.slot];
  return <>
    <div class="section-head">
      <h2>{admin ? week : date ? L.recap : L.menu}</h2>
      <span class="zone">{dateLabel(week)} – {dateLabel(shift(week, 1))} · UTC+7</span>
    </div>
    <div class="week-row row">
      <button type="button" disabled={busy} onClick={() => load(shift(week, -7))}>← {L.prev}</button>
      <button type="button" aria-pressed={!date && current === week} disabled={busy} onClick={() => load('')}>{L.current}</button>
      <button type="button" disabled={busy} onClick={() => load(shift(week, 7))}>{L.next} →</button>
      <button type="button" disabled={busy} onClick={() => load(week, null, null, date)}>{L.refresh}</button>
    </div>
    <Calendar key={date || week} day={date} data={data} />
    {admin ? <Controls session={session} /> : <Membership session={session} />}
    {!modal && problem && <p role="alert" class="failure">{problem}</p>}
    <div role="status" class="result">{busy ? L.loading : message}</div>
    {!visible.length && <p class="note">{date ? L.emptyRecap : L.noMenu}</p>}
    {draft && <p class="note">{L.preview}</p>}
    {visible.length > 0 && <div class={date ? 'days recap' : 'days'}>
      {copy.days.map((label, day) => {
        const rows = visible.filter(meal => Math.floor(meal.slot / 3) === day);
        if (!rows.length) return null;
        return <article class="day" key={day}>
          <h3>{label} · {dateLabel(mealDate(week, day * 3))}</h3>
          {admin && !draft && <button type="button" data-photos={day} disabled={busy}
            onClick={() => open('photos', day)}>{L.photos}</button>}
          {rows.map(meal => <Meal key={week + '-' + meal.slot} session={session} meal={meal} />)}
        </article>;
      })}
    </div>}
    {draft && <button type="button" id="publish" class="primary" disabled={busy} onClick={() => {
      if (confirm(week + ' · ' + L.publishConfirm)) save({ action: 'publish', week, menus });
    }}>{L.publish}</button>}
    {modal?.kind === 'photos' && <PhotoEditor session={session} day={modal.slot} />}
    {modal?.kind === 'zoom' && <Zoom session={session} meal={selected} />}
    {modal?.kind === 'review' && <ReviewForm session={session} meal={selected} />}
    {modal?.kind === 'enter' && <SignIn session={session} slot={modal.slot} />}
    {modal?.kind === 'signup' && <Signup session={session} meal={selected} />}
    {modal?.kind === 'edit' && <EditMenu session={session} meal={selected} />}
    {modal?.kind === 'settle' && <Settle session={session} meal={selected} />}
  </>;
}

export function startKitchen() {
  render(<Kitchen />, document.querySelector('#kitchen-app'));
}
