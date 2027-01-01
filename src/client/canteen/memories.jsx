/** @jsxImportSource preact */
import { useState } from 'preact/hooks';
import { isDate, weekend } from '../../lib/canteen.js';
import { copy, L, Popup, mealTitle, dishName } from './shared.jsx';
import './memories.css';

const path = copy.admin ? '/admin/api/canteen/photo/' : '/api/canteen/photo/';
const dayLink = day => copy.admin ? '?week=' + weekend(day) : '?date=' + day;
export const weekendDay = day => isDate(day) && [0, 6].includes(new Date(day).getUTCDay());
export const recorded = meal => meal.ended && meal.state !== 'cancelled' &&
  (meal.state === 'settled' || meal.photo?.kind === 'real');

export function Calendar({ data, day }) {
  const [problem, setProblem] = useState(false);
  const [share, setShare] = useState('');
  async function copyLink() {
    const link = new URL(dayLink(day), location.href).href;
    try { await navigator.clipboard.writeText(link); setShare(L.copiedDay); }
    catch { setShare(link); }
  }
  function go(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('day');
    if (!weekendDay(value) || value > data.today) { setProblem(true); return; }
    location.assign(dayLink(value));
  }
  return <>
    <details class="calendar">
      <summary>{L.browse}</summary>
      <form class="row" onSubmit={go}>
        <label>{L.date}<input type="date" name="day" required defaultValue={day || ''}
          max={data.today} onInput={() => setProblem(false)} /></label>
        <button type="submit">{L.findDate}</button>
      </form>
      {problem && <p class="failure" role="alert">{L.weekendOnly}</p>}
      {data.archive.length > 0 && <div class="row recent">
        {data.archive.map(date => <a key={date} href={dayLink(date)}>{date}</a>)}
      </div>}
    </details>
    {!!day && <div class="row day-share">
      <h3>{day}</h3><button type="button" onClick={copyLink}>{L.copyDay}</button>
      <output>{share}</output>
    </div>}
  </>;
}

function label(meal) {
  const photo = meal.photo;
  return L[photo.kind] + (photo.credit ? ' · ' + photo.credit : '');
}

export function Photo({ session, meal }) {
  const [failed, setFailed] = useState('');
  const { photo } = meal;
  if (!photo) return null;
  const alt = meal.menu.map(dishName).join(' / ');
  if (failed === photo.version) return <p class="note">{L.unavailablePhoto}</p>;
  return <figure class="meal-photo">
    <button type="button" onClick={() => session.open('zoom', meal.slot)}
      aria-label={L.enlarge + ' · ' + label(meal) + ' · ' + alt}>
      <img src={path + photo.version} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer"
        onError={() => setFailed(photo.version)} />
    </button>
    <figcaption class="note">{label(meal)}
      {copy.admin && photo.kind !== 'real' && (meal.ended || meal.state === 'settled') && ' · ' + L.expiredPhoto}
    </figcaption>
  </figure>;
}

export function Zoom({ session, meal }) {
  return <Popup session={session} title={mealTitle(session.data.week, meal.slot)}>
    <img class="meal-zoom" src={path + meal.photo.version} alt={meal.menu.map(dishName).join(' / ')} />
    <p class="note">{label(meal)}</p>
  </Popup>;
}

function submitReview(session, meal, liked, note) {
  return session.save({ action: 'review', week: session.data.week, slot: meal.slot, revision: meal.revision,
    own: meal.review?.revision ?? '', liked, note });
}

export function Feedback({ session, meal }) {
  if (meal.likes === undefined) return null;
  const { review } = meal;
  const liked = !!review?.liked;
  return <div class="meal-feedback">
    <div class="row">
      <span class="note">{meal.likes} {L.likes}</span>
      {review !== undefined && <>
        <button type="button" class="thumb" disabled={session.busy} aria-pressed={liked}
          onClick={() => submitReview(session, meal, !liked, review?.note ?? '')}>
          <span aria-hidden="true">{liked ? '♥' : '♡'}</span> {liked ? L.unlike : L.like}
        </button>
        <button type="button" class="review" disabled={session.busy}
          onClick={() => session.open('review', meal.slot)}>{review?.note ? L.revise : L.review}</button>
      </>}
    </div>
    {copy.admin && meal.reviews.length > 0 && <details class="team">
      <summary>{L.feedback} · {meal.reviews.length}</summary>
      {meal.reviews.map(item => <div class="proposal" key={item.nickname}>
        <b>{item.nickname}</b><p>{item.note}</p>
      </div>)}
    </details>}
  </div>;
}

export function ReviewForm({ session, meal }) {
  const original = meal.review?.note ?? '';
  const [note, setNote] = useState(original);
  return <Popup session={session} title={mealTitle(session.data.week, meal.slot)}>
    <form class="stack" id="review" onSubmit={event => {
      event.preventDefault();
      submitReview(session, meal, !!meal.review?.liked, note.trim());
    }}>
      <label>{L.prompt}<textarea name="note" maxLength="300" rows="4" value={note}
        onInput={event => setNote(event.currentTarget.value)} /></label>
      <p class="note">{L.forCook} {L.notice}</p>
      <button class="primary" type="submit" disabled={note.trim() === original}>{L.save}</button>
    </form>
  </Popup>;
}
