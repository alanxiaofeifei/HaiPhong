/** @jsxImportSource preact */
import { render } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { firstDay, sessionError } from '../../lib/gym.js';
import '../community-theme.js';
import '../../styles/community.css';
import './gym.css';

const { admin, labels: L } = JSON.parse(document.querySelector('#gym-copy').textContent);
const endpoint = admin ? '/admin/api/gym' : '/api/gym';
const preview = !admin && new URL(document.querySelector('link[rel=canonical]').href).origin !== location.origin;
const dates = new Intl.DateTimeFormat(document.documentElement.lang, {
  year: 'numeric', month: 'short', day: 'numeric', weekday: 'short', timeZone: 'UTC',
});

async function request(data) {
  const response = await fetch(endpoint, {
    method: data ? 'POST' : 'GET', cache: 'no-store', credentials: 'same-origin',
    referrerPolicy: 'no-referrer', redirect: 'error', signal: AbortSignal.timeout(12000),
    ...(data && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function SignIn({ busy, update, alert }) {
  const [open, show] = useState(false);
  const entry = useRef(null);
  const name = useRef(null);
  const interacted = useRef(false);
  // 初次加载不抢焦点。切换表单时，下一次按键可能先于下一帧到达。
  useLayoutEffect(() => {
    if (interacted.current) (open ? name : entry).current?.focus();
  }, [open]);
  function toggle(on) {
    alert('');
    interacted.current = true;
    show(on);
  }
  function enter(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    update({ action: 'enter', nickname: fields.get('nickname'), code: fields.get('code') });
  }
  return <>
    <p class="muted">{L.private}</p>
    {!open ? <button type="button" class="primary" ref={entry} data-enter onClick={() => toggle(true)} disabled={busy}>{L.enter}</button>
      : <form class="entry" method="post" onSubmit={enter} autoComplete="off"
        onKeyDown={event => { if (!busy && event.key === 'Escape') toggle(false); }}>
        <label>{L.nickname}
          <input name="nickname" ref={name} required maxLength="20" autoCapitalize="off" aria-describedby="name-help" />
        </label>
        <small class="muted" id="name-help">{L.nameHint}</small>
        <label>{L.code}<input name="code" type="password" autoComplete="off" required maxLength="40" /></label>
        <div class="buttons">
          <button class="primary" type="submit" disabled={busy}>{L.enterButton}</button>
          <button type="button" disabled={busy} onClick={() => toggle(false)}>{L.close}</button>
        </div>
      </form>}
  </>;
}

function Publish({ data, busy, alert, update }) {
  function submit(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const problem = sessionError(form, data);
    if (problem) return alert(L[problem]);
    if (confirm(L.confirm + '\n' + form.day + ' · ' + form.starts + '–' + form.ends)) {
      update({ action: 'publish', ...form });
    }
  }
  return <form class="publish" onSubmit={submit}>
    <label>{L.date}<input required type="date" name="day" min={data.today} defaultValue={firstDay(data)} /></label>
    <label>{L.start}<input required type="time" name="starts" /></label>
    <label>{L.end}<input required type="time" name="ends" /></label>
    <button type="submit" class="primary" disabled={busy}>{L.create}</button>
  </form>;
}

function Session({ item, busy, update }) {
  const { id, day, starts, ends, state, count, own, names } = item;
  const time = starts + '–' + ends;
  const title = dates.format(new Date(day));
  const action = admin ? 'cancel' : own ? 'withdraw' : 'join';
  function respond() {
    const warning = admin ? L.warn : own && L.withdrawConfirm;
    if (warning && !confirm(warning + '\n' + title + ' · ' + time)) return;
    update({ action, id, own });
  }
  return <article class="session" data-state={state}>
    <div class="line">
      <b><time dateTime={day}>{title}</time> · <bdi>{time}</bdi></b>
      {state !== 'open' && <span class="badge">{L[state]}</span>}
    </div>
    {state !== 'cancelled' && <>
      <div class="line">
        <span>{L.count} <strong>{count}</strong> {own && <span class="badge">{L.joined}</span>}</span>
        {state === 'open' && <button type="button" class={action === 'join' ? 'primary' : ''}
          aria-label={L[action] + ' · ' + title + ' ' + time} data-action={action}
          onClick={respond} disabled={busy}>{L[action]}</button>}
      </div>
      {!!names?.length && <p class="team">{L.teammates} · {names.join(' / ')}</p>}
    </>}
  </article>;
}

function Workouts() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, alert] = useState('');
  const [notice, say] = useState('');
  const lock = useRef(false);

  // 每次写入后重新读取服务端确认的场次。请求中断时不盲目重试报名或发布。
  async function update(change) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    alert('');
    say('');
    try {
      let warning = '';
      if (change) {
        try {
          await request(change);
        } catch (reason) {
          const code = reason.message;
          if (!['stale', 'unauthorized', 'overlap'].includes(code)) throw reason;
          warning = L[code];
        }
      }
      const result = await request();
      setData(result);
      if (result.authenticated === false && change && change.action !== 'exit') warning = L.unauthorized;
      if (warning) alert(warning);
      else if (change) say(L.saved);
    } catch (reason) {
      const code = reason.message === 'nickname' ? 'nameHint' : reason.message;
      const known = Object.hasOwn(L, code);
      if (!change || change.action === 'exit' || !known || code === 'unavailable') setData(null);
      alert(known ? L[code] : change ? L.failed : L.unavailable);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    const reload = event => { if (event.persisted) update(); };
    window.addEventListener('pageshow', reload);
    update();
    return () => window.removeEventListener('pageshow', reload);
  }, []);
  useEffect(() => {
    if (!data?.sessions) return;
    const resume = () => { if (!document.hidden) update(); };
    document.addEventListener('visibilitychange', resume);
    // 按服务器时间在场次开始或结束时刷新，不依赖手机时区或本地时钟。
    const minute = (day, clock) => Date.parse(day + 'T' + clock + ':00+07:00');
    const next = data.sessions.reduce((time, s) =>
      Math.min(time, minute(s.day, s.state === 'open' ? s.starts : s.ends)), Infinity);
    const timer = Number.isFinite(next) ? setTimeout(resume, Math.min(86_400_000, next - data.now + 100)) : null;
    return () => {
      document.removeEventListener('visibilitychange', resume);
      clearTimeout(timer);
    };
  }, [data]);

  const props = { data, busy, alert, update };
  const refresh = <button type="button" data-refresh onClick={() => update()} disabled={busy}>{L.refresh}</button>;
  return <div class="workout-panel" aria-busy={busy}>
    {!data && busy && <p class="muted">{L.loading}</p>}
    {data?.authenticated === false && <SignIn {...props} />}
    {data?.sessions && <>
      {admin ? <Publish {...props} /> : <p class="muted">{L.privacy}</p>}
      <div class="line">
        {admin ? <h3>{L.upcoming}</h3> : <b class="nickname">{data.nickname}</b>}
        <div class="buttons">
          {refresh}
          {!admin && <button type="button" data-exit disabled={busy}
            onClick={() => { if (confirm(L.warnExit)) update({ action: 'exit' }); }}>{L.exit}</button>}
        </div>
      </div>
    </>}
    {preview && error === L.unavailable
      ? <><p class="muted">{L.private}</p><p class="preview" role="status">{L.preview}</p></>
      : error && <><p role="alert">{error}</p>{!data && refresh}</>}
    {notice && <p role="status">{notice}</p>}
    {data?.sessions?.length === 0 && <p class="muted">{L.empty}</p>}
    {data?.sessions?.map(item => <Session key={item.id} item={item} busy={busy} update={update} />)}
  </div>;
}

render(<Workouts />, document.querySelector('#gym-app'));
