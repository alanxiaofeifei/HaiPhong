/** @jsxImportSource preact */
import { useEffect, useRef, useState } from 'preact/hooks';
import { state, t } from '../model.js';
import { bindDialogBackdropFallback } from '../ui.js';
import { drawPlan } from './image.js';
import { routeSummary } from './route.jsx';
import { download } from './storage.js';

function Preview({ files, wechat, onClose, say }) {
  const ref = useRef(null);
  const [links] = useState(() => files.map((file) => URL.createObjectURL(file)));
  useEffect(() => {
    const dialog = ref.current;
    bindDialogBackdropFallback(dialog);
    dialog.showModal();
    return () => links.forEach((link) => URL.revokeObjectURL(link));
  }, []);
  return <dialog class="plan-image" aria-label={say('planImage')} ref={ref} closedby="any" onClose={onClose}>
    <div class="plan-line">
      <strong>{say(wechat ? 'planLongPress' : 'planImage')}</strong>
      <button type="button" class="icon-btn" aria-label={t('dialogClose')} onClick={() => ref.current.close()}>×</button>
    </div>
    {links.map((url, i) => <div key={url}>
      <img src={url} alt={say('planHeading') + ' ' + (i + 1)} />
      {!wechat && <a class="btn btn-secondary" href={url} download={files[i].name}>{say('planDownload')}</a>}
    </div>)}
  </dialog>;
}

export function SaveImage({ note, period, say }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(false);
  const [preview, setPreview] = useState(null);
  const wechat = /MicroMessenger/i.test(navigator.userAgent);
  const button = useRef(null);
  async function save() {
    setBusy(true);
    setFailure(false);
    try {
      const route = routeSummary(note, say);
      const files = await drawPlan({ note, period, heading: say('planBrand'), route, lang: state.lang, say });
      if (!button.current) return;
      if (wechat) return setPreview(files);
      const mobile = matchMedia('(pointer: coarse), (max-width: 767px)').matches;
      if (mobile && navigator.share && navigator.canShare?.({ files })) {
        try {
          await navigator.share({ files });
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
          return setPreview(files);
        }
      }
      if (files.length > 1) setPreview(files);
      else download(files[0], files[0].name);
    } catch {
      setFailure(true);
    } finally {
      setBusy(false);
    }
  }
  return <div class="plan-export">
    <button ref={button} class="btn btn-secondary btn-sm" id="plan-image" type="button" disabled={busy}
      aria-busy={busy} onClick={save}>
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
        <path d="M10 2v10m-4-4 4 4 4-4M3 13v4h14v-4" />
      </svg>
      {say('planImage')}
    </button>
    {failure && <p role="alert">{say('planImageFailed')}</p>}
    {preview && <Preview files={preview} wechat={wechat} say={say} onClose={() => setPreview(null)} />}
  </div>;
}
