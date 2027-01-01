/** @jsxImportSource preact */
import { useState } from 'preact/hooks';
import { splitCost } from '../../lib/canteen.js';
import { L, DishList, Team, Popup, mealTitle, money, toggle, dishName } from './shared.jsx';

export function Controls({ session }) {
  const { data, busy, save, code } = session;
  const [copied, setCopied] = useState('');
  function generate() {
    if (data.generation && !confirm(L.rotateWarning)) return;
    setCopied('');
    save({ action: 'rotate', previous: data.generation });
  }
  return <div class="join-box">
    <button type="button" disabled={busy} onClick={generate}>{data.generation ? L.replaceCode : L.manageCode}</button>
    {code && <div class="invitation"><p class="note">{L.once}</p>
      <output>{code}</output>
      <button type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(code); setCopied(L.copyOk); }
        catch { setCopied(L.manual); }
      }}>{copied || L.copyCode}</button>
    </div>}
  </div>;
}

function Wishes({ rows, add }) {
  if (!rows.length) return null;
  const votes = new Map();
  for (const row of rows) for (const dish of row.choices) votes.set(dish, (votes.get(dish) ?? 0) + 1);
  return <details class="team" open={!!add}>
    <summary>{L.details} · {rows.length}</summary>
    {votes.size > 0 && <><b>{L.votes}</b><p>{[...votes].sort((a, b) => b[1] - a[1])
      .map(([dish, n]) => dishName(dish) + ' × ' + n).join(' · ')}</p></>}
    {rows.map(row => <div class="proposal" key={row.id}>
      <b>{row.nickname}</b> · {row.roles.map(key => L[key]).join(' / ')}
      <p>{row.choices.map(dishName).join(' → ')}</p>
      {row.suggestion && <p>{L.custom} · {row.suggestion}
        {add && <button type="button" onClick={() => add(row.suggestion)}>{L.add}</button>}</p>}
      {row.note && <p>{row.note}</p>}
    </div>)}
  </details>;
}

export function ManageMeal({ meal, session }) {
  const { open, busy, data } = session;
  const { settlement: bill } = meal;
  return <>
    {meal.registrations && <>
      <Team team={meal.registrations} />
      <Wishes rows={meal.registrations} />
    </>}
    {bill && <div class="own">
      <strong>{money(bill.total)} · {bill.shares.length} {L.count}</strong>
      {bill.attendees.map((id, i) => <p key={id}>{data.members.find(m => m.id === id)?.nickname} · {money(bill.shares[i])}</p>)}
      {bill.extra > 0 && <p>{L.extra} · {bill.extra} · {money(bill.shares.slice(bill.attendees.length).reduce((n, v) => n + v, 0))}</p>}
    </div>}
    {meal.state === 'open' && <p class="note">{L.closeFirst}</p>}
    <div class="row">
      {!bill && <button type="button" disabled={busy} data-edit={meal.slot}
        onClick={() => open('edit', meal.slot)}>{L.edit}{meal.registrations && ' · ' + L.state}</button>}
      {(meal.state === 'closed' || bill) && <button type="button" class="primary" disabled={busy}
        data-account={meal.slot} onClick={() => open('settle', meal.slot)}>{bill ? L.adjust : L.attendance}</button>}
    </div>
  </>;
}

function MenuEditor({ list, onChange, rows = [] }) {
  const [custom, setCustom] = useState('');
  function add(raw) {
    const label = '+' + raw.trim().replace(/[\r\n]/g, ' ');
    if (list.length >= 10 || label.length < 2 || list.includes(label)) return;
    onChange([...list, label]);
    setCustom('');
  }
  return <>
    <p class="note">{L.menuHint} {L.notice}</p>
    <DishList list={list} onChange={onChange} max={10} />
    <div class="row">
      <label class="grow">{L.custom}<input maxLength="50" name="custom" value={custom} onInput={e => setCustom(e.currentTarget.value)} /></label>
      <button type="button" disabled={!custom.trim() || list.length >= 10} onClick={() => add(custom)}>{L.add}</button>
    </div>
    <Wishes rows={rows} add={add} />
  </>;
}

export function EditMenu({ meal, session }) {
  const [menu, setMenu] = useState(meal.menu);
  const [state, setState] = useState(meal.state);
  const draft = meal.state === 'draft';
  const { week } = session.data;
  function submit(e) {
    e.preventDefault();
    if (draft) session.replaceMenu(meal.slot, menu);
    else if (confirm(L.saveConfirm)) {
      session.save({ action: 'update', week, slot: meal.slot, revision: meal.revision, state, menu });
    }
  }
  return <Popup session={session} title={mealTitle(week, meal.slot)}>
    <form class="stack" id="menu-editor" onSubmit={submit}>
      {!draft && <label>{L.state}
        <select name="state" value={state} onChange={e => setState(e.currentTarget.value)}>
          {['open', 'closed', 'cancelled'].map(s => <option key={s} value={s}>{L[s]}</option>)}
        </select>
      </label>}
      <MenuEditor list={menu} onChange={setMenu} rows={meal.registrations} />
      <button type="submit" class="primary" disabled={!menu.length}>{L.save}</button>
    </form>
  </Popup>;
}

export function Settle({ meal, session }) {
  const { members, week } = session.data;
  const bill = meal.settlement;
  const [attendees, setAttendees] = useState(bill?.attendees ?? []);
  const [extra, setExtra] = useState(String(bill?.extra ?? 0));
  const [total, setTotal] = useState(String(bill?.total ?? ''));
  const [menu, setMenu] = useState(meal.menu);
  const count = attendees.length + Number(extra);
  const shares = /^\d+$/.test(extra) && /^\d+$/.test(total) && splitCost(Number(total), count);
  const other = members.filter(person => !meal.registrations.some(row => row.id === person.id));
  const person = item => <label key={item.id}>
    <input type="checkbox" name="present" checked={attendees.includes(item.id)}
      onChange={() => setAttendees(toggle(attendees, item.id))} />{item.nickname}
  </label>;
  function submit(event) {
    event.preventDefault();
    if (shares && menu.length && confirm(L.settleConfirm)) session.save({
      action: 'settle', week, slot: meal.slot, revision: meal.revision,
      attendees, extra: Number(extra), total: Number(total), menu,
    });
  }
  return <Popup session={session} title={mealTitle(week, meal.slot)}>
    <form class="stack" onSubmit={submit} id="settlement">
      <fieldset><legend>{L.present}</legend><div class="ticks">{meal.registrations.map(person)}</div>
        {other.length > 0 && <details class="team" open={other.some(m => bill?.attendees.includes(m.id))}>
          <summary>{L.others}</summary><div class="ticks">{other.map(person)}</div>
        </details>}
      </fieldset>
      <label>{L.extra}<input type="text" name="extra" inputMode="numeric" pattern="[0-9]+" required value={extra}
        maxLength="3" onInput={e => setExtra(e.currentTarget.value)} /></label>
      <label>{L.total}<input type="text" name="total" inputMode="numeric" pattern="[0-9]+" required value={total}
        maxLength="10" onInput={e => setTotal(e.currentTarget.value)} /></label>
      <p class="note">{L.division}</p>
      {shares && <output class="own">{count} {L.count} · {money(shares.at(-1))}{shares[0] !== shares.at(-1) && ' – ' + money(shares[0])}</output>}
      <details class="team"><summary>{L.actual} · {menu.map(dishName).join(' / ')}</summary>
        <MenuEditor list={menu} onChange={setMenu} /></details>
      <button class="primary" type="submit" disabled={!shares || !menu.length}>{L.settle}</button>
    </form>
  </Popup>;
}
