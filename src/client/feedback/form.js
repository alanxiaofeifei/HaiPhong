import './form.css';
import { feedbackKinds, feedbackProblem, maxContent } from '../../lib/feedback.js';
import { esc } from '../../lib/format.js';
import { places, placeById, state, t } from '../model.js';
import { bindDialogBackdropFallback } from '../ui.js';
import { labels } from './labels.js';
import { verification } from './turnstile.js';

let open;

export function openFeedback(id) {
  open ??= createForm(labels[state.lang]);
  open(id);
}

function createForm(text) {
  const dialog = document.createElement('dialog');
  dialog.id = 'feedback-dialog';
  dialog.setAttribute('aria-labelledby', 'feedback-title');
  dialog.setAttribute('aria-describedby', 'feedback-privacy');
  dialog.setAttribute('closedby', 'any');
  dialog.innerHTML = `
    <header>
      <h2 id="feedback-title">${text.heading}</h2>
      <button class="icon-btn" type="button" aria-label="${esc(t('dialogClose'))}">×</button>
    </header>
    <form autocomplete="off" novalidate>
      <p id="feedback-privacy">${text.privacy}</p>
      <fieldset>
        <label>${text.type}
          <select name="kind">${feedbackKinds.map(kind =>
            `<option value="${kind}">${text[kind]}</option>`).join('')}
          </select>
        </label>
        <label hidden>${text.place}
          <select name="placeId"><option value="">${text.none}</option>${places.map(place =>
            `<option value="${esc(place.id)}">${esc(place.displayName)}</option>`).join('')}
          </select>
        </label>
        <label>${text.content}
          <textarea name="content" rows="4" required aria-describedby="feedback-length"></textarea>
        </label>
        <small id="feedback-length"></small>
        <label>${text.nickname}<input name="nickname" type="text"></label>
      </fieldset>
      <div role="status"></div>
      <div class="feedback-check"></div>
      <button type="button" class="btn btn-secondary" hidden>${text.retry}</button>
      <button type="submit" class="btn btn-primary" disabled>${text.send}</button>
    </form>`;
  document.body.append(dialog);
  bindDialogBackdropFallback(dialog);
  const form = dialog.querySelector('form');
  const fields = form.querySelector('fieldset');
  const { kind, placeId, content, nickname } = form.elements;
  const counter = form.querySelector('small');
  const notice = form.querySelector('[role=status]');
  const retry = form.querySelector('button[type=button]');
  const send = form.querySelector('button[type=submit]');
  const challenge = verification(form.querySelector('.feedback-check'), state.lang, update);
  let token;

  function update(code, verified) {
    token = verified;
    send.disabled = !token;
    notice.textContent = text[code] || '';
    retry.hidden = !['challenge', 'offline', 'unavailable', 'duplicate'].includes(code);
  }

  function showFields() {
    placeId.parentElement.hidden = kind.value !== 'correction';
    const count = [...content.value].length;
    counter.textContent = count + ' / ' + maxContent;
    content.setAttribute('aria-invalid', String(count > maxContent));
  }

  kind.addEventListener('change', showFields);
  content.addEventListener('input', showFields);
  retry.addEventListener('click', challenge.start);
  dialog.querySelector('header button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (!dialog.open) challenge.stop();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.disabled || !token) return;
    const data = {
      kind: kind.value, content: content.value, nickname: nickname.value, token,
      placeId: kind.value === 'correction' ? placeId.value : '',
    };
    const issue = feedbackProblem(data, placeById);
    if (issue) {
      notice.textContent = text[issue];
      (issue === 'nicknameLong' ? nickname : content).focus();
      return;
    }
    // 每次发送消费一次验证。只在服务端确认收件后清空本页的草稿。
    fields.disabled = true;
    challenge.stop();
    update('sending');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data), signal: AbortSignal.timeout(16000),
      });
      const result = await response.json();
      if (response.ok && result.sent === true) {
        form.reset();
        showFields();
        update('sent');
      } else {
        const code = Object.hasOwn(text, result.error) ? result.error : 'unavailable';
        update(code);
        retry.hidden = code === 'limit';
      }
    } catch {
      update(navigator.onLine ? 'unavailable' : 'offline');
    } finally {
      fields.disabled = false;
    }
  });

  return id => {
    if (dialog.open) return;
    if (!fields.disabled && !content.value) {
      kind.value = id ? 'correction' : 'suggestion';
      placeId.value = id || '';
    }
    showFields();
    dialog.showModal();
    if (!fields.disabled) challenge.start();
  };
}
