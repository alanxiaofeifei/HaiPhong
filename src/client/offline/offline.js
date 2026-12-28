import { state, t } from '../model.js';
import { bindDialogBackdropFallback } from '../ui.js';
import { current, remove, save, supported } from './storage.js';
import './offline.css';

const dialog = document.getElementById('offline-dialog');
const button = document.getElementById('offline-save');
const discard = document.getElementById('offline-remove');
const progress = dialog.querySelector('progress');
const notice = document.getElementById('offline-status');
const feedback = document.getElementById('offline-feedback');
let active = false;

bindDialogBackdropFallback(dialog);

async function display(message = '') {
  progress.hidden = true;
  let info;
  try {
    if (!supported()) throw new Error('Unavailable');
    info = await current();
  } catch {
    notice.textContent = t('offlineUnsupported');
    feedback.textContent = '';
    button.hidden = discard.hidden = true;
    return;
  }
  notice.textContent = info ? t('offlineReady', {
    date: new Date(info.when).toLocaleString(state.lang, { dateStyle: 'medium', timeStyle: 'short' }),
    size: (info.bytes / 1e6).toLocaleString(state.lang, { maximumFractionDigits: 2 }),
  }) : t('offlineEmpty');
  feedback.textContent = message || (!navigator.onLine ? t('offlineFetch') : '');
  button.hidden = false;
  button.disabled = !navigator.onLine;
  button.textContent = t(info ? 'offlineUpdate' : 'offlineMenu');
  discard.hidden = !info;
  discard.disabled = false;
}

async function perform(deleting) {
  if (active || (deleting && !confirm(t('offlineConfirm')))) return;
  active = true;
  button.disabled = discard.disabled = true;
  let message = '';
  try {
    if (deleting) {
      await remove();
      message = t('offlineRemoved');
    } else {
      progress.removeAttribute('value');
      progress.hidden = false;
      feedback.textContent = t('offlineDownload');
      await save((done, total) => {
        progress.max = total;
        progress.value = done;
        feedback.textContent = t('offlineProgress', { done, total });
      });
    }
  } catch (error) {
    message = t(error.name === 'QuotaExceededError' ? 'offlineQuota' : 'offlineError');
    if (!discard.hidden && !deleting) message += ' ' + t('offlineEarlier');
  } finally {
    await display(message);
    active = false;
  }
}

button.addEventListener('click', () => perform(false));
discard.addEventListener('click', () => perform(true));
function refresh() {
  if (dialog.open && !active) display();
}
window.addEventListener('online', refresh);
window.addEventListener('offline', refresh);

export function openOffline() {
  if (dialog.open) return;
  dialog.showModal();
  refresh();
}
