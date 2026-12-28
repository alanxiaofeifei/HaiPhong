// 只有正式站返回公开 Sitekey 后才加载组件。离线包和公开预览都不会向 Turnstile 发请求。
let loading;
function loadTurnstile() {
  if (window.turnstile) return window.turnstile;
  return loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timeout = setTimeout(failed, 12000);
    function failed() {
      clearTimeout(timeout);
      script.remove();
      loading = undefined;
      reject(new Error('challenge'));
    }
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => {
      clearTimeout(timeout);
      if (window.turnstile) resolve(window.turnstile);
      else failed();
    };
    script.onerror = failed;
    document.head.append(script);
  });
}

export function verification(container, lang, update) {
  let widget;
  let generation = 0;

  function stop() {
    generation++;
    if (widget !== undefined) window.turnstile.remove(widget);
    widget = undefined;
    container.replaceChildren();
  }

  async function start() {
    stop();
    const current = generation;
    const notify = (...args) => { if (current === generation) update(...args); };
    if (!navigator.onLine) return notify('offline');
    notify('loading');
    try {
      const response = await fetch('/api/feedback/config', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      const data = await response.json();
      if (!response.ok || !data.sitekey) return notify(data.error === 'preview' ? 'preview' : 'unavailable');
      if (current !== generation) return;
      const api = await loadTurnstile();
      if (current !== generation) return;
      const failed = () => notify('challenge');
      notify('waiting');
      widget = api.render(container, {
        sitekey: data.sitekey, action: 'feedback', language: lang,
        size: container.clientWidth >= 300 ? 'flexible' : 'compact',
        'response-field': false, retry: 'never', 'refresh-expired': 'manual',
        callback: token => notify('', token),
        'error-callback': failed, 'expired-callback': failed, 'timeout-callback': failed,
      });
    } catch {
      notify(navigator.onLine ? 'challenge' : 'offline');
    }
  }

  return { start, stop };
}
