/** @jsxImportSource preact */
import { useEffect, useState } from 'preact/hooks';
import { mealDate } from '../../lib/canteen.js';
import { copy, L, Popup, dishName } from './shared.jsx';
import { compress, toBase64 } from './compress.js';

function Thumbnail({ blob, alt }) {
  const [source, setSource] = useState('');
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    setSource(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return source && <img src={source} alt={alt} class="to-post" />;
}

export function PhotoEditor({ session, day }) {
  const { data, busy } = session;
  const meals = data.meals.slice(day * 3, day * 3 + 3);
  const [picks, setPicks] = useState({});
  const [saving, setSaving] = useState(false);
  const [reading, setReading] = useState(-1);
  const [results, setResults] = useState({});
  const selected = meals.filter(m => picks[m.slot]);
  const locked = busy || saving || reading !== -1;
  const valid = selected.length && selected.every(({ slot }) => {
    const { confirmed, kind, credit } = picks[slot];
    return confirmed && (kind !== 'licensed' || credit.trim());
  });
  const report = (slot, text) => setResults(before => ({ ...before, [slot]: text }));
  const select = (slot, value) => setPicks(before => ({ ...before, [slot]: value }));
  const identify = meal => ({ slot: meal.slot, week: data.week,
    previous: meal.photo?.version ?? '', revision: meal.revision });
  async function choose(meal, input) {
    const file = input.files[0];
    if (!file || locked) return;
    input.value = '';
    const { slot } = meal;
    select(slot, null);
    setReading(slot);
    report(slot, '');
    try {
      const blob = await compress(file);
      select(slot, { ...identify(meal), blob, confirmed: false, kind: meal.ended ? 'real' : 'ai', credit: '' });
    } catch (err) {
      report(slot, err.message === 'badPhoto' ? L.badPhoto : L.fileError);
    } finally { setReading(-1); }
  }
  async function post(event) {
    event.preventDefault();
    if (!valid || locked || !confirm(L.upload + ' · ' + selected.length + '?')) return;
    setSaving(true);
    let failed = false;
    try {
      // 逐餐发送，避免同一请求中携带三张照片。只重试尚未确认的餐次。
      for (const { slot } of selected) {
        const { blob, ...entry } = picks[slot];
        report(slot, L.uploading);
        try {
          await session.photo({ action: 'upload', ...entry, image: await toBase64(blob) });
          select(slot, null);
          report(slot, L.saved);
        } catch (err) {
          failed = true;
          report(slot, Object.hasOwn(L, err.message) ? L[err.message] : L.failed);
        }
      }
      const updated = await session.refreshPhotos();
      if (updated && !failed) session.close();
    } finally { setSaving(false); }
  }
  return <Popup session={{ ...session, busy: locked }} title={mealDate(data.week, day * 3) + ' · ' + L.photos}>
    <form id="photos" class="stack" onSubmit={post}>
      <p class="note">{L.how} {L.small}</p>
      {meals.map(meal => {
        const { slot, photo } = meal;
        const pick = picks[slot];
        const update = patch => select(slot, { ...pick, ...patch });
        const dishes = meal.menu.map(dishName).join(' / ');
        return <section class="photo-field" key={slot} data-image-slot={slot}>
          <h3>{copy.meals[slot % 3]} · {dishes}</h3>
          {photo && !pick && <div class="row">
            <img class="existing" src={'/admin/api/canteen/photo/' + photo.version} alt={L[photo.kind]} />
            <button type="button" class="unpublish" onClick={() => {
              if (confirm(L.removeWarning)) session.save({ ...identify(meal), action: 'remove', confirmed: true });
            }}>{L.removePhoto}</button>
          </div>}
          {meal.state !== 'cancelled' && (meal.ended || meal.state !== 'settled') &&
            <label class="file-pick">{photo || pick ? L.replace : L.choose}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                onChange={event => choose(meal, event.currentTarget)} />
            </label>}
          {reading === slot && <p role="status">{L.preparing}</p>}
          {results[slot] && <p role="status" class={results[slot] === L.saved ? 'result' : 'failure'}>{results[slot]}</p>}
          {pick && <>
            <Thumbnail blob={pick.blob} alt={dishes} />
            <div class="row">
              <span>{Math.ceil(pick.blob.size / 1000)} KB</span>
              <button type="button" onClick={() => select(slot, null)}>{L.remove}</button>
            </div>
            {meal.ended ? <p class="note"><b>{L.real}</b> · {L.after}</p> :
              <label>{L.before}
                <select name="kind" value={pick.kind}
                  onChange={event => update({ kind: event.currentTarget.value, credit: '', confirmed: false })}>
                  <option value="ai">{L.ai}</option><option value="licensed">{L.licensed}</option>
                </select>
              </label>}
            {pick.kind === 'licensed' && <label>{L.credit}
              <input type="text" name="credit" maxLength="160" value={pick.credit} required
                onInput={event => update({ credit: event.currentTarget.value, confirmed: false })} />
            </label>}
            <label class="rights"><input type="checkbox" name="rights" checked={pick.confirmed}
              onChange={event => update({ confirmed: event.currentTarget.checked })} />{L.rights}</label>
          </>}
        </section>;
      })}
      <button type="submit" class="primary" disabled={!valid || locked}>{saving ? L.uploading : L.upload + ' · ' + selected.length}</button>
    </form>
  </Popup>;
}
