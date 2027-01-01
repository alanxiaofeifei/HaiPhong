/** @jsxImportSource preact */
import { useState } from 'preact/hooks';
import { roles } from '../../lib/canteen.js';
import { L, DishList, Team, Popup, mealTitle, money, toggle } from './shared.jsx';

export function SignIn({ session, slot }) {
  function enter(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    session.save({ action: 'enter', nickname: fields.get('nickname'), code: fields.get('code') }, slot);
  }
  return <Popup title={L.enter} session={session}>
    <form onSubmit={enter} autoComplete="off" class="stack" id="entry">
      <label>{L.nickname}<input name="nickname" required maxLength="20" autoCapitalize="off" /></label>
      <p class="note">{L.nameHint}</p>
      <label>{L.code}<input type="password" name="code" required maxLength="40" autoComplete="off" /></label>
      <p class="note">{L.privacy}</p>
      <button class="primary" type="submit">{L.enterButton}</button>
    </form>
  </Popup>;
}

export function Membership({ session }) {
  const { data, open, save, busy } = session;
  const [exit, setExit] = useState(false);
  if (!data.nickname) return <div class="join-box">
    <p>{L.terms}</p>
    <button class="primary" type="button" onClick={() => open('enter')} disabled={busy}>{L.enter}</button>
  </div>;
  return <div class="join-box">
    <div><b>{data.nickname}</b> · {L.joined} {data.meals.filter(m => m.own && m.state !== 'cancelled').length}
      <p>{L.weekendCost} <strong>{money(data.weekTotal)}</strong></p></div>
    <button type="button" disabled={busy} onClick={() => {
      if (confirm(L.warnExit)) { setExit(true); save({ action: 'exit' }).finally(() => setExit(false)); }
    }}>{exit ? '…' : L.exit}</button>
  </div>;
}

export function MyMeal({ session, meal }) {
  const { data, busy, open } = session;
  const active = meal.state === 'open' && !meal.ended;
  const own = meal.own;
  return <>
    {data.nickname && meal.state !== 'cancelled' && <>
      {own && <p class="own"><b>{L.joined}</b> · {own.roles.map(r => L[r]).join(' / ')}</p>}
      {meal.share !== undefined && <p class="own">{L.amount} <b>{money(meal.share)}</b></p>}
      <Team team={meal.team} />
    </>}
    {active && <button class={own ? 'change' : 'primary'} type="button" disabled={busy}
      onClick={() => open(data.nickname ? 'signup' : 'enter', meal.slot)}>{own ? L.change : L.join}</button>}
  </>;
}

export function Signup({ session, meal }) {
  const { week } = session.data;
  const own = meal.own;
  const [tasks, setTasks] = useState(own?.roles ?? []);
  const [choices, setChoices] = useState(own?.choices.filter(x => !x.startsWith('+') || meal.menu.includes(x)) ?? []);
  const base = { week, slot: meal.slot, revision: meal.revision, own: own?.revision ?? '' };
  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    session.save({ ...base, action: 'join', choices, roles: tasks, note: fields.get('note'), suggestion: fields.get('suggestion') });
  }
  return <Popup session={session} title={mealTitle(week, meal.slot)}>
    <form onSubmit={submit} class="stack" id="booking">
      <fieldset><legend>{L.help}</legend><div class="ticks">
        {roles.map(role => <label key={role}>
          <input type="checkbox" name="role" value={role} checked={tasks.includes(role)}
            onChange={() => setTasks(toggle(tasks, role))} />{L[role]}
        </label>)}
      </div></fieldset>
      <h3>{L.picks}</h3>
      <DishList list={choices} more={meal.menu} onChange={setChoices} />
      <label>{L.custom}<input name="suggestion" maxLength="50" defaultValue={own?.suggestion ?? ''} /></label>
      <label>{L.opinion}<textarea name="note" maxLength="200" rows="2" defaultValue={own?.note ?? ''} /></label>
      <p class="note">{L.private} {L.notice}</p>
      <button class="primary" type="submit" disabled={!tasks.length}>{own ? L.save : L.join}</button>
      {own && <button type="button" onClick={() => {
        if (confirm(L.warnCancel)) session.save({ ...base, action: 'cancel' });
      }}>{L.cancel}</button>}
    </form>
  </Popup>;
}
