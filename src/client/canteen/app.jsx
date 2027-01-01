/** @jsxImportSource preact */
import { render } from 'preact';
import { useEffect, useState, useRef } from 'preact/hooks';
import { shift, validWeek, mealDate, mealTimes } from '../../lib/canteen.js';
import { copy, L, dishName, dateLabel } from './shared.jsx';
import { Membership, MyMeal, SignIn, Signup } from './participant.jsx';
import { Controls, EditMenu, ManageMeal, Settle } from './manager.jsx';
import './kitchen.css';

const { admin } = copy;
const endpoint = admin ? '/admin/api/canteen' : '/api/canteen';

async function request(week, data) {
  const response = await fetch(endpoint + (data || !week ? '' : '?week=' + week), {
    method: data ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
    referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000),
    ...(data && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function initialWeek() {
  const param = new URL(location.href).searchParams.get('week');
  return validWeek(param) ? param : '';
}

function syncWeek(week) {
  const url = new URL(location.href);
  if (week) url.searchParams.set('week', week);
  else url.searchParams.delete('week');
  history.replaceState(null, '', url);
  document.querySelectorAll('nav [data-lang]').forEach(link => {
    const target = new URL(link.href);
    if (week) target.searchParams.set('week', week);
    else target.searchParams.delete('week');
    link.href = target.href;
  });
}

function Meal({ session, meal }) {
  const i = meal.slot % 3;
  const state = meal.ended && meal.state === 'open' && !admin ? 'closed' : meal.state;
  return <section class="live-meal" data-slot={meal.slot}>
    <div class="section-head">
      <h4>{copy.meals[i]} <small>{mealTimes[i]}</small></h4>
      <span class={'badge ' + state}>{L[state]}</span>
    </div>
    <div class="dish-row">
      {meal.menu.map(key => (admin || key.startsWith('+'))
        ? <span key={key}>{dishName(key)}</span>
        : <a key={key} class="dish" data-dish={key} href={'#recipe-' + key}>{dishName(key)}</a>)}
    </div>
    {admin ? <ManageMeal session={session} meal={meal} /> : <MyMeal session={session} meal={meal} />}
  </section>;
}

function Kitchen() {
  const [data, setData] = useState(null);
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

  async function load(week, change, resume) {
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
      const sample = document.querySelector('#sample');
      if (sample) sample.hidden = !!result.meals.length;
      if (change) {
        setMessage(L.saved);
        if (resume != null && result.meals[resume]?.state === 'open' && !result.meals[resume].ended) open('signup', resume);
        else close();
      }
      syncWeek(week);
    } catch (e) {
      const label = e.message === 'nickname' ? 'nameHint' : e.message;
      const reason = Object.hasOwn(L, label) && L[label];
      setProblem(reason || (!data && !admin ? L.noService : L.failed));
    } finally {
      setBusy(false);
      running.current = false;
    }
  }
  useEffect(() => { load(initialWeek()); }, []);
  if (!data) return busy ? <p class="note">{L.loading}</p> :
    <p class="note" role="status">{problem} <button type="button" onClick={() => load(initialWeek())}>{L.refresh}</button></p>;

  const { week, current, meals } = data;
  const draft = admin && !meals.length && week >= current;
  const shown = draft ? menus.map((menu, slot) => ({ menu, slot, state: 'draft' })) : meals;
  const save = (change, resume) => load(week, change, resume);
  const session = { data, busy, code, problem, save, open, close, replaceMenu };
  const selected = modal && shown[modal.slot];
  return <>
    <div class="section-head">
      <h2>{admin ? week : L.menu}</h2>
      <span class="zone">{dateLabel(week)} – {dateLabel(shift(week, 1))} · UTC+7</span>
    </div>
    <div class="week-row row">
      <button type="button" disabled={busy} onClick={() => load(shift(week, -7))}>← {L.prev}</button>
      <button type="button" aria-pressed={current === week} disabled={busy} onClick={() => load('')}>{L.current}</button>
      <button type="button" disabled={busy} onClick={() => load(shift(week, 7))}>{L.next} →</button>
      <button type="button" disabled={busy} onClick={() => load(week)}>{L.refresh}</button>
    </div>
    {admin ? <Controls session={session} /> : <Membership session={session} />}
    {!modal && problem && <p role="alert" class="failure">{problem}</p>}
    <div role="status" class="result">{busy ? L.loading : message}</div>
    {!shown.length && <p class="note">{L.noMenu}</p>}
    {draft && <p class="note">{L.preview}</p>}
    {shown.length > 0 && <div class="days">
      {copy.days.map((label, day) => <article class="day" key={day}>
        <h3>{label} · {dateLabel(mealDate(week, day * 3))}</h3>
        {shown.slice(day * 3, day * 3 + 3).map(meal =>
          <Meal key={week + '-' + meal.slot} session={session} meal={meal} />)}
      </article>)}
    </div>}
    {draft && <button type="button" id="publish" class="primary" disabled={busy} onClick={() => {
      if (confirm(week + ' · ' + L.publishConfirm)) save({ action: 'publish', week, menus });
    }}>{L.publish}</button>}
    {modal?.kind === 'enter' && <SignIn session={session} slot={modal.slot} />}
    {modal?.kind === 'signup' && <Signup session={session} meal={selected} />}
    {modal?.kind === 'edit' && <EditMenu session={session} meal={selected} />}
    {modal?.kind === 'settle' && <Settle session={session} meal={selected} />}
  </>;
}

export function startKitchen() {
  render(<Kitchen />, document.querySelector('#kitchen-app'));
}
