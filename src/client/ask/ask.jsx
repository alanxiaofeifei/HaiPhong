/** @jsxImportSource preact */
import { render } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { page, state, t } from '../model.js';
import { bindDialogBackdropFallback } from '../ui.js';
import { labels } from './labels.js';
import './ask.css';

const text = labels[state.lang];
const external = [
  ['Google', 'https://www.google.com/'],
  ['ChatGPT', 'https://chatgpt.com/'],
  ['Gemini', 'https://gemini.google.com/'],
];

function Answer({ answers }) {
  if (!answers.length) return <>
    <p>{text.noInfo}</p>
    <div class="ask-links">{external.map(([name, href]) =>
      <a key={name} href={href} rel="noreferrer" target="_blank">{name} ↗</a>)}</div>
  </>;
  return answers.map(({ title, lines, cards }, i) => <section key={i}>
    <h3>{title}</h3>
    {lines.map((line, n) => <p key={n}>{line}</p>)}
    {cards.map(({ id, name }) => <a key={id} class="ask-card" href={page.home + 'p/' + id + '/'}>
      {name}<span aria-hidden="true">→</span>
    </a>)}
  </section>);
}

async function request(signal, body) {
  const clock = AbortSignal.timeout(28_000);
  try {
    const response = await fetch('/api/ask', {
      cache: 'no-store', credentials: 'same-origin', referrerPolicy: 'no-referrer',
      signal: AbortSignal.any([signal, clock]),
      ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    const data = await response.json();
    if (!response.ok) return { error: Object.hasOwn(text, data.error) ? data.error : 'unavailable' };
    return data;
  } catch {
    return { error: clock.aborted ? 'timeout' : 'network' };
  }
}

function vietnamDate() {
  return new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
}

function Ask({ dialog, signal }) {
  const [turns, setTurns] = useState([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState(true);
  const session = useRef(null);
  const latest = useRef(null);
  const count = [...draft].length;
  const tooLong = count > 300;
  const blocked = error === 'preview' || error === 'region' || error === 'paused';
  useLayoutEffect(() => {
    latest.current?.scrollIntoView({ block: 'start' });
  }, [turns]);
  useLayoutEffect(() => {
    request(signal).then(data => {
      if (signal.aborted) return;
      session.current = data.ready && vietnamDate();
      setError(data.error ?? '');
      setOpening(false);
    });
  }, [signal]);

  async function send(event) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || tooLong || blocked || busy || opening) return;
    setBusy(true);
    setError('');
    if (session.current !== vietnamDate()) {
      const start = await request(signal);
      if (signal.aborted) return;
      if (!start.ready) {
        setBusy(false);
        return setError(start.error || 'unavailable');
      }
      session.current = vietnamDate();
    }
    const history = turns.slice(-4).map(({ question, matches }) => ({ question, matches }));
    const result = await request(signal, { lang: state.lang, question, history });
    if (signal.aborted) return;
    setBusy(false);
    if (result.error === 'session') session.current = null;
    if (result.error) return setError(result.error);
    setDraft('');
    setTurns([...turns.slice(-4), { question, matches: result.matches, answers: result.answers }]);
  }

  return <>
    <header>
      <h2 id="ask-heading">{text.title}</h2>
      <button class="icon-btn" onClick={() => dialog.close()} aria-label={t('dialogClose')}>×</button>
    </header>
    <div class="ask-scroll">
      <p id="ask-privacy">{text.privacy}</p>
      <div role="log" aria-label={text.title}>
        {turns.map(({ question, answers }, i) => <article key={i} ref={i === turns.length - 1 ? latest : null}>
          <p class="ask-question">{question}</p>
          <Answer answers={answers} />
        </article>)}
      </div>
    </div>
    <form onSubmit={send} autoComplete="off">
      <label for="ask-input">{text.label}</label>
      <textarea id="ask-input" rows="2" value={draft} readOnly={busy} autoComplete="off"
        aria-invalid={tooLong} aria-describedby="ask-privacy ask-length ask-status"
        placeholder={text.hint} onInput={event => setDraft(event.currentTarget.value)} />
      <p id="ask-status" role="status">{tooLong ? text.invalid : busy ? text.pending : text[error]}</p>
      <div>
        <small id="ask-length">{count} / 300</small>
        <button type="submit" class="btn btn-primary" disabled={opening || blocked || busy || tooLong || !draft.trim()}>
          {text.send}
        </button>
      </div>
    </form>
  </>;
}

export function openAsk() {
  if (document.getElementById('ask-dialog')) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'ask-dialog';
  dialog.setAttribute('aria-labelledby', 'ask-heading');
  dialog.setAttribute('closedby', 'any');
  bindDialogBackdropFallback(dialog);
  document.body.append(dialog);
  const controller = new AbortController();
  const { signal } = controller;
  const clear = () => {
    controller.abort();
    render(null, dialog);
    dialog.remove();
  };
  dialog.addEventListener('close', clear, { signal });
  window.addEventListener('pagehide', clear, { signal });
  render(<Ask dialog={dialog} signal={signal} />, dialog);
  dialog.showModal();
}
